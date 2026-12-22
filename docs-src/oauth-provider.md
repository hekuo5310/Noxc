# Noxc OAuth · 用 Noxc 账号登录你的站点

> 这是 **Noxc 自己**的 OAuth 2.0 授权服务（本站作为授权服务器）。和
> 「用 NodeLoc / GitHub 登录 Noxc」是**相反**的方向：这里是让**第三方站点**
> 接入 Noxc 的 OAuth，用户用 Noxc 账号登录那个站点。

## 0. 先找站长登记应用

应用由站长在后台 **「站点设置 → Noxc OAuth 应用」** 登记：填应用名、主页、
回调地址、只读 scope。登记成功后会**只显示一次** `client_id` 与
`client_secret`，站长另走安全渠道交给你。之后只能「轮换 secret」生成新的。

- `client_secret` 只能放在你的**服务端**，绝不进浏览器 JS / 公开仓库
- 回调地址必须和登记值**逐字一致**（前缀匹配、多一个尾斜杠都拒绝）
- 本地联调允许 `http://localhost` / `127.0.0.1`，其余一律 `https`
- 本站文档与控制台不提供任何应用凭据：[API 控制台](/api-console.html) 只展示端点

## 1. 能力面

`GET /.well-known/oauth-authorization-server`（或 `GET /api/oauth/provider`）返回元数据：

| 项 | 值 |
| --- | --- |
| 授权流程 | `authorization_code` + **PKCE S256 强制** |
| grant_type | `authorization_code`、`refresh_token` |
| 认证方式 | `client_secret_basic`、`client_secret_post` |
| scope | `user:read`、`domains:read`（全只读） |
| 授权码 | 一次性、5 分钟过期、绑定 redirect_uri |
| access_token | 30 天；refresh_token 90 天且一次性轮换（超期需重新授权） |

端点清单：

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/oauth/authorize` | 登录态授权 + 确认页 |
| POST | `/oauth/authorize/decision` | 确认页提交（同站表单） |
| POST | `/oauth/token` | 授权码 / refresh 换 token |
| GET / POST | `/oauth/userinfo` | Bearer 读用户资料 |
| POST | `/oauth/revoke` | 撤销 token（RFC 7009） |
| GET | `/.well-known/oauth-authorization-server` | 自动发现 |

`/token`、`/userinfo`、`/revoke` 按标准 OAuth 返回 JSON，**不套**本站
`{success:true}` 外壳；错误是 `{error, error_description}`。token 与 userinfo
响应带 `Cache-Control: no-store` / `Pragma: no-cache`（RFC 6749 §5.1）。

## 2. 发起授权

你的服务端先生成随机 `state`（防 CSRF）与 PKCE `code_verifier`（43–128 位
`[A-Za-z0-9-._~]`），`code_challenge = base64url(SHA256(verifier))`，然后跳：

```text
GET /oauth/authorize
    ?response_type=code
    &client_id=<CLIENT_ID>
    &redirect_uri=<CALLBACK>
    &scope=user:read
    &state=<RANDOM>
    &code_challenge=<PKCE_S256>
    &code_challenge_method=S256
```

- 用户没登录 Noxc → 跳 `/login?next=…`，登录完**自动回到授权页**
- 用户已授权过该应用 → 直接回跳带 `code`，不再弹确认
- 否则展示确认页：应用名、回调地址、当前登录账号、申请的 scope 一目了然
- 拒绝 → 回跳 `error=access_denied`
- 参数错误但 `redirect_uri` 合法 → 回跳 `error=...`（带原 `state`）；
  `client_id` / `redirect_uri` 非法 → **直接 400 JSON**，绝不回跳到未登记地址
- 确认页 `POST /oauth/authorize/decision` 要求 `Origin` 等于本站 origin（服务端渲染的同站表单天然带）；curl 联调请显式带上
- `redirect_uri` 与 `state` 长度上限分别为 2000 / 500 字符；回调地址登记值同样不超过 2000 字符

回跳：`302 <CALLBACK>?code=<CODE>&state=<RANDOM>`
（若回调自带 query 会保留）。**先验 `state` 再换 token**。

## 3. 换 token

```bash
curl -sS -X POST https://<本站域名>/oauth/token \
  -u "<CLIENT_ID>:<CLIENT_SECRET>" \
  -d "grant_type=authorization_code" \
  -d "code=<CODE>" \
  -d "redirect_uri=<CALLBACK>" \
  -d "code_verifier=<VERIFIER>"
```

也可以把 `client_id` / `client_secret` 放 body（`client_secret_post`）。
成功：

```json
{
  "access_token": "nxat_…",
  "token_type": "Bearer",
  "expires_in": 2592000,
  "refresh_token": "nxrt_…",
  "scope": "user:read"
}
```

常见错误：

| error | 含义 |
| --- | --- |
| `invalid_client` | client_id / secret 不对或应用已停用（401） |
| `invalid_grant` | code 用过 / 过期 / redirect_uri 不一致 / PKCE 校验失败 |
| `unsupported_grant_type` | 不支持的 grant_type |
| `invalid_request` | 缺 code_challenge 或不是 S256 |

refresh（旧 refresh 一次性轮换，同时旧 access 作废）：

```bash
curl -sS -X POST https://<本站域名>/oauth/token \
  -u "<CLIENT_ID>:<CLIENT_SECRET>" \
  -d "grant_type=refresh_token" -d "refresh_token=<REFRESH>"
```

## 4. 读用户资料

```bash
curl -sS https://<本站域名>/oauth/userinfo \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

```json
{
  "sub": "42",
  "email": "someone@example.com",
  "email_verified": false,
  "name": "someone",
  "role": "user",
  "quota": 5,
  "quota_unlimited": false,
  "created_at": 1730000000000,
  "iss": "noxc"
}
```

`sub` 是本站稳定用户 id，**请把 `(iss, sub)` 作为联合主键**绑定你自己站点的
账号，不要用 email 当唯一标识。勾选了 `domains:read` 时会多一个
`domains: [{fqdn,status}]`（最多 200 条，只读）。

token 无效 / 过期回 `401 invalid_token` 并带 `WWW-Authenticate: Bearer`。
撤销：`POST /oauth/revoke` 带 `token=<ACCESS_OR_REFRESH>`，RFC 7009 规定
无论 token 是否存在都回 200。

## 5. 安全边界

- **只读**：没有写域名、改 DNS、扣积分的 scope；不会给出密码 / 会话
- **PKCE S256 强制**：不接受裸授权码流程
- **精确回调**：登记清单逐字匹配，无通配、无前缀匹配，防开放重定向
- **一次性**：授权码与 refresh_token 用过即废，token 只存 SHA-256 哈希
- **可止血**：站长停用应用时，该应用已发 token 一并作废；轮换 secret 后旧凭据与已发 token 同时失效（轮换不会把已停用的应用重新启用）
- **最小披露**：`/api/oauth/provider` 与文档只给端点，不给任何应用凭据

英文版：[Noxc OAuth](/en/oauth-provider.html) · 应用登记见
[站点设置（后台）](/admin) · 端点速查见 [API 控制台](/api-console.html)
