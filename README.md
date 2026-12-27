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

> DSH 默认关闭会话全文索引（`openAt: never`）；插件会自动退回最近 60 个会话的字面文本扫描，中文短语也能搜到。

## 命令与快捷键

- 在输入框输入 `/`：`/search` 打开答疑搜索、`/wiki` 打开百科、`/browse` 打开浏览；有选中文字时会带上选中内容
- 全局快捷键 `Mod+Shift+S` 打开 AI 搜索；可在 DSH 设置 → 通用 → 键盘快捷键里修改

### 4. 图片（以图搜图）
- 独立「图片」模式只做以图搜图：粘贴图片 URL、上传本地图片、**拖拽图片/链接**或 Ctrl+V 粘贴（base64），可附加文字（`image_to_image`）
- 以文搜图在**浏览 → 图片**板块：开启「DeepSeek 原生图片搜索」时，浏览模式的图片板块用 DeepSeek Search API `text_to_image` 结果替换；未开启或失败时回退网页图片
- 使用 DSH 的 DeepSeek 账号/API Key；设置里可关闭「DeepSeek 原生图片搜索」
- 计费：Search API 每 1000 次成功请求 5 元；认证、余额、限流、接口失败都会显示错误

## 设置（设置 → AI 搜索）

独立的设置页，修改立即生效：

| 设置 | 说明 |
| --- | --- |
| 结果语言 | 跟随 Harness（默认）/ 中文 / English；强制 AI 摘要、理由与提醒的输出语言 |
| DeepSeek 原生图片搜索 | 默认开启。浏览→图片使用 Search API 以文搜图；独立图片模式做以图搜图；复用 DSH DeepSeek 登录凭据，按成功请求计费 |
| 百科模式详细程度 | 简明 / 标准 / 详尽 |
| 浏览模式指标权重 | 相关性 / 时效性 / 热度 三个滑杆（0–100，自动归一化并显示百分比） |
| 切换页面时保留结果 | 默认开启。在对话与搜索、或工作区之间切换后返回，保留原结果与当前板块 |
| 右侧栏「AI 搜索」页签 | 默认开启。通过 DSH 0.3 自带的 `ctx.sidebarRightTabs` 注册右侧栏页签；旧版 DSH 自动忽略 |
| 结果链接默认在侧边栏浏览器打开 | 默认开启。关闭后点击结果改用系统默认浏览器打开 |
| 选中文本搜索 | 默认开启。选中文字时，浮动工具栏显示「引用 + 搜索」两个按钮；关闭后恢复原生引用浮层 |
| 选中搜索 · 普通模式 | 答疑 / 百科 / 浏览 / 搜索引擎（百度、必应、Google、搜狗、自定义引擎）；默认百科 |
| 选中搜索 · 答疑检测 | 默认开启。检测到问句时自动改用答疑，否则使用普通模式 |
| 选中搜索 · 打开位置 | 搜索主页 / 侧边栏（侧边栏页签需要 DSH 0.3 右侧栏服务，不可用时回退搜索主页）；默认搜索主页 |
| 默认搜索引擎 | AI 搜索 / 百度 / 必应 / Google / 搜狗（以及自定义引擎）；侧边栏页签左侧可随时切换 |
| 自定义搜索引擎 | 可添加多个：填名称 + 网址模板，用 `*#*#*#*` 代替搜索词；添加后出现在侧栏引擎栏，可删除 |
| 官网识别映射 | 可添加多个自定义品牌：品牌名 + 别名（逗号分隔）+ 官网首页 URL；支持 **Excel（.xlsx）/ CSV 导入**，不限条数；自定义优先于内置映射，可删除 |
| 自定义搜索 API | 可切换 Tavily / 博查 / SearXNG / Serper，填接口地址与 API Key 替换默认联网搜索；默认使用 Harness 搜索 |
| 自定义思考模型 | OpenAI 兼容接口（Base URL + API Key + 模型名）+ 思考强度（跟随模型 / 低 / 中 / 高），用于摘要、评分与百科；默认使用 Harness 模型 |
| 搜索历史 | 最近 20 条成功搜索，每条标注来源（页面 / AI 工具，旧数据显示「历史」）；搜索页可按来源筛选（无记录的来源自动隐藏），支持单条删除；设置页显示来源统计；可一键清空 |

> 设置左侧导航的放大镜图标通过 DSH 0.2+ 的 `settings.section.icon` 槽位注册；
> 旧版 DSH 没有该槽位时显示外壳默认图标。

## 右侧栏「AI 搜索」页签

插件通过 DSH 0.3 自带的 `ctx.sidebarRightTabs` 在**宿主右侧栏**注册「AI 搜索」页签类型，
以同一份搜索界面嵌在侧边栏里：

- 从右侧栏引导卡或加号打开「AI 搜索」；可以像浏览器一样多开，各自保留输入、模式与结果
- 页签左侧是一列竖向搜索引擎按钮：**AI 搜索（默认）/ 百度 / 必应 / Google / 搜狗**，以及设置里添加的自定义引擎
- AI 搜索的结果、来源、图片、浏览卡片，点击后默认在右侧栏的浏览器标签页里打开；也可改成系统默认浏览器
- 设置里关闭「右侧栏「AI 搜索」页签」后，不再注册页签；左侧栏面板 + 主页面照常可用
- 没有该右侧栏服务的旧版 DSH 自动跳过，不影响面板、设置与工具

## Right sidebar AI Search tab

The plugin registers an "AI Search" tab type in the **host's right sidebar** through DSH 0.3's built-in
`ctx.sidebarRightTabs`, embedding the same UI:

- Open it from the right sidebar guide or the add control; multiple tabs can stay open with independent input, mode and results
- The tab has a vertical engine rail: **AI Search (default) / Baidu / Bing / Google / Sogou** plus custom engines from Settings
- Results, sources, images and browse cards open in the right sidebar browser by default; Settings can switch to the system browser
- Turning off "Right sidebar AI Search tab" stops registering the tab; the left panel and main page keep working
- Older DSH versions without that service skip the integration without affecting the panel, settings or tools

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
