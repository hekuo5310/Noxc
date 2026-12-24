# 公开 WHOIS API

> **无需登录、无需 API key、可跨域只读。** 给第三方站点或脚本查询域名注册状态用。
> 和 [API 控制台](/api-console.html) 里需要 `Bearer nk_...` 的 `/api/open/v1/*` 是两套东西：
> 那一套能注册、改 DNS、续期；这一套**只能查**。

## 0. 现成工具页

打开 [公开 WHOIS API 查询工具](/whois-api.html) 就能直接用：默认连本站
`/api/public/whois`，也可以在「API 地址」里填任意部署的地址（例如
`https://noxc.uk/api/public/whois`、自托管的 `https://your.site/api/whois`），
支持 JSON / 纯文本两种响应，并给出可复制的 curl 与请求 URL。

该页是 `public/whois-api.html`，单文件、零外链、零依赖、不发任何写请求，
可以直接复制到自己的静态站点上改地址使用。也支持查询串预填：
`/whois-api.html?domain=example.com` 会自动发起一次查询。

## 1. 端点

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/public/whois` | **标准公开端点**，任意来源、无需凭据 |
| GET | `/api/whois` | 网页 [WHOIS 查询](/whois.html) 用的同源内核端点，现也允许跨域 |
| OPTIONS | 上述两条 | CORS 预检，返回 204 |

两者**共用同一个查询内核**（`src/routes/whois.ts` 的 `whoisHandler`）：数据逐字一致，
不另写一套查询逻辑。差别只在包装：

- `/api/whois` 返回本站 `{ success: true, ... }` 契约
- `/api/public/whois` 去掉 `success` 壳，补 `api` / `endpoint` / `base` /
  `timestamp` / `queriedAt` 元数据；失败统一为 `{ error, message }` 加对应 HTTP 状态

### 参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `domain` | 是 | 域名或前缀；`name` / `q` / `fqdn` 是等价别名 |
| `format` | 否 | `json`（默认）或 `text` / `txt`（纯文本 WHOIS 风格） |

只写前缀（如 `me`）按本站根域名查；写完整域名（如 `example.com`）走
RDAP 注册局数据，DNSHE 系后缀走 DNSHE 公开接口，合作方后缀走对方的公开
WHOIS 端点。**外部查询结果内部缓存 6 小时**，避免触发上游限流。

### CORS

`Access-Control-Allow-Origin` 回显请求 Origin，`Vary: Origin`，
允许 `GET, OPTIONS`，`Access-Control-Max-Age: 600`。
**不带 `Access-Control-Allow-Credentials`**：跨域请求不会携带本站会话
Cookie，持有人邮箱始终按后台 `whois_holder` 的 `masked` / `none` / `full`
脱敏，不会因为是公开接口就泄漏完整邮箱。响应 `Cache-Control: no-store`。

## 2. 响应字段

字段来自查询内核，**不会出现猜测值**；不适用或无权看的字段直接省略：

| 字段 | 含义 |
| --- | --- |
| `query` / `fqdn` / `domain` | 归一化后的查询名与完整域名 |
| `found` / `exists` / `registered` | 是否已注册（外部 / 合作方域名用 `registered`） |
| `available` | 可否申请注册 |
| `status` / `statusText` | 状态码与中文文案（审核中 / 已注册 / 可注册…） |
| `source` / `externalLabel` | 数据来源：`noxc`、`rdap`、`dnshe`、`zerexa-openapi-whois` 等 |
| `holder` | 持有人邮箱（默认脱敏，本人 / 管理员可见完整） |
| `createdAt` / `registeredAt` | 注册时间 |
| `nameservers` / `status` | NS 与注册局状态（外部 / 合作方域名） |
| `externalLinks` | 第三方查询站直达链接 |
| `rawWhois` | 对方返回原始 WHOIS 文本时原样展示 |
| `error` / `message` | 上游不可用、限流或参数错误时给出可读原因 |
| `cached` / `stale` | 缓存命中与过期缓存降级标记 |

`format=text` 时返回 `text/plain; charset=utf-8`，只把上面这些真实字段拼成
`Key: value` 行，并附外部链接；不会补编注册商、到期日等不存在的数据。

## 3. 示例

```bash
curl -i "https://noxc.uk/api/public/whois?domain=example.com"
curl -i "https://noxc.uk/api/public/whois?name=me"
curl -i "https://noxc.uk/api/public/whois?domain=example.com&format=text"
```

浏览器里直接跨域调用：

```js
const r = await fetch('https://noxc.uk/api/public/whois?domain=example.com');
const d = await r.json();
console.log(d.fqdn, d.statusText || d.registered, d.source);
```

工具页本身用的就是这段 `fetch`，只是把地址做成可配置、把结果渲染成卡片。

## 4. 边界

- **只读**：不提供注册、改 DNS、续期、释放等写操作，那些属于
  [API 控制台](/api-console.html) 的 `/api/open/v1/*` 且需要 key
- 不返回账号资料、密钥、审计日志；持有人邮箱按后台设置脱敏
- 上游（RDAP / DNSHE / 合作方）挂掉时明确返回 `error` 与 `stale`，
  不把缓存旧数据冒充实时权威结果
- 本接口不限速于 key（本来就没有 key），但外部查询有内部缓存与上游限流降级
