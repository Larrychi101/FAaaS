# Phase 0 configuration quarantine note

The old full-app default configuration is `wrangler.legacy-production.toml` and targets production resources. Do not use it as an implicit default. The Phase 0 configs are `wrangler.phase0.dev.jsonc`, `wrangler.phase0.staging.jsonc`, and `wrangler.phase0.production.jsonc`; they are quarantined from the current full-app release path and must not be used for current staging or production. Current full-app staging candidate is `wrangler.review-staging.jsonc`, always passed explicitly after Gate 1B clears.
