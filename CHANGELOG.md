# 更新日志 / Changelog

## [1.6.0-beta.9] - 2026-12-28

### 中文
**新增**
- 大图预览支持键盘操作：`←` / `→` 切换同一组图片（循环），`Esc` 关闭预览

### English
**Added**
- Lightbox keyboard navigation: `←` / `→` switch between images in the group (wraps), `Esc` closes the preview

## [1.6.0-beta.8] - 2026-12-28

### 中文
**新增**
- 大图预览支持**左右切换**同一组图片：左右箭头按钮，或未放大时左右滑动（触摸/鼠标）
- 切换后缩放与偏移自动复位；放大后仍可拖动平移
- 左/右切换在浏览图片、文搜图、图搜图结果组内生效（循环切换）

### English
**Added**
- Lightbox supports **left/right navigation** within the same image group via arrow buttons or a horizontal swipe when not zoomed
- Zoom/offset reset on navigation; zoomed images can still be dragged to pan
- Works in Browse image boards, text-to-image and image-to-image result groups (wraps around)

## [1.6.0-beta.7] - 2026-12-28

### 中文
**新增**
- 大图预览放大后可**拖拽/滑动平移**图片（鼠标或触摸，指针捕获）；关闭或缩回 1x 时偏移复位
- 拖动结束不会误触遮罩关闭；单点仍可关闭

### English
**Added**
- When zoomed in, drag/pan the lightbox image with mouse or touch (pointer capture); offset resets on close or zoom back to 1x
- Dragging does not accidentally close the overlay; a plain click still closes

## [1.6.0-beta.6] - 2026-12-28

### 中文
**新增**
- 大图预览支持 **Ctrl + 滚轮**放大/缩小（0.5x ~ 5x，默认 1x；打开时重置）
- 图片板块尚未加载原生结果时，右侧计数改为「**待加载**」；加载完成/回退后显示数量

### English
**Added**
- Lightbox preview supports **Ctrl + wheel** zoom (0.5x–5x, reset to 1x on open)
- The Browse → Images tab shows **Load on click** instead of a count until the native image board has been loaded (or fell back)

## [1.6.0-beta.5] - 2026-12-27

### 中文
**新增**
- 图片卡片与放大预览支持**右键**打开菜单，选择「下载图片」；优先 fetch 为 Blob 下载（带文件名），跨域失败时回退浏览器直接下载/打开原图
- 文搜图与图搜图共用；文件名取自标题，自动保留/补全图片扩展名

### English
**Added**
- Right-click an image card or the lightbox to open a menu with **Download image**; downloads via fetch Blob with a filename, falling back to the browser's direct download/open when cross-origin fetch fails
- Shared by text-to-image and image-to-image; the filename comes from the title with a preserved/inferred extension

## [1.6.0-beta.4] - 2026-12-27

### 中文
**修复**
- 侧栏以图搜图时拖入图片会被对话的全局 drop 拦截：在捕获阶段（window capture）接管投放区内拖放并阻止冒泡
**新增**
- 图片卡片：点击**图片**打开大图预览（可点遮罩/×关闭），点击**标题或来源站名**才打开网页；文搜图与图搜图共用

### English
**Fixed**
- Dragging an image into the sidebar image-to-image form was intercepted by the conversation's global drop handler; the form now captures drag/drop in window capture phase and stops propagation
**Added**
- Image cards: click the **image** to open a lightbox preview (close via overlay/×), click the **title or source site name** to open the page; shared by text-to-image and image-to-image results

## [1.6.0-beta.3] - 2026-12-27

### 中文
**修复**
- 浏览 → 图片板块点击后被搜索逻辑重置回「综合」的问题：带 `imageBoard` 的请求不再执行 `setBoard('all')`，图片板块能正常停留并显示原生以文搜图结果

**新增**
- 独立「图片」（以图搜图）支持**拖拽图片文件 / 图片链接**到投放区，或 **Ctrl+V 粘贴**图片
- 支持 JPEG / PNG / GIF / WebP 文件，限制 32 MiB；URL 仅接受 http(s)
- 拖入时投放区高亮，错误显示在表单内

### English
**Fixed**
- Clicking Browse → Images no longer snaps back to All: requests with `imageBoard` skip `setBoard('all')`, so the native text-to-image board stays selected

