#!/usr/bin/env node

import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const ACTOR_ID = 'aYMxR9AqRjxmgzcwB';
const API = 'https://api.apify.com/v2';
const ACTIVE_STATES = new Set(['READY', 'RUNNING', 'TIMING-OUT', 'ABORTING']);
const PAGE_SIZE = 250;
const USAGE = [
  'search <subreddit|all> <query...> [--limit N] [--sort relevance|top|new|comments] [--time month|year|all]',
  'posts <subreddit...> [--limit N] [--sort hot|new|top|rising] [--time month|year|all]',
  'thread <Reddit-post-url...> [--commentLimit N] [--depth N]',
  'collect <run-id>',
  'Start options: --max-charge USD (default 0.25 per run). Authentication: APIFY_TOKEN.',
].join('\n');

function positiveInt(value, fallback, name, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || number > maximum) {
    throw new Error('Invalid --' + name + ' value.');
  }
  return number;
}

function subreddit(value) {
  const name = value.replace(/^\/?r\//i, '');
  if (!/^[a-z0-9_]+$/i.test(name)) throw new Error('Invalid subreddit name.');
  return name;
}

function postUrl(value) {
  const url = new URL(value);
  const isShortLink = url.hostname === 'redd.it' && /^\/[a-z0-9]+\/?$/i.test(url.pathname);
  const isRedditPost = /^(?:(?:www|old|new)\.)?reddit\.com$/i.test(url.hostname)
    && /^\/(?:r\/[a-z0-9_]+\/)?comments\/[a-z0-9]+(?:\/[^/]*)?\/?$/i.test(url.pathname);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !(isShortLink || isRedditPost)) {
    throw new Error('Provide HTTPS links to public Reddit posts.');
  }
  return url.origin + url.pathname.replace(/\.json\/?$/, '/');
}

function buildInput(mode, targets, options) {
  const input = { includeNsfw: false, deduplicatePosts: true, outputFormat: 'default' };
  if (mode === 'thread' && targets.length > 0) {
    return {
      ...input,
      urls: [...new Set(targets.map(postUrl))],
      maxPostsPerSource: 1,
      includeComments: true,
      maxCommentsPerPost: positiveInt(options.commentLimit, 60, 'commentLimit'),
      commentDepth: positiveInt(options.depth, 6, 'depth', 10),
    };
  }
  if (mode === 'search' && targets.length > 1) {
    const [scope, ...queries] = targets;
    if (queries.some(query => !query.trim())) throw new Error('Search queries must contain text.');
    input.searchQueries = [...new Set(queries.map(query => query.trim()))];
    if (scope !== 'all') input.searchSubreddit = subreddit(scope);
    input.sort = options.sort ?? 'relevance';
  } else if (mode === 'posts' && targets.length > 0) {
    input.urls = [...new Set(targets.map(name => 'https://www.reddit.com/r/' + subreddit(name) + '/'))];
    input.sort = options.sort ?? 'hot';
  } else {
    throw new Error('Invalid command or missing collection target. Use --help.');
  }

  const sorts = mode === 'search' ? ['relevance', 'top', 'new', 'comments'] : ['hot', 'new', 'top', 'rising'];
  if (!sorts.includes(input.sort)) throw new Error('Unsupported --sort for this command.');
  input.timeFilter = options.time ?? 'year';
  if (!['hour', 'day', 'week', 'month', 'year', 'all'].includes(input.timeFilter)) {
    throw new Error('Unsupported --time value.');
  }
  return { ...input, maxPostsPerSource: positiveInt(options.limit, 10, 'limit'), includeComments: false };
}

async function request(path, token, body) {
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/json' };
  const config = { headers, redirect: 'error', signal: AbortSignal.timeout(35_000) };
  if (body) {
    headers['Content-Type'] = 'application/json';
    Object.assign(config, { method: 'POST', body: JSON.stringify(body) });
  }
  const response = await fetch(API + path, config);
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const code = json?.error?.type;
    const reason = typeof code === 'string' && /^[a-z-]+$/.test(code) ? ' (' + code + ')' : '';
    throw new Error('Apify HTTP ' + response.status + reason);
  }
  if (json === null) throw new Error('Apify did not return valid JSON.');
  return json;
}

