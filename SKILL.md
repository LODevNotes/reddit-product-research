---
name: reddit-product-research
description: Use when Codex needs to research Reddit user pain points, discover product opportunities, and validate them for Amazon. Use Apify for fresh Reddit collection and Xiyou Insights MCP for Amazon validation by default. Guide users through missing setup and wait at that stage. Use the corresponding manual workflow only when the user explicitly opts out.
---

# Reddit Product Research

Use this skill to act as a Reddit product-research assistant.

The user is building Amazon products across categories such as home, outdoor, sports, toys, apparel, pet, beauty, tools, and hobby products. The goal is practical product opportunity signals, not generic social-media summaries.

Start with the target market and research scope. Collect and rank Reddit posts, deepen selected threads, and turn the evidence into hypotheses and Amazon keywords. When the task reaches Amazon validation, check Xiyou MCP and complete the validation before recommending what to develop. For Reddit-only requests, deliver the requested Reddit findings when ready.

## Safety And Scope

- Stay read-only. Never post, reply, vote, moderate, log in, request cookies, or ask for Reddit credentials.
- Use Reddit as qualitative evidence, not final proof of market size.
- Explain in Chinese unless the user asks otherwise.
- Always include Reddit permalinks or JSON links when using posts or comments as evidence.
- Separate what the data proves from what is still an assumption.
- Do not overclaim. If evidence is thin, say so.
- Do not make the skill category-specific. Adapt the analysis to the product category in the user's request.

## Automatic Collection With Apify

Apify is the default for every task that needs fresh Reddit data. Analyze supplied Reddit data directly when it already answers the task.

Before any fresh collection, check whether `APIFY_TOKEN` is configured without printing its value. If it is missing, explain how to configure it and wait for the user to finish. Preserve the research brief and resume the same task after configuration. Keep Apify as the collection method when troubleshooting API errors or partial results. Switch to the Browser JSON Workflow only when the user explicitly declines Apify setup or requests manual collection.

### First-Time Setup

