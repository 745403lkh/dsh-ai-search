/**
 * 会话搜索：把 DSH 的 sessionQuery 结果整理成 AI 搜索页可展示的会话条目。
 *
 * DSH 0.3 默认把全文索引设为 openAt:never（搜索是 opt-in），所以先尝试
 * searchSessions；索引不可用或没有命中时，退回 filterEvents 的字面文本扫描，
 * 保证本机会话仍能搜到。扫描只覆盖最近的会话，避免拖慢页面。
 */

/**
 * @typedef {{ id: string, title: string, workspace: string, snippet: string, time: number | null, origin: string | null }} SessionSearchItem
 */

/**
 * 取一个 Host 服务；服务随组合/启动时序变化，调用时读取。
 * @param {object} ctx
 * @param {string} name
 * @returns {any}
 */
function serviceOf(ctx, name) {
  try {
    if (typeof ctx.get === 'function') return ctx.get(name)
  } catch {
    /* 服务可能尚未就绪 */
  }
  try {
    return ctx[name]
  } catch {
    return undefined
  }
}

/**
 * 从标题观察里取标题文本。
 * @param {any} observation
 * @returns {string}
 */
function titleOf(observation) {
  if (observation === null || observation === undefined) return ''
  if (typeof observation.title === 'string') return observation.title
  if (observation.title !== null && observation.title !== undefined && typeof observation.title.title === 'string') {
    return observation.title.title
  }
  if (observation.value !== null && observation.value !== undefined) {
    if (typeof observation.value.title === 'string') return observation.value.title
    if (observation.value.title !== null && observation.value.title !== undefined && typeof observation.value.title.title === 'string') {
      return observation.value.title.title
    }
  }
  return ''
}

/**
 * 把会话标题快照映射成 id → 标题。
 * @param {any} query
 * @param {readonly string[]} ids
 * @returns {Promise<Map<string, string>>}
 */
async function titlesOf(query, ids) {
  const titles = new Map()
  if (ids.length === 0 || typeof query.readTitleSnapshots !== 'function') return titles
  try {
    const observations = await query.readTitleSnapshots(ids)
    for (const observation of observations ?? []) {
      const id = observation !== null && observation !== undefined && observation.sessionId !== undefined
        ? String(observation.sessionId)
        : ''
      const title = titleOf(observation)
      if (id !== '' && title !== '') titles.set(id, title)
    }
  } catch {
    /* 标题失败不影响会话命中 */
  }
  return titles
}

/**
 * 建 id → 工作区名的索引；同时保留路径用于兜底匹配。
 * @param {any} workspaces
 * @returns {{ byId: Map<string, string>, byPath: Array<{ path: string, title: string }> }}
 */
function workspaceIndex(workspaces) {
  const byId = new Map()
  const byPath = []
  for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
    if (workspace === null || workspace === undefined) continue
    const title = typeof workspace.title === 'string' ? workspace.title : ''
    if (typeof workspace.path === 'string' && title !== '') byPath.push({ path: workspace.path, title })
    for (const sessionId of Array.isArray(workspace.sessionIds) ? workspace.sessionIds : []) {
      if (title !== '') byId.set(String(sessionId), title)
    }
  }
  byPath.sort((left, right) => right.path.length - left.path.length)
  return { byId, byPath }
}

/**
 * 按 cwd 找最长前缀工作区。
 * @param {Array<{ path: string, title: string }>} byPath
 * @param {unknown} cwd
 * @returns {string}
 */
function workspaceForPath(byPath, cwd) {
  if (typeof cwd !== 'string' || cwd === '') return ''
  for (const workspace of byPath) {
    const base = workspace.path.endsWith('/') || workspace.path.endsWith('\\') ? workspace.path : workspace.path + (workspace.path.includes('\\') ? '\\' : '/')
    if (cwd === workspace.path || cwd.startsWith(base)) return workspace.title
  }
  return ''
}

/**
 * 从事件文本里截出围绕命中词的短片段。
 * @param {unknown} text
 * @param {string} query
 * @returns {string}
 */
function snippetOf(text, query) {
  if (typeof text !== 'string' || text === '') return ''
  const flat = text.replace(/\s+/g, ' ').trim()
  const index = flat.toLowerCase().indexOf(query.toLowerCase())
  if (index < 0) return flat.slice(0, 180)
  const start = Math.max(0, index - 60)
  const end = Math.min(flat.length, index + query.length + 120)
  return `${start > 0 ? '…' : ''}${flat.slice(start, end)}${end < flat.length ? '…' : ''}`
}

/**
 * 把命中的 header + bestMatch 整理成页面条目。
 * @param {any} query
 * @param {Array<{ header: any, bestMatch?: any }>} hits
 * @param {any} registry
 * @param {number} limit
 * @returns {Promise<SessionSearchItem[]>}
 */
