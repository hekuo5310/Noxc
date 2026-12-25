# Partner API (Zerexa → Noxc)

> A dedicated `/api/partner/v1/*` surface for the partner's **server**.
> Direction: you call Noxc to register `xxx.noxc.uk` and other **Noxc-owned**
> suffixes. This is separate from Noxc calling `/api/noxc/*` to register
> `fj.kg` / `awa.bz`; keys and suffixes are not interchangeable.

## 1. Authentication

```
Authorization: Bearer <partner service key>
```

The site owner generates the dedicated key under **Partner integration →
Create / view service account** and sends it to you over a secure channel
(**this document contains no credentials**). Ordinary user keys get
`403 partnerKeyMismatch`. Keep the key on your **server** only.

**Call `GET /api/partner/v1/status` first**: `endpoints` is the full map and
`dnsGuide` points at the DNS / NS endpoints to use after listing a domain.
Treat it as the source of truth instead of hard-coding paths.

```bash
curl -s https://<noxc-host>/api/partner/v1/status \
  -H "Authorization: Bearer $NOXC_KEY"
```

## 2. Endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /status` | Partner state, visible roots, endpoint map |
| `GET /diagnostics` | Self-diagnosis: switches, service accounts, single-char ban state, recent audit summary (no credentials) |
| `GET /roots` | Available Noxc suffixes |
| `GET /check?label=&root=` | Name availability |
| `GET /domains` | Domains listed under the service account |
| `POST /domains` | List (register) a domain |
| `GET /api/partner/v1/dns/records?fqdn=` | Read DNS records |
| `POST /api/partner/v1/dns/records` | Create / update / delete a record |
| `GET /api/partner/v1/nameservers?fqdn=` | Read NS delegation |
| `POST /api/partner/v1/nameservers` | Replace the NS delegation |

## 3. List a domain

```bash
curl -s -X POST https://<noxc-host>/api/partner/v1/domains \
  -H "Authorization: Bearer $NOXC_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"label":"demo","root":"noxc.uk","note":"partner"}'
```

`label` is required; `root` defaults to the site's default suffix; `note` is
optional. The response contains `id` / `fqdn` / `status`. The domain belongs
to the **service account**, so the same key can manage its DNS afterwards.

> ⚠️ "Unlimited quota" only lifts the **count** limit — registration still
> applies the domain price rules. Partner roots (`fj.kg` / `awa.bz` / `3fmc` …)
> return `409 partnerRootNotHere`; register those in **your** console.

Every item from `GET /domains` includes `dnsRecordsUrl` and `nameserversUrl`.

## 4. Change DNS records

```bash
# Read
curl -s "https://<noxc-host>/api/partner/v1/dns/records?fqdn=demo.noxc.uk" \
  -H "Authorization: Bearer $NOXC_KEY"

# Create
curl -s -X POST https://<noxc-host>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"create",
       "record":{"name":"www","type":"A","content":"192.0.2.9","ttl":600}}'

# Update (record.id comes from the read)
curl -s -X POST https://<noxc-host>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"update",
       "record":{"id":123,"type":"A","content":"192.0.2.10","ttl":600}}'

# Delete
curl -s -X POST https://<noxc-host>/api/partner/v1/dns/records \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk","action":"delete","record":{"id":123}}'
```

- `record.name` accepts a relative (`www`) or full (`www.demo.noxc.uk`) name
- Creating the same name/type/value is **idempotent** (`duplicate:true`)
- System-managed types (e.g. `SOA`) and invalid values are rejected
- The **same** validation and DNS backend as the web console: verify locks,
  DNS pauses, record limits and audit logs all apply

## 5. Change NS delegation

```bash
curl -s -X POST https://<noxc-host>/api/partner/v1/nameservers \
  -H "Authorization: Bearer $NOXC_KEY" -H 'Content-Type: application/json' \
  -d '{"fqdn":"demo.noxc.uk",
       "nameservers":["ns1.dns.zerexa.net","ns2.dns.zerexa.net"]}'
```

`nameservers` needs **2–10** valid hostnames and is a **full replacement**:
create-then-delete, with an all-or-nothing `502` that leaves the old
delegation intact if any upstream call fails. `GET /nameservers?fqdn=` returns
`delegated` and the current `nameservers[]`.

> Some DNS backends reject NS records on non-apex names. Noxc passes the
> upstream error through as `502` and never pretends the change succeeded.

## 6. Errors and scope

Failures look like `{"success":false,"message":"...","<flag>":true}`.
There is **no `code` field** — branch on the boolean flags.

| Flag | Meaning |
| --- | --- |
| `needApiKey` | Missing Bearer key (401) |
| `partnerKeyMismatch` | Not the dedicated partner key (403) |
| `partnerDisabled` | Partner API not enabled yet (403) |
| `partnerRootNotHere` | That root is managed on your side (409) |
| `notPartnerDomain` | Domain is not owned by the service account (403) |
| `partnerManaged` | Mirrored partner domain; DNS lives in your console (409) |
| `domainPending` / `domainSuspended` | Under review / suspended (403) |
| `recordInvalid` / `hostInvalid` | Bad record value or name (400) |
| `dnsUpstreamFailed` | Upstream DNS write failed (502) |
| `nsInvalid` | Bad NS count or hostname (400) |

**Scope**: DNS and NS endpoints only accept domains owned by the **service
account** on **Noxc-owned suffixes**. Ordinary users' domains and mirrored
partner domains are always rejected.

## 7. Integration checklist

0. On a flattened error like `registration provider request failed`, call `GET /diagnostics` first → check `partnerEnabled` / `serviceAccounts` / `singleCharRegAllowed` / `recent`
1. `GET /status` → check `partner` / `visibleRoots` / `endpoints`
2. `GET /roots` + `GET /check` → confirm suffix and label
3. `POST /domains` → note the `fqdn`
4. `GET /dns/records?fqdn=` → expect an empty list
5. `POST /dns/records` (create) → `POST /nameservers` → verify with GETs

中文版：[合作方接入文档](/partner-api.html) · User-side keys:
[API console](/en/api-console.html)