**Added**
- Standalone Images (image-to-image) accepts **dropped image files / image URLs** and **Ctrl+V pasted images**
- JPEG / PNG / GIF / WebP, up to 32 MiB; URLs must be http(s)
- Drop zone highlights while dragging and shows validation errors inline

## [1.6.0-beta.2] - 2026-12-27

### 中文

**修正接入位置**
- **以文搜图**放在**浏览 → 图片**板块：开启「DeepSeek 原生图片搜索」时，浏览模式的图片板块用 Search API `text_to_image` 的结果替换原网页图片结果；未开启或失败时回退网页图片
- **独立「图片」模式只做以图搜图**：粘贴图片 URL 或上传本地图片（base64），可选辅助文字；不再在该模式显示文字搜索框
- DeepSeek 原生搜图复用 `ctx.deepseekAuth`（账号/API Key）；设置新增开关（默认开），提示计费 5 元 / 1000 次成功请求
- 图片接口错误（关闭、认证、余额、限流、接口失败）都有可读提示

**兼容 DSH 0.4.0-rc.1**
- Workspace `path` 移除的变更已按 `sessionIds` 映射处理（会话搜索工作区标签正常）
- 使用 0.4 的 `ctx.deepseekAuth`；已按 rc.1 安装并验证 Host 搜索工具

**测试**
- 9 个自测套件全部通过；新增浏览图片板块 text_to_image、图片模式仅以图搜图、图片 API 归一化等断言

### English

**Corrected placement**
- **Text-to-image** lives in **Browse → Images**: with "DeepSeek native image search" enabled, the browse image board is replaced by Search API `text_to_image` results; web image results remain as fallback when disabled or unavailable
- The standalone **Images** mode now only does image-to-image (URL or local upload/base64, optional text hint); no text search box in that mode
- Native image search reuses `ctx.deepseekAuth` (account/API key); new setting (on by default) with the ¥5 / 1000 successful requests billing note
- Readable errors for disabled search, auth, balance, rate limit and API failures

**DSH 0.4.0-rc.1 compatibility**
- Workspace `path` removal handled via `sessionIds` mapping (session-search workspace labels work)
- Uses the 0.4 `ctx.deepseekAuth`; installed on rc.1 and verified the Host search tool

**Testing**
- All 9 test suites pass; added assertions for Browse image-board text_to_image, image-mode-only image-to-image and image API normalization

## [1.5.0] - 2026-12-25

对比上一正式版 1.4.7 的更新。

### 中文

**DSH 兼容**
- 适配 DSH 0.3：选区「搜索」改用新的 `conversation.chat.selection-actions`（原生引用保留，不再替换 quote）；右侧栏页签改用内置 `ctx.sidebarRightTabs`（不再依赖已不兼容的 dsh-better-sidebar）；会话跳转用 `ctx.uiWorkspace.openSession`；命令/快捷键接入 `ctx.commandUi` / `ctx.shortcuts`
- 审计 DSH 0.3.0-rc.2 / 0.4.0-alpha.1 升级项：rc.2 仅 Computer Use 构建清理；0.4 的 Workspace 环境模型变化已兼容（工作区映射按 sessionIds）
- 修掉选区「搜索」的双层胶囊，现在与原生「引用文本」共用同一个胶囊条

**新增**
- **搜索范围**（右上角）：网络 / 会话 / 网络与会话
- **本机会话搜索**：显示标题、工作区、命中片段、时间；点击跳转原会话，悬停显示「工作区 - 会话」；命中关键词加粗
- 会话全文索引关闭（DSH 默认 `openAt: never`）时自动扫描最近 60 个本机会话，中文短语也能搜到
- 仅会话模式使用专属加载状态，不再误显示联网/精读阶段
- **斜杠命令**：`/search`、`/wiki`、`/browse`；有选中文字时带入（不产生模型消息）
- **快捷键**：默认 `Mod+Shift+S` 打开 AI 搜索，可在 DSH 键盘快捷键设置里修改
- **右侧栏「AI 搜索」页签**：可从右侧栏引导/加号打开，支持多开、引擎栏与结果侧开

**测试**
- 8 个自测套件全部通过

### English

Changes compared to the previous stable release 1.4.7.

