/**
 * DeepSeek 原生图片搜索（Search API，2026-12-25 上线）：
 *   text_to_image  以文搜图
 *   image_to_image 以图搜图（URL 或 base64，可带辅助文字）
 *
 * 复用 DSH 的 ctx.deepseekAuth（账号登录或 API Key），插件自身不保存密钥。
 * 计费：Search API 每 1000 次成功请求 5 元，图文同价；仅在用户开启原生图片搜索时调用。
 */

import { createError } from './errors.js'

/**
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
 * @param {unknown} value
 * @param {number} fallback
 * @returns {number}
 */
function clampCount(value, fallback = 20) {
  const n = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10)
  if (!Number.isFinite(n)) return fallback
  return Math.max(1, Math.min(50, Math.round(n)))
}

/**
 * @param {unknown} url
 * @returns {string}
 */
function hostOf(url) {
  if (typeof url !== 'string' || url === '') return ''
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/**
 * @param {any} result
 * @returns {object}
 */
function normalizeImageResult(result) {
  const image = result !== null && typeof result === 'object' && result.image !== null && typeof result.image === 'object' ? result.image : {}
  const pageUrl = typeof result?.url === 'string' ? result.url : ''
  const thumbnail = typeof image.thumbnail_url === 'string' && image.thumbnail_url !== ''
    ? image.thumbnail_url
    : typeof image.url === 'string' && image.url !== ''
      ? image.url
      : typeof image.originurl === 'string' ? image.originurl : ''
  const original = typeof image.originurl === 'string' && image.originurl !== ''
    ? image.originurl
    : typeof image.url === 'string' ? image.url : ''
  const title = typeof result?.title === 'string' && result.title !== ''
    ? result.title
    : typeof image.image_alt === 'string' && image.image_alt !== ''
      ? image.image_alt
      : hostOf(pageUrl)
  return {
    url: pageUrl,
    pageUrl,
    title,
    snippet: typeof result?.snippet === 'string' ? result.snippet : '',
    summary: typeof result?.summary === 'string' ? result.summary : '',
    thumbnail,
    original,
    imageAlt: typeof image.image_alt === 'string' ? image.image_alt : '',
    domain: typeof result?.site_name === 'string' && result.site_name !== '' ? result.site_name : hostOf(pageUrl),
    siteName: typeof result?.site_name === 'string' ? result.site_name : '',
    date: typeof result?.date === 'string' ? result.date : '',
    score: typeof result?.rerank_score === 'number' ? result.rerank_score : 0,
    official: false,
  }
}

/**
 * 调用 DeepSeek Search API 的图片搜索。
 *
 * @param {object} ctx Host 上下文
 * @param {{ type?: string, query?: string, image?: { url?: string, base64?: string }, count?: number }} input
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ ok: true, type: string, query: string, images: object[], count: number }>}
 */
export async function searchDeepseekImages(ctx, input, signal) {
  const type = input?.type === 'image_to_image' ? 'image_to_image' : 'text_to_image'
  const query = typeof input?.query === 'string' ? input.query.trim() : ''
  if (type === 'text_to_image' && query === '') throw createError('INVALID_QUERY', '以文搜图需要搜索词')
  const image = input?.image
  if (type === 'image_to_image') {
    if (image === null || typeof image !== 'object' || (typeof image.url !== 'string' && typeof image.base64 !== 'string')) {
      throw createError('INVALID_IMAGE', '以图搜图需要图片 URL 或图片数据')
    }
    if (typeof image.url === 'string' && image.url !== '') {
      try {
        const parsed = new URL(image.url)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol')
      } catch {
        throw createError('INVALID_IMAGE', '图片 URL 必须是 http(s) 地址')
      }
    }
  }

  const auth = serviceOf(ctx, 'deepseekAuth')
  if (auth === null || auth === undefined || typeof auth.authorize !== 'function') {
    throw createError('DEEPSEEK_AUTH_UNAVAILABLE', 'DSH 的 DeepSeek 认证服务未加载，无法使用原生图片搜索')
  }
  const authorization = await auth.authorize(
    {
      consumer: 'dsh-ai-search',
      accepts: ['account', 'api-key'],
      billing: 'auto',
      destination: { path: '/v1/tools/search' },
    },
    signal,
  )
  if (authorization === null || authorization === undefined || typeof authorization.endpoint !== 'string') {
    throw createError('DEEPSEEK_AUTH_MISSING', '未找到可用的 DeepSeek 账号或 API Key；请先在 DSH 中登录或配置 API Key')
  }

  const body = {
    type,
    count: clampCount(input?.count, 20),
    need_content: false,
  }
  if (query !== '') body.query = query
  if (type === 'image_to_image') {
    const imageBody = {}
    if (typeof image.url === 'string' && image.url !== '') imageBody.url = image.url
    else imageBody.base64 = image.base64
    body.image = imageBody
  }

  let response
  try {
    response = await fetch(authorization.endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { ...(authorization.headers || {}), 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error && (error.name === 'AbortError' || error.name === 'TimeoutError')) throw error
    throw createError('DEEPSEEK_IMAGE_FAILED', `DeepSeek 图片搜索请求失败：${error instanceof Error ? error.message : String(error)}`)
  }

  if (response.status === 401 && typeof authorization.reject === 'function') {
    try {
      authorization.reject()
    } catch {
      /* ignore */
    }
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok) {
    const message = payload?.error?.message || `HTTP ${response.status}`
    if (response.status === 401) throw createError('DEEPSEEK_IMAGE_AUTH', `DeepSeek 图片搜索鉴权失败：${message}`)
    if (response.status === 402) throw createError('DEEPSEEK_IMAGE_BALANCE', 'DeepSeek 账户余额不足，无法进行图片搜索')
    if (response.status === 429) throw createError('DEEPSEEK_IMAGE_RATE_LIMIT', 'DeepSeek 图片搜索请求过于频繁，请稍后再试')
    throw createError('DEEPSEEK_IMAGE_FAILED', `DeepSeek 图片搜索失败：${message}`)
  }
  const results = Array.isArray(payload?.results) ? payload.results : []
  const images = results
    .map(normalizeImageResult)
    .filter((item) => typeof item.thumbnail === 'string' && item.thumbnail !== '')
  return {
    ok: true,
    type: payload?.type === 'image_to_image' ? 'image_to_image' : type,
    query,
    images,
    count: images.length,
  }
}
