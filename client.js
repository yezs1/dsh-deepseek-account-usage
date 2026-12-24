window.__ModuleLoader__.load({
  id: 'dsh-deepseek-account-usage',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'deepseekAccountUsage'
    const ENDPOINT = '/api/dsh-account-usage/summary'
    const USAGE_URL = 'https://platform.deepseek.com/usage'
    const POLL_MS = 20000

    const zh = {
      title: 'DeepSeek 平台用量',
      settingsTitle: 'DeepSeek 用量',
      displayGroup: '显示',
      apiKey: 'API Key',
      allKeys: '全部',
      unitsTitle: '用中文单位显示 Token',
      unitsDescription: '开启时按「万 / 亿」显示用量（默认）；关闭后改用 K / M / B。此设置保存在本机浏览器。',
      tokenWord: 'Token',
      sessionCost: '本会话约 {cost}',
      sessionCostAria: '当前对话累计 {tokens} tokens，估算费用 {cost}，按官方价目计算。',
      sessionCostTitle: '按当前模型与当前时段的官方价目估算，实际费用以平台账单为准',
      sessionCostUnknown: '本会话费用暂不可估',
      cacheHitInline: '缓存命中 {percent}%',
      usageDialogTitle: '会话 Token 用量',
      usagePillAria: '当前会话累计 {tokens} tokens，缓存命中率 {percent}%。点击查看明细。',
      hitRate: '缓存命中率',
      cacheWrite: '缓存写入',
      usageNote: '按当前会话完整日志中的 Token 用量统计。',
      today: '今日',
      month: '本月',
      balance: '账户余额',
      totalCost: '累计消费',
      cacheHit: '缓存命中',
      cacheMiss: '缓存未命中',
      output: '输出',
      requests: '模型请求',
      input: '输入',
      updated: '更新于 {time}',
      dataNote: '数据来自 platform.deepseek.com/usage，平台统计可能有延迟。',
      refresh: '刷新',
      refreshing: '刷新中…',
      openUsage: '打开平台用量页',
      close: '关闭',
      retry: '重试',
      loading: '正在读取平台用量…',
      loadingShort: '正在读取账户用量…',
      errorShort: '账户用量暂不可用',
      cannotLoad: '暂时无法读取平台用量',
      pill: '账户今日 {tokens} · {cost}',
      pillAria: 'DeepSeek 账户今日使用 {tokens} tokens，费用 {cost}。点击查看平台用量明细。',
      balanceBonus: '其中赠送 {amount}',
      errorSignedOut: '还没有登录 DeepSeek 账号。请在「设置 → 账号」登录后重试；本插件复用 DSH 的账号登录态，不需要 API Key。',
      errorAccountUnavailable: '当前 DSH 没有可用的 DeepSeek 账号服务，或账号服务使用了非官方平台地址，无法读取平台用量。',
      errorAuthFailed: 'DeepSeek 账号登录态已失效，请在「设置 → 账号」重新登录后重试。',
      errorUpstream: '读取平台用量失败。请稍后重试；如果仍然失败，平台接口可能已变更。',
      errorNetwork: '无法连接本机用量服务。请稍后重试。',
    }

    const en = {
      title: 'DeepSeek platform usage',
      settingsTitle: 'DeepSeek usage',
      displayGroup: 'Display',
      apiKey: 'API Key',
      allKeys: 'All',
      unitsTitle: 'Use Chinese token units',
      unitsDescription: 'When on, token counts use 万 / 亿 (default); when off, they use K / M / B. This preference is stored in this browser only.',
      tokenWord: 'tokens',
      sessionCost: 'Session ≈ {cost}',
      sessionCostAria: 'This conversation has used {tokens} tokens. Estimated cost: {cost}, using official rates.',
      sessionCostTitle: 'Estimated from the current model and period’s official rates; the bill is authoritative.',
      sessionCostUnknown: 'Session cost unavailable',
      cacheHitInline: 'cache hit {percent}%',
      usageDialogTitle: 'Session token usage',
      usagePillAria: 'This conversation has used {tokens} tokens with a {percent}% cache hit rate. Click for details.',
      hitRate: 'Cache hit rate',
      cacheWrite: 'Cache write',
      usageNote: 'Token usage from this conversation’s complete log.',
      today: 'Today',
      month: 'This month',
      balance: 'Account balance',
      totalCost: 'Total spend',
      cacheHit: 'Cache hit',
      cacheMiss: 'Cache miss',
      output: 'Output',
      requests: 'Model requests',
      input: 'Input',
      updated: 'Updated {time}',
      dataNote: 'From platform.deepseek.com/usage. Platform accounting can arrive with a delay.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      openUsage: 'Open usage page',
      close: 'Close',
      retry: 'Retry',
      loading: 'Reading platform usage…',
      loadingShort: 'Reading account usage…',
      errorShort: 'Account usage unavailable',
      cannotLoad: 'Could not read platform usage',
      pill: 'Account today {tokens} · {cost}',
      pillAria: 'DeepSeek account usage today: {tokens} tokens, cost {cost}. Click for platform usage details.',
      balanceBonus: 'Includes {amount} bonus',
      errorSignedOut: 'You are not signed in to a DeepSeek account. Sign in under Settings → Account and try again. This plugin reuses the DSH account sign-in; no API key is needed.',
      errorAccountUnavailable: 'The DeepSeek account service is unavailable in this DSH, or it uses a non-official platform origin, so platform usage cannot be read.',
      errorAuthFailed: 'Your DeepSeek account sign-in is no longer valid. Sign in again under Settings → Account and try again.',
      errorUpstream: 'Could not read platform usage. Try again shortly; if it keeps failing, the platform API may have changed.',
      errorNetwork: 'Could not reach the local usage service. Try again shortly.',
    }

    const ERROR_KEYS = {
      'signed-out': 'errorSignedOut',
      'account-unavailable': 'errorAccountUnavailable',
      'auth-failed': 'errorAuthFailed',
      upstream: 'errorUpstream',
      network: 'errorNetwork',
    }

    const CSS = `
.dsau-root { display: inline-flex; flex: 0 1 auto; min-width: 0; max-width: 100%; }
.dsau-pill { display: inline-flex; align-items: center; gap: 6px; min-width: 0; box-sizing: border-box; max-width: 100%; padding: 1px 8px; border: none; border-radius: var(--dsw-radius-sm, 6px); background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px); font-weight: 400; font-variant-numeric: tabular-nums; line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px)); white-space: nowrap; cursor: pointer; }
.dsau-pill:hover, .dsau-pill[aria-expanded="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsau-pill:focus-visible, .dsau-button:focus-visible, .dsau-iconButton:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsau-pill svg { width: 14px; height: 14px; flex: none; }
.dsau-pillLabel { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.dsau-panel { position: fixed; z-index: 1100; box-sizing: border-box; width: min(340px, calc(100vw - 24px)); max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px); padding: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg, 12px); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent, 0 8px 24px rgba(0, 0, 0, 0.18)); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: default; overflow-x: hidden; overflow-y: auto; top: 80px; bottom: auto; left: 24px; right: auto; position-area: none; align-self: end; justify-self: start; height: fit-content; min-height: 0; margin: 0; }
@supports (position-anchor: --a) {
  .dsau-panel { top: max(12px, var(--dsh-frame-overlay-top, 12px)); bottom: calc(anchor(top) + 8px); left: anchor(left); right: 12px; position-try-fallbacks: --dsau-window, --dsau-opposite, --dsau-wide-opposite, --dsau-tall, --dsau-viewport; }
}
@position-try --dsau-window { position-area: none; top: max(12px, var(--dsh-frame-overlay-top, 12px)); bottom: calc(anchor(top) + 8px); left: 12px; right: 12px; margin: 0; align-self: safe end; justify-self: safe end; }
@position-try --dsau-opposite { top: calc(anchor(bottom) + 8px); bottom: 12px; align-self: start; }
@position-try --dsau-wide-opposite { top: calc(anchor(bottom) + 8px); bottom: 12px; left: 12px; right: 12px; align-self: start; justify-self: safe end; }
@position-try --dsau-tall { position-area: none; top: max(12px, var(--dsh-frame-overlay-top, 12px)); bottom: 12px; left: anchor(left); right: 12px; margin: 0; align-self: safe start; justify-self: start; }
@position-try --dsau-viewport { position-area: none; inset: max(12px, var(--dsh-frame-overlay-top, 12px)) 12px 12px; margin: 0; align-self: safe start; justify-self: safe end; }
.dsau-head { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; }
.dsau-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 600; line-height: 20px; }
.dsau-iconButton { flex: none; margin-left: auto; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: none; border-radius: var(--dsw-radius-sm, 6px); background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dsau-iconButton:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsau-section { min-width: 0; }
.dsau-sectionHead { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; color: var(--dsw-alias-label-secondary); }
.dsau-strong { color: var(--dsw-alias-label-primary); font-weight: 500; font-variant-numeric: tabular-nums; }
.dsau-cost { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; }
.dsau-big { margin-top: 2px; color: var(--dsw-alias-label-primary); font-size: 24px; font-weight: 600; line-height: 30px; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
.dsau-unit { margin-left: 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 400; letter-spacing: 0; }
.dsau-rule { margin: 10px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.dsau-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5px 14px; }
.dsau-kv { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; min-width: 0; }
.dsau-kv > span:first-child { color: var(--dsw-alias-label-secondary); }
.dsau-kv > span:last-child { color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsau-inline { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 3px 0; }
.dsau-taxline { margin-top: 8px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; }
.dsau-note { margin: 12px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
.dsau-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }
.dsau-button { display: inline-flex; align-items: center; justify-content: center; min-height: 26px; box-sizing: border-box; padding: 2px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm, 6px); background: transparent; color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 18px; text-decoration: none; cursor: pointer; }
.dsau-button:hover { background: var(--dsw-alias-bg-layer-2); }
.dsau-button:disabled { opacity: 0.65; cursor: default; }
.dsau-buttonPrimary { border-color: var(--dsw-alias-brand-primary); }
.dsau-controls { display: flex; align-items: center; gap: 8px; min-width: 0; margin: 0 0 10px; }
.dsau-controlLabel { flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsau-select { flex: 1 1 auto; min-width: 0; height: 28px; box-sizing: border-box; padding: 2px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm, 6px); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 20px; }
.dsau-select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsau-staticPill { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: var(--dsw-radius-sm, 6px); color: var(--dsw-alias-label-secondary); font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px); font-variant-numeric: tabular-nums; line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px)); white-space: nowrap; }
.dsau-error { color: var(--dsw-alias-state-error-primary); }
.dsau-center { padding: 6px 0 2px; }
.dsau-spin { display: inline-block; width: 10px; height: 10px; margin-right: 5px; border: 1.5px solid var(--dsw-alias-border-l1); border-top-color: var(--dsw-alias-label-secondary); border-radius: 50%; vertical-align: -1px; animation: dsau-spin 0.9s linear infinite; }
@keyframes dsau-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .dsau-spin { animation: none; } }
.dsaus-section { display: flex; flex-direction: column; gap: 24px; width: 100%; min-width: 0; box-sizing: border-box; padding: 8px 0; color: var(--dsw-alias-label-primary); }
.dsaus-title { margin: 0; font-size: 18px; line-height: 28px; font-weight: 500; }
.dsaus-groupTitle { margin: 0; font-size: 13px; line-height: 22px; font-weight: 500; }
.dsaus-card { min-width: 0; padding: 0 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l1)); border-radius: var(--dsw-radius-xl, 16px); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1)); }
.dsaus-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 16px 0; }
.dsaus-copy { min-width: 0; }
.dsaus-rowTitle { font-size: 14px; line-height: 20px; }
.dsaus-rowDesc { margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsaus-switch { box-sizing: border-box; position: relative; flex: 0 0 auto; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2)); cursor: pointer; }
.dsaus-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dsaus-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsaus-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-switch-thumb, var(--dsw-alias-label-secondary)); transition: transform 120ms ease; }
.dsaus-switch[aria-checked="true"] .dsaus-thumb { background: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base)); transform: translateX(16px); }
@media (prefers-reduced-motion: reduce) { .dsaus-thumb { transition: none; } }
`

    const UNIT_KEY = 'deepseek-account-usage.zh-units'
    let unitPreference = null
    const unitListeners = new Set()

    function readChineseUnits() {
      if (unitPreference !== null) return unitPreference
      try {
        unitPreference = window.localStorage.getItem(UNIT_KEY) !== '0'
      } catch (_error) {
        unitPreference = true
      }
      return unitPreference
    }

    function setChineseUnits(enabled) {
      unitPreference = enabled !== false
      try { window.localStorage.setItem(UNIT_KEY, unitPreference ? '1' : '0') } catch (_error) { /* local-only preference */ }
      for (const listener of unitListeners) listener()
    }

    function useChineseUnits() {
      const [enabled, setEnabled] = React.useState(readChineseUnits)
      React.useEffect(() => {
        const update = () => setEnabled(readChineseUnits())
        unitListeners.add(update)
        const onStorage = (event) => {
          if (event.key !== UNIT_KEY) return
          unitPreference = null
          update()
        }
        window.addEventListener('storage', onStorage)
        return () => {
          unitListeners.delete(update)
          window.removeEventListener('storage', onStorage)
        }
      }, [])
      return [enabled, setChineseUnits]
    }

    const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000
    const DEEPSEEK_HOLIDAYS = new Set([
      '2026-01-01', '2026-01-02', '2026-01-03',
      '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19',
      '2026-02-20', '2026-02-21', '2026-02-22', '2026-02-23',
      '2026-04-04', '2026-04-05', '2026-04-06',
      '2026-05-01', '2026-05-02', '2026-05-03', '2026-05-04', '2026-05-05',
      '2026-06-19', '2026-06-20', '2026-06-21',
      '2026-09-25', '2026-09-26', '2026-09-27',
      '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04', '2026-10-05',
      '2026-10-06', '2026-10-07',
    ])
    // CNY per million tokens: [off-peak, peak]. Official list price, checked 2026-12-24.
    const DEEPSEEK_PRICES = {
      flash: { hit: [0.02, 0.04], miss: [1, 2], out: [4, 8] },
      pro: { hit: [0.15, 0.3], miss: [4.5, 9], out: [13.5, 27] },
    }
    const DEEPSEEK_PROVIDERS = new Set(['deepseek-account', 'deepseek-official'])

    function isPeakTime(epochMs) {
      const shifted = new Date(Number(epochMs) + BEIJING_OFFSET_MS)
      const day = shifted.getUTCDay()
      if (day === 0 || day === 6) return false
      if (DEEPSEEK_HOLIDAYS.has(shifted.toISOString().slice(0, 10))) return false
      const hour = shifted.getUTCHours()
      return (hour >= 9 && hour < 12) || (hour >= 14 && hour < 18)
    }

    function priceTier(provider, model) {
      if (!DEEPSEEK_PROVIDERS.has(String(provider || ''))) return null
      const name = String(model || '').toLowerCase()
      if (!name.includes('deepseek')) return null
      if (name === 'deepseek-v4-pro' || name.includes('v4-pro') || name.includes('v4pro') || name.includes('reasoner')) return 'pro'
      if (name.includes('flash')) return 'flash'
      return null
    }

    function bucketTotal(buckets) {
      return buckets.inputTokens + buckets.outputTokens + buckets.cacheReadTokens + buckets.cacheWriteTokens
    }

    function tierCost(tier, buckets, peak) {
      const price = DEEPSEEK_PRICES[tier]
      const slot = peak ? 1 : 0
      return (
        buckets.cacheReadTokens * price.hit[slot]
        + (buckets.inputTokens + buckets.cacheWriteTokens) * price.miss[slot]
        + buckets.outputTokens * price.out[slot]
      ) / 1_000_000
    }

    /**
     * Estimate this Session's cost from its provider-reported whole-log usage.
     * DSH 0.3.0-rc.5 does not expose per-step model metadata on Chat nodes, so
     * this prices the aggregate using the current official route and period.
     * The result is a labelled estimate: model switches or peak/off-peak
     * boundaries can make it differ from the platform bill.
     */
    function estimateSessionCost(tokenUsage, modelSelection) {
      if (!tokenUsage) return null
      const buckets = {
        inputTokens: Number(tokenUsage.uncachedInputTokens) || 0,
        outputTokens: Number(tokenUsage.outputTokens) || 0,
        cacheReadTokens: Number(tokenUsage.cacheReadTokens) || 0,
        cacheWriteTokens: Number(tokenUsage.cacheWriteTokens) || 0,
      }
      const totalTokens = bucketTotal(buckets)
      if (totalTokens === 0) return null
      const selection = modelSelection?.lastUsed ?? modelSelection?.next ?? null
      const tier = priceTier(selection?.provider, selection?.model)
      if (!tier) return { costCny: null, totalTokens }
      return {
        costCny: tierCost(tier, buckets, isPeakTime(Date.now())),
        totalTokens,
      }
    }

    function useTR(t) {
      const fallback = typeof navigator !== 'undefined' && /^zh\b/i.test(navigator.language) ? zh : en
      return React.useCallback((key, params) => {
        let text
        if (typeof t === 'function') {
          const localized = t(key, params)
          if (typeof localized === 'string' && localized !== key) text = localized
        }
        if (text === undefined) {
          text = fallback[key] ?? en[key] ?? key
          if (params) text = text.replace(/\{(\w+)\}/g, (_match, name) => params[name] === undefined ? '' : String(params[name]))
        }
        return text
      }, [t, fallback])
    }

    function trimDecimal(text) {
      return text.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1')
    }

    function formatTokens(value, chinese = true) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      const abs = Math.abs(n)
      if (chinese) {
        if (abs >= 1e8) return trimDecimal((n / 1e8).toFixed(2)) + '亿'
        if (abs >= 1e4) return trimDecimal((n / 1e4).toFixed(2)) + '万'
        return formatExact(Math.round(n))
      }
      if (abs >= 1e9) return trimDecimal((n / 1e9).toFixed(2)) + 'B'
      if (abs >= 1e6) return trimDecimal((n / 1e6).toFixed(2)) + 'M'
      if (abs >= 1e3) return trimDecimal((n / 1e3).toFixed(1)) + 'K'
      return String(Math.round(n))
    }

    function formatExact(value) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }

    function formatMoney(value, currency) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      const symbol = String(currency || '').toUpperCase() === 'USD' ? '$' : '¥'
      const abs = Math.abs(n)
      const digits = abs > 0 && abs < 0.01 ? 4 : 2
      return symbol + n.toFixed(digits)
    }

    function formatClock(epochMs) {
      const date = new Date(epochMs)
      if (Number.isNaN(date.getTime())) return ''
      return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
    }

    function sessionTokenParts(usage) {
      const safe = (value) => {
        const number = Number(value)
        return Number.isFinite(number) && number > 0 ? number : 0
      }
      const input = safe(usage?.uncachedInputTokens)
      const cacheRead = safe(usage?.cacheReadTokens)
      const cacheWrite = safe(usage?.cacheWriteTokens)
      const output = safe(usage?.outputTokens)
      const prompt = input + cacheRead + cacheWrite
      return { input, cacheRead, cacheWrite, output, prompt, total: prompt + output }
    }

    function sessionCacheHitPercent(parts) {
      if (parts.prompt === 0) return null
      if (parts.cacheRead >= parts.prompt) return '100'
      const raw = parts.cacheRead / parts.prompt * 100
      let digits = 1
      while (digits < 5 && Number(raw.toFixed(digits)) >= 100) digits += 1
      return trimDecimal(raw.toFixed(digits))
    }

    function DatabaseIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.3,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      },
      h('ellipse', { cx: 8, cy: 3.9, rx: 4.6, ry: 2.1 }),
      h('path', { d: 'M3.4 3.9v3.8c0 1.16 2.06 2.1 4.6 2.1s4.6-.94 4.6-2.1V3.9' }),
      h('path', { d: 'M3.4 7.7v3.9c0 1.16 2.06 2.1 4.6 2.1s4.6-.94 4.6-2.1V7.7' }))
    }

    function GaugeIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.35,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      },
      h('path', { d: 'M2.4 11.2a6.2 6.2 0 1 1 11.2 0' }),
      h('path', { d: 'M8 8.8l2.9-3.5' }),
      h('circle', { cx: 8, cy: 9.1, r: 1.25, fill: 'currentColor', stroke: 'none' }))
    }

    function CloseIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' },
        h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
    }

    function useSummary(sessionId, running, selectedKey) {
      const [state, setState] = React.useState({ data: null, error: null, loading: true, refreshing: false })
      const sequence = React.useRef(0)
      const lastStart = React.useRef(0)

      const load = React.useCallback((force) => {
        const startedAt = Date.now()
        if (!force && startedAt - lastStart.current < 1000) return
        lastStart.current = startedAt
        const current = ++sequence.current
        setState(previous => ({
          ...previous,
          error: null,
          loading: previous.data === null,
          refreshing: true,
        }))
        fetch(ENDPOINT + '?key=' + encodeURIComponent(selectedKey) + (force ? '&refresh=1' : ''), {
          cache: 'no-store',
          headers: { accept: 'application/json' },
        }).then(async (response) => {
          let body = null
          try { body = await response.json() } catch (_error) { body = null }
          if (current !== sequence.current) return
          if (!response.ok || body === null || typeof body !== 'object' || typeof body.ok !== 'boolean') {
            setState({ data: null, error: 'network', loading: false, refreshing: false })
            return
          }
          if (body.ok === true) {
            setState({ data: body, error: null, loading: false, refreshing: false })
          } else {
            setState({ data: null, error: String(body.code || 'upstream'), loading: false, refreshing: false })
          }
        }).catch(() => {
          if (current !== sequence.current) return
          setState({ data: null, error: 'network', loading: false, refreshing: false })
        })
      }, [selectedKey])

      React.useEffect(() => {
        load(true)
        const onVisible = () => {
          if (document.visibilityState === 'visible') load(false)
        }
        const timer = window.setInterval(onVisible, POLL_MS)
        document.addEventListener('visibilitychange', onVisible)
        window.addEventListener('focus', onVisible)
        return () => {
          window.clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisible)
          window.removeEventListener('focus', onVisible)
          sequence.current += 1
        }
      }, [load, sessionId])

      const previousRunning = React.useRef(running)
      React.useEffect(() => {
        const wasRunning = previousRunning.current
        previousRunning.current = running
        if (wasRunning && !running) load(true)
      }, [running, load])

      return { ...state, refresh: () => load(true) }
    }

    function PanelContent({ data, error, loading, refreshing, refresh, close, tr, chinese, selectedKey, onKeyChange }) {
      const head = h('div', { className: 'dsau-head' },
        h('div', { className: 'dsau-title', role: 'heading', 'aria-level': 2 }, tr('title')),
        h('button', {
          type: 'button', className: 'dsau-iconButton', 'aria-label': tr('close'), title: tr('close'), onClick: close,
        }, h(CloseIcon)))

      const controls = data && Array.isArray(data.keys)
        ? h('label', { className: 'dsau-controls' },
            h('span', { className: 'dsau-controlLabel' }, tr('apiKey')),
            h('select', {
              className: 'dsau-select', 'aria-label': tr('apiKey'), value: selectedKey,
              onChange: event => onKeyChange(event.target.value),
            },
            h('option', { value: 'all' }, tr('allKeys')),
            data.keys.map(key => h('option', { key: key.trackingId, value: key.trackingId },
              String(key.name || key.trackingId) + (key.sensitiveId ? ' · ' + key.sensitiveId : '')))))
        : null

      if (loading) {
        return h(React.Fragment, null, head,
          h('div', { className: 'dsau-center dsau-strong' },
            h('span', { className: 'dsau-spin', 'aria-hidden': true }), tr('loading')))
      }

      if (error || !data) {
        const why = tr(ERROR_KEYS[error] || 'errorUpstream')
        return h(React.Fragment, null, head,
          h('div', { className: 'dsau-strong' }, tr('cannotLoad')),
          h('p', { className: 'dsau-note' }, why),
          h('div', { className: 'dsau-actions' },
            h('button', { type: 'button', className: 'dsau-button dsau-buttonPrimary', onClick: refresh, disabled: refreshing },
              refreshing ? tr('refreshing') : tr('retry')),
            h('a', { className: 'dsau-button', href: USAGE_URL, target: '_blank', rel: 'noopener noreferrer' }, tr('openUsage'))))
      }

      const today = data.today
      const month = data.month
      const balance = data.balance
      const todayCost = formatMoney(today.cost, today.currency)
      const monthCost = formatMoney(month.cost, month.currency)
      const cells = [
        ['input', formatTokens(today.inputTokens, chinese)],
        ['output', formatTokens(today.outputTokens, chinese)],
        ['cacheHit', formatTokens(today.cacheHitTokens, chinese)],
        ['cacheMiss', formatTokens(today.cacheMissTokens, chinese)],
      ]
      const rows = []
      rows.push(h('div', { className: 'dsau-section', key: 'today' },
        h('div', { className: 'dsau-sectionHead' },
          h('span', { className: 'dsau-strong' }, tr('today')),
          h('span', { className: 'dsau-cost' }, todayCost)),
        h('div', { className: 'dsau-big' }, formatTokens(today.totalTokens, chinese), h('span', { className: 'dsau-unit' }, tr('tokenWord'))),
        h('div', { className: 'dsau-rule' }),
        h('div', { className: 'dsau-grid' }, cells.map(([key, value]) =>
          h('div', { className: 'dsau-kv', key }, h('span', null, tr(key)), h('span', null, value)))),
        Number(today.requests) > 0 ? h('div', { className: 'dsau-taxline' }, tr('requests') + ' ' + formatExact(today.requests)) : null))

      rows.push(h('div', { className: 'dsau-rule', key: 'rule-month' }))
      rows.push(h('div', { className: 'dsau-inline', key: 'month' },
        h('span', { className: 'dsau-strong' }, tr('month')),
        h('span', null, h('span', { className: 'dsau-strong' }, formatTokens(month.totalTokens, chinese)), ' ' + tr('tokenWord') + '  ·  ' + monthCost)))

      rows.push(h('div', { className: 'dsau-rule', key: 'rule-balance' }))
      if (balance) {
        rows.push(h('div', { className: 'dsau-inline', key: 'balance' },
          h('span', null, tr('balance')),
          h('span', { className: 'dsau-strong' }, formatMoney(balance.total, balance.currency))))
        if (Number(balance.bonus) > 0) {
          rows.push(h('div', { className: 'dsau-taxline', key: 'bonus' },
            tr('balanceBonus', { amount: formatMoney(balance.bonus, balance.currency) })))
        }
      }
      if (data.totalCost) {
        rows.push(h('div', { className: 'dsau-inline', key: 'total-cost' },
          h('span', null, tr('totalCost')),
          h('span', { className: 'dsau-strong' }, formatMoney(data.totalCost.amount, data.totalCost.currency))))
      }

      rows.push(h('p', { className: 'dsau-note', key: 'note' }, tr('dataNote')))
      rows.push(h('div', { className: 'dsau-taxline', key: 'updated' }, tr('updated', { time: formatClock(data.fetchedAt) })))
      rows.push(h('div', { className: 'dsau-actions', key: 'actions' },
        h('button', { type: 'button', className: 'dsau-button dsau-buttonPrimary', onClick: refresh, disabled: refreshing },
          refreshing ? h(React.Fragment, null, h('span', { className: 'dsau-spin', 'aria-hidden': true }), tr('refreshing')) : tr('refresh')),
        h('a', { className: 'dsau-button', href: USAGE_URL, target: '_blank', rel: 'noopener noreferrer' }, tr('openUsage'))))

      return h(React.Fragment, null, head, controls, ...rows)
    }

    function AccountUsage(props) {
      const { t, sessionId, useSession, useDocumentPortal } = props
      const tr = useTR(t)
      const [chineseUnits] = useChineseUnits()
      const [selectedKey, setSelectedKey] = React.useState('all')
      const running = Boolean(useSession ? useSession(state => state.running) : false)
      const summary = useSummary(sessionId, running, selectedKey)
      React.useEffect(() => {
        const resolved = summary.data && summary.data.selectedKey
        if (resolved && resolved !== selectedKey) setSelectedKey(resolved)
      }, [summary.data, selectedKey])
      const [open, setOpen] = React.useState(false)
      const rootRef = React.useRef(null)
      const panelRef = React.useRef(null)
      const anchorName = '--dsau-' + React.useId().replace(/[^\w-]/g, '')
      const Portal = useDocumentPortal()
      const close = React.useCallback(() => {
        setOpen(false)
        window.requestAnimationFrame(() => {
          const trigger = rootRef.current && rootRef.current.querySelector('button')
          if (trigger && typeof trigger.focus === 'function') trigger.focus()
        })
      }, [])

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (rootRef.current && rootRef.current.contains(target)) return
          if (panelRef.current && panelRef.current.contains(target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            close()
            return
          }
          if (event.key !== 'Tab' || !panelRef.current) return
          const focusable = Array.from(panelRef.current.querySelectorAll('button:not([disabled]), a[href], select:not([disabled])'))
          if (focusable.length === 0) {
            event.preventDefault()
            panelRef.current.focus()
            return
          }
          const active = document.activeElement
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const outside = !panelRef.current.contains(active)
          if (event.shiftKey) {
            if (outside || active === first || active === panelRef.current) {
              event.preventDefault()
              last.focus()
            }
          } else if (outside || active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
        }
      }, [open, close])

      React.useEffect(() => {
        if (!open) return undefined
        const timer = window.setTimeout(() => {
          if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
            panelRef.current.focus({ preventScroll: true })
          }
        }, 0)
        return () => window.clearTimeout(timer)
      }, [open])

      const viewData = summary.data && summary.data.selectedKey === selectedKey ? summary.data : null
      const viewError = viewData ? null : summary.error
      const viewLoading = viewData === null && viewError === null
      const ok = viewData !== null
      const pillText = ok
          ? tr('pill', {
            tokens: formatTokens(viewData.today.totalTokens, chineseUnits),
            cost: formatMoney(viewData.today.cost, viewData.today.currency),
          })
        : viewLoading ? tr('loadingShort') : tr('errorShort')
      const aria = ok
        ? tr('pillAria', {
            tokens: formatExact(viewData.today.totalTokens),
            cost: formatMoney(viewData.today.cost, viewData.today.currency),
          })
        : pillText

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('span', { key: 'root', ref: rootRef, className: 'dsau-root', style: { anchorName } },
          h('button', {
            type: 'button', className: 'dsau-pill', 'aria-label': aria, 'aria-haspopup': 'dialog',
            'aria-expanded': open, title: aria,
            onClick: () => {
              const next = !open
              setOpen(next)
              if (next) summary.refresh()
            },
          }, h(GaugeIcon), h('span', { className: 'dsau-pillLabel' }, pillText)),
          open ? h(React.Fragment, null, typeof Portal === 'function'
            ? h(Portal, { key: 'portal' }, h('div', {
                ref: panelRef, className: 'dsau-panel', role: 'dialog', 'aria-label': tr('title'), tabIndex: -1,
                style: { positionAnchor: anchorName },
              }, h(PanelContent, {
                data: viewData, error: viewError, loading: viewLoading,
                refreshing: summary.refreshing, refresh: summary.refresh, close, tr,
                chinese: chineseUnits, selectedKey, onKeyChange: setSelectedKey,
              })))
            : h('div', {
                key: 'inline', ref: panelRef, className: 'dsau-panel', role: 'dialog', 'aria-label': tr('title'), tabIndex: -1,
                style: { positionAnchor: anchorName },
              }, h(PanelContent, {
                data: viewData, error: viewError, loading: viewLoading,
                refreshing: summary.refreshing, refresh: summary.refresh, close, tr,
                chinese: chineseUnits, selectedKey, onKeyChange: setSelectedKey,
              }))) : null))
    }

    function SessionUsagePill(props) {
      const { t, useProjection, useDocumentPortal } = props
      const tr = useTR(t)
      const [chineseUnits] = useChineseUnits()
      const usage = useProjection('tokenUsage')
      const [open, setOpen] = React.useState(false)
      const rootRef = React.useRef(null)
      const panelRef = React.useRef(null)
      const anchorName = '--dsau-usage-' + React.useId().replace(/[^\w-]/g, '')
      const Portal = useDocumentPortal()
      const close = React.useCallback(() => {
        setOpen(false)
        window.requestAnimationFrame(() => {
          const trigger = rootRef.current && rootRef.current.querySelector('button')
          if (trigger && typeof trigger.focus === 'function') trigger.focus()
        })
      }, [])

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (rootRef.current && rootRef.current.contains(target)) return
          if (panelRef.current && panelRef.current.contains(target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            close()
            return
          }
          if (event.key !== 'Tab' || !panelRef.current) return
          const focusable = Array.from(panelRef.current.querySelectorAll('button:not([disabled]), a[href], select:not([disabled])'))
          if (focusable.length === 0) {
            event.preventDefault()
            panelRef.current.focus()
            return
          }
          const active = document.activeElement
          const firstFocusable = focusable[0]
          const lastFocusable = focusable[focusable.length - 1]
          const outside = !panelRef.current.contains(active)
          if (event.shiftKey) {
            if (outside || active === firstFocusable || active === panelRef.current) {
              event.preventDefault()
              lastFocusable.focus()
            }
          } else if (outside || active === lastFocusable) {
            event.preventDefault()
            firstFocusable.focus()
          }
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
        }
      }, [open, close])

      React.useEffect(() => {
        if (!open) return undefined
        const timer = window.setTimeout(() => {
          if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
            panelRef.current.focus({ preventScroll: true })
          }
        }, 0)
        return () => window.clearTimeout(timer)
      }, [open])

      const parts = usage ? sessionTokenParts(usage) : null
      if (!parts || parts.total === 0) return null
      const hit = sessionCacheHitPercent(parts)
      const tokenText = formatTokens(parts.total, chineseUnits)
      const label = tokenText + ' tok' + (hit === null ? '' : ' · ' + tr('cacheHitInline', { percent: hit }))
      const aria = tr('usagePillAria', { tokens: formatExact(parts.total), percent: hit === null ? '—' : hit })
      const rows = []
      if (hit !== null) rows.push(h('div', { className: 'dsau-kv', key: 'hit-rate' }, h('span', null, tr('hitRate')), h('span', null, hit + '%')))
      rows.push(h('div', { className: 'dsau-kv', key: 'input' }, h('span', null, tr('input')), h('span', null, formatTokens(parts.input, chineseUnits))))
      rows.push(h('div', { className: 'dsau-kv', key: 'cache-read' }, h('span', null, tr('cacheHit')), h('span', null, formatTokens(parts.cacheRead, chineseUnits))))
      if (parts.cacheWrite !== 0) {
        rows.push(h('div', { className: 'dsau-kv', key: 'cache-write' }, h('span', null, tr('cacheWrite')), h('span', null, formatTokens(parts.cacheWrite, chineseUnits))))
      }
      rows.push(h('div', { className: 'dsau-kv', key: 'output' }, h('span', null, tr('output')), h('span', null, formatTokens(parts.output, chineseUnits))))

      const dialog = h('div', {
        ref: panelRef, className: 'dsau-panel', role: 'dialog', 'aria-label': tr('usageDialogTitle'), tabIndex: -1,
        style: { positionAnchor: anchorName },
      },
      h('div', { className: 'dsau-head' },
        h('div', { className: 'dsau-title', role: 'heading', 'aria-level': 2 }, tr('usageDialogTitle')),
        h('button', { type: 'button', className: 'dsau-iconButton', 'aria-label': tr('close'), title: tr('close'), onClick: close }, h(CloseIcon))),
      h('div', { className: 'dsau-big' }, tokenText, h('span', { className: 'dsau-unit' }, 'tok')),
      h('div', { className: 'dsau-rule' }),
      h('div', { className: 'dsau-grid' }, rows),
      h('p', { className: 'dsau-note' }, tr('usageNote')))

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('span', { key: 'root', ref: rootRef, className: 'dsau-root', style: { anchorName } },
          h('button', {
            type: 'button', className: 'dsau-pill', 'data-composer-stat': 'usage',
            'aria-label': aria, 'aria-haspopup': 'dialog', 'aria-expanded': open, title: aria,
            onClick: () => setOpen(!open),
          }, h(DatabaseIcon), h('span', { className: 'dsau-pillLabel' }, label)),
          open ? (typeof Portal === 'function'
            ? h(Portal, { key: 'portal' }, dialog)
            : React.cloneElement(dialog, { key: 'inline' })) : null))
    }

    function SessionCost(props) {
      const { t, useProjection } = props
      const tr = useTR(t)
      const [chineseUnits] = useChineseUnits()
      const tokenUsage = useProjection('tokenUsage')
      const modelSelection = useProjection('modelSelection')
      const estimate = React.useMemo(
        () => estimateSessionCost(tokenUsage, modelSelection),
        [tokenUsage, modelSelection],
      )
      if (!estimate || estimate.costCny === null) return null
      const cost = formatMoney(estimate.costCny, 'CNY')
      const label = tr('sessionCost', { cost })
      const aria = tr('sessionCostAria', { tokens: formatTokens(estimate.totalTokens, chineseUnits), cost })
      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('span', { key: 'root', className: 'dsau-root' },
          h('span', { className: 'dsau-staticPill', role: 'note', title: tr('sessionCostTitle'), 'aria-label': aria },
            h('span', { className: 'dsau-pillLabel' }, label))))
    }

    function UsageSettings(props) {
      const tr = useTR(props.t)
      const [chineseUnits, setChineseUnits] = useChineseUnits()
      const descId = React.useId()
      const headingId = React.useId()
      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('div', { key: 'root', className: 'dsaus-section' },
          h('h2', { className: 'dsaus-title' }, tr('settingsTitle')),
          h('section', { className: 'dsaus-group', 'aria-labelledby': headingId },
            h('h3', { id: headingId, className: 'dsaus-groupTitle' }, tr('displayGroup')),
            h('div', { className: 'dsaus-card' },
              h('div', { className: 'dsaus-row' },
                h('div', { className: 'dsaus-copy' },
                  h('div', { className: 'dsaus-rowTitle' }, tr('unitsTitle')),
                  h('div', { id: descId, className: 'dsaus-rowDesc' }, tr('unitsDescription'))),
                h('button', {
                  type: 'button', role: 'switch', 'aria-checked': chineseUnits,
                  'aria-label': tr('unitsTitle'), 'aria-describedby': descId,
                  className: 'dsaus-switch',
                  onClick: () => setChineseUnits(!chineseUnits),
                }, h('span', { className: 'dsaus-thumb' })))))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }))
        // Reuse the shipped usage cell so this conversation's token reading
        // follows the same Chinese-unit preference as the plugin's other values.
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'usage',
          priority: -1,
          order: 1,
          locale: NS,
        }, SessionUsagePill))
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'account-usage',
          order: 2,
          locale: NS,
        }, AccountUsage))
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'session-cost',
          order: 1.5,
          locale: NS,
        }, SessionCost))
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'deepseek-account-usage-settings',
          order: 30,
          locale: NS,
          label: () => ctx.locale.bind(NS)('settingsTitle'),
        }, UsageSettings))
      },
    }
  },
})
