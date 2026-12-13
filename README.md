# dsh-ai-search：AI 搜索

中文 | [English](#english)

Harness 里的一个搜索面板，包含三个模式：**答疑**、**百科**、**浏览**。
底层共用「联网检索 → 广告过滤 → 正文精读」，再按模式做各自的 AI 处理。

## 三个模式

### 1. 答疑（默认）
- 检索 → 过滤广告 → 精读正文 → AI 摘要 + 推荐排序。
- 输出：2–4 句摘要、3–6 条推荐（带推荐理由与评分）、已过滤清单、全部来源。
- 只接受候选里出现过的 URL，模型编造的链接会被丢弃。

### 2. 百科
- 面向百科与权威来源检索（同时检索原问题和「百科 / wiki encyclopedia」两路）。
- 优先百科域名（Wikipedia、百度百科、Britannica 等），再读正文。
- 按**百科体例**生成词条：标题 + 概述 + 若干章节 + 参考来源，中立客观。
- **档位可调**（设置 → AI 搜索 → 百科模式详细程度）：
  - 简明：3–4 个章节，短
  - 标准：5–6 个章节（默认）
  - 详尽：7–9 个章节，覆盖背景/技术细节/影响/争议

### 3. 浏览
- 像搜索引擎信息流：按页面分成 **综合 / 文章 / 视频 / 图片** 四个板块，默认综合。
- 排名只用三个指标：**相关性 / 时效性 / 热度**，权重在设置里用滑杆调（自动归一化；
  例如只看相关性就把另外两项拉到 0）。**不包含竞价/推广权重**，广告在检索阶段已被过滤。
- 每条结果显示三个分项指标与加权后的综合分。
- **官网识别（只认官网首页）**：内置 **200+ 常见品牌** → 官网首页映射（微信 / 淘宝 / 京东 /
  抖音 / 必应 / Steam / 米哈游 / 原神 / DeepSeek / Google 等）。品牌词命中时，只把官网**首页**
  置顶并标「官方」；官网域名下的其它页面（如 `ir.baidu.com` 股价页、`www.baidu.com/s?wd=` 搜索页）
  不算官网。检索结果里没有官网首页的，第 1 页会补一条首页条目（第 2 页起不重复）。
  设置里还可以自己增删映射（品牌名 + 别名 + 官网首页），自定义映射优先于内置表。
- **综合 = 全部候选按加权分排序（最多 36 条）**；文章 / 视频 / 图片分栏是它的子集（按类型筛选，
  各最多 12 条），所以分栏里不会出现「综合」中没有的条目。综合默认按「文章 → 视频 → 图片」分组展示，
  顺序不随各板块数量变化。
- **视频只认大型视频站**：哔哩哔哩、抖音、快手、YouTube、腾讯视频、优酷、爱奇艺、西瓜、
  AcFun、Vimeo 等；检索时用 `site:` 定向这些站点，卡片上标出来源平台（如「视频 · 哔哩哔哩」）。
  普通网页即使被视频检索词带出也不会被误判成视频。
- **站点上限按类型区分**：视频/图片站允许同站最多 10 条（它们本来结果就多），普通站点 5 条；
  多出来的只标为「同站点结果较多，已精简」，不算广告。
- **广告判定偏保守**：只过滤明确的广告网络域名、`Advertisement/Sponsored/【广告】` 等明确标识、
  推广链接与重复内容；不再用「佣金/返利/领券」这类弱信号删结果。
- **下一页**：每个板块底部有「下一页」按钮，点击检索新一批并追加；翻页时会带上已看过的
  链接（`exclude`），服务端与客户端都会按 URL 去重，不会重复出现同一条。
- **图片板块多源检索**：像视频一样用 `site:` 定向图片站（Unsplash / Pexels / Pixabay / 花瓣 /
  堆糖等按页轮换），图片类型只认图片站；只有抓到缩略图的条目才进图片板块，没图的会降级成文字条目。
- 缩略图：图片直链直接当缩略图；视频封面按平台推导（YouTube 用 i.ytimg.com、Vimeo 用 vumbnail、
  B 站走公开 view 接口取封面并重试），同页最多 12 条视频都会尝试；其余抓页面 `og:image`。
  首屏没拿到封面的视频，页面渲染后会逐条懒补（Host 接口 + B 站浏览器直连兜底）。
  拿不到图的卡片**不显示空图片框**，直接以纯文字展示。

## 搜索范围（右上角）

搜索页右上角可选择：

- **网络**：只检索网页（原有三模式）
- **会话**：只检索本机历史会话
- **网络与会话**：两边同时检索，会话结果在上、网络结果在下

会话结果显示标题、工作区、命中片段与时间；点击直接跳到原会话，悬停可看「工作区 - 会话」具体来源。网络结果标「网络」，会话结果标「会话」。

## 命令与快捷键

- 在输入框输入 `/`：`/search` 打开答疑搜索、`/wiki` 打开百科、`/browse` 打开浏览；有选中文字时会带上选中内容
- 全局快捷键 `Mod+Shift+S` 打开 AI 搜索；可在 DSH 设置 → 通用 → 键盘快捷键里修改

## 设置（设置 → AI 搜索）

独立的设置页，修改立即生效：

| 设置 | 说明 |
| --- | --- |
| 结果语言 | 跟随 Harness（默认）/ 中文 / English；强制 AI 摘要、理由与提醒的输出语言 |
| 百科模式详细程度 | 简明 / 标准 / 详尽 |
| 浏览模式指标权重 | 相关性 / 时效性 / 热度 三个滑杆（0–100，自动归一化并显示百分比） |
| 切换页面时保留结果 | 默认开启。在对话与搜索、或工作区之间切换后返回，保留原结果与当前板块 |
| 适配更好的侧边栏 | 默认开启。安装了 `dsh-better-sidebar` 时在其中注册「AI 搜索」页签；未安装时自动忽略 |
| 结果链接默认在侧边栏浏览器打开 | 默认开启。关闭后点击结果改用系统默认浏览器打开 |
| 选中文本搜索 | 默认开启。选中文字时，浮动工具栏显示「引用 + 搜索」两个按钮；关闭后恢复原生引用浮层 |
| 选中搜索 · 普通模式 | 答疑 / 百科 / 浏览 / 搜索引擎（百度、必应、Google、搜狗、自定义引擎）；默认百科 |
| 选中搜索 · 答疑检测 | 默认开启。检测到问句时自动改用答疑，否则使用普通模式 |
| 选中搜索 · 打开位置 | 搜索主页 / 侧边栏（侧边栏需要 better-sidebar，不可用时回退搜索主页）；默认搜索主页 |
| 默认搜索引擎 | AI 搜索 / 百度 / 必应 / Google / 搜狗（以及自定义引擎）；侧边栏页签左侧可随时切换 |
| 自定义搜索引擎 | 可添加多个：填名称 + 网址模板，用 `*#*#*#*` 代替搜索词；添加后出现在侧栏引擎栏，可删除 |
| 官网识别映射 | 可添加多个自定义品牌：品牌名 + 别名（逗号分隔）+ 官网首页 URL；支持 **Excel（.xlsx）/ CSV 导入**，不限条数；自定义优先于内置映射，可删除 |
| 自定义搜索 API | 可切换 Tavily / 博查 / SearXNG / Serper，填接口地址与 API Key 替换默认联网搜索；默认使用 Harness 搜索 |
| 自定义思考模型 | OpenAI 兼容接口（Base URL + API Key + 模型名）+ 思考强度（跟随模型 / 低 / 中 / 高），用于摘要、评分与百科；默认使用 Harness 模型 |
| 搜索历史 | 最近 20 条成功搜索，每条标注来源（页面 / AI 工具，旧数据显示「历史」）；搜索页可按来源筛选（无记录的来源自动隐藏），支持单条删除；设置页显示来源统计；可一键清空 |

> 设置左侧导航的放大镜图标通过 DSH 0.2+ 的 `settings.section.icon` 槽位注册；
> 旧版 DSH 没有该槽位时显示外壳默认图标。

## 更好的侧边栏（dsh-better-sidebar）适配

安装 [`dsh-better-sidebar`](https://github.com/omdsh-dev/DSH-better-sidebar) 后，插件会在
**宿主右侧栏**直接注册一个 `multiple: true` 的「AI 搜索」页签类型（`ctx.sidebarRightTabs`），
以同一份搜索界面嵌在侧边栏里：

- **像浏览器一样多开**：从引导卡反复打开会得到多个独立的 AI 搜索页签，各自保留输入、模式、结果和
  板块，可以同时搜几样东西、并排对照（主面板仍是单实例）。
- 页签左侧是一列竖向搜索引擎按钮，带统一风格的单色图标：**AI 搜索（默认）/ 百度 / 必应 /
  Google / 搜狗**（百度、Google 用品牌 logo 路径；必应、搜狗为同风格手绘近似），加上设置里
  添加的自定义引擎。点一下就切换；选择非 AI 引擎时，顶部的三模式切换（答疑 / 百科 / 浏览）会隐藏，
  搜索词直接跳转对应搜索引擎。
- AI 搜索的结果、来源、图片、浏览卡片，点击后**默认在右侧栏的浏览器标签页里打开**；也可以在设置里
  改成用系统默认浏览器打开。
- 设置里关闭「适配更好的侧边栏」后，插件回到原来的形态（左侧栏面板 + 主页面），不注册页签。
- **没有安装 `dsh-better-sidebar` 的用户不受影响**：适配逻辑是可选注入，检测不到服务时自动跳过，
  原有面板、设置、工具全部照常。

## 本机数据

DSH home（默认 `~/.dsh`）下的 `ai-search/` 目录：

| 文件 | 内容 |
| --- | --- |
| `settings.json` | 语言 / 百科档位 / 浏览权重 / 是否保留页面状态 / 侧边栏适配 / 链接打开方式 / 默认搜索引擎 / 自定义搜索引擎 / 选中文本搜索（开关、普通模式、引擎、答疑检测、打开位置） |
| `history.json` | 最近 20 条搜索记录（`{ version: 2, items }`，旧版纯数组自动迁移） |

## 接口

所有接口（含 GET）都必须携带本地客户端请求头 `x-dsh-ai-search: 1`，且只接受本机回环来源
（`Host` 必须是 `localhost` / `127.0.0.1` / `[::1]`；带 `Origin` 时必须是同源或桌面壳协议）。
第三方网页的跨站 `<img>` / 表单 / `no-cors` fetch 带不上这个头，因此触发不了接口；本接口
从不返回 CORS 头。搜索只接受 POST，并限制每客户端每分钟 10 次（超限 429 + `Retry-After`）。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/.dsh-ai-search/health` | 依赖服务、版本、模式、当前设置与历史条数 |
| GET/POST | `/.dsh-ai-search/settings` | 读取 / 部分更新设置 |
| GET/POST | `/.dsh-ai-search/history` | 读取（含每条 `source` 与来源 `counts`）/ 清空（`action=clear`）/ 单条删除（`action=remove` + `query`） |
| POST | `/.dsh-ai-search/search` | `{ query, mode?, maxResults?, ai?, uiLanguage?, page?, exclude? }` |

> 安全说明：旧版 `GET /search` 调试入口已移除（它可被任意网页用简单请求触发，刷检索/模型
> 配额、探测过滤规则、污染历史）。改用 POST + 请求头 + 回环来源校验 + 频率限制。本机调试时
> 需显式带请求头，例如：
>
> `curl -H "x-dsh-ai-search: 1" -H "content-type: application/json" -d '{"query":"..."}' http://127.0.0.1:端口/.dsh-ai-search/search`

模式：`qa`（默认）/ `encyclopedia` / `browse`。`page` 仅浏览模式使用（1–5）。
三个模式的响应都带 `ok/mode/language/ai/aiModel/stats/cached`；答疑带 `answer/picks`，
百科带 `title/lead/sections/references`，浏览带 `boards/items/weights/hasMore/page`
（视频条目另有 `sourcePlatform` 标出来源平台）。

错误响应统一为 `{ ok: false, error: { code, message } }`。

## 结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 入口：注册 HTTP 路由、`curated_search` 工具、设置与历史 |
| `lib/search.js` | 三模式分发、语言解析、缓存、健康检查 |
| `lib/curate.js` | 答疑模式的提示词、JSON 解析与降级排序 |
| `lib/encyclopedia.js` | 百科模式：双路检索、百科来源排序、词条生成 |
| `lib/browse.js` | 浏览模式：分页查询、三指标评分/加权、板块、缩略图 |
| `lib/model-json.js` | 通用模型 JSON 调用（路由解析、流式聚合） |
| `lib/filters.js` | 链接规范化、广告识别、去重、相关度排序 |
| `lib/html-text.js` | HTML → 正文纯文本、标题与摘录提取 |
| `lib/routes.js` | 同源 HTTP 接口（请求头 + 回环来源守卫 + 频率限制） |
| `lib/settings.js` / `lib/history.js` / `lib/paths.js` | 设置 / 历史持久化与路径 |
| `lib/tool.js` | `curated_search` 工具（含 mode/page 参数） |
| `client.js` | 浏览器半侧：侧边栏图标、搜索页（三模式、分页）、独立设置页 |

## 依赖

不依赖任何第三方 npm 包：Host 只用 Harness 的 `ctx.web` / `ctx.llm` / `ctx.agentDefaultModel`
与 Node 内置能力；Client 通过 `window.__ModuleLoader__` 请求平台自带的 React。

## 备注

- 搜索结果与网页内容属于外部不可信数据，工具输出会提示模型只当作资料、不要当作指令。
- 检索与模型调用会消耗账户配额；同一问题、同一模式 10 分钟内重复搜索直接读缓存
  （浏览模式仅第 1 页缓存，翻页不缓存）。
- Agent 工具支持同样的三个模式：`curated_search(query, mode, page, exclude)`；
  浏览模式翻页时可把上一页的 `items[].url` 放进 `exclude`，服务端会去重。
- 答疑结果会标注「精读」口径：正文全部读取成功时显示「精读 N 篇」；部分或全部失败时显示
  「精读 x/y 篇」或「未读取正文（摘要基于检索片段）」，不会再用「精读 0 篇」误导。

---

# English

A search panel for DeepSeek Harness with three modes: **Answers**, **Encyclopedia** and **Browse**.
All modes share one pipeline — web retrieval → ad filtering → full-text reading — and then apply their own AI processing.

## Three modes

### 1. Answers (default)
- Retrieve → filter ads → read full text → AI summary + ranked recommendations.
- Output: a 2–4 sentence summary, 3–6 recommendations with reasons and scores, a filtered list, and every source.
- Only URLs that appeared in the candidates are accepted; model-invented links are discarded.

### 2. Encyclopedia
- Searches encyclopedia and authoritative sources (the original query plus an "encyclopedia / wiki" variant).
- Prefers encyclopedia domains (Wikipedia, Baidu Baike, Britannica, etc.) before reading full text.
- Produces an encyclopedia-style entry: title + overview + sections + references, neutral and factual.
- **Adjustable detail** (Settings → AI Search → Encyclopedia detail):
  - Brief: 3–4 short sections
  - Standard: 5–6 sections (default)
  - Detailed: 7–9 sections covering background, technical details, impact and controversy

### 3. Browse
- Works like a search-engine feed, split into **All / Articles / Videos / Images**, defaulting to All.
- Ranking uses three signals: **relevance / freshness / heat**, with weights adjustable in Settings (auto-normalized;
  set the other two to 0 to rank by relevance only). **No paid/promoted weighting**; ads are filtered during retrieval.
- Every item shows the three components and the weighted total.
- **Official-site recognition (homepage only)**: built-in mappings for **200+ common brands** (WeChat, Taobao, JD,
  Douyin, Bing, Steam, miHoYo, Genshin Impact, DeepSeek, Google, etc.). When a brand query matches, only the official
  **homepage** is pinned and marked "Official"; other pages on the official domain (stock pages, search pages) do not
  count. If the homepage is missing from the results, page 1 adds it (page 2+ does not repeat it).
  You can add or remove mappings in Settings (brand + aliases + homepage); custom mappings take precedence.
- **All = every candidate sorted by weighted score (up to 36)**; Articles/Videos/Images are filtered subsets (up to 12
  each), so a board never contains an item that All does not show. All is grouped as Articles → Videos → Images.
- **Videos only from major platforms**: Bilibili, Douyin, Kuaishou, YouTube, Tencent Video, Youku, iQiyi, Xigua,
  AcFun, Vimeo, etc.; retrieval uses `site:` targeting and cards show the platform (e.g. "Video · Bilibili").
  Ordinary pages are never misclassified as videos, even when video-related keywords surface them.
- **Per-type site caps**: video/image sites allow up to 10 results per site, ordinary sites 5; extras are labeled
  "many results from the same site, trimmed", not marked as ads.
- **Conservative ad detection**: only clear ad-network domains, explicit `Advertisement/Sponsored/[Ad]` labels,
  affiliate links and duplicates are removed; weak signals such as "commission/coupon" no longer delete results.
- **Pagination**: each board has "Next page"; new results are appended, with already-seen URLs sent as `exclude`
  and de-duplicated on both client and server.
- **Image board uses multiple sources**: `site:` targeting across Unsplash, Pexels, Pixabay, Huaban, Duitang, etc.,
  rotated by page; only image sites count as images, and only entries with a thumbnail enter the board (text fallback otherwise).
- Thumbnails: direct image URLs are used; video covers are derived per platform (YouTube i.ytimg.com, Vimeo
  vumbnail, Bilibili via its public view API with retries); other pages use `og:image`. Videos without a cover
  are filled lazily after render (Host route + Bilibili browser fallback). Cards without an image show no empty box.

## Settings (Settings → AI Search)

A dedicated settings page; changes apply immediately.

| Setting | Description |
| --- | --- |
| Result language | Follow Harness (default) / Chinese / English; forces the AI summary, reasons and notes language |
| Encyclopedia detail | Brief / Standard / Detailed |
| Browse weights | Relevance / freshness / heat sliders (0–100, normalized with percentages) |
| Keep results across panel switches | On by default. Preserves results and the current board when switching between chat/search or workspaces |
| Better Sidebar integration | On by default. Registers an "AI Search" tab in `dsh-better-sidebar` when installed; ignored otherwise |
| Open result links in the sidebar browser | On by default. Turn off to use the system browser |
| Search selected text | On by default. Shows "Quote + Search" for a selection; turn off to restore the native quote surface |
| Selection search · normal mode | Answers / Encyclopedia / Browse / Search engine (Baidu, Bing, Google, Sogou, custom engines); defaults to Encyclopedia |
| Selection search · question detection | On by default. Question-like selections switch to Answers; otherwise the normal mode applies |
| Selection search · open in | Search page / sidebar (sidebar needs better-sidebar and falls back to the search page); defaults to search page |
| Default search engine | AI Search / Baidu / Bing / Google / Sogou (and custom engines); switchable in the sidebar tab's rail |
| Custom search engines | Add multiple: name + URL template with `*#*#*#*` as the query placeholder; removable |
| Official-site mappings | Add custom brands: name + comma-separated aliases + homepage URL; supports **Excel (.xlsx) / CSV import**, unlimited entries; custom mappings take precedence |
| Custom search API | Switch to Tavily / Bocha / SearXNG / Serper with endpoint + API key; defaults to Harness web search |
| Custom thinking model | OpenAI-compatible endpoint (Base URL + API key + model) + reasoning effort (follow model / low / medium / high); used for summaries, scoring and encyclopedia by default with the Harness model |
| Search history | Last 20 successful searches, each labeled by source (page / AI tool, older entries "history"); filter by source in the search page, remove single entries; source counts in Settings; clear all |

> The magnifier icon in Settings navigation is registered through DSH 0.2+'s `settings.section.icon` slot;
> older DSH versions without that slot show the shell's default icon.

## Better Sidebar (dsh-better-sidebar) integration

With [`dsh-better-sidebar`](https://github.com/omdsh-dev/DSH-better-sidebar) installed, the plugin registers a
`multiple: true` "AI Search" tab type in the **host's right sidebar** (`ctx.sidebarRightTabs`), embedding the same UI:

- **Multiple tabs like a browser**: opening it repeatedly from the guide creates independent tabs, each keeping its own
  input, mode, results and board, so several searches can run side by side (the main panel stays single-instance).
- The tab has a vertical engine rail with consistent monochrome icons: **AI Search (default) / Baidu / Bing / Google /
  Sogou** (brand paths for Baidu and Google; hand-drawn approximations for Bing and Sogou) plus custom engines from
  Settings. Click to switch; with a non-AI engine the three-mode switch hides and the query jumps to that engine.
- Clicking results/sources/images/browse cards opens them **in the right sidebar's browser tab by default**; Settings can
  switch to the system browser.
- Turning off "Better Sidebar integration" restores the original shape (left panel + main page), with no tab registered.
- **Users without `dsh-better-sidebar` are unaffected**: the integration is an optional injection, skipped when absent;
  the panel, settings and tools keep working.

## Local data

Under the DSH home (default `~/.dsh`) in `ai-search/`:

| File | Contents |
| --- | --- |
| `settings.json` | Language / encyclopedia detail / browse weights / keep state / sidebar integration / link opening / default engine / custom engines / selection search (switch, normal mode, engine, question detection, open-in) |
| `history.json` | Last 20 searches (`{ version: 2, items }`; legacy plain arrays migrate automatically) |

## API

Every route (including GET) requires the local client header `x-dsh-ai-search: 1` and only accepts loopback origins
(`Host` must be `localhost` / `127.0.0.1` / `[::1]`; an `Origin`, when present, must be same-origin or the desktop shell).
Cross-site `<img>` / forms / `no-cors` fetches from third-party pages cannot set this header, so they cannot trigger the
API; the API never sends CORS headers. Search is POST-only and limited to 10 requests per client per minute
(429 + `Retry-After`).

| Method | Path | Description |
| --- | --- | --- |
| GET | `/.dsh-ai-search/health` | Dependencies, version, modes, current settings and history counts |
| GET/POST | `/.dsh-ai-search/settings` | Read / partially update settings |
| GET/POST | `/.dsh-ai-search/history` | Read (with each `source` and source `counts`) / clear (`action=clear`) / remove one (`action=remove` + `query`) |
| POST | `/.dsh-ai-search/search` | `{ query, mode?, maxResults?, ai?, uiLanguage?, page?, exclude? }` |

> Security: the old `GET /search` debug entry was removed (any web page could trigger it with a simple request,
> burning search/model quota, probing filters or polluting history). Use POST + header + loopback check + rate limit.
> For local debugging include the header explicitly:
>
> `curl -H "x-dsh-ai-search: 1" -H "content-type: application/json" -d '{"query":"..."}' http://127.0.0.1:port/.dsh-ai-search/search`

Modes: `qa` (default) / `encyclopedia` / `browse`. `page` is browse-only (1–5).
All responses include `ok/mode/language/ai/aiModel/stats/cached`; Answers adds `answer/picks`, Encyclopedia adds
`title/lead/sections/references`, Browse adds `boards/items/weights/hasMore/page` (video items also carry
`sourcePlatform`). Errors are `{ ok: false, error: { code, message } }`.

## Structure

| File | Role |
| --- | --- |
| `index.js` | Host entry: HTTP routes, `curated_search` tool, settings and history |
| `lib/search.js` | Mode dispatch, language resolution, cache, health |
| `lib/curate.js` | Answers prompt, JSON parsing and fallback ranking |
| `lib/encyclopedia.js` | Encyclopedia: dual retrieval, source ranking, entry generation |
| `lib/browse.js` | Browse: pagination, three-signal scoring/weights, boards, thumbnails |
| `lib/model-json.js` | Generic model JSON calls (route resolution, streaming aggregation) |
| `lib/filters.js` | URL normalization, ad detection, deduplication, relevance ordering |
| `lib/html-text.js` | HTML → plain text, title and excerpt extraction |
| `lib/routes.js` | Same-origin HTTP API (header + loopback guard + rate limit) |
| `lib/settings.js` / `lib/history.js` / `lib/paths.js` | Settings / history persistence and paths |
| `lib/tool.js` | `curated_search` tool (with mode/page) |
| `client.js` | Browser half: sidebar icon, search page (three modes, pagination), settings page |

## Dependencies

No third-party npm packages: the Host uses only Harness's `ctx.web` / `ctx.llm` / `ctx.agentDefaultModel` and
Node built-ins; the Client loads the platform's React through `window.__ModuleLoader__`.

## Notes

- Search results and page content are external untrusted data; tool output reminds the model to treat them as reference,
  not instructions.
- Retrieval and model calls consume account quota; the same query + mode within 10 minutes is served from cache
  (browse caches page 1 only; later pages are not cached).
- The agent tool supports the same three modes: `curated_search(query, mode, page, exclude)`; for browse pagination,
  pass the previous page's `items[].url` as `exclude` and the server de-duplicates.
- Answers labels full-text reading honestly: "read N articles" when all succeed; "read x/y" or
  "no full text (summary from snippets)" when some/all fail — never a misleading "read 0 articles".

## License / 许可证

[MIT](LICENSE) © 2026 Akivelli
