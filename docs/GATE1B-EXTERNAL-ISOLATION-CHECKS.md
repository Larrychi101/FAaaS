# Gate 1B owner-run external isolation checks

These checks are read-only. Do not run `wrangler deploy`, `pages deploy`, any `d1 migrations apply`, or any secret/KV write command. Use only the full-app `apps/api/wrangler.review-staging.jsonc`; do not use Phase 0 configs.

## Read-only Wrangler checks (PowerShell, repository root)

```powershell
$wrangler = Join-Path $PWD 'apps/api/node_modules/.bin/wrangler.cmd'
& $wrangler whoami
& $wrangler d1 migrations list faaas-review-staging --remote --config apps/api/wrangler.review-staging.jsonc
& $wrangler secret list --name faaas-review-staging
```

The first command confirms the authenticated account; the next confirms review-staging migration state; the last returns secret names only. Do not paste secret values.

Read the CONFIG KV feature overrides by name. Print only `enabled`, `disabled`, or `unset` for each key:

```powershell
$namespace = 'ebea3c0847f84417b1fa672f4d391316'
$flags = @('PUBLIC_FARMER_APPLICATIONS_ENABLED','PUBLIC_AGENT_APPLICATIONS_ENABLED','WAITLIST_ENABLED','AGENT_WHATSAPP_INTAKE_ENABLED','EVIDENCE_SUBMISSION_ENABLED','GREENSCAPE_JOBS_ENABLED','BUYER_BATCH_RELEASE_ENABLED','ZOHO_SYNC_ENABLED','NOTIFICATIONS_ENABLED')
foreach ($flag in $flags) {
  $value = & $wrangler kv key get "feature:$flag" --namespace-id $namespace 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $value) { "$flag=unset" } elseif ($value -eq 'enabled' -or $value -eq 'disabled') { "$flag=$value" } else { "$flag=unexpected-value-redacted" }
}
```

## Dashboard checks

- **WhatsApp:** Cloudflare Worker `faaas-review-staging` → Settings → Variables and Secrets: report whether `WHATSAPP_PHONE_NUMBER_ID` is configured, but do not reveal its value. Get the phone-number ID’s last four digits from Meta WhatsApp Manager → API Setup and report only those four digits. Cloudflare secret values are write-only; do not try to retrieve them.
- **Zoho:** report whether `ZOHO_SYNC_ENABLED` is unset/disabled. If enabled, verify the connected Zoho organization is a staging/sandbox org without sharing tokens. If credentials exist but the connected org cannot be proven staging, disable sync and report `disabled/no credentials` or `org unverified`.
- **GreenScape/Modal:** inspect Worker variable `GREENSCAPE_API_URL`; report only its host and whether it is a placeholder. In Modal, confirm the corresponding staging deployment is active and report its health endpoint status and checkpoint SHA-256; do not include authorization headers or tokens.
- **Pages:** in Cloudflare Pages → `faaas-web-staging` → Settings → Environment variables and Deployments, report the live staging API base **host only**, `VITE_ENABLE_DEMO_DATA` state, production branch mapping, last build command, and output directory. Expected API host is the deployed `faaas-review-staging` Worker host; expected demo flag is `false`; expected build output is `dist`.

Return names/status only. Do not copy secret values, full WhatsApp IDs, or credentials into the report.
