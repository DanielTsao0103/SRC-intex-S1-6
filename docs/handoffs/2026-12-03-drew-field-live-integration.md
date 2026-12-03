# Requested field app live integration

**Confirmed decision — Drew, December 3, 2026:** “Can you Merge it to our AWS Database and admin page?” Authorizes carrying the reviewed field release through source integration, the existing AWS deployment and the separate database-owner migration workflow. Supersedes the earlier unanswered question about whether to proceed; actual authenticated owner access and live verification remain necessary. No Android/manual/independent-human acceptance gate is waived.

## Verified starting point

- Existing task branch: `codex/field-complete-checklist`; [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28), reviewed implementation and prepared102/103/runtime grants. Three independent AI rounds and the [frozen handoff](2026-12-03-drew-field-three-round-qa.md) retain test scope/limits.
- Readback: PR head `e2883b08d059fe020cf2c6667d128af69f9c4231`, mergeable against main `d49159d`. [Run47150010189](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47150010189) passed all four PostgreSQL/frontend/Windows ZIP/extracted-runtime jobs; deployment skipped.
- Public existing AWS `/health/ready` returned HTTP200/ready. `/api/v1/public/field/results` returned HTTP404/not_found. This does not establish current owner permissions or installed102/103; those require authenticated verification.
- No local AWS CLI, psql, AWS config/credential file, SSO cache, environment credentials or boto3 SDK is available. Checked presence only; no credential values were retrieved.
- Plugin discovery found analytics tools, not a suitable RDS-owner/Beanstalk deployment integration. Used the AWS console fallback. The new us-west-1 RDS tab redirected to IAM-user sign-in. No account identity, CloudShell session, recovery snapshot or private SQL catalog has been verified in this request. No vault was opened.

## Access handoff and release order

Drew must sign in to the project AWS account with an authorized database-owner/operator identity. The repository's [owner installer](../../ops/database/README.md) requires account754947719325, us-west-1, private RDS `intex-db`, database `intex`, hostname-verified TLS and a verified recovery snapshot. Its CLI path rejects the app-deployer identity for owner migrations. Never broaden IAM roles or use runtime credentials to bypass this separation.

After sign-in: verify actual identity/target/health/ledger and recovery snapshot; obtain the required exact schema review/approval; apply approved102/103/runtime grants through the owner path and verify37 digests/catalog/runtime probes; confirm explicit same-person staff mappings and protected MFA setup; merge the exact checked PR through repository rules; verify the AWS release/health/version; enable the field service only after prerequisites; exercise synthetic capture/admin/review/public/withdrawal and rollback checks. Preserve existing staff auth mode and other client work. Do not create guessed staff mappings or publish real/unreviewed data.

The initial sign-in blocker is superseded by the account-mismatch follow-up below. Keep credentials and key material in the approved private systems.

## Current state

Release request recorded on the implementation branch/PR. No source merge, live migration, IAM/security change, secret/configuration/mapping change, field activation, deployment or production data write occurred in this request. The existing database readiness probe is not migration/deployment proof. Access to the verified project account through an authorized owner identity is the next required action.

## Sign-in follow-up — December 3, 16:55:22 UTC

**Verified result:** Drew returned after sign-in. Console Home shows an authenticated AWS account ending **2406**, in us-east-1. This differs from the project account **754947719325** pinned in the release workflow's `role-to-assume`, `allowed-account-ids` and Beanstalk artifact bucket, as well as the database-owner guide. Existing application target remains `intex-db` / `intex` in us-west-1. Authentication is established for the other account; access to the actual project account/owner path is still unverified.

Opened the standard **Switch Role** form and filled only the known project account ID. No role name was guessed, no role switch submitted and no permissions were granted. Drew must sign directly into the project account or use an existing approved database-owner role there. No migration, snapshot, secret/configuration, production data, merge or deployment change occurred. The previous generic sign-in blocker is superseded by this concrete account mismatch. Do not move the deployment target or provision a replacement database in the newly signed-in account.
