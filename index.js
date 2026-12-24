/**
 * Host half of DeepSeek account usage.
 *
 * Reads the account grant already held by DSH's DeepSeek account service and
 * asks the same Platform usage endpoints that feed platform.deepseek.com/usage.
 * The grant and upstream responses stay in the Host; the browser receives only
 * the small aggregate below through an authenticated same-origin resource.
 */

const PLATFORM_ORIGIN = 'https://platform.deepseek.com'
const ROUTE = '/api/dsh-account-usage/summary'
const CACHE_TTL_MS = 15_000
const REQUEST_TIMEOUT_MS = 15_000

export const inject = ['webServer']

class PlatformFailure extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

function number(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function round(value, digits = 8) {
  return Number(number(value).toFixed(digits))
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

/**
 * Local calendar windows sent to the usage API. start/end are epoch seconds;
 * the platform expects the caller's offset (positive east of UTC) in seconds.
 */
export function localRange(now = new Date()) {
  const year = now.getFullYear()
  const month = now.getMonth()
  const day = now.getDate()
  return {
    dayStart: Math.floor(new Date(year, month, day).getTime() / 1000),
    dayEnd: Math.floor(new Date(year, month, day + 1).getTime() / 1000),
    monthStart: Math.floor(new Date(year, month, 1).getTime() / 1000),
    tzSeconds: -now.getTimezoneOffset() * 60,
    dayKey: `${year}-${pad2(month + 1)}-${pad2(day)}`,
    monthKey: `${year}-${pad2(month + 1)}`,
  }
}

function matchesTrackingId(series, trackingId) {
  return trackingId === 'all' || series?.api_key?.tracking_id === trackingId
}

/** Fold the platform's by-api-key amount buckets into one account total. */
export function summarizeAmount(amount, trackingId = 'all') {
  let inputTokens = 0
  let cacheHitTokens = 0
  let cacheMissTokens = 0
  let outputTokens = 0
  let requests = 0
  for (const series of Array.isArray(amount?.series) ? amount.series : []) {
    if (!matchesTrackingId(series, trackingId)) continue
    for (const bucket of Array.isArray(series?.buckets) ? series.buckets : []) {
      const usage = bucket?.usage
      if (usage === null || typeof usage !== 'object') continue
      const hit = number(usage.PROMPT_CACHE_HIT_TOKEN)
      const miss = number(usage.PROMPT_CACHE_MISS_TOKEN)
      const output = number(usage.RESPONSE_TOKEN ?? usage.COMPLETION_TOKEN)
      cacheHitTokens += hit
      cacheMissTokens += miss
      inputTokens += hit + miss
      outputTokens += output
      requests += number(usage.REQUEST)
    }
  }
  return {
    totalTokens: inputTokens + outputTokens,
    inputTokens,
    cacheHitTokens,
    cacheMissTokens,
    outputTokens,
    requests,
  }
}

/**
 * Fold the currency groups in the platform's cost endpoint. The Platform
 * usage page adds both model series and function series to its cost totals,
 * so do the same here. Prefer CNY when both currencies are present.
 */
export function summarizeCost(cost, trackingId = 'all') {
  const byCurrency = new Map()
  for (const group of Array.isArray(cost?.data) ? cost.data : []) {
    let amount = 0
    const functionSeries = group?.function_series ?? group?.functionSeries ?? []
    const series = [
      ...(Array.isArray(group?.series) ? group.series : []),
      ...(Array.isArray(functionSeries) ? functionSeries : []),
    ]
    for (const seriesItem of series) {
      if (!matchesTrackingId(seriesItem, trackingId)) continue
      for (const bucket of Array.isArray(seriesItem?.buckets) ? seriesItem.buckets : []) {
        amount += number(bucket?.cost)
      }
    }
    const currency = String(group?.currency || '').toUpperCase() || null
    if (currency !== null) byCurrency.set(currency, (byCurrency.get(currency) ?? 0) + amount)
  }
  if (byCurrency.size === 0) return { cost: 0, currency: null }
  const currency = byCurrency.has('CNY') ? 'CNY' : byCurrency.keys().next().value
  return { cost: round(byCurrency.get(currency)), currency }
}

/** Safe API key choices: never carry secret material and omit unusable rows. */
export function summarizeApiKeys(keysBiz) {
  const keys = Array.isArray(keysBiz?.api_keys) ? keysBiz.api_keys : []
  return keys.flatMap((key) => {
    const trackingId = typeof key?.tracking_id === 'string' ? key.tracking_id : ''
    if (!trackingId) return []
    const managed = key.key_type === 'DSH'
    const maskedId = typeof key.sensitive_id === 'string' && key.sensitive_id.includes('*') ? key.sensitive_id : ''
    return [{
      trackingId,
      name: managed ? 'Harness (App-managed)' : String(key.name || trackingId),
      keyType: typeof key.key_type === 'string' ? key.key_type : 'NORMAL',
      sensitiveId: maskedId,
      expired: key.is_exp === true,
    }]
  })
}

function normalizeTrackingId(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : 'all'
}

/** Recharge and bonus wallets by currency, preserving platform decimal strings. */
export function summarizeWallets(summary) {
  const wallets = new Map()
  const add = (list, kind) => {
    for (const wallet of Array.isArray(list) ? list : []) {
      const currency = String(wallet?.currency || '').toUpperCase()
      if (!currency) continue
      const entry = wallets.get(currency) ?? { currency, recharge: 0, bonus: 0 }
      entry[kind] += number(wallet?.balance)
      wallets.set(currency, entry)
    }
  }
  add(summary?.normal_wallets, 'recharge')
  add(summary?.bonus_wallets, 'bonus')
  return [...wallets.values()].map(wallet => ({
    currency: wallet.currency,
    recharge: round(wallet.recharge),
    bonus: round(wallet.bonus),
    total: round(wallet.recharge + wallet.bonus),
  }))
}

function pickWallet(wallets, preferredCurrency) {
  return wallets.find(wallet => wallet.currency === preferredCurrency && wallet.total > 0)
    ?? wallets.find(wallet => wallet.total > 0)
    ?? wallets.find(wallet => wallet.currency === 'CNY')
    ?? wallets[0]
    ?? null
}

function pickTotalCost(summary, preferredCurrency) {
  const costs = Array.isArray(summary?.total_costs) ? summary.total_costs : []
  const chosen = costs.find(cost => String(cost?.currency || '').toUpperCase() === preferredCurrency)
    ?? costs.find(cost => String(cost?.currency || '').toUpperCase() === 'CNY')
    ?? costs[0]
  if (!chosen) return null
  return {
    amount: round(chosen.amount),
    currency: String(chosen.currency || preferredCurrency).toUpperCase(),
  }
}

function platformHeaders(session) {
  let headers
  try {
    headers = new Headers(session.requestHeaders ?? {})
  } catch {
    headers = new Headers()
  }
  headers.set('accept', 'application/json')
  headers.set('x-app-version', '1.0.0')
  headers.set('origin', PLATFORM_ORIGIN)
  headers.set('referer', `${PLATFORM_ORIGIN}/usage`)
  headers.set('user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36')
  headers.set('x-dsh-auth-token', session.token)
  return headers
}

async function platformGet(session, path, params) {
  const url = new URL(path, PLATFORM_ORIGIN)
  for (const [key, value] of Object.entries(params ?? {})) url.searchParams.set(key, String(value))
  let response
  try {
    response = await fetch(url, {
      headers: platformHeaders(session),
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new PlatformFailure('upstream')
  }
  if (response.status === 401 || response.status === 403) {
    await response.body?.cancel().catch(() => undefined)
    throw new PlatformFailure('auth-failed')
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined)
    throw new PlatformFailure('upstream')
  }
  let payload
  try {
    payload = await response.json()
  } catch {
    throw new PlatformFailure('upstream')
  }
  if (payload?.code === 40003) throw new PlatformFailure('auth-failed')
  if (payload?.code !== 0 || payload?.data?.biz_code !== 0) throw new PlatformFailure('upstream')
  return payload.data.biz_data
}

/**
 * Read the account usage summary. Any grant, HTTP, or response-contract issue
 * becomes a short error code that is safe for the local browser response.
 */
export async function readSummary(ctx, now = new Date(), requestedTrackingId = 'all') {
  const account = ctx.get('deepseekAccount')
  if (!account || typeof account.getPlatformSession !== 'function') {
    throw new PlatformFailure('account-unavailable')
  }
  let session
  try {
    session = await account.getPlatformSession()
  } catch {
    throw new PlatformFailure('account-unavailable')
  }
  if (!session) throw new PlatformFailure('signed-out')
  if (session.origin !== PLATFORM_ORIGIN || typeof session.token !== 'string' || session.token.length === 0) {
    throw new PlatformFailure('account-unavailable')
  }

  const range = localRange(now)
  const tz = range.tzSeconds
  const todayWindow = { start: range.dayStart, end: range.dayEnd, tz }
  const monthWindow = { start: range.monthStart, end: range.dayEnd, tz }
  const [summary, keysBiz, todayAmount, todayCost, monthAmount, monthCost] = await Promise.all([
    platformGet(session, '/api/v0/users/get_user_summary', undefined),
    platformGet(session, '/api/v0/users/get_api_keys', undefined),
    platformGet(session, '/api/v0/usage/by_api_key/amount', todayWindow),
    platformGet(session, '/api/v0/usage/by_api_key/cost', todayWindow),
    platformGet(session, '/api/v0/usage/by_api_key/amount', monthWindow),
    platformGet(session, '/api/v0/usage/by_api_key/cost', monthWindow),
  ])
  if (!Array.isArray(todayAmount?.series) || !Array.isArray(todayCost?.data)
    || !Array.isArray(monthAmount?.series) || !Array.isArray(monthCost?.data)
    || !Array.isArray(summary?.normal_wallets) || !Array.isArray(summary?.bonus_wallets)
    || !Array.isArray(keysBiz?.api_keys)) {
    throw new PlatformFailure('upstream')
  }

  const keys = summarizeApiKeys(keysBiz)
  const requested = normalizeTrackingId(requestedTrackingId)
  const selectedKey = requested === 'all' || keys.some(key => key.trackingId === requested)
    ? requested
    : 'all'
  const wallets = summarizeWallets(summary)
  const preferredCurrency = wallets.find(wallet => wallet.currency === 'CNY')?.currency
    ?? wallets.find(wallet => wallet.total > 0)?.currency
    ?? 'CNY'
  const balance = pickWallet(wallets, preferredCurrency)
  const todayTotals = summarizeAmount(todayAmount, selectedKey)
  const monthTotals = summarizeAmount(monthAmount, selectedKey)
  const todayMoney = summarizeCost(todayCost, selectedKey)
  const monthMoney = summarizeCost(monthCost, selectedKey)
  const currency = todayMoney.currency ?? monthMoney.currency ?? balance?.currency ?? 'CNY'

  return {
    ok: true,
    source: 'platform',
    fetchedAt: now.getTime(),
    day: range.dayKey,
    month: range.monthKey,
    timezoneOffsetSeconds: tz,
    selectedKey,
    keys,
    today: { ...todayTotals, cost: todayMoney.cost, currency },
    month: { ...monthTotals, cost: monthMoney.cost, currency: monthMoney.currency ?? currency },
    balance,
    totalCost: selectedKey === 'all' ? pickTotalCost(summary, preferredCurrency) : null,
  }
}

function failure(code) {
  return { ok: false, code, fetchedAt: Date.now() }
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}

export function apply(ctx) {
  let caches = new Map()
  let inflight = new Map()
  let epoch = 0

  const invalidate = () => {
    epoch += 1
    caches = new Map()
    inflight = new Map()
  }

  ctx.on('deepseek-account/signed-out', invalidate)
  ctx.on('deepseek-account/session-expired', invalidate)
  ctx.on('credentials/record-updated', (key) => {
    if (key === 'deepseek-account-platform/default') invalidate()
  })

  async function load(trackingId, force) {
    const startedAt = Date.now()
    const cache = caches.get(trackingId)
    if (!force && cache && startedAt - cache.at < CACHE_TTL_MS) return cache.value
    const pendingForKey = inflight.get(trackingId)
    if (pendingForKey) return pendingForKey
    const startedEpoch = epoch
    const pending = readSummary(ctx, new Date(), trackingId)
      .catch((error) => {
        const code = error instanceof PlatformFailure ? error.code : 'upstream'
        return failure(code)
      })
      .then((value) => {
        if (startedEpoch === epoch && value.ok) {
          caches.set(value.selectedKey, { at: Date.now(), value })
        }
        return value
      })
      .finally(() => {
        if (inflight.get(trackingId) === pending) inflight.delete(trackingId)
      })
    inflight.set(trackingId, pending)
    return pending
  }

  async function handle(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('method not allowed', {
        status: 405,
        headers: { allow: 'GET, HEAD', 'cache-control': 'no-store' },
      })
    }
    let force = false
    let trackingId = 'all'
    try {
      const query = new URL(request.url, 'http://localhost').searchParams
      force = query.get('refresh') === '1'
      trackingId = normalizeTrackingId(query.get('key'))
    } catch {
      return new Response('bad request', { status: 400 })
    }
    try {
      const value = await load(trackingId, force)
      return request.method === 'HEAD' ? new Response(null, { status: 200 }) : json(value)
    } catch {
      return json(failure('upstream'), 200)
    }
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    resource: handle,
  }))
}
