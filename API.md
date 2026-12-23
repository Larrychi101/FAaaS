# Frontend API integration status

## Prototype action contract

The supplied Meta AI `App.tsx` uses a JSON action endpoint at `POST /actions`:

```json
{ "action": "records.list", "args": { "collection": "farmers" } }
```

It expects `{ "data": { ... } }` on success and `{ "error": "..." }` on failure. `records.create` also sends an `idempotency_key` in `args`; `records.replace` sends `collection`, `id`, and `value`.

The web app sends these requests to `VITE_API_BASE_URL + /actions`. It does not store a local copy as a successful save when an onboarding request fails.

## Staging backend status

The deployed Phase 0 API does not implement `/actions` or the prototype collections contract. It currently provides `/health`, authenticated `/v1/me`, authentication routes, `/v1/locations`, and development-only test routes. The browser must not be configured to the production API as a fallback. Until a staging adapter or Phase 1 endpoints exist, farmer, agent, and waitlist submissions cannot persist; the UI reports a save error instead of claiming success.

Missing backend capabilities include farmer applications, agent applications, waitlist entries, consent records, collection listing for prototype dashboards, and the versioned secure mapping needed for any other collection. No generic JSON record store was added because it would bypass the required schema, consent, audit, and role-scope controls.

## Dashboard integration verification (2026-12-22)

All browser components must use `PUBLIC_API_URL` or `VITE_API_BASE_URL` selected at build time. They must not fall back to the production Worker when configuration is absent. This prevents a staging page from sending writes to production by accident.

The reachable staging Worker reports `{"ok":true,"service":"faaas-api","phase":0,"environment":"staging"}`. Direct HTTPS checks returned `404` for `/auth/me`, `/agent/dashboard`, `/aggregator/dashboard`, `/actions`, `/v1/farmer-applications`, and `/v1/agent-applications`. Therefore Agent, HQ, and Aggregator sign-in/data workflows are not integrated with the staging Worker. Their current UI code calls these routes, but the route contracts are absent from staging. Do not report the dashboard golden path as working or deploy a production API to staging without a separate staging database, migrations, and role-scope tests.

| UI operation | Current client route | Staging result |
| --- | --- | --- |
| Agent / HQ / Aggregator login | `POST /auth/login`, `GET /auth/me` | Not implemented (404) |
| Agent workspace | `GET /agent/dashboard` | Not implemented (404) |
| Aggregator workspace | `GET /aggregator/dashboard` | Not implemented (404) |
| HQ legacy record adapter | `POST /actions` | Not implemented (404) |
| Farmer / Agent application | `POST /v1/farmer-applications`, `POST /v1/agent-applications` | Not implemented (404) |
| Plot analysis | `/v1/plot-analyses` and artifact routes | Not implemented in Phase 0 staging |

Next backend work needs a separate staging-shaped domain API and schema, authenticated test accounts, server-side role/scope policies, audit and idempotency behavior, and tests before these dashboard routes can be exposed. The Phase 0 API remains the staging source of truth until that work is reviewed.

## Bridge

The archive contains no `faaas-sentinel2-bridge` service. The frontend's GIS/Sentinel/Bigin actions use the same `/actions` proxy contract. There is no verified staging bridge, no official GIS endpoint, and no confirmed Sentinel upstream. The prior Sentinel bridge prototype is not deployed or treated as a working NDVI service. Bigin and Sentinel calls remain disabled until the service contracts and upstream configuration are implemented server-side.

## Environment

Use [`apps/web/.env.staging.example`](apps/web/.env.staging.example) as the staging build template. `VITE_API_BASE_URL` is a public service origin, `VITE_ENABLE_DEMO_DATA` defaults to `false`, and the WhatsApp bot number is blank until a real public business number is configured. Never put private credentials in a `VITE_` variable.