**DSH compatibility**
- DSH 0.3: selection Search now uses `conversation.chat.selection-actions` (the native Quote surface stays); the right sidebar tab uses the built-in `ctx.sidebarRightTabs` instead of the incompatible dsh-better-sidebar; session jumps use `ctx.uiWorkspace.openSession`; commands and shortcuts use `ctx.commandUi` / `ctx.shortcuts`
- Audited DSH 0.3.0-rc.2 / 0.4.0-alpha.1 upgrade items: rc.2 is a Computer Use build cleanup only; the 0.4 Workspace environment change is handled (mapping by sessionIds)
- Fixed the doubled selection pill: Search now shares the native Quote capsule

**Added**
- **Search scope** (top right): Web / Sessions / Web + sessions
- **Local session search**: title, workspace, matching snippet and time; click to open the session; hover shows "workspace - session"; matched keywords are bold
- When the DSH full-text index is off (default `openAt: never`), falls back to scanning the latest 60 local sessions, including Chinese phrases
- Session-only loading now shows a session-specific state instead of web/retrieval stages
- **Slash commands**: `/search`, `/wiki`, `/browse` (use selected text when available, no model message)
- **Shortcut**: `Mod+Shift+S` by default, customizable in DSH Keyboard shortcuts
- **Right sidebar "AI Search" tab**: open from the guide/add control, with multiple tabs, engine rail and side-opening results

**Testing**
- All 8 test suites pass

## [1.4.7] - 2026-11-29

### 中文

**修复**
- README 补充完整英文说明（中文在上、英文在下），恢复 npm / GitHub 说明页缺失的英文内容
- README 同步 1.4.6 的选中文本搜索设置、历史单条删除与 history API 参数

### English

**Fixed**
- Added a complete English README section (Chinese first, English below), restoring the missing English content on the npm / GitHub description pages
- Synced the README with the 1.4.6 selection-search settings, single-entry history removal and history API parameters

## [1.4.6] - 2026-11-24

对比上一正式版 1.4.5-fix1 的更新。

### 中文

**新增**
- **选中文本搜索**：在对话里选中文字后，浮动工具栏显示「引用 + 搜索」；点「搜索」自动打开 AI 搜索并预填选中文字，按设置执行
- 选中搜索**普通模式**（单选）：答疑 / 百科 / 浏览 / 搜索引擎（百度、必应、Google、搜狗、自定义引擎；引擎模式直接跳结果页），默认百科
- **答疑检测**（默认开启）：检测到问句时改用答疑，否则使用普通模式；不再按文本长度猜测模式
- 选中搜索**打开位置**偏好：搜索主页 / 侧边栏（侧边栏需要 dsh-better-sidebar，不可用时自动回退主页）
- 插件详情页资源：`docs/DETAIL.md` / `docs/DETAIL.zh.md` + 功能预览 `preview.svg`，locale 声明 `meta.detail`

**改进**
- 设置导航图标改用 DSH 0.2+ 官方 `settings.section.icon` 槽位（放大镜 SVG），删除旧的 DOM 标记 + CSS mask，修复新版下「放大镜 + 默认齿轮」双图标并存的问题；旧版 DSH 自动回退默认图标
- 搜索历史支持**单条删除**：每条历史旁的 × 可单独移除（`POST /history` 新增 `action=remove`）
- 对照 DSH 0.2.2 升级指南完成兼容性审计（搜索默认提供方、右键菜单图标等变化不影响本插件）
- 更新插件描述，补充官网识别、自定义 API/模型、历史来源筛选与选中文本搜索
- 明确 MIT 许可证：仓库含 `LICENSE`，npm 包内也会附带

**测试**
- 7 个自测套件全部通过；新增选中搜索、问句检测、普通模式/引擎/打开位置校验、单条历史删除、图标槽位注册等断言

### English

Changes compared to the previous stable release 1.4.5-fix1.

