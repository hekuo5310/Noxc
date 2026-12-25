# 合作方接入文档（Zerexa → Noxc）

> 给合作方服务端使用的一组独立接口 `/api/partner/v1/*`。
> **方向**：合作方调本站注册 `xxx.noxc.uk` 等 **Noxc 自有后缀**；与
> 「Noxc 调 `/api/noxc/*` 注册 `fj.kg` / `awa.bz`」是两条独立链路，
> 两套密钥互不通用、后缀不能串用。

## 1. 鉴权

```
Authorization: Bearer <合作方专用 key>
```

专用 key 由站长在后台「合作方接入」页生成并另走安全渠道给你
（**本文档不含任何凭据**）。Z.101 起按合作方登记制：**每个合作方一个
独立服务账号 + 独立 key**（`zerexa`、`lezidomains`），域名与 DNS 权限互不串。
普通用户的 API key（`/api/open/v1` 那套）一律返回 `403 partnerKeyMismatch`。
key 请只放在你的**服务端**，不要下发浏览器。

**先调一次 `GET /api/partner/v1/status`**：响应里的 `endpoints` 是全量接口
地图，`dnsGuide` 给出上架后改 DNS / 改 NS 的入口。接口有增删时以它为准，
不要在客户端硬编码一套路径。

```bash
curl -s https://<本站域名>/api/partner/v1/status \
  -H "Authorization: Bearer $NOXC_KEY"
```

## 2. 接口一览

| 接口 | 用途 |
| --- | --- |
| `GET /status` | 合作方状态、可见后缀、接口地图 |
| `GET /diagnostics` | 排障自证：开关、服务账号数、单字符禁令状态、最近审计摘要（不含任何凭据） |
| `GET /roots` | 本站可注册后缀清单 |
| `GET /check?label=&root=` | 查名是否可用 |
| `GET /domains` | 列出本专用账号名下已上架的域名 |
| `POST /domains` | 上架（注册）一个域名 |
| `GET /api/partner/v1/dns/records?fqdn=` | 读取该域名的 DNS 记录 |
| `POST /api/partner/v1/dns/records` | 增 / 改 / 删 DNS 记录 |
| `GET /api/partner/v1/nameservers?fqdn=` | 读取 NS 委派 |
| `POST /api/partner/v1/nameservers` | 整体替换 NS 委派 |

## 3. 上架域名

```bash
curl -s -X POST https://<本站域名>/api/partner/v1/domains \
  -H "Authorization: Bearer $NOXC_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"label":"demo","root":"noxc.uk","note":"partner"}'
```

`label` 必填、`root` 省略时取默认后缀、`note` 选填。
成功响应含 `id` / `fqdn` / `status`；域名归**专用服务账号**名下，
因此后续可以直接用同一把 key 改它的 DNS。

> ⚠️ 「无限配额」只解除**数量**上限，不等于可无限注册：本站注册仍按
> 域名价格扣费，积分不足 / 后缀关闭都会照样拒绝。合作方后缀
> （`fj.kg` / `awa.bz` / `3fmc` …）会返回 `409 partnerRootNotHere`，
> 那些域名请在**你的**控制台注册。

`GET /domains` 返回的每条都带 `dnsRecordsUrl` 与 `nameserversUrl`，
可直接拿来发起下一步。

## 4. 更改域名 DNS 记录

**读取**

```bash
curl -s "https://<本站域名>/api/partner/v1/dns/records?fqdn=demo.noxc.uk" \
  -H "Authorization: Bearer $NOXC_KEY"
```

响应含 `records[]`（`id` / `name` / `type` / `content` / `ttl` / `priority` /
`proxied` / `verifyLock`）、`maxRecords`（默认 50）、`recordTypes`。

**增 / 改 / 删**（`action` 三选一）

```bash
# 新增
curl -s -X POST https://<本站域名>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"create",
       "record":{"name":"www","type":"A","content":"192.0.2.9","ttl":600}}'

# 更新（record.id 取读取结果）
curl -s -X POST https://<本站域名>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"update",
       "record":{"id":123,"type":"A","content":"192.0.2.10","ttl":600}}'

# 删除
curl -s -X POST https://<本站域名>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"delete","record":{"id":123}}'
```

- `record.name` 可写相对名（`www`）或完整名（`www.demo.noxc.uk`）
- 同名 / 同类型 / 同值重复创建是**幂等**的，返回 `duplicate:true`，不会写第二条
- `SOA` 等系统托管类型、`999.1.1.1` 这类非法值会被拦下
- 走的是网页控制台**同一套**校验与 DNS 后端：验证锁、暂停解析、记录数上限、
  审计日志一个不绕过

## 5. 更改 NS 委派（把域名托管到你的 DNS）

