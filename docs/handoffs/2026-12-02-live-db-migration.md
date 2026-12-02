# Live `intex-db` migration receipt

Date: 2026-12-02. Source: user's report of the migration agent's completion message. This is recorded as owner-supplied evidence; Codex did not independently run SQL, inspect AWS, or access secrets in this turn.

## Reported result

- Applied and matched all 35 migrations through `101_android_pairing.sql` to the checked-out database package.
- Live catalog matched 118 tables, 728 columns, 223 foreign keys and 27 views after accounting for catalog sort order.
- `intex_app` passed TLS-verified read, write and rollback checks.
- Both existing `staff_auth` tables were preserved. The deployed app's staff setup and health endpoints reported `ready`.
- Recovery snapshot `src-before-install-20261202-223844-split` is encrypted, available and retained.
- The temporary runner tunnel failed. The migration was completed through the existing private CloudShell.
- The runner, its volume and endpoint, its service role, temporary network rules and credential files were removed/verified removed.

## Integration consequence

The live schema and least-privilege runtime DB login are ready for app-side CRUD through the Beanstalk server. The deployed readiness result proves service/DB connectivity only; the reversible `intex_app` probe proves DB-level access, not a domain API workflow in the browser.

The current GitHub repository `main` has the Beanstalk connection config and existing `authPool`, but the canonical `ops/database/` package is not present on `main` as of this handoff. Check that package into the team repository through a reviewed change before teammates author future migrations or rely on the machine-readable catalog from GitHub. Do not put credentials in the repository, and do not run DDL from app startup or the GitHub deploy workflow.

The deploy workflow packages changes from `main`. Deployment is automatic only when `INTEX_AUTO_DEPLOY=true`; otherwise a maintainer must dispatch the workflow and select its deploy checkbox. PR branch builds do not update the live Beanstalk environment.