**Added**
- **Search selected text**: selecting text in a conversation shows a "Quote + Search" toolbar; Search opens AI Search with the selection prefilled and runs according to settings
- **Normal mode** for selection search (single choice): Answers / Encyclopedia / Browse / Search engine (Baidu, Bing, Google, Sogou or a custom engine; engine mode opens the result page directly), defaults to Encyclopedia
- **Question detection** (on by default): question-like selections switch to Answers, everything else uses the normal mode; no more guessing from text length
- **Open in** preference for selection search: search page / sidebar (sidebar needs dsh-better-sidebar and falls back to the search page)
- Plugin detail resources: `docs/DETAIL.md` / `docs/DETAIL.zh.md` plus a feature preview `preview.svg`, declared through locale `meta.detail`

**Changed**
- The settings navigation icon now uses DSH 0.2+'s official `settings.section.icon` slot (a magnifier SVG); the old DOM-marker + CSS-mask approach is removed, fixing the duplicated magnifier + default gear icon on newer DSH. Older DSH versions fall back to the default icon
- Search history supports **single-entry removal** through the × next to each entry (`POST /history` gains `action=remove`)
- Compatibility audit against the DSH 0.2.2 upgrade guides confirmed no impact from the web-search default provider, context-menu icons, or related changes
- Refreshed the plugin description to cover official-site recognition, custom APIs/models, source-filtered history and selection search
- Clarified the MIT license: the repository contains `LICENSE` and the npm package ships it too

**Testing**
- All 7 test suites pass; added assertions for selection search, question detection, normal-mode/engine/open-in validation, single-entry history removal and the settings icon slot

## [1.4.5-fix1] - 2026-11-01

### 中文

**改进**
- 搜索历史新增**来源标记**：每条记录标注「页面」或「AI 工具」（Agent 通过 `curated_search` 发起的搜索）
- 搜索页「最近搜索」增加**来源筛选**：全部 / 页面 / AI 工具；某一来源没有记录时，对应按钮自动隐藏
- 旧版本历史没有来源字段，读取时归为 `legacy`，只显示「历史」徽章，**不作为独立筛选项**，避免长期保留过渡分类
- 设置页搜索历史显示**按来源统计**（页面 X · AI 工具 Y；有旧记录时追加「历史 Z」）
- 历史文件升级为 `{ version: 2, items: [...] }`：读取时自动兼容旧版纯数组文件，写入时统一新格式，后续迁移有版本号可依
- `GET /history` 返回每条记录的 `source`，并新增按来源的 `counts` 统计

**修复**
- 页面搜索和 Agent 工具调用混在同一份历史里、无法区分的问题

**测试**
- 7 个自测套件全部通过；新增来源记录、旧数组迁移、来源筛选/空筛选隐藏、按来源统计、历史文件版本等断言

### English

**Changed**
- Search history entries now carry a **source marker**: "Page" or "AI tool" (searches started by an
  agent through `curated_search`)
- The "Recent searches" list gained a **source filter**: All / Page / AI tool; a source with no
  entries hides its button automatically
- Legacy entries without a source are read as `legacy`, shown with a "Legacy" badge and **not**
  exposed as a separate filter, so the transitional category does not live on in the UI
- The settings history section shows **per-source counts** (Page X · AI tool Y; "legacy Z" appended
  when present)
- The history file is now `{ version: 2, items: [...] }`: old array files are migrated on read and
  new writes use the versioned format
- `GET /history` now returns `source` per entry plus per-source `counts`

**Fixed**
- Page searches and agent tool calls could no longer be told apart in the shared history

**Testing**
- All 7 test suites pass; added assertions for recorded sources, legacy array migration, source
  filtering / empty-filter hiding, per-source counts and the versioned history file

## [1.4.4] - 2026-10-30

### 中文

**新增**
- 浏览模式官网识别：搜索品牌词时只把**官网首页**置顶并标「官方」。内置 258 个品牌（必应 / Steam / 米哈游 / 原神 / 崩坏系列 / ChatGPT / Claude / 通义 / 文心一言 / 豆包 / Kimi / 汽车 / 银行 / 餐饮 / 零售 等），官网域名下的其它页面（如 `ir.baidu.com` 股价页、搜索页、文章页）不算官网；结果里没有官网首页时第 1 页补一条；「综合」新增「官方」置顶分组；非品牌词不会误标
- 设置新增「官网识别映射」：品牌名 + 别名（逗号分隔）+ 官网首页 URL，不限条数，支持 Excel（.xlsx）/ CSV 导入，自定义映射优先于内置表
- 设置新增「自定义 API 和模型」：自定义搜索 API（Tavily / 博查 / SearXNG / Serper）与自定义思考模型（OpenAI 兼容接口 + 思考强度：跟随模型 / 低 / 中 / 高）；默认都使用 Harness 自带服务，打开开关才生效
- 设置侧栏「AI 搜索」使用自己的放大镜图标（此前是默认齿轮）