async function waitForRun(runId, token) {
  const deadline = Date.now() + 330_000;
  while (Date.now() < deadline) {
    const { data: run } = await request('/actor-runs/' + runId + '?waitForFinish=20', token);
    if (run?.actId !== ACTOR_ID) throw new Error('Run does not belong to this Reddit Scraper.');
    if (run.status === 'SUCCEEDED') return run;
    if (!ACTIVE_STATES.has(run.status)) throw new Error('Apify run ended with status ' + run.status + '.');
    await delay(1000);
  }
  throw new Error('Timed out locally while waiting for Apify. Use collect with the same run ID.');
}

async function getDataset(datasetId, token) {
  if (!/^[a-z0-9]+$/i.test(datasetId ?? '')) throw new Error('Apify did not return a valid dataset ID.');
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const params = new URLSearchParams({ format: 'json', limit: PAGE_SIZE, offset });
    const page = await request('/datasets/' + datasetId + '/items?' + params, token);
    if (!Array.isArray(page)) throw new Error('Unexpected Apify dataset format.');
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

function formatDataset(rows) {
  const posts = [];
  const comments = [];
  const otherItems = [];
  const commentIdsByPost = new Map();

  for (const item of rows) {
    if (item?.type === 'post') posts.push(item);
    else if (item?.type === 'comment') {
      comments.push(item);
      const body = typeof item.body === 'string' ? item.body.trim() : '';
      if (!item.postId || !body || /^\[(deleted|removed)\]$/i.test(body)) continue;
      const key = item.id || item.permalink;
      if (!key) continue;
      if (!commentIdsByPost.has(item.postId)) commentIdsByPost.set(item.postId, new Set());
      commentIdsByPost.get(item.postId).add(key);
    } else otherItems.push(item);
  }

  const commentCoverage = posts.map(post => ({
    postId: post.id,
    sourceCommentCount: Number.isSafeInteger(post.sourceCommentCount) && post.sourceCommentCount >= 0
      ? post.sourceCommentCount : null,
    collectedCommentsWithText: commentIdsByPost.get(post.id)?.size ?? 0,
    coverage: 'unverified',
  }));
  return { posts, comments, commentCoverage, otherItems };
}

async function main() {
  let runId;
  try {
    const { values, positionals: [mode, ...targets] } = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean' },
        limit: { type: 'string' },
        sort: { type: 'string' },
        time: { type: 'string' },
        commentLimit: { type: 'string' },
        depth: { type: 'string' },
        'max-charge': { type: 'string' },
      },
    });
    if (values.help || !mode) return console.log(USAGE);
    const token = process.env.APIFY_TOKEN?.trim();
    if (!token) throw new Error('Set APIFY_TOKEN in the process environment.');

    if (mode === 'collect') {
      if (targets.length !== 1 || !/^[a-z0-9]+$/i.test(targets[0])) throw new Error('Provide an Apify run ID.');
      runId = targets[0];
    } else {
      const input = buildInput(mode, targets, values);
      const maxCharge = Number(values['max-charge'] ?? '0.25');
      if (!Number.isFinite(maxCharge) || maxCharge <= 0) throw new Error('--max-charge must be positive.');
      const params = new URLSearchParams({ maxTotalChargeUsd: maxCharge, timeout: 300, restartOnError: false });
      let run;
      try {
        ({ data: run } = await request('/actors/' + ACTOR_ID + '/runs?' + params, token, input));
      } catch (error) {
        throw new Error(error.message + '. Check Apify run history before retrying the start request.');
      }
      if (!/^[a-z0-9]+$/i.test(run?.id ?? '')) throw new Error('Apify did not return a valid run ID. Check run history.');
      runId = run.id;
    }

    console.error('Apify run ID: ' + runId);
    const run = await waitForRun(runId, token);
    const rows = await getDataset(run.defaultDatasetId, token);
    const data = {
      source: 'apify',
      actorId: ACTOR_ID,
      runId,
      datasetId: run.defaultDatasetId,
      runStatusMessage: run.statusMessage ?? null,
      ...formatDataset(rows),
    };
    console.log(JSON.stringify({ ok: true, data }, null, 2));
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: { message: error.message, ...(runId && { runId }) } }));
    process.exitCode = 1;
  }
}

await main();
