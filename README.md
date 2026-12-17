# Reddit 亚马逊选品助手

从 Reddit 帖子和评论里找出用户反复遇到的麻烦，再到 Amazon 查看现有商品解决了多少、还缺什么。这个 Codex Skill 会把证据、反例和下一步测试建议整理成一份中文选品报告。

[安装与更新](#04-安装与更新) · [配置 Apify](#05-配置-apify) · [连接西柚 MCP](#06-连接西柚-mcp) · [复制调研指令](#07-开始第一次调研) · [费用](#08-费用与预算) · [排查问题](#09-常见问题)

## 01 这个 Skill 能帮你做什么

假设你想做厨房收纳用品，却还没想好具体做什么。装好 Skill 后，可以直接对 Codex 说下面这句话。

> 我想做美国站的厨房收纳用品。帮我看看小户型用户平时取东西有什么不方便，哪些问题值得做个样品试试。

Codex 会帮你选社区、找英文搜索词、读讨论，再查亚马逊上的竞品。你可以从一个大类开始，也可以直接给它几条公开的 Reddit 帖子链接。

第一次使用时，**缺哪项配置，Codex 就在哪一步给出教程，等你配好再继续**。采集 Reddit 默认用 Apify，验证 Amazon 市场默认用西柚洞察 MCP。两个服务分别计费，开始前可以先[设定预算](#08-费用与预算)。

## 02 八个流程节点

| 流程节点 | 你会拿到什么 |
| --- | --- |
| **1. 明确调研目标** | Amazon 站点、品类、目标人群、使用场景和英文搜索词。 |
| **2. 检查 Apify** | 确认能否读取 `APIFY_TOKEN`。缺少配置时给出步骤，保留调研目标。 |
| **3. 搜帖和筛选** | 社区选择理由、候选帖和「建议深化帖子表」，通常选出 3–5 篇值得细读的帖子。 |
| **4. 深挖评论** | 帖子正文、实际取得的评论、原帖链接和样本覆盖说明。 |
| **5. 提炼产品机会** | 「产品机会证据表」，列出痛点、购买意愿、替代办法、反例和待查的 Amazon 关键词。 |
| **6. 检查西柚 MCP** | 检查工具是否可用，有条件时核对剩余积分。需要配置时保留 Reddit 成果，配好后接着验证。 |
| **7. 验证 Amazon 市场** | 对照关键词周搜索量、竞争难度、代表商品编号（ASIN）、价格、卖点和可查到的差评，标明数据周期和缺口。 |
| **8. 汇总选品报告** | 给出优先验证和暂缓的方向、判断依据、证据链接与小样测试建议。 |

## 03 最终报告长什么样

下面用一个**虚构的厨房收纳案例**展示四个板块。示例只演示判断方法，所有市场数据均待查询。

### 用户痛点

深柜后排的调料瓶看不见，拿一瓶要先搬开前面几瓶。有人用浅托盘把整排调料一起拉出来，已经解决了大半问题。

### 产品机会

| 可能的改进 | 支持线索 | 反例和风险 | 还要确认什么 |
| --- | --- | --- | --- |
| 免打孔的窄款抽拉架 | 深柜后排难取，租房用户不方便打孔 | 普通托盘便宜，也能整排拉出 | 满载时能否单手拉出且不倾倒？用户愿意为此多付多少钱？ |

### 值得开发的方向

优先比较普通托盘和带限位的抽拉样件。放入同样多的调料瓶，记录取出最后一瓶需要挪动几件物品，以及拉到最外侧时瓶子会不会倒。若普通托盘表现相近，先暂缓开模。

### Amazon 验证表

| Reddit信号 | 对应Amazon关键词 | 需要查看的竞品 | 重点看哪些差评 | 验证目的 |
| --- | --- | --- | --- | --- |
| 深柜后排难取 | `pull out spice rack` | 免打孔抽拉架、普通托盘 | 卡顿、倾倒、柜门关不上 | 验证现有方案还有哪些使用限制 |

正式报告会附上能核对的来源。只有帖子标题时，先筛选线索。缺少评论、销量或其他市场指标时，相关判断标为 **待验证**。讨论热度不能直接换算成销量。

## 04 安装与更新

### 新用户安装

1. 打开 Codex。自动采集还需要 [Node.js](https://nodejs.org/en/download)，建议安装官网标注 **LTS** 的版本。已有 Node.js 的用户可以让 Codex 运行 `node --version`，Apify 脚本要求 18.3 或更高版本。
2. 把下面整段复制到 Codex 对话框。仓库根目录就是 Skill，需要一起安装里面的脚本。

```text
请用 $skill-installer 从 https://github.com/LODevNotes/reddit-product-research 安装 Skill。
使用 main 分支的仓库根目录，安装名称为 reddit-product-research。
如果已有同名安装，先告诉我位置，保留已有文件。安装后只做本地检查，不调用付费服务。
```

3. 新开对话，输入 `$reddit-product-research`，从候选列表选中它。没有出现时，完全退出并重新打开 Codex。
4. 发送下方指令。能找到采集脚本，且默认流程是 **Apify → 西柚 MCP**，说明新版 Skill 已被识别。

```text
请检查 $reddit-product-research 的安装。确认 Node.js 版本、scripts/reddit-apify.mjs 是否存在，
并告诉我它默认怎样采集 Reddit 和验证 Amazon。只检查本地文件，不联网，不读取密钥。
```

<details>
<summary>手动安装（下载 ZIP）</summary>

1. 在仓库首页点 **Code → Download ZIP**，解压后找到直接包含 `SKILL.md`、`scripts` 和 `agents` 的文件夹。
2. 把这个文件夹改名为 `reddit-product-research`，放进 [Codex 的个人技能目录](https://developers.openai.com/codex/skills/)。Windows 在文件资源管理器地址栏输入 `%USERPROFILE%\.agents\skills`，macOS 在访达按 `⌘ + Shift + G` 输入 `~/.agents/skills`。目录不存在时可先创建。
3. 检查文件位置应为 `skills/reddit-product-research/SKILL.md`。如果中间多了一层 `reddit-product-research-main`，把里面那层移出来。已有同名文件夹时按下方更新步骤处理。
4. 回到 Codex，按上面的第 3、4 步检查。仓库脚本只使用 Node.js 内置模块，无须单独运行 `npm install`。

</details>

### 老用户更新

如果一开始就让你复制 JSON，或找不到 `reddit-apify.mjs`，先看看 Codex 加载的是哪一份。之前手动下载的副本不会随 GitHub 自动更新。

```text
请找到 Codex 当前实际加载的 reddit-product-research，检查是否有多个同名副本。
把现有版本备份到技能目录之外，再从 https://github.com/LODevNotes/reddit-product-research
的 main 分支更新原安装位置，保留本地配置和调研文件。如果有自定义改动，先列出差异，别覆盖。
完成后检查 Apify 脚本和西柚 MCP 指引，不启动采集。
```

手动更新也可以。先备份原文件夹，再把新版完整文件夹放回原位置。旧版可能在 `~/.codex/skills`，也可能装在项目的 `.agents/skills` 下。避免同时保留两份启用的同名 Skill。重开对话，再做一次上面的安装检查。

## 05 配置 Apify

Apify 负责搜索公开帖子、取回正文和评论。无需提供 Reddit 账号、密码或 Cookie。

### 获取 API Token

1. 注册或登录 [Apify Console](https://console.apify.com/settings/integrations)，进入 **Settings → API & Integrations**。
2. 在 **Personal API tokens** 下点 **Create a new token**，取一个方便辨认的名称，选好有效期，确认创建。
3. 立即复制刚生成的 Token。完整值只显示一次，丢失后可按 [Apify 官方说明](https://docs.apify.com/account/api-tokens) 重新生成。

> **密钥只填在自己的设备上。** 请勿把 Token、带凭证的 MCP 链接或授权码发到对话、Issue、截图或仓库里。若已泄露，请到对应平台撤销并更换。

### Windows 桌面版

1. 在开始菜单搜索「编辑帐户的环境变量」，打开后找到上半部分的「用户变量」。
2. 点「新建」。已有同名变量时点「编辑」。变量名填 `APIFY_TOKEN`，变量值直接粘贴刚才复制的 Token，不加引号。
3. 逐层点「确定」保存。完全退出 Codex 后重新打开，让新进程读取变量。

<details>
<summary>macOS、Linux 或终端用户</summary>

如果使用 Codex CLI，在同一个终端里先设置变量，再启动 `codex`。以下命令会提示你粘贴 Token，输入时屏幕不会显示字符，粘贴后按回车即可。请按终端类型选择一组。

**macOS 默认的 zsh**

```zsh
read -rs "APIFY_TOKEN?Apify Token: "
echo
export APIFY_TOKEN
codex
```

**Bash**

```bash
read -rs -p "Apify Token: " APIFY_TOKEN
echo
export APIFY_TOKEN
codex
```

设置只在当前终端和从它启动的进程里生效。已从桌面图标打开的应用通常读不到它。若使用桌面版，请让 Codex 按你的系统指导设置应用启动环境，再做下方检查。

</details>

### 检查是否生效

把下面的检查指令发给 Codex。

```text
请在运行采集脚本的环境里检查 APIFY_TOKEN 是否存在且非空，只告诉我是否读到。
不要显示变量值、长度或片段，不要启动 Apify 任务。
```

「已读到」说明环境变量设置成功。Token 是否有效、账号权限是否足够，要到实际调用时才能确认。准备好后可以回复「Apify 已配好，继续刚才的调研」。

## 06 连接西柚 MCP

进入 Amazon 验证阶段时，Codex 通过 MCP 调用西柚洞察的关键词和商品查询工具。只想先研究 Reddit 的用户可以把这一步留到以后。

### Codex 桌面版

1. 登录[西柚洞察开放平台](https://platform.xydc.com/docs/mcp-access)。在 Codex 点头像进入 **设置 → 插件 → MCP**。部分版本直接显示「MCP 服务器」。
2. 点「添加服务器」，名称填 `xydc-mcp`，连接类型选 **Streamable HTTP（流式 HTTP）**。
3. 在 URL 栏填入下方公开地址，保存并启用。在弹出的西柚网页上登录并同意授权。

```text
https://mcp.xydc.com/mcp
```

如果客户端不支持网页登录授权，到[西柚凭证管理](https://platform.xydc.com/dashboard/credentials)创建或选择 MCP 凭证，复制个人 MCP 链接，按[桌面版图文教程](https://platform.xydc.com/docs/mcp-access/codex)将它粘贴到本机同一个服务器的 URL 栏。两种方式选一种即可。

<details>
<summary>Codex CLI 用户</summary>

在终端依次运行这两条命令。

```bash
codex mcp add xydc-mcp --url https://mcp.xydc.com/mcp
codex mcp list
```

如果已列出服务器但还需要授权，运行 `codex mcp login xydc-mcp`，在浏览器完成登录。详见 [Codex MCP 文档](https://developers.openai.com/codex/mcp/)。

</details>

### 检查连接，接着调研

如果已经做完 Reddit 调研，重启前可以让 Codex 把站点、候选方向、关键词、原帖链接和采集进度保存到项目里。保存配置后，重启 Codex 并在新对话中发送下面的检查指令。

```text
检查西柚 MCP 是否提供关键词和 ASIN 查询工具。如果有免费额度查询工具，只调用它核对可用积分。
不发起付费查询，不显示任何凭证。
```

能看到关键词和商品查询工具，且免费额度查询返回账户信息，说明连接成功。没有额度工具时，只能确认工具是否可见。在同一项目里引用保存的记录，就可以从 Amazon 验证阶段继续。

## 07 开始第一次调研

把下面任一段复制到 Codex，换成自己的站点和品类即可。

**从一个品类开始，完成整轮调研**

```text
请用 $reddit-product-research 调研美国站的厨房收纳用品，重点看租房人群。
先找出大家反复提到的麻烦，再用亚马逊竞品验证。列出支持和反对开发的证据，
最后告诉我最值得先试哪一个方向，以及怎样用低成本样件验证。
```

**手里已经有帖子，只想分析评论**

```text
请用 $reddit-product-research 分析下面几条公开帖子。重点看用户已经尝试过什么办法、
为什么还不满意、有没有换购意愿。说明实际采到多少条评论，这次只做 Reddit 调研。
[在这里粘贴公开帖子链接，每行一条]
```

**已经配好西柚，继续上次的任务**

```text
西柚 MCP 已经配好。请沿用之前保存的调研记录，从 Amazon 验证阶段继续。
复用已有的帖子、评论和关键词，不要重新采集 Reddit。查不到的数据标为待验证。
```

**想自己练习选品判断**，可以在指令末尾加一句「先给我看原帖和评论证据，等我写下判断，再告诉我你会优先验证哪个方向」。对照一下双方各自忽略了什么。

## 08 费用与预算

| 项目 | 怎么计费 | 怎样控制用量 |
| --- | --- | --- |
| Skill | 仓库按 [MIT 许可证](LICENSE) 开源。Codex 本身按你使用的服务计划计费。 | 先用安装自检指令确认环境。 |
| Apify | 按所用 [Reddit Scraper 的计费规则](https://apify.com/automation-lab/reddit-scraper/pricing) 和账户方案结算。 | 脚本默认给**每次运行**设置 0.25 美元上限。搜帖、抓评论、补采可能分多次运行。 |
| 西柚洞察 | 关键词、商品和评论查询可能消耗 Credits，部分功能受套餐限制。 | 先查可用积分，优先验证少量关键词和代表性 ASIN，复用已查结果。 |

**单次上限不等于整轮预算。** 例如，搜帖和抓评论各运行一次，都用默认上限，两次上限合计就是 0.50 美元。实际费用看平台账单。想控制整轮支出，可以把下面这段加到调研指令里。

```text
本轮 Apify 总预算为 0.20 美元，请分配每次运行的上限，所有运行的上限合计不得超过预算。
西柚先只做免费额度检查，列出准备查询的关键词和 ASIN，等我确认后再消耗积分。
```

### 不想配置某项服务怎么办

两项可以独立选择。缺少配置或调用失败时，Skill 会先指导排查，保留当前进度。**明确选择跳过后**，才改用对应的手动方式。

- **不用 Apify**，告诉 Codex「这次手动采集，请给我 Reddit JSON 链接」。用浏览器打开链接，复制完整内容，或另存为 `.txt` 上传。已有帖子和评论数据也可以直接交给它分析。
- **不用西柚**，告诉 Codex「跳过西柚，只用 Amazon 公开商品页验证」。它会核对能访问的商品信息和评论。无法查证的搜索量、竞争难度等会标为「待验证」。

## 09 常见问题

| 遇到的问题 | 先这样处理 |
| --- | --- |
| 找不到 Skill 或仍然默认让我复制 JSON | 按[安装与更新](#04-安装与更新)检查文件夹层级、同名副本和实际加载位置，再重启 Codex。 |
| 提示找不到 `node` | 安装 Node.js LTS，重新打开 Codex，确认 `node --version` 能返回版本号。 |
| Windows 已保存 Token，Codex 仍读不到 | 确认变量设在运行 Codex 的同一用户下，完全退出再打开。若使用隔离环境，请让 Codex 在获准的主机环境里核对是否存在，避免反复粘贴。 |
| Apify 授权失败 | 检查 Token 是否过期、是否有权启动采集并读取数据，以及网络能否访问 `api.apify.com`。不要发送密钥。 |
| 等待超时，会重复扣费吗？ | 先查 [Apify 运行记录](https://console.apify.com/actors/runs)。有运行 ID 时让 Codex 用 `collect` 取回同一次任务的结果。没有 ID 时先确认任务是否已启动，再决定是否重试。 |
| 原帖显示 100 条评论，只拿到 40 条 | 检查本次上限、回复层级和返回警告。报告按实际拿到的内容分析，样本不足时只作初步线索。 |
| 西柚已添加，但查不到数据 | 确认服务器已启用、授权完成，重启后新开对话。工具可见但调用失败时，核对积分和套餐权限，再从 Amazon 阶段继续。 |
| 付费查询中断，不知道是否扣了积分 | 先核对平台调用记录或账单，确认结果后再安排下一次查询。 |

## 10 版本更新记录

| 版本变化 | 对使用者的影响 |
| --- | --- |
| 2026-12-17 · 接入西柚洞察 MCP | 从 Reddit 线索继续验证 Amazon 市场。缺少配置时引导接入，保留调研进度和四个报告板块。 |
| 2026-12-16 · 接入 Apify | 默认自动采集帖子和评论，加入 Windows 配置指引、单次费用上限和按运行 ID 取回结果的功能。 |
| 早期版本 | 主要由用户手动复制 Reddit JSON 或上传文件。新版仍保留这条路径。 |

## 11 进阶使用

日常调研直接用对话即可。需要自己运行命令时，在仓库根目录打开终端。以下示例中的占位符要换成自己的值。涉及新采集的命令会产生实际请求。

<details>
<summary>Apify CLI reference</summary>

Use [Automation Lab's Reddit Scraper](https://apify.com/automation-lab/reddit-scraper/input-schema) with Node.js 18.3+ and `APIFY_TOKEN` in the process environment. Check the available options locally with `node scripts/reddit-apify.mjs --help`. The first three examples below start separate Actor runs.

```bash
npm run apify -- search CampingGear "camping storage" "gear organization" --limit 10
npm run apify -- posts CampingGear --sort top --time month --limit 10
npm run apify -- thread "<reddit-post-url-1>" "<reddit-post-url-2>" --commentLimit 60 --depth 6
npm run apify -- collect "<run-id>"
```

Use `search all` for an unscoped Reddit search. Pass several queries as separate quoted arguments. The post limit applies to each source or query. `--max-charge` sets the USD cap for an individual Actor run and defaults to `0.25`. The `collect` command resumes an existing run without starting a new one.

The CLI writes JSON to standard output and prints the Apify run ID to standard error. Successful output includes the dataset ID, post and comment rows, and observed comment counts by post. The Actor only returns available comments. Use the run status message and row warnings when interpreting missing data or counts. Keep Reddit permalinks with any evidence cited.

</details>

<details>
<summary>Direct Reddit JSON CLI reference (optional)</summary>

Use this helper when explicitly choosing direct Reddit JSON collection. Run these examples with Node.js 18 or newer.

```bash
node scripts/reddit-readonly.mjs search all "kitchen organizer" --limit 10
node scripts/reddit-readonly.mjs posts CampingGear --sort top --time year --limit 10
node scripts/reddit-readonly.mjs thread "<reddit-post-url>" --commentLimit 50 --depth 6
```

The same operations are available through npm.

```bash
npm run reddit -- search all "kitchen organizer" --limit 10
npm run reddit -- thread "<post_id_or_reddit_url>" --commentLimit 50 --depth 6
```

The CLI returns JSON.

- Success → `{ "ok": true, "data": ... }`
- Failure → `{ "ok": false, "error": ... }`

### CLI commands

```text
posts <subreddit> [--sort hot|new|top|controversial|rising] [--time day|week|month|year|all] [--limit N]
search <subreddit|all> <query> [--sort relevance|top|new|comments] [--time all|day|week|month|year] [--limit N]
comments <post_id|url> [--limit N] [--depth N] [--includeDeleted true|false] [--maxChars N]
recent-comments <subreddit> [--limit N] [--maxChars N]
thread <post_id|url> [--commentLimit N] [--depth N] [--includeDeleted true|false] [--maxChars N]
find --subreddits "a,b" [--query "..."] [--include "k1,k2"] [--exclude "k3"] [--maxResults N]
```

If needed, supply your own proxy URL locally.

```bash
node scripts/reddit-readonly.mjs search all "camping storage" --limit 10 --proxy "<proxy-url>"
```

</details>

### 仓库文件

| 文件 | 用途 |
| --- | --- |
| [SKILL.md](SKILL.md) | 调研流程、证据判断和报告格式 |
| [scripts/reddit-apify.mjs](scripts/reddit-apify.mjs) | Apify 搜帖、采集评论和取回结果 |
| [scripts/reddit-readonly.mjs](scripts/reddit-readonly.mjs) | 手动选择时使用的公开 Reddit JSON 工具，需要能访问 `reddit.com` |
| [agents/openai.yaml](agents/openai.yaml) | Codex 中展示的名称、简介和默认提示 |

本项目仅研究公开内容，不在 Reddit 发帖、回复、投票或执行版务操作。查询词和公开链接会发给对应的数据服务，请避免输入客户资料、未公开项目名或其他敏感信息。正式投入生产前，请另行核实成本、合规和样件表现。

[返回顶部](#reddit-亚马逊选品助手) · [MIT License](LICENSE)