**改进**
- 浏览模式图片板块改为多源检索：用 `site:` 定向 Pexels / Pixabay / Unsplash / 花瓣 / 堆糖 / 500px / Flickr 等图片站并按页轮换；图片类型只认图片站
- 图片板块只放抓到缩略图的条目，无图条目降级为文字条目，不再出现空图占位
- 卡片缩略图改为「有才显示」：拿不到图不再显示空图片框，直接纯文字卡片；图片直链直接当缩略图
- 视频封面按平台获取：YouTube 用 i.ytimg.com、Vimeo 用 vumbnail、B 站走公开 view 接口并自动重试；首屏没拿到封面的视频在页面渲染后逐条懒补（Host `/cover` 接口 + B 站浏览器直连兜底）
- 视频封面尝试上限 6 → 12 条，缩略图总预算 5s → 12s，并发限制 5 路，减少搜索服务限流导致「同站视频有的有图、有的没图」

**修复**
- 图片板块空图占位：无图条目不再进入图片板块，也不显示空图片框
- 同站视频封面不一致：不再只推导 YouTube 封面并抓少量 `og:image`，改为按平台统一获取并在渲染后补齐

**测试**
- 7 个自测套件全部通过；新增官网识别、自定义 API、图片/视频缩略图、设置校验等断言

### English

**Added**
- Official-site recognition in browse mode: brand queries pin the **official homepage** and badge it "Official". Ships with 258 built-in brands (Bing / Steam / miHoYo / Genshin Impact / Honkai series / ChatGPT / Claude / Tongyi / ERNIE / Doubao / Kimi / auto / banks / food / retail and more). Other pages on the official domain (the `ir.baidu.com` stock page, search pages, article pages) do not count; when results lack the homepage, page 1 adds an entry; the All board gains a pinned "Official" group; non-brand queries are never mislabelled
- New "Official-site mappings" setting: brand name + comma-separated aliases + official homepage URL, no entry limit, with Excel (.xlsx) / CSV import; custom entries take precedence over the built-in map
- New "Custom API & models" setting: custom search API (Tavily / Bocha / SearXNG / Serper) and a custom OpenAI-compatible thinking model with thinking effort (model default / low / medium / high); both use Harness services by default and only apply when switched on
- The "AI Search" settings nav row now uses its own magnifier icon (previously the generic gear)

**Changed**
- The browse image board now searches multiple image sites with `site:` (Pexels / Pixabay / Unsplash / Huaban / Duitang / 500px / Flickr, rotated per page); only image sites count as images
- Only items with thumbnails stay in the image board; imageless items degrade to text entries, so empty placeholders are gone
- Thumbnails now render only when available: cards without an image no longer show an empty box and fall back to text; direct image URLs are used as thumbnails
- Video covers are resolved per platform: YouTube via i.ytimg.com, Vimeo via vumbnail, Bilibili via the public view API with retries; videos still missing a cover after the first batch are lazily enriched after render (host `/cover` endpoint with a Bilibili browser fallback)
- Video cover cap raised 6 → 12, thumbnail budget 5s → 12s with concurrency limited to 5, reducing "some videos on the same site have covers while others don't"

**Fixed**
- Empty image placeholders in the image board: imageless items are no longer placed there and no empty box is rendered
- Inconsistent video covers on the same site: covers are now resolved per platform instead of only deriving YouTube covers and fetching a few `og:image` values, with lazy enrichment after render

**Testing**
- All 7 test suites pass; assertions added for official-site recognition, custom APIs, image/video thumbnails and settings validation

## [1.4.3-fix1] - 2026-10-30

### 中文

**修复**
- `package.json` 补齐 `repository` / `homepage` / `bugs` / `license`（MIT）/ `keywords` / `author`，
  npm 页面现在能链接回 GitHub 仓库
