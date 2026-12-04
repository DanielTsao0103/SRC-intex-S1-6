# INTEX application database

This directory contains the applied SR&C schema through `101_android_pairing.sql`, its 35 migration sources, the generated installer, restricted runtime grants, and the physical catalog. The [live receipt](../../docs/handoffs/2026-12-02-live-db-migration.md) records the reported install on private PostgreSQL `intex-db`. The two existing `staff_auth` tables coexist with `src_course`. The pinned staff-auth migration is attributable to [PR 20](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/20).

**Prepared locally, not owner-applied:** migrations `102_field_verified_photo_release.sql` and `103_field_session_stepup.sql` extend the installer to 37 sources / 121 tables / 740 columns / 226 foreign keys / 27 views. Migration 102 permits independently verified consent/guardian-cleared photo releases; 103 binds MFA enrollment/proofs/recovery hashes to existing domain accounts. Existing 001–101 bytes are preserved. The live receipt above does not establish these drafts are installed. See the [field handoff](../../docs/handoffs/2026-12-02-drew-field-completion.md).

**December 3 update.** The [field release record](../../docs/ai-work-log.md#2026-12-03t194200z-seth-field-production-release) supersedes the earlier 102/103 installation status. The team’s `104_public_measurement_tickers.sql` precedes local `105_inquiry_partnership.sql` and `106_partner_questions.sql`. The earlier unpublished partnership draft used 104. Rebuild disposable databases that used the draft numbering. The local installer now has 40 sources, 125 tables, 761 columns, 231 foreign keys and 27 views. The runtime role can read and insert partnership responses and optional answers. It cannot update or delete them. Owner review and deployment remain open. See the [email handoff](../../docs/handoffs/2026-12-03-inquiry-email-plan.md#tailored-partnership-form).

To implement a feature, consult the [table guide](table-guide.md), [field reference](verification/data-dictionary.md), and [app integration guide](../../docs/backend/aws-intex-db-integration.md).

Migration `104_public_measurement_tickers.sql` is prepared for owner application. It adds explicit public gift decisions and an immutable monthly inquiry range. Apply it with the restricted runtime grants before deploying an app bundle that serves the public tickers. The migration adds no sample or published data.

## Public impact migration 107

Prepared for review. Follow the [owner order and comparison query](../../docs/handoffs/2026-12-03-report-impact.md). The optional example import runs separately from installation.

## Schema changes

Append forward migrations to [migrations/](migrations/). Preserve the bytes of applied files and regenerate `create.sql` with `python3 build_create.py`. Refresh the [physical catalog](verification/catalog.json) using a disposable PostgreSQL instance and adjust [runtime-grants.sql](runtime-grants.sql) as needed. The PR workflow compares schema metadata and migration digests, then tests PostgreSQL access as the restricted `intex_app` login. Use expand/contract changes to keep the running release compatible while AWS is deploying.

The authorized database operator applies approved changes separately from deployment. Confirm AWS account `754947719325`, region `us-west-1`, the RDS endpoint and SQL database `intex` over hostname-verified TLS. Take and verify a recovery snapshot before writes. The [installer](install_rds.py) can verify AWS target metadata without `--apply`; when authorized, it can also snapshot, apply, and verify from an operator host that reaches both AWS APIs and the private DB. Use `python3 install_rds.py --help` for the operator options. From an established VPC owner session, the operator runs [prepare-owner.psql](prepare-owner.psql), assumes `intex_migration_owner`, and runs `create.sql` and `runtime-grants.sql`. An authorized runtime connection then runs `verify_catalog.py` and `verify.sql`. Report the installed migration IDs, snapshot, and application verification. Keep both login credentials in their approved stores.

If the ledger contains unknown or edited migration entries, preserve the database and reconcile the checkout with the operator. Keep destructive recovery, staff bootstrap, and sample-data population off the web process and deploy runner.