async function itemsFromHits(query, hits, registry, limit) {
  const selected = hits.slice(0, Math.max(1, limit))
  if (selected.length === 0) return []
  const workspaces = registry !== null && registry !== undefined && typeof registry.list === 'function' ? registry.list() : []
  const index = workspaceIndex(workspaces)
  const ids = selected.map((hit) => String(hit.header.id))
  const titles = await titlesOf(query, ids)
  return selected.map((hit) => {
    const header = hit.header
    const id = String(header.id)
    const cwd = typeof header.cwd === 'string' ? header.cwd : ''
    const workspace = index.byId.get(id) || workspaceForPath(index.byPath, cwd) || ''
    const best = hit.bestMatch ?? {}
    return {
      id,
      title: titles.get(id) || '',
      workspace,
      cwd,
      snippet: typeof best.snippet === 'string' ? best.snippet : '',
      time: typeof best.time === 'number' ? best.time : null,
      origin: typeof header.origin === 'string' ? header.origin : null,
    }
  })
}

/**
 * 全文索引不可用（默认 openAt:never）或没有命中时的字面扫描回退。
 * 只扫最近 60 个非子代理会话；命中到 limit 条就停。
 * @param {any} sessionQuery
 * @param {string} query
 * @param {any} registry
 * @param {number} limit
 * @returns {Promise<{ items: SessionSearchItem[], scanned: number }>}
 */
async function scanSessions(sessionQuery, query, registry, limit) {
  if (typeof sessionQuery.listSessions !== 'function' || typeof sessionQuery.filterEvents !== 'function') {
    return { items: [], scanned: 0 }
  }
  let sessions
  try {
    sessions = await sessionQuery.listSessions()
  } catch {
    return { items: [], scanned: 0 }
  }
  const recent = (Array.isArray(sessions) ? sessions : [])
    .filter((record) => record !== null && record !== undefined && record.header !== undefined && record.header.origin !== 'subagent')
    .slice(0, 60)
  const hits = []
  let scanned = 0
  for (const record of recent) {
    scanned += 1
    try {
      const events = await sessionQuery.filterEvents(record.header.id, [{ kind: 'text', text: query }])
      const docs = Array.isArray(events) ? events : Array.isArray(events?.items) ? events.items : []
      const match = docs.find((event) => event !== null && event !== undefined && typeof event.text === 'string')
      if (match === undefined) continue
      hits.push({
        header: record.header,
        bestMatch: {
          snippet: snippetOf(match.text, query),
          time: typeof match.time === 'number' ? match.time : null,
        },
      })
      if (hits.length >= limit) break
    } catch {
      /* 单个会话读取失败不影响其它会话 */
    }
  }
  return { items: await itemsFromHits(sessionQuery, hits, registry, limit), scanned }
}

/**
 * 搜索本机会话；任何服务不可用都返回 available=false，而不是破坏网络搜索结果。
 *
 * @param {object} ctx Host 上下文
 * @param {unknown} rawQuery
 * @param {number} [limit]
 * @returns {Promise<{ available: boolean, items: SessionSearchItem[], error?: string, method?: string }>}
 */
export async function searchSessions(ctx, rawQuery, limit = 8) {
  const query = typeof rawQuery === 'string' ? rawQuery.replace(/\s+/g, ' ').trim() : ''
  if (query === '') return { available: true, items: [] }
  const sessionQuery = serviceOf(ctx, 'sessionQuery')
  if (sessionQuery === null || sessionQuery === undefined) {
    return { available: false, items: [], error: '本机会话搜索服务未加载' }
  }

  const pageLimit = Math.max(1, Math.min(12, Number(limit) || 8))
  const registry = serviceOf(ctx, 'workspaceRegistry')
  let hits = []
  let ftsFailed = false
  try {
    if (typeof sessionQuery.searchSessions === 'function') {
      const page = await sessionQuery.searchSessions({ query, limit: pageLimit })
      hits = (Array.isArray(page?.items) ? page.items : []).filter((hit) => {
        const header = hit?.header
        return header !== null && header !== undefined && header.origin !== 'subagent'
      })
    } else {
      ftsFailed = true
    }
  } catch {
    ftsFailed = true
  }

  if (hits.length > 0) {
    return { available: true, method: 'fts', items: await itemsFromHits(sessionQuery, hits, registry, pageLimit) }
  }

  const scanned = await scanSessions(sessionQuery, query, registry, pageLimit)
  if (scanned.scanned > 0) {
    return { available: true, method: 'scan', items: scanned.items, scanned: scanned.scanned }
  }
  if (ftsFailed) {
    return { available: true, method: 'scan', items: [], error: '本机会话全文搜索未启用，且没有可扫描的会话' }
  }
  return { available: true, method: 'fts', items: [] }
}
