# Reddit Product Research

Turn Reddit posts and comments into practical product opportunity insights, especially for Amazon product research.

This Codex skill collects public Reddit posts and comments through Apify and validates Amazon opportunities through Xiyou Insights (西柚洞察) MCP. It turns user pain points and counterevidence into product directions and a validation plan.

## What Is Included

- `SKILL.md` - Codex skill instructions for Reddit product research.
- `scripts/reddit-apify.mjs` - Automatic Reddit collection using the Apify Reddit Scraper.
- `scripts/reddit-readonly.mjs` - A read-only CLI for public Reddit JSON endpoints.
- `agents/openai.yaml` - Agent metadata for Codex/OpenAI skill usage.

## Requirements

- Node.js 18 or newer. The Apify CLI requires Node.js 18.3 or newer.
- For Apify collection, set `APIFY_TOKEN` in the process environment and allow network access to `api.apify.com`.
- For Amazon validation, connect Xiyou Insights MCP in Codex.
- For direct JSON collection, allow network access to `reddit.com`.
- No Reddit login, cookies, posting, voting, or moderation access is required.

## Automatic Apify Collection

The skill uses [Automation Lab's Reddit Scraper](https://apify.com/automation-lab/reddit-scraper/input-schema) by default for fresh data. It first collects candidate posts and then fetches comments for selected threads. If `APIFY_TOKEN` is missing, the skill guides you through [Apify token setup](https://console.apify.com/settings/integrations) and waits for you to finish. The browser JSON workflow is available when you explicitly choose manual collection.

```bash
npm run apify -- search CampingGear "camping storage" "gear organization" --limit 10
npm run apify -- posts CampingGear --sort top --time month --limit 10
npm run apify -- thread "<reddit-post-url-1>" "<reddit-post-url-2>" --commentLimit 60 --depth 6
npm run apify -- collect "<run-id>"
```

Use `search all` for an unscoped Reddit search. Pass several queries as separate quoted arguments. The post limit applies to each source or query. `--max-charge` sets the USD cap for an individual Actor run and defaults to `0.25`. The `collect` command resumes an existing run without starting a new one.

The CLI writes JSON to standard output and prints the Apify run ID to standard error. Successful output includes the dataset ID, post and comment rows, and observed comment counts by post. The Actor only returns available comments. Use the run status message and row warnings when interpreting missing data or counts. Keep Reddit permalinks with any evidence cited.

## Amazon Validation With Xiyou Insights MCP

In Codex Desktop, add Xiyou as a Streamable HTTP MCP server. Use the public server URL `https://mcp.xydc.com/mcp` and complete OAuth when offered, or use the local connection steps in the [Xiyou Codex Desktop guide](https://platform.xydc.com/docs/mcp-access/codex).

In Codex CLI, register the server and confirm it is listed.

```bash
codex mcp add xydc-mcp --url https://mcp.xydc.com/mcp
codex mcp list
```

If authorization is still needed, run `codex mcp login xydc-mcp`. Keep credentials and token-bearing URLs in your local client. [Xiyou MCP access guide](https://platform.xydc.com/docs/mcp-access)

If Xiyou is unavailable when the skill reaches the Amazon stage, it will guide you through configuration and keep your Reddit results for resuming. Choose public listing validation explicitly if you prefer to skip Xiyou. The skill uses observable product-page and review evidence on that path and marks unavailable metrics as `待验证`.

## Direct Reddit CLI

Use this helper when explicitly choosing direct Reddit JSON collection. Run it with Node:

```bash
node scripts/reddit-readonly.mjs search all "kitchen organizer" --limit 10
node scripts/reddit-readonly.mjs posts CampingGear --sort top --time year --limit 10
node scripts/reddit-readonly.mjs thread "https://www.reddit.com/r/CampingGear/comments/example/" --commentLimit 50 --depth 6
```

Or use the npm script aliases:

```bash
npm run reddit -- search all "kitchen organizer" --limit 10
npm run reddit -- thread "<post_id_or_reddit_url>" --commentLimit 50 --depth 6
```

The CLI prints JSON:

- Success: `{ "ok": true, "data": ... }`
- Failure: `{ "ok": false, "error": ... }`

## CLI Commands

```text
posts <subreddit> [--sort hot|new|top|controversial|rising] [--time day|week|month|year|all] [--limit N]
search <subreddit|all> <query> [--sort relevance|top|new|comments] [--time all|day|week|month|year] [--limit N]
comments <post_id|url> [--limit N] [--depth N] [--includeDeleted true|false] [--maxChars N]
recent-comments <subreddit> [--limit N] [--maxChars N]
thread <post_id|url> [--commentLimit N] [--depth N] [--includeDeleted true|false] [--maxChars N]
find --subreddits "a,b" [--query "..."] [--include "k1,k2"] [--exclude "k3"] [--maxResults N]
```

If your network requires a proxy, pass your own proxy URL:

```bash
node scripts/reddit-readonly.mjs search all "camping storage" --limit 10 --proxy <proxy-url>
```

## Research Workflow

1. Define the product category, target user, market, subreddit candidates, and English keywords.
2. Use Apify to collect and rank relevant posts. Select three to five high-value threads, collect their comments, and check coverage.
3. Summarize user pain points, buying intent, exact user language, product hypotheses, and counterevidence.
4. Validate shortlisted directions with Xiyou MCP. Batch keyword and ASIN lookups, compare offers with the Reddit evidence, and report the Credits used when available.
5. Deliver **用户痛点**, **产品机会**, **值得开发的方向**, and **Amazon 验证表**, in that order.

The skill instructions in `SKILL.md` describe the full Chinese-language analysis format and evidence rules.

## Safety And Scope

This project is read-only. It does not log in to Reddit, post, reply, vote, moderate, scrape private data, or request Reddit credentials.

Use Reddit as qualitative evidence, not final market proof. Validate promising ideas with Amazon keyword research, competitor reviews, pricing, compliance checks, and small product tests.

## License

MIT