- 答疑模式的「精读」口径：新增 `fetchAttempted` / `fetchFailed` / `curationBasis` 统计，
  正文未读取或只读到部分时，界面与工具文案改为「精读 x/y 篇」或「未读取正文（摘要基于检索片段）」，
  不再出现「精读 0 篇」却仍有摘要的误导
- `curated_search` 工具补齐 `exclude` 参数并在浏览模式翻页时透传，翻页可以按 URL 去重
  （此前只有客户端会传 exclude）
- 浏览模式：「综合」改为全部候选（最多 36 条）按加权分排序，文章 / 视频 / 图片分栏是它的
  子集（各最多 12 条），修复「分栏里出现综合中没有的条目」

**测试**
- 6 个自测套件全部通过；新增了分栏 ⊆ 综合、工具 exclude 透传、精读口径提示等断言

### English

**Fixed**
- Added `repository` / `homepage` / `bugs` / `license` (MIT) / `keywords` / `author` to
  `package.json`, so the npm page links back to the GitHub repository
- Q&A "pages read" reporting: new `fetchAttempted` / `fetchFailed` / `curationBasis` stats; when page
  text could not be read (or only partly), the UI and tool text now say "x/y pages read" or "no page
  text read (summary from search snippets)" instead of a misleading "0 pages read" with a summary
- `curated_search` now declares and forwards the `exclude` parameter for browse pagination, so pages
  can be deduplicated by URL from the tool as well (previously only the UI passed it)
- Browse: the All board is now the full candidate list (up to 36) sorted by weighted score, and the
  article/video/image boards are subsets of it (up to 12 each), fixing board items missing from All

**Testing**
- All 6 test suites pass; added assertions for board-subset invariants, tool `exclude` forwarding and
  the new pages-read wording

## [1.4.3] - 2026-10-29

### 中文

**新增**
- **更好的侧边栏（dsh-better-sidebar）适配**：在宿主右侧栏注册「AI 搜索」页签（可在设置里关闭）
- 侧边栏里的搜索页左侧带**引擎栏**：AI 搜索（默认）/ 百度 / 必应 / Google / 搜狗 + 自定义引擎
- **像浏览器一样多开**：右侧栏可同时打开多个 AI 搜索页签，每个页签有独立的输入、模式、结果与板块
- 结果 / 来源 / 图片 / 浏览卡片默认在**侧边栏浏览器**里打开，也可改为系统默认浏览器
- 设置里可添加**多个自定义搜索引擎**（名称 + 网址模板，`*#*#*#*` 代替搜索词），可删除、可设为默认
- 统一风格的引擎图标（24×24 单色）：百度 / Google 用官方 logo 路径，必应 / 搜狗同风格手绘，
  自定义引擎用首字母方块

**改进**
- 切换到非 AI 引擎时自动隐藏三模式（答疑 / 百科 / 浏览）切换
- 删除正在使用的自定义引擎后，默认引擎自动回落 AI 搜索
- 没有安装 better-sidebar 的用户完全不受影响（可选注入，检测不到就跳过）

**Beta 过程**
- `1.4.3-beta.1`：侧边栏适配初版（页签、左侧引擎栏、链接打开方式、适配开关）
- `1.4.3-beta.2`：统一引擎图标；自定义搜索引擎；页签多开的第一版（描述符层）
- `1.4.3-beta.3`：改用宿主 `sidebarRightTabs` 的 `multiple: true`，实现真正的浏览器式多开，
  并按页签 id 隔离页面状态

**测试**
- 6 个自测套件全部通过；新增了原生页签注册（multiple / guide / 页签实体槽）、
  多实例渲染、自定义引擎增删与校验、引擎栏图标等断言

### English

**Added**
- **dsh-better-sidebar integration**: registers an "AI Search" tab in the host right sidebar
  (can be turned off in Settings)
- The sidebar search page has a **left engine rail**: AI Search (default) / Baidu / Bing / Google /
  Sogou, plus custom engines
- **Browser-like multi-tab**: several AI Search tabs can be open at once in the right sidebar, each
  with independent input, mode, results and board
- Result/source/image/feed cards open in the **sidebar browser** by default; switchable to the
  system browser
- Add **multiple custom search engines** in Settings (name + URL template with `*#*#*#*` as the query
  placeholder); deletable and usable as the default engine