```bash
curl -s -X POST https://<本站域名>/api/partner/v1/nameservers \
  -H "Authorization: Bearer $NOXC_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk",
       "nameservers":["ns1.dns.zerexa.net","ns2.dns.zerexa.net"]}'
```

`nameservers` 需 **2–10 台**合法主机名，是**整体替换**：先建后删，任一台
上游失败则整体 `502` 且旧委派原样保留，不会留下半套 NS。
`GET /nameservers?fqdn=` 回 `delegated` 与当前 `nameservers[]`。

> 部分 DNS 后端不允许给非 apex 子域写 NS。上游拒绝时本站原样透传
> `502`，**不假装已生效**，请按实际根域后端再对一次口径。

## 6. 错误与作用域

失败响应是 `{"success":false,"message":"...","<flag>":true}`，
**没有 `code` 字段**，按 `code` 解析会踩坑；用布尔标志判断。

| 标志 | 含义 |
| --- | --- |
| `needApiKey` | 缺 Bearer key（401） |
| `partnerKeyMismatch` | 不是合作方专用 key（403） |
| `partnerDisabled` | 站长尚未启用合作接口（403） |
| `partnerRootNotHere` | 该后缀归你方管理，别用本站注册（409） |
| `notPartnerDomain` | 域名不在专用服务账号名下（403） |
| `partnerManaged` | 合作镜像域名，DNS 在你方控制台（409） |
| `domainPending` / `domainSuspended` | 域名审核中 / 已停用（403） |
| `recordInvalid` / `hostInvalid` | 记录值或记录名非法（400） |
| `dnsUpstreamFailed` | 上游 DNS 写入失败（502） |
| `nsInvalid` | NS 数量或主机名不合法（400） |

**作用域**：DNS 与 NS 接口只认**专用服务账号名下、Noxc 自有后缀**的域名。
普通用户的域名、合作镜像域名一律拒绝，不会因为拿着专用 key 就能越权改。

## 7. 联调顺序

0. 出现 `registration provider request failed` 这类抹平文案时，先 `GET /diagnostics` → 看 `partnerEnabled` / `serviceAccounts` / `singleCharRegAllowed` / `recent`
1. `GET /status` → 确认 `partner` / `visibleRoots` / `endpoints`
2. `GET /roots` + `GET /check` → 确认后缀与名字可用
3. `POST /domains` → 上架，记下 `fqdn`
4. `GET /dns/records?fqdn=` → 应返回空列表
5. `POST /dns/records`（create）→ `POST /nameservers` → 再 GET 核对

英文版：[Partner API](/en/partner-api.html) · 用户侧 API key 见
[API 控制台](/api-console.html)

## 8. 乐子Domain（feok.uk）专属账号 · 四项确认（Z.101）

2026-12-20 乐子（lezi-fun）反馈「这把 key 实测是普通 open key，合作接口回
`partnerKeyMismatch`。请开专用服务账号 key、预充积分，并确认五后缀 nlOnly
是否对服务账号豁免、改 NS 委派是否放行」。逐项答复，全部由接口自证：

| 项目 | 结论 | 接口自证 |
| --- | --- | --- |
| 专用服务账号 key | 已登记 `partnerId=lezidomains`，独立账号 + 独立 `nk_` key | `/status` 回 `partnerId` / `keyPrefix` |
| 预充积分 | 服务账号积分池为无限哨兵（`-1`），两池都不扣 | `/status` 回 `points.unlimited:true` |
| 五后缀 nlOnly 豁免 | **豁免**：B2B 代注册不走 NL 专售 / 收银台 | `/check` 恒回 `nlOnly:false` + `nlOnlyExempt:true`；`/status` 回 `nlOnlyRoots` |
| 改 NS 委派 | **放行**：整体替换 2–10 台 | `/status` 回 `nsDelegationAllowed:true`；`POST /nameservers` 可用 |

**仍不放行的两类**：根域名迁移 / 暂停解析期间（`dnsPaused`）、上游写 NS 失败
（`nsUpstreamFailed`，旧委派原样保留）。`POST /nameservers` 与
`POST /dns/records` 仍只认**本合作方账号名下**的域名，拿乐子的 key 改
zerexa 账号的域名会回 `403 notPartnerDomain`。

站长侧：打开后台「合作方接入」页即懒开号，页内可复制 `lezidomains` 的
专属 key；也可 `POST /api/admin/partner/service-account`
`{"partnerId":"lezidomains"}` 重建。key 明文**只出现在管理员后台响应**，
不进 `/api/config`、日志、源码或浏览器公开接口。

联调第一步仍建议先 `GET /status`：响应里 `endpoints` 是全量接口地图，
`dnsGuide` 给出上架后改 DNS / 改 NS 的入口，接口有增删时以它为准。
