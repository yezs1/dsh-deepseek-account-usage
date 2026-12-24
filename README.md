# DeepSeek 平台用量

社区开源插件，不是 DeepSeek 官方出品。

在 DeepSeek Harness 的会话输入框下方增加 DeepSeek 平台账户用量入口和「本会话约 ¥」费用估算，
并接管内置会话 Token 用量项的数字单位。

- 账户用量来自 [platform.deepseek.com/usage](https://platform.deepseek.com/usage) 背后的平台接口，覆盖账户下的 API Key 合计，或面板里选中的某一个 API Key。
- 本会话费用是用 DSH 的会话 Token 统计按 DeepSeek 官方价目估算的，不是平台账单。

## 安装

需要 DSH `^0.3.0-rc.5`（在 0.3.0-rc.5 上验证）。

### 从插件索引安装（推荐）

1. 在 DSH 打开 **插件**，在 **实验性插件** 里打开 **自定义插件索引**。
2. 打开发 **发现**，点击 **添加索引源**，输入：

   ```text
   https://yezs1.github.io/dsh-deepseek-account-usage/index.json
   ```

3. 搜索 **DeepSeek 平台用量** 并点击 **安装**。

GitHub Pages 不可用时的备用索引地址：
`https://raw.githubusercontent.com/yezs1/dsh-deepseek-account-usage/main/index.json`

安装后在「设置 → 账号」登录 DeepSeek 账号即可；不用 API Key，也不用复制平台 Token。

## 界面

- 输入框下方的状态行依次显示：
  - `1.23亿 tok · 缓存命中 99.7%`：当前对话的累计 Token 用量，点击可看输入 / 缓存命中 / 输出拆分。
    这一项接替了内置的 `usage` 单元；内置原本用 `M` 显示总量，现在跟随插件的单位偏好。
  - `本会话约 ¥3.89`：当前对话累计消耗的估算人民币，数字会随回复推进更新。
  - `账户今日 8407万 · ¥5.17`：账户今日 Token 与费用。
- 点击账户用量打开面板，可查看：
  - **API Key 筛选**：「全部」或某个 Key（带平台返回的遮蔽 Key id，不显示完整密钥）。
  - 今日输入 / 输出 / 缓存命中 / 缓存未命中、模型请求数、今日费用。
  - 本月 Token 与费用、账户余额、累计消费；选中单个 API Key 时隐藏账户级的「累计消费」。
  - 数据更新时间和「刷新」「打开平台用量页」按钮。
- 每 20 秒刷新一次（页面隐藏时暂停）；窗口重新获得焦点时也会刷新；一轮对话结束时立即刷新；打开面板和点「刷新」会绕过缓存取新数据。
- 在 **设置 → DeepSeek 用量** 中有一个「用中文单位显示 Token」开关，默认开启。
  开启时上述用量数字按 `万` / `亿` 显示（不足一万显示原数字）；关闭后改用 `K` / `M` / `B`。
  该偏好只保存在本机浏览器 localStorage。内置的 `usage` 单元被接替后目前始终显示
  总量 + 缓存命中率（不跟随 DSH 的「性能细节 · 简洁」模式）。

## 数据来源

### 账户用量（平台数据）

插件通过 Host-only 的 `deepseekAccount.getPlatformSession()` 读取 DSH 已保存的账号授权，
只向 `https://platform.deepseek.com` 发送以下只读请求：

| 平台接口 | 用途 |
|---|---|
| `GET /api/v0/users/get_user_summary` | 充值 / 赠送余额、累计消费 |
| `GET /api/v0/users/get_api_keys` | API Key 名称、tracking id、遮蔽 id |
| `GET /api/v0/usage/by_api_key/amount?start&end&tz` | 指定窗口的 Token 用量（今日、本月） |
| `GET /api/v0/usage/by_api_key/cost?start&end&tz` | 指定窗口的费用（今日、本月） |

Token 总量 = 输入（缓存命中 + 缓存未命中） + 输出。费用同时汇总平台返回的模型 series 与
function series（与平台用量页的合计口径一致）。API Key 筛选在 Host 按平台返回的
`tracking_id` 过滤金额与 Token，并在选项里只返回名称、tracking id 和平台已遮蔽的
`sensitive_id`。月起止与「今日」按运行 Host 的本地日历计算，面板中的「模型请求」只统计
模型 series 的 `REQUEST`。

这些是平台网页使用的内部接口，不是公开 API 契约；DeepSeek 调整接口后插件需要同步更新。
平台统计也可能有数秒到数分钟的延迟，最终以平台账单为准。

### 本会话费用（本地估算）

「本会话约 ¥」不读取账户账单，而是使用 DSH 的 `tokenUsage` 会话投影与模型选择（Host 不参与）按
DeepSeek 官方价目估算：缓存命中 / 缓存未命中 / 输出分别计价，缓存写入按未命中计。
当前 DSH `0.3.0-rc.5` 的 Chat 节点不提供历史每一步的模型元数据，因此这里按「当前模型 +
当前时段」给整段 Token 估算；如果本会话中途切换过模型或跨过峰谷时段，估算会与账单不同。
只对官方 `deepseek-account` / `deepseek-official` 接入的 `deepseek-flash` / `deepseek-v4-pro`
计价，第三方接入即使模型名相似也不显示估算。

内置的是 2026-12-24 查到的官方人民币目录价（每百万 Token，空闲 / 高峰）：

| 模型 | 缓存命中输入 | 缓存未命中输入 | 输出 |
|---|---:|---:|---:|
| deepseek-flash | 0.02 / 0.04 | 1 / 2 | 4 / 8 |
| deepseek-v4-pro | 0.15 / 0.30 | 4.5 / 9 | 13.5 / 27 |

高峰时段为北京时间周一至周五 9:00–12:00、14:00–18:00（排除内置的 2026 年法定节假日），
其余为半价空闲时段。价目或节假日调整后需要更新插件。估算值前有「约」，**实际以平台账单为准**。

## 隐私与安全

- 账号授权和原始平台响应仅在 Host 内处理；浏览器只收到聚合用量、费用、余额和上述清理后的 API Key 元数据，
  不会收到账号令牌或原始平台响应。
- 插件的同源接口 `/api/dsh-account-usage/summary` 注册为需要 DSH 鉴权的资源；只接受 GET / HEAD。
- 不读取浏览器 Cookie，不读取 `DEEPSEEK_API_KEY`，不写入凭据，不发送遥测。
- 浏览器 localStorage 只保存一个显示单位偏好；会话费用在浏览器本地由 DSH 会话投影计算。
- Host 按 API Key 在内存缓存成功结果 15 秒；账号退出、登录态失效或凭据记录变化时立即清空缓存。
- 如果未登录 DeepSeek 账号、使用非官方平台地址、登录失效或平台接口失败，面板会显示对应提示。

## 限制

- 账户用量只支持 DSH 的 DeepSeek 账号登录态，不直接使用 `DEEPSEEK_API_KEY`。
- 可按 API Key 筛选，但不按模型分列，也不读取历史每日明细。
- 本会话费用是估算，不是账单金额；按当前模型、当前时段的内置官方价目计算，跨峰谷或中途
  切换模型时可能不准确。
- 账号服务或平台接口不可用时不会显示猜测值或 0 余额。
- 注册的「立即加载」客户端插件需要 Web 入口；面向 DSH Desktop / Web 会话页面。
- 该 bundle 声明兼容运行时所验证的 DSH `0.3.0-rc.5`（`^0.3.0-rc.5`）。

## 文件

- `index.js` — Host 半区：读取 DSH 账号态、合并与过滤平台用量、提供受鉴权的同源接口。
- `client.js` — Client 半区：输入框下方的会话费用估算、账户用量入口与明细面板、设置页。
- `cordis.patch.yml` — bundle 的插件行插入。
- `locale/zh.json`、`locale/en.json` — 插件管理器元数据。
- `icon.svg` — 插件图标。

## English

**DeepSeek platform usage** adds two small readings beside the composer: an estimate of this
conversation's cost (`Session ≈ ¥…`) and the account's usage today (`Account today 84.07M · ¥…`),
with Chinese units (万 / 亿) by default. The account reading opens a panel with an API Key filter,
today's input/output/cache breakdown, today's and this month's cost, balance, refresh and a link
to the official usage page. Settings → DeepSeek usage has a switch to use Latin K/M/B units instead.

Account totals come from the same internal Platform endpoints that back
`platform.deepseek.com/usage`; the filter uses the platform's API Key tracking ids. The session
cost is a local estimate from DSH's `tokenUsage` projection and the current model's official
rates (off-peak/peak, with the 2026 CN holiday list), not a bill. The session grant and raw
Platform data stay in the Host; the browser receives only the aggregate and sanitized Key
metadata. The Platform endpoints are not a public contract and may change.
