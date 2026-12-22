# Noxc OAuth · Sign in to your site with a Noxc account

> This is **Noxc's own** OAuth 2.0 provider (Noxc as the authorization server).
> It is the opposite of "Sign in to Noxc with NodeLoc / GitHub": here a
> **third-party site** integrates Noxc OAuth so users log in there with their
> Noxc account.

## 0. Ask the site owner to register your app

Apps are registered by the owner under **Settings → Noxc OAuth Apps**: name,
homepage, callback URLs, and read-only scopes. `client_id` and `client_secret`
are shown **once** at creation; rotating the secret is the only way to get a
new one.

- Keep `client_secret` on your **server** — never in browser JS or public repos
- `redirect_uri` must match a registered value **byte for byte**
- `http://localhost` / `127.0.0.1` is allowed for local dev; everything else needs `https`
- No credentials are published in docs or the [API Console](/api-console.html)

## 1. Capabilities

`GET /.well-known/oauth-authorization-server` (or `GET /api/oauth/provider`):

| Item | Value |
| --- | --- |
| Flow | `authorization_code` + **PKCE S256 required** |
| Grants | `authorization_code`, `refresh_token` |
| Client auth | `client_secret_basic`, `client_secret_post` |
| Scopes | `user:read`, `domains:read` (read-only) |
| Auth code | one-time, 5 minutes, bound to redirect_uri |
| Tokens | access 30 days; refresh 90 days (expires, then re-authorize), one-time rotation |

Endpoints: `GET /oauth/authorize`, `POST /oauth/authorize/decision`,
`POST /oauth/token`, `GET|POST /oauth/userinfo`, `POST /oauth/revoke`.
`/token`, `/userinfo`, `/revoke` return standard OAuth JSON with
`{error, error_description}` on failure — **no** `{success:true}` wrapper.

## 2. Start authorization

Generate a random `state` and a PKCE `code_verifier` (43–128 chars of
`[A-Za-z0-9-._~]`), set `code_challenge = base64url(SHA256(verifier))`:

```text
GET /oauth/authorize
    ?response_type=code&client_id=<CLIENT_ID>
    &redirect_uri=<CALLBACK>&scope=user:read
    &state=<RANDOM>&code_challenge=<PKCE_S256>
    &code_challenge_method=S256
```

- Not signed in → `/login?next=…`, then **straight back** to the authorize page
- Already consented → immediate `302` with `code`, no confirmation screen
- Otherwise a consent page shows app name, callback, signed-in account and scopes
- Deny → `error=access_denied`; invalid params with a valid callback → redirect with `error`
- Invalid `client_id` / `redirect_uri` → plain **400 JSON**, never an open redirect
- The consent form `POST /oauth/authorize/decision` requires `Origin` to equal the site origin (same-site forms send it automatically; add it explicitly for curl)
- `redirect_uri` / `state` are capped at 2000 / 500 chars, matching registration

Callback: `302 <CALLBACK>?code=<CODE>&state=<RANDOM>`. **Verify `state` first.**

## 3. Exchange the code

```bash
curl -sS -X POST https://<noxc-host>/oauth/token \
  -u "<CLIENT_ID>:<CLIENT_SECRET>" \
  -d "grant_type=authorization_code" -d "code=<CODE>" \
  -d "redirect_uri=<CALLBACK>" -d "code_verifier=<VERIFIER>"
```

Response: `{access_token, token_type:"Bearer", expires_in, refresh_token, scope}`.
Errors: `invalid_client` (401), `invalid_grant` (used/expired code, mismatched
redirect_uri, bad PKCE), `invalid_request` (missing S256 challenge),
`unsupported_grant_type`.

Refresh with `grant_type=refresh_token&refresh_token=…`; the old refresh token
is single-use and the old access token is revoked at the same time.

## 4. Userinfo

```bash
curl -sS https://<noxc-host>/oauth/userinfo \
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

Use **`(iss, sub)`** as the account key in your database, not email. With
`domains:read`, a read-only `domains: [{fqdn,status}]` list (max 200) is added.
Invalid tokens return `401 invalid_token` with `WWW-Authenticate: Bearer`.
Revoke with `POST /oauth/revoke` and `token=…` (always 200 per RFC 7009).

## 5. Security boundaries

- **Read-only** scopes: no domain, DNS, or balance writes; no password/session
- **PKCE S256 required**; **exact** redirect_uri matching; one-time codes and refresh tokens
- Tokens and client secrets are stored only as SHA-256 hashes
- Owner can disable an app (its tokens die with it) or rotate its secret (old credentials **and** issued tokens die; rotating does not re-enable a disabled app)
- Discovery endpoints publish endpoints only, never app credentials

Chinese version: [Noxc OAuth](/oauth-provider.html) · App registration:
[Site settings (admin)](/admin) · Endpoint list: [API Console](/api-console.html)
