# Public WHOIS API

> **No login, no API key, cross-origin, read-only.** For third-party sites and
> scripts that need domain registration status. This is separate from
> `/api/open/v1/*` in the [API Console](/api-console.html), which requires
> `Bearer nk_...` and can register domains, edit DNS, and renew.

## 0. Ready-to-use tool page

Open the [Public WHOIS API Tool](/whois-api.html). It connects to
`/api/public/whois` by default; the API address field accepts any deployment
(e.g. `https://noxc.uk/api/public/whois`, or a self-hosted `/api/whois`).
Both JSON and plain-text responses are supported, with copyable curl and
request URL examples.

The page is a single `public/whois-api.html` file: no external assets, no
dependencies, no write requests. Copy it to your own static site and change
the API address. Query-string presets work too:
`/whois-api.html?domain=example.com` fires a lookup on load.

## 1. Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/public/whois` | **Standard public endpoint**, any origin, no credentials |
| GET | `/api/whois` | Same-origin endpoint used by the [WHOIS page](/whois.html), now CORS-enabled |
| OPTIONS | both | CORS preflight, returns 204 |

Both **share the same lookup handler** (`whoisHandler` in
`src/routes/whois.ts`): identical data, no second query implementation.
Only the envelope differs:

- `/api/whois` returns the site's `{ success: true, ... }` contract
- `/api/public/whois` drops the `success` wrapper, adds `api`, `endpoint`,
  `base`, `timestamp`, `queriedAt`; errors become `{ error, message }` with the
  corresponding HTTP status

### Parameters

| Param | Required | Notes |
| --- | --- | --- |
| `domain` | yes | Domain or label; `name` / `q` / `fqdn` are aliases |
| `format` | no | `json` (default) or `text` / `txt` (plain-text WHOIS style) |

A bare label (e.g. `me`) is looked up under the site's root domain. A full
domain (e.g. `example.com`) goes to RDAP registry data; DNSHE suffixes use the
DNSHE public endpoint; partner suffixes use the partner's public WHOIS.
**External results are cached internally for 6 hours** to avoid upstream
rate limits.

### CORS

`Access-Control-Allow-Origin` echoes the request Origin, with `Vary: Origin`,
`GET, OPTIONS` allowed and `Access-Control-Max-Age: 600`.
**No `Access-Control-Allow-Credentials`**: cross-origin requests never carry
the site's session cookie, so the holder email stays masked according to the
`whois_holder` setting (`masked` / `none` / `full`). Responses use
`Cache-Control: no-store`.

## 2. Response fields

Fields come straight from the lookup handler; **nothing is guessed**. Fields
that don't apply or aren't authorized are omitted:

| Field | Meaning |
| --- | --- |
| `query` / `fqdn` / `domain` | Normalized query and full domain |
| `found` / `exists` / `registered` | Registration state (`registered` for external / partner) |
| `available` | Whether the name can be applied for |
| `status` / `statusText` | Status code and human-readable label |
| `source` / `externalLabel` | Data origin: `noxc`, `rdap`, `dnshe`, `zerexa-openapi-whois`, … |
| `holder` | Holder email (masked by default; full for owner / admin) |
| `createdAt` / `registeredAt` | Registration time |
| `nameservers` / `status` | NS and registry statuses for external / partner domains |
| `externalLinks` | Direct links to third-party lookup sites |
| `rawWhois` | Verbatim upstream WHOIS text when provided |
| `error` / `message` | Readable reason for upstream failure, rate limits, bad input |
| `cached` / `stale` | Cache hit and stale-cache fallback markers |

With `format=text` the response is `text/plain; charset=utf-8`, built only
from the real fields above as `Key: value` lines plus external links. No
invented registrar, expiry date, or other missing data.

## 3. Examples

```bash
curl -i "https://noxc.uk/api/public/whois?domain=example.com"
curl -i "https://noxc.uk/api/public/whois?name=me"
curl -i "https://noxc.uk/api/public/whois?domain=example.com&format=text"
```

Direct cross-origin call from a browser:

```js
const r = await fetch('https://noxc.uk/api/public/whois?domain=example.com');
const d = await r.json();
console.log(d.fqdn, d.statusText || d.registered, d.source);
```

The tool page uses exactly this `fetch`, with a configurable address and a
card view of the result.

## 4. Limits

- **Read-only**: no registration, DNS edits, renewal, or release. Those live
  under `/api/open/v1/*` and need an API key
- No account data, keys, or audit logs; holder email is masked by settings
- If an upstream (RDAP / DNSHE / partner) fails, `error` and `stale` are
  returned explicitly — stale cache is never presented as authoritative
- No per-key rate limit (there is no key); external lookups use an internal
  cache and upstream-limit fallback