- Unified 24×24 monochrome engine icons: official logo paths for Baidu/Google, hand-drawn matching
  glyphs for Bing/Sogou, letter tiles for custom engines

**Changed**
- The three mode tabs (Answers / Encyclopedia / Browse) hide automatically for non-AI engines
- Removing the custom engine in use resets the default engine to AI Search
- Users without dsh-better-sidebar are unaffected (optional injection, skipped when absent)

**Beta history**
- `1.4.3-beta.1`: first sidebar integration (tab, engine rail, link opening, adapt toggle)
- `1.4.3-beta.2`: unified engine icons; custom search engines; first multi-tab attempt at the
  descriptor level
- `1.4.3-beta.3`: switched to the host's `sidebarRightTabs` with `multiple: true` for real
  browser-like multi-tab, with per-tab state isolation

**Testing**
- All 6 test suites pass; added assertions for native tab registration (multiple/guide/body slot),
  multi-instance rendering, custom-engine add/remove/validation, and the engine rail icons

## [1.4.2] - 2026-10-28

### 中文
- **安全加固**：移除无来源守卫的 `GET /search` 调试接口；所有接口要求本地客户端请求头
  `x-dsh-ai-search: 1`，并校验回环 Host/Origin（防跨站与 DNS rebinding）；搜索限流 10 次/分钟；
  响应加 `nosniff` / `no-referrer`，不输出 CORS 头
- 破坏性变更：`GET /search` 不再可用；本机 curl 调试需带请求头；升级后刷新页面

### English
- **Security hardening**: removed the unguarded `GET /search` debug endpoint; every endpoint now
  requires the local-client header `x-dsh-ai-search: 1` plus loopback Host/Origin validation
  (cross-site and DNS-rebinding protection); search is rate-limited to 10/min; responses add
  `nosniff` / `no-referrer` and never emit CORS headers
- Breaking: `GET /search` is gone; local curl debugging needs the header; refresh the page after
  upgrading

## [1.4.1] - 2026-10-27

### 中文
- 站点上限按类型区分（视频/图片站 10 条，普通站 5 条），超出只标「已精简」，不再算广告
- 放宽广告判定：去掉佣金/返利/领券/优惠券码/限时特惠等弱信号，移除 newsbreak.com

### English
- Per-site caps by type (video/image sites 10, ordinary sites 5); overflow is labeled "trimmed"
  instead of being counted as ads
- Relaxed ad detection: dropped weak signals (commission/cashback/coupons/flash sales) and removed
  newsbreak.com from the blocklist

## [1.4.0] - 2026-10-27

### 中文
- 新增设置「切换页面时保留结果」；「综合」板块固定按 文章 → 视频 → 图片 排列
- 视频只认大型视频站并以 `site:` 定向检索，卡片标出来源平台

### English
- New "Keep results across panel switches" setting; the All board uses a fixed
  Articles → Videos → Images order
- Videos only come from major platforms and are searched with `site:`; cards show the source platform

## [1.3.0] - 2026-10-27

### 中文
- 三种搜索模式：答疑 / 百科 / 浏览；百科词条（档位可调）、浏览四板块与三指标权重、下一页去重
- `curated_search` 工具支持 `mode` / `page`

### English
- Three modes: Answers / Encyclopedia / Browse; encyclopedia entries with detail tiers, browse
  boards with three weighted metrics and deduplicated pagination
- `curated_search` gains `mode` / `page`

## [1.2.0] - 2026-10-27

### 中文
- 改名「AI 搜索」；开始页精简；独立设置页（结果语言跟随 Harness）；搜索历史

### English
- Renamed to "AI Search"; simplified start page; standalone settings page (result language follows
  Harness); search history

## [1.1.0] - 2026-10-27

### 中文
- 精读预算 6 秒、只读前 2 篇；补充追踪参数清理；摘要去重多语言版本

### English
- 6-second reading budget, top-2 pages only; extra tracking params stripped; deduplicate language
  variants in summaries

## [1.0.0] - 2026-10-27

### 中文
- 首个版本：联网检索 → 广告过滤 → 精读 → AI 汇总排序；`curated_search` 工具；HTTP 接口

### English
- Initial release: retrieval → ad filtering → page reading → AI curation; `curated_search` tool;
  HTTP API