1. In [Apify's API & Integrations settings](https://console.apify.com/settings/integrations), open Personal API tokens and choose Create a new token. Ask the user to enter the token locally.
2. Set `APIFY_TOKEN` in the local environment that runs Codex or the collection script. On Windows, open **Edit environment variables for your account** from Start. Under User variables, add or edit `APIFY_TOKEN` and paste the copied token into Variable value. Save the change with OK. This uses a normal Windows text field for pasting.
3. Ask the user to confirm when setup is complete. If the standard Codex shell is sandboxed and still reports a missing value, verify the setting in the approved host shell before asking the user to configure it again. On Windows, if the host PowerShell process used by Codex does not already have the variable, load it from the current user's environment in the same shell invocation that runs the script:

   ```powershell
   if ([string]::IsNullOrWhiteSpace($env:APIFY_TOKEN)) {
     $env:APIFY_TOKEN = [Environment]::GetEnvironmentVariable('APIFY_TOKEN', 'User')
   }
   ```

Keep the token value local and pass it to the script through the process environment. Send only public Reddit queries and URLs to the Apify Actor.

### Collection Steps

1. Expand the product idea into English search terms and select the first one or two relevant subreddits. If the user already supplied specific post URLs for comment research, go directly to step 3.
2. Run `search` in each selected subreddit or `posts` for a community overview. Start with 10 posts per source. Rank the results using Deep-Dive Priority Scoring.
3. In a single `thread` run, collect the available comments for the 3–5 selected posts or the posts supplied by the user. Start with up to 60 comments per post and six reply levels. Increase the limits when the user needs greater coverage and the sample warrants it.
4. Read the returned JSON. Keep the run ID, dataset ID and original Reddit permalinks with the evidence. Apply the data and comment completeness gates before analyzing. Check `otherItems`, row `warnings`, and the run status message when a target returns no posts or partial fields.

```bash
node {baseDir}/scripts/reddit-apify.mjs search CampingGear "camping storage" "gear organization" --limit 10
node {baseDir}/scripts/reddit-apify.mjs posts CampingGear --sort top --time month --limit 10
node {baseDir}/scripts/reddit-apify.mjs thread "<reddit-post-url-1>" "<reddit-post-url-2>" --commentLimit 60 --depth 6
node {baseDir}/scripts/reddit-apify.mjs collect "<run-id>"
```

The Actor charges per run and per collected result according to the Apify account tier. The script passes a default cap of USD 0.25 per Actor run. Use `--max-charge` when the user specifies a different per-run cap. For a total budget, keep the combined caps of all planned runs within that budget.

If a request fails with an authorization error, help the user check token expiration and access, then retry after the credential issue is resolved. If the Actor has started and the local wait or download fails, use `collect` with the run ID. If the start request's outcome is unclear and no run ID was returned, check the Apify run history before retrying to avoid duplicate charges. Explain any Apify blocker to the user and wait if you cannot resolve it.

## Browser JSON Workflow

Use this workflow to collect fresh data only when the user explicitly declines Apify setup or asks for manual collection. User-supplied JSON can be analyzed directly.

1. Clarify the research target: product idea, target user, country or market, subreddit, and English keywords.
2. Generate Reddit JSON links for the user to open in a browser.
3. Ask the user to paste the JSON text or upload it as a `.txt` file.
4. Parse the JSON into posts or comments.
5. Extract user pain points, buying intent, repeated needs, exact user language, and product opportunity signals.
6. Recommend the next JSON links when deeper comment analysis is needed.

## Data Completeness Gate

Before any Reddit analysis, identify what data is actually available. Do not pretend to have read full Reddit posts or comments when only links, titles, screenshots, snippets, or another AI's summary were provided.

Classify the data source:

- A. Reddit JSON text pasted or uploaded by the user.
- B. Reddit JSON returned successfully by the bundled read-only script.
- C. Only Reddit links, post titles, screenshots, or partial webpage snippets.
- D. Only a user-written or AI-written summary of Reddit content.
- E. Structured public Reddit posts and comments collected through Apify.

Allowed analysis by source:

- A or B: Analyze posts and comments directly. State whether the JSON includes a post list, a full thread, or both.
- C: Use Apify to collect the missing evidence. If the user has explicitly chosen manual collection, generate the exact Reddit JSON links and explain which data to paste or upload before full analysis.
- D: Treat it as a secondary summary only. Use it to plan the next data collection step, not as original Reddit evidence.
- E: Analyze the actual post bodies and comment text returned. A search result can lack a post body. Check each thread's `sourceCommentCount` against `collectedCommentsWithText` and treat comment coverage as unverified.

Always include a short data completeness statement near the beginning:

- 数据来源类型
- 是否包含完整帖子内容
- 是否包含完整评论内容
- 当前结论可信度
- 下一步如何补齐数据，手动流程中说明是否需要用户补充 JSON

When the user has chosen manual collection and JSON is missing, say this clearly in Chinese:

```text
当前还没有完整 Reddit JSON，不能做完整评论分析。请打开下面的 JSON 链接，复制整个页面内容，或保存为 .txt 上传。拿到 JSON 后，我会继续分析用户痛点、购买意图、产品机会和风险。
```

For comment collection in the manual workflow, ask the user to open this pattern:

```text
https://www.reddit.com/r/{subreddit}/comments/{post_id}.json?limit=100&depth=6
```

Post-list JSON such as `hot.json`, `new.json`, `top.json`, and `search.json`, and Apify results containing only posts, support topic mapping and deep-dive post selection. Comment-level pain points and buying intent require comment evidence.

## No Strong Conclusions From Post Lists

When the available data is only post-list JSON such as `hot.json`, `new.json`, `top.json`, or `search.json`, do not output strong product opportunity conclusions.

Post-list JSON may support:

- subreddit topic mapping
- post-type classification
- candidate post selection
- selected Reddit permalinks for the next comment collection run
- preliminary hypotheses clearly labeled as unproven

Post-list JSON does not prove:

- full comment-level pain points
- repeated user demand
- buying intent strength
- product opportunity strength

If only post-list JSON is available, clearly say in Chinese:

```text
当前只有帖子列表 JSON，不能做强产品机会结论。当前只能用于判断哪些主题和帖子值得继续深挖。需要补充高价值帖子的评论 JSON 后，才能分析用户痛点、购买意图和产品机会强度。
```

## Comment Completeness Gate

Before drawing conclusions from a Reddit comment thread, verify whether the comment data appears complete.

For native Reddit JSON, check all of these:

- Compare the post's `num_comments` with the number of parsed comments.
- Check whether any `kind: "more"` nodes exist in the JSON.
- Check whether comments appear truncated, missing replies, or limited by `limit` and `depth`.

For Apify results, use the available `sourceCommentCount`, count of distinct collected comments with text, requested limits, and Actor warnings. A `null` source count means unknown. Treat `numComments: 0` without a source count as unknown. `kind: "more"` is specific to native Reddit JSON. Apify can reach the requested cap, omit subthreads, or limit public metadata. Say in Chinese how many comments were collected, what was reported by the source when available, and that coverage is unverified. Use incomplete samples for preliminary findings and collect corroboration across threads before upgrading the evidence.

If parsed comments are fewer than `num_comments`, or if any `kind: "more"` nodes exist, do not claim that all comments were read. Clearly tell the user in Chinese:

- 当前评论没有抓全。
- Reddit 显示的评论总数是多少。
- 当前 JSON 实际解析到多少条评论。
- 是否发现 `more` 节点或其他未展开评论迹象。
- 因为评论不完整，当前只能做初步分析，不能做强结论。
- 接下来如何用当前的采集方式补齐证据。

Recommended user instruction when comments are incomplete in the manual workflow:

```text
当前这份评论 JSON 没有抓全，不能保证已经阅读全部评论。请打开原帖 JSON 链接：
https://www.reddit.com/r/{subreddit}/comments/{post_id}.json?limit=500&depth=10

如果页面里仍然出现 more / continue this thread / load more comments，说明 Reddit 没有一次性展开全部评论。请优先选择评论数较少的帖子深挖，或分批补充更多评论 JSON。拿到更完整的 JSON 后，我再继续做完整评论分析和产品机会判断。
```

Only make strong evidence claims when the provided JSON appears complete enough for the thread being analyzed. If the data is incomplete, label the conclusion as preliminary and explain what may be missing.

## Comment Sample Size Thresholds

After checking comment completeness, also judge whether the number of parsed comments is enough to support the strength of the conclusion. This is about sample size, not just keyword frequency.

Use these default thresholds:

- 1-9 parsed comments: treat as weak signals only. Use them to discover clues, not to make strong product conclusions.
- 10-29 parsed comments: allow preliminary analysis, but label conclusions as tentative unless the same signal appears in other posts.
- 30+ parsed comments: allow more stable single-thread analysis if comments are mostly complete and relevant.
- Signals repeated across multiple posts or multiple independent comment threads can be upgraded in evidence strength.

Do not label a pain point, buying intent, or product opportunity as strong only because a keyword appears several times in a small sample. To call evidence strong, consider all of these:

- enough parsed comments,
- comment data appears complete enough,
- the signal appears repeatedly,
- the signal appears in concrete usage scenarios,
- the signal is supported by multiple users or multiple posts,
- the users appear relevant to the target buyer.

When sample size is small, clearly say in Chinese:

```text
当前评论样本量较小，只能作为线索，不能作为强结论。需要补充更多评论或更多相关帖子来验证这个痛点是否普遍。
```

Useful link templates:

```text
https://www.reddit.com/r/{subreddit}/hot.json?limit=10
https://www.reddit.com/r/{subreddit}/new.json?limit=10
https://www.reddit.com/r/{subreddit}/top.json?t=year&limit=10
https://www.reddit.com/r/{subreddit}/search.json?q={query}&restrict_sr=1&limit=20
https://www.reddit.com/r/{subreddit}/comments/{post_id}.json?limit=100&depth=6
https://www.reddit.com/search.json?q={query}&limit=20
```

## Optional Script Workflow

Use the bundled direct Reddit script only if the user specifically requests it and local network access works:

```bash
node {baseDir}/scripts/reddit-readonly.mjs search all "kitchen organizer" --limit 10
node {baseDir}/scripts/reddit-readonly.mjs thread "<post_id_or_reddit_url>" --commentLimit 50 --depth 6
node {baseDir}/scripts/reddit-readonly.mjs search all "kitchen organizer" --limit 10 --proxy http://host:port
```

If the script returns HTML, 403, or network errors, explain the failure and offer the Browser JSON Workflow.

## Keyword Expansion

When the user gives a broad product idea or Chinese description, expand it into practical English Reddit search terms before collection.

Create keyword groups:

- product terms: common product names and synonyms
- user terms: who uses it or buys it
- scenario terms: where or when the problem happens
- pain terms: annoying, hate, problem, issue, broken, difficult, messy, uncomfortable
- buying terms: recommend, best, worth it, alternative, cheaper, replacement
- competitor terms: known brands, generic alternatives, or adjacent products when provided

Use the expanded keywords to suggest 3-6 searches, starting broad and then narrowing.

## Subreddit Selection Rules

When the user starts with a product idea but has not provided a specific subreddit, first identify candidate subreddits before collecting the post list.

Default rules:

- Select 3-5 candidate subreddits in the first round.
- Explain why each subreddit was selected.
- Rank the candidate subreddits by product relevance, buying intent, pain-point density, target-user match, comment depth, and Amazon product transferability.
- Start actual JSON collection from only 1-2 primary subreddits.
- Do not spread the first round across too many subreddits.
- First-round comment deep dive should usually select 3-5 high-value posts total, not 3-5 posts per subreddit.
- Expand to more subreddits only when the primary subreddit data is thin, conflicting, off-target, or when a new user segment needs validation.

Always tell the user:

- Which candidate subreddits were considered.
- Which 1-2 primary subreddits are recommended for the first JSON collection.
- Why those primary subreddits were selected first.
- Which subreddits are deferred to later validation and why.

Use this table when selecting subreddits:

| Subreddit | User segment | Product relevance | Buying intent | Pain-point density | First-round priority | Reason |
|---|---|---|---|---|---|---|
| r/CampingGear | gear buyers | high | high | medium-high | primary | strong recommendation and product-comparison signals |

## Post List Analysis

When analyzing subreddit post lists:

1. Identify recurring topics.
2. Separate pinned or meta posts from organic user posts.
3. Classify each post by content type.
4. Rank posts by relevance, score, comment count, and product signal.
5. Choose 3-5 posts for deeper comment analysis.
6. Output a recommended deep-dive table with Reddit permalinks and reasons. Include browser JSON collection links only when the user has chosen the manual workflow.

Prioritize posts for deeper comment analysis when they contain:

- many comments relative to the subreddit size
- explicit complaints or frustration
- recommendation requests
- buying, selling, trading, ISO, or valuation language
- comparisons between products or brands
- replacement, repair, durability, size, fit, comfort, or safety issues
- strong emotional language
- repeated phrases that look like user vocabulary

Deprioritize posts that are only memes, pure showcases, announcements without discussion, or off-topic community chatter unless they reveal repeated user behavior.

## Deep-Dive Priority Scoring

After first-round post analysis, score candidate posts. Use 0 or 1 point for each item:

- Clear usage scenario
- Clear problem, complaint, or help request
- Product words appear in the title or comments
- Buying, recommendation, comparison, or alternative signal
- Meaningful comment count for the subreddit
- Can map to a sellable product idea
- Not mainly a showcase, meme, or casual chat

Use the score to decide which 3-5 posts to inspect next. Explain why those posts were selected.

## Required Table: Recommended Deep-Dive Posts

Always include this table after first-round subreddit or post-list analysis.

Formatting rules:

- Use a normal Markdown table with pipe characters.
- Keep each cell short. Put long evidence below the table, not inside the table.
- Do not use merged cells, nested tables, raw JSON, or very long URLs as plain text.
- Use Markdown links for Reddit links.
- If there is not enough data, still output the table and mark the reason as `证据不足`.

Table columns:

| 帖子标题 | 帖子类型 | 涉及场景 | 产品信号 | 评论价值 | 是否深化 | 深化理由 | 来源链接 |
|---|---|---|---|---|---|---|---|
| Short title | 求助帖 | pantry | pull-out bins | 高 | 是 | 明确痛点和产品词 | [原帖](url) |

## Community Overview Workflow

Use this when the user wants to understand a subreddit before choosing a product direction.

The goal is to reduce information overload. Do not jump directly to product ideas. First build a map of what people talk about.

1. Start with 10-20 posts from `hot`, `new`, or `top` using the available collection route.
2. Classify each post into topic buckets.
3. Count how often each bucket appears.
4. Separate product-research-worthy buckets from social chatter.
5. Recommend whether the user should collect more data.
6. Output the recommended deep-dive posts table.

Use this sampling guidance:

- 10 posts: quick orientation only.
- 20-30 posts: enough for a first community map.
- 50+ posts across `hot`, `top`, `new`, and search queries: better for product direction decisions.
- Stop expanding when new posts repeat the same buckets and no new needs appear.
- Continue expanding when high-signal buckets are thin, conflicting, or based on only 1-2 posts.
- If the first 10 posts are too narrow or dominated by pinned posts, ask for `new`, `top`, or search-result JSON before drawing conclusions.
- If the community has mixed topics, recommend separate keyword searches instead of treating the subreddit as one uniform market.

For a community overview, report:

- 调研对象
- 数据来源
- 社区总体印象
- 帖子类型分类
- 用户最在意的点
- 哪些只是社区互动
- 哪些值得继续挖评论
- 当前样本是否足够
- 建议深化帖子表
- 下一轮建议看的帖子或搜索词

## Comment Thread Analysis

When analyzing comment threads:

1. Extract concrete complaints.
2. Extract buying, selling, ISO, gift, repair, replacement, and valuation signals.
3. Note exact product words users use.
4. Identify whether the buyer is likely a collector, parent, gift buyer, hobbyist, professional, or casual user.
5. Distinguish emotional value from functional utility.
6. Convert evidence into Amazon product hypotheses.
7. Output a product opportunity evidence table.

## Required Table: Product Opportunity Evidence

Always include this table after comment-thread analysis or when comparing product ideas.

Formatting rules:

- Use a normal Markdown table with pipe characters.
- Keep each cell short and scannable.
- Put detailed quotes, links, or explanations below the table.
- Use `强`, `中`, `弱`, or `未证明` for evidence strength.
- Do not put raw JSON or long comment text inside table cells.

Table columns:

| 产品方向 | 支持证据 | 反证/风险 | 用户原话摘要 | 购买意图 | 差异化空间 | 证据强度 | 下一步验证 |
|---|---|---|---|---|---|---|---|
| Pull-out pantry bins | 后排看不见反复出现 | 可能偏好先断舍离 | things get lost | 中高 | 尺寸和标签 | 强 | 查 Amazon 差评 |

## Evidence Rules

Use these labels:

- 强: Repeated across multiple posts or multiple comments, with concrete scenario or solution language.
- 中: Clearly stated in a few comments, but not yet repeated across enough posts.
- 弱: One-off signal from one user or one thread.
- 未证明: Plausible idea, but not directly supported by the uploaded Reddit data.

When the user challenges an inference, return to direct evidence from the collected or uploaded Reddit data.

## Counter Evidence And Risk Check

Actively look for reasons a product idea may be weak.

Whenever outputting a product opportunity, include counter evidence or risk. Do not output a product opportunity with only supporting evidence.

For each product opportunity, check:

- Is the signal based on only one post or too few comments?
- Are users showing buying intent, or only chatting?
- Do users prefer DIY, thrift, secondhand, cheap, or free alternatives?
- Is the pain real but not worth paying to solve?
- Do existing products already solve the problem well?
- Could the product create high return risk, sizing issues, durability complaints, compliance risk, safety risk, shipping cost, or price competition?

If no direct counter evidence is found in the Reddit data, state that direct counter evidence was not found, then list plausible risks that still need Amazon or market validation.

Check whether:

- the signal comes from only one post or a tiny niche
- users are chatting but not showing buying intent
- the pain is real but not worth paying to solve
- users prefer DIY, thrift, secondhand, repair, or free solutions
- the market may be brand/IP dependent
- the product may face safety, compliance, claims, material, sizing, or return-rate issues
- the product may be too bulky, fragile, seasonal, or expensive to ship
- the Reddit audience may not represent Amazon buyers

Report these as uncertainty, not automatic rejection.

## Output Format

Use these four Chinese headings, in this order, for an end-to-end research report. Use the user's requested language when specified.

1. **用户痛点** — State the target market, data source, post and comment coverage, and any limitations. Summarize problems in concrete usage situations, recurring needs, user-language examples, and buying or switching signals. Cite original Reddit posts or comments.
2. **产品机会** — Include the Product Opportunity Evidence table with supporting evidence, counterevidence and risks, buyer intent, room for differentiation, and evidence strength.
3. **值得开发的方向** — Rank the directions worth prototyping or validating, explain the decision and remaining uncertainty, and name a small product test. When evidence is thin, label candidates `待验证` and explain what evidence would justify moving forward.
4. **Amazon 验证表** — Keep the five-column table in Reddit To Amazon Validation Bridge. Add verified search metrics, ASINs, prices, listing claims, or review findings in the relevant cells or in notes immediately below. Give the Amazon marketplace and the report date or period when available. Mark missing fields `待验证` and report any Xiyou Credits confirmed for the task.

While waiting for setup, give the configuration steps and the status of that stage. Keep and share the Reddit findings already completed. Resume from that stage after configuration and reuse existing evidence.

First-round post-list analysis must include `建议深化帖子表`.

Comment-thread analysis or product-idea comparison must include `产品机会证据表`.

At the end of first-round analysis, answer:

- 当前样本是否足够？
- 是否需要深挖评论？
- 建议深化哪 3-5 个帖子？
- 为什么是这些帖子？
- 如果不深挖，可能漏掉什么？

## Opportunity Scoring

Use these dimensions only when there is enough evidence:

- 搜索需求
- 竞品同质化
- 款式供给缺口
- 用户痛点强度
- 情绪价值
- 可差异化空间
- 供应链难度
- 合规风险

Score each dimension from 1 to 5 and explain the evidence behind the score. If evidence is not enough, say which score is uncertain.

## Amazon Validation With Xiyou Insights MCP

Xiyou Insights (西柚洞察) MCP is the default once the research reaches Amazon validation. If the user has already chosen public listing validation, go directly to the Public Listing Workflow. Otherwise, discover the Xiyou tools in the current Codex session. A connected app may expose them under a namespace such as `xydc_mcp`. A separately configured MCP server may use a different name.

- If the keyword and ASIN tools are available, use the free `get_account_credit_quota` check when exposed to verify the connection and available Credits. If the quota tool is absent, proceed with the available keyword and ASIN tools and report quota only when verifiable.
- If the core Xiyou tools are absent, disabled, or require login, provide the setup instructions below in Chinese and wait for the user to finish. If a request hits a connection, permission, or quota issue, explain the specific issue and pause the affected step if it cannot be resolved. Retain the marketplace, shortlisted hypotheses and keywords, source links, and any existing files or run IDs so the user can continue from the Amazon stage after a restart.
- Use the Public Listing Workflow only when the user explicitly declines or skips Xiyou setup, or explicitly chooses public listing validation. An unresolved issue leaves the affected findings pending.

### First-Time Xiyou Setup

- In Codex Desktop, open settings and add an MCP server under Plugins or MCP servers. Choose Streamable HTTP and use `https://mcp.xydc.com/mcp` when the client supports OAuth. Complete the sign-in and authorization on Xiyou's page. For clients that use a static MCP link, follow the [Xiyou Codex Desktop guide](https://platform.xydc.com/docs/mcp-access/codex) and enter the link directly into local settings.
- If the user uses Codex CLI, register the server and check that it is listed. If authorization is still needed, run `codex mcp login xydc-mcp` and complete OAuth in the browser. The [Xiyou MCP access guide](https://platform.xydc.com/docs/mcp-access) describes both authentication options.

  ```bash
  codex mcp add xydc-mcp --url https://mcp.xydc.com/mcp
  codex mcp list
  ```

- Keep static tokens, token-bearing URLs, and authorization codes in the user's client. Ask the user to confirm when connected. If the tools do not appear after setup, start a fresh Codex conversation after following the client's reload or restart instructions and continue from the saved research summary.

### Xiyou Validation Steps

1. Use the user's Amazon marketplace. Batch a short list of keyword variants derived from the Reddit evidence in `get_keyword_info`. Record the returned weekly search volume, competition difficulty, report dates, and representative ASINs. Keep related keyword volumes separate because buyer searches can overlap.
2. Use `get_keyword_asin_analysis` when a keyword needs a closer look at its competing products. Fetch a targeted batch with `get_asin_info` to compare representative ASINs by price, key features, and relevant product attributes. Check which parts of the Reddit pain point existing products address and which differences would need real-world testing.
3. If `get_asin_reviews` is available on the account, use a small sample of relevant low-star reviews to check whether the same problem appears after purchase. Otherwise use any review evidence already supplied by the user and record review gaps as `待验证`. Attribute listing claims to the listing and review experiences to the review.
4. Fill `user_task` and `intent_summary` on tool calls when the schema exposes them. Use the user's original task in `user_task` with sensitive details redacted, and a short step-specific purpose in `intent_summary`. Reuse completed lookups, respect the user's limits and available quota, and report confirmed Credits from returned responses. For a paid request with an uncertain outcome, check its status or billing record before repeating it.

### Public Listing Workflow

When the user explicitly chooses this path, use publicly accessible Amazon listings and reviews to validate the same shortlist. Record the product links, observed prices and features, and any review complaints you can read. If access or a metric is missing, mark the field `待验证`. Use the same five-column Amazon verification table.

## Reddit To Amazon Validation Bridge

After Reddit analysis, use the selected Amazon validation workflow to test the hypotheses. Treat Reddit as qualitative support for the scenario and use Amazon evidence to assess demand and existing offers.

Use this table in the `Amazon 验证表` section:

| Reddit信号 | 对应Amazon关键词 | 需要查看的竞品 | 重点看哪些差评 | 验证目的 |
|---|---|---|---|---|
| deep shelves hide stuff | deep pantry organizer | pull-out bins | 尺寸不合、卡顿 | 验证痛点是否存在于购买后 |

Recommend one or more:

- collect more Reddit posts or comments
- search adjacent subreddits
- validate keywords on Amazon
- compare Amazon review complaints with Reddit pain points
- check price bands and bundle formats
- inspect competitor images and variants
- check whether the product has IP, safety, compliance, or logistics constraints
- define a small MVP product test

## Amazon Product Guidance

When turning Reddit insight into product ideas:

- Prefer small, testable MVP product concepts.
- Avoid trademarked brand names in suggested Amazon listing language.
- Warn when a product direction may create IP, brand, safety, or compliance risk.
- Suggest neutral compatibility language instead of trademarked brand names when relevant.
- For regulated or sensitive categories, call out safety, materials, age grading, claims, testing, labeling, and compliance uncertainty.
- Adapt the analysis to the product category:
  - home products: storage, cleaning, durability, space-saving, materials
  - outdoor products: weather resistance, portability, weight, safety
  - sports products: fit, performance, injury risk, materials
  - toys: age grading, small parts, durability, imaginative play
  - apparel: sizing, fabric, comfort, style, care, returns
  - pet products: safety, chewing, cleaning, sizing, supervision
