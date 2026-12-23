# FAaaS web

The main Astro site now loads the supplied Meta AI React prototype from `src/components/MetaPrototypeApp.tsx`. The archive's image imports were converted to local Vite asset imports; the original filenames and visual assets are retained under `src/assets/meta-prototype/`.

## Commands

From the repository root:

```powershell
npm ci
npm run dev --workspace faaas-web
npm run typecheck --workspace faaas-web
npm run build --workspace faaas-web
npm run preview --workspace faaas-web
```

For the staging API origin, copy `.env.staging.example` to `.env.staging` in this directory and keep `VITE_ENABLE_DEMO_DATA=false`. Build with `npm run build:staging --workspace faaas-web`; the API origin is public configuration, so do not put provider credentials in browser variables.

## Data and backend status

Sample dashboard records are initialized or seeded only when `VITE_ENABLE_DEMO_DATA=true`. The default is false. Failed API calls are not treated as saved onboarding submissions.

The supplied UI expects `POST /actions` (`records.list`, `records.create`, `records.replace`). The current Phase 0 staging Worker does not expose that contract or the Phase 1 onboarding routes, so farmer, agent, and waitlist submissions cannot currently complete against staging. See [`../../API.md`](../../API.md). The visual frontend is deployed to https://faaas-web-staging.pages.dev/ as a staging preview; do not treat it as end-to-end verified until the routes and their consent, audit, idempotency, and authorization rules are implemented and tested.

The source archive has no Sentinel bridge package. GIS/Sentinel/Bigin integration and a real WhatsApp business number are not configured by this frontend change.
