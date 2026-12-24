# DeepSeek platform usage

[中文](README.md) | **English**

A community, open-source plugin. It is not affiliated with or endorsed by DeepSeek.

It adds a DeepSeek platform account-usage entry and a "Session ≈ ¥…" cost estimate below the
DeepSeek Harness composer, and takes over the built-in session token reading so its units follow
the plugin's preference.

- Account usage comes from the same Platform endpoints behind
  [platform.deepseek.com/usage](https://platform.deepseek.com/usage). It covers all API Keys under
  the account, or one selected API Key in the panel.
- The session cost is estimated from DSH's session token statistics at DeepSeek's official list
  prices. It is not a Platform bill.

## Installation

Requires DSH `^0.3.0-rc.5` (verified on 0.3.0-rc.5).

### Install from the plugin index (recommended)

1. In DSH, open **Plugins** and switch on **Custom plugin indexes** under **Experimental plugins**.
2. Open **Discover**, click **Add index source**, and enter:

   ```text
   https://yezs1.github.io/dsh-deepseek-account-usage/index.json
   ```

3. Search for **DeepSeek platform usage** and click **Install**.

Fallback index URL if GitHub Pages is unavailable:
`https://raw.githubusercontent.com/yezs1/dsh-deepseek-account-usage/main/index.json`

After installation, sign in to a DeepSeek account under **Settings → Account**. No API key or
manually copied Platform token is required.

## What you see

- The status row beneath the composer shows, in order:
  - `1.23亿 tok · cache hit 99.7%`: cumulative token usage for this conversation. Click it to see
    the input / cache-hit / output breakdown. This takes over the built-in `usage` cell; that cell
    used `M` for the total and now follows the plugin's unit preference.
  - `Session ≈ ¥3.89`: estimated CNY spent in this conversation so far, updated as replies
    proceed.
  - `Account today 8407万 · ¥5.17`: today's account tokens and cost. The examples here use
    Chinese units; with the setting turned off they use K / M / B instead (for example,
    `Account today 84.07M · ¥5.17`).
- Click the account reading to open a panel with:
  - An **API Key filter**: **All** or one specific key (showing the Platform-masked key id; the
    full key is never shown).
  - Today's input / output / cache-hit / cache-miss tokens, model request count, and cost.
  - This month's tokens and cost, account balance, and cumulative spend. The account-level
    "Cumulative spend" row is hidden when a single API Key is selected.
  - The update time, a **Refresh** button, and an **Open usage page** button.
- Data refreshes every 20 seconds while the page is visible (paused when hidden), on window focus,
  after each completed turn, and when opening the panel or clicking Refresh (which bypass the
  cache).
- Under **Settings → DeepSeek usage** there is a **Use Chinese token units** switch, on by default.
  When on, the usage numbers use `万` / `亿` (values below 10,000 show plain digits); when off they
  use `K` / `M` / `B`. This preference is stored only in this browser's localStorage. The replaced
  built-in `usage` cell currently always shows the total plus cache-hit rate; it does not follow
  DSH's "Performance detail · Compact" mode.

## Data sources

### Account usage (Platform data)

The plugin reads DSH's stored account grant through the Host-only
`deepseekAccount.getPlatformSession()` API and sends only these read-only requests to
`https://platform.deepseek.com`:

| Platform endpoint | Use |
|---|---|
| `GET /api/v0/users/get_user_summary` | Top-up / bonus balances and cumulative spend |
| `GET /api/v0/users/get_api_keys` | API Key name, tracking id, and masked id |
| `GET /api/v0/usage/by_api_key/amount?start&end&tz` | Token usage for a window (today, this month) |
| `GET /api/v0/usage/by_api_key/cost?start&end&tz` | Cost for a window (today, this month) |

Token total = input (cache hit + cache miss) + output. Cost sums both the model series and the
function series returned by the Platform, matching the Platform usage page's total. API Key
filtering happens in the Host by the Platform's `tracking_id`; the dropdown carries only the name,
tracking id, and Platform-masked `sensitive_id`. Month and "today" boundaries use the Host's local
calendar. "Model requests" counts only `REQUEST` from the model series.

These are internal endpoints used by the Platform's website, not a public API contract. If
DeepSeek changes them, the plugin needs a matching update. Platform statistics can also lag by
seconds to minutes; the Platform bill is authoritative.

### Session cost (local estimate)

`Session ≈ ¥` does not read the account bill. It prices DSH's `tokenUsage` session projection and
the current model selection (the Host is not involved) with DeepSeek's official rates: cache-hit
input, cache-miss input, and output are priced separately; cache writes are charged as cache
misses. DSH `0.3.0-rc.5` Chat nodes do not expose per-step historical model metadata, so the
whole-session tokens are priced with the current model and current period. If the conversation
changed models or crossed a peak/off-peak boundary, the estimate may differ from the bill. Only
`deepseek-flash` and `deepseek-v4-pro` through the official `deepseek-account` /
`deepseek-official` providers are priced; third-party gateways are not estimated even if the
model name looks similar.

Built-in official CNY list prices, checked 2026-12-24 (per million tokens, off-peak / peak):

| Model | Cache-hit input | Cache-miss input | Output |
|---|---:|---:|---:|
| deepseek-flash | 0.02 / 0.04 | 1 / 2 | 4 / 8 |
| deepseek-v4-pro | 0.15 / 0.30 | 4.5 / 9 | 13.5 / 27 |

Peak hours are Beijing time Monday–Friday 9:00–12:00 and 14:00–18:00, excluding the built-in
2026 Chinese public holidays; all other times are off-peak at half price. Update the plugin when
rates or holidays change. The estimate has a leading "约"; **the Platform bill is authoritative**.

## Privacy and security

- The account grant and raw Platform responses stay in the Host. The browser receives only the
  aggregated usage, cost, balance, and sanitized API Key metadata described above — never the
  account token or raw Platform responses.
- The plugin's same-origin endpoint `/api/dsh-account-usage/summary` is registered as a resource
  requiring DSH authentication and accepts only GET / HEAD.
- It does not read browser cookies or `DEEPSEEK_API_KEY`, write credentials, or send telemetry.
- Browser localStorage stores only the unit preference. Session cost is computed locally in the
  browser from DSH session projections.
- The Host caches successful results in memory for 15 seconds per API Key. Signing out, an expired
  sign-in, or a credential-record change clears the cache immediately.
- If no DeepSeek account is signed in, a non-official Platform origin is used, the sign-in has
  expired, or the Platform API fails, the panel shows the corresponding message.

## Limitations

- Account usage supports only DSH's DeepSeek-account sign-in; it does not directly use
  `DEEPSEEK_API_KEY`.
- It can filter by API Key, but does not split by model or fetch historical daily details.
- Session cost is an estimate, not a bill. It uses the current model and current period's built-in
  official rates, so a model switch or peak/off-peak boundary can make it inaccurate.
- When the account service or Platform API is unavailable, the plugin shows no guessed value and
  no fake zero balance.
- The immediately-loaded client plugin needs a Web surface; it targets DSH Desktop / Web
  conversation pages.
- The bundle declares compatibility with the tested running version, DSH `0.3.0-rc.5`
  (`^0.3.0-rc.5`).

## Files

- `index.js` — Host half: reads the DSH account sign-in, aggregates and filters Platform usage,
  and serves the authenticated same-origin endpoint.
- `client.js` — Client half: the session cost estimate, account-usage entry and details panel,
  and settings page.
- `cordis.patch.yml` — the bundle's plugin row insertion.
- `locale/zh.json`, `locale/en.json` — plugin-manager metadata.
- `index.json` — the format-1 plugin index hosted on GitHub Pages.
- `icon.svg` — plugin icon.

## License

MIT — see [LICENSE](LICENSE).
