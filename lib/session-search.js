/**
 * 会话搜索：把 DSH 0.3 的 sessionQuery 结果整理成 AI 搜索页可展示的会话条目。
 *
 * 只读本机会话历史，不发起网络请求；服务缺席时返回 available=false，
 * 让网络搜索继续可用。
 */

/**
 * @typedef {{ id: string, title: string, workspace: string, cwd: string, snippet: string, time: number | null, origin: string | null }} SessionSearchItem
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
  if (observation.value !== null && observation.value !== undefined && typeof observation.value.title === 'string') {
    return observation.value.title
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
 * 搜索本机会话；任何服务不可用都返回 available=false，而不是破坏网络搜索结果。
 *
 * @param {object} ctx Host 上下文
 * @param {unknown} rawQuery
 * @param {number} [limit]
 * @returns {Promise<{ available: boolean, items: SessionSearchItem[], error?: string }>}
 */
export async function searchSessions(ctx, rawQuery, limit = 8) {
  const query = typeof rawQuery === 'string' ? rawQuery.replace(/\s+/g, ' ').trim() : ''
  if (query === '') return { available: true, items: [] }
  const sessionQuery = serviceOf(ctx, 'sessionQuery')
  if (sessionQuery === null || sessionQuery === undefined || typeof sessionQuery.searchSessions !== 'function') {
    return { available: false, items: [], error: '本机会话搜索服务未加载' }
  }

  let page
  try {
    page = await sessionQuery.searchSessions({ query, limit: Math.max(1, Math.min(12, Number(limit) || 8)) })
  } catch (error) {
    return {
      available: false,
      items: [],
      error: error instanceof Error ? error.message : String(error),
    }
  }

  const hits = (Array.isArray(page?.items) ? page.items : []).filter((hit) => {
    const header = hit?.header
    return header !== null && header !== undefined && header.origin !== 'subagent'
  })
  if (hits.length === 0) return { available: true, items: [] }

  const registry = serviceOf(ctx, 'workspaceRegistry')
  const workspaces = registry !== null && registry !== undefined && typeof registry.list === 'function'
    ? registry.list()
    : []
  const index = workspaceIndex(workspaces)
  const ids = hits.map((hit) => String(hit.header.id))
  const titles = await titlesOf(sessionQuery, ids)
  const items = hits.map((hit) => {
    const header = hit.header
    const id = String(header.id)
    const cwd = typeof header.cwd === 'string' ? header.cwd : ''
    const workspace = index.byId.get(id) || workspaceForPath(index.byPath, cwd) || ''
    const title = titles.get(id) || ''
    const best = hit.bestMatch ?? {}
    return {
      id,
      title,
      workspace,
      cwd,
      snippet: typeof best.snippet === 'string' ? best.snippet : '',
      time: typeof best.time === 'number' ? best.time : null,
      origin: typeof header.origin === 'string' ? header.origin : null,
    }
  })
  return { available: true, items }
}
