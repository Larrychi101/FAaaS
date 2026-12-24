# Deferred migrations — do not apply

These migrations are intentionally outside `apps/api/migrations` and are excluded from the Gate 1B release set. They add deferred farmer authentication/private dashboard or MFA/OTP schema. Do not copy them into an active `migrations_dir`, apply them to any environment, or renumber the remaining migrations.

Owner-supplied environment evidence: review-staging has pending migrations 0011–0024, so it is applied through 0010 and has not applied any file below. Phase 0 `faaas-staging` had no pending migrations under its old Phase 0 configuration; that is a separate database and does not change this review-staging disposition. No staging reset is required.

| File | SHA-256 |
| --- | --- |
| `0011_farmer_portal.sql` | `83FFE27A315695034382EF730AA51C462DC54CAD68477F0E01067F93A0503DF9` |
| `0013_farmer_otp_rate_limits.sql` | `B18B140CC3910406D101D2387A81E86495C7BE9BACACDC0E97A9B556ACD6C883` |
| `0014_hq_mfa.sql` | `2024824612D3630CC41F7E3E7EA0F65CD51737AD4F08BC7D2EF544548EFB2F36` |
| `0015_agent_mfa.sql` | `E7D1A76BB03C0AEC3E33AB6E4C5C5F556492A56902F32A93EB0F25119739FB86` |
| `0016_hq_mfa_enrollment.sql` | `33D21A7A39B7609D3467011FEAF9D6F9F0BC740BE3272DDA361B6E6A830B921F` |
| `0017_mfa_login_challenges.sql` | `A29B74EE85D2B50198EBE1CD1D365FE502330AEB3FB0FEBF00DB9B5140314C28` |
| `0018_agent_mfa_enrollment.sql` | `19A997C9DA4C7DC31ECA64864DCA8D6551EBBFE9D9C5038308CFE24D2F5E2E72` |
