# Start here: SR&C low-bandwidth app teammate transfer

**Requester/owner:** Drew Ferguson. **Prepared:** December 3, 2026, Codex. **Confirmed decision:** provide a ZIP to the teammate who can complete deployment; AWS work remains paused. This is a source handoff, not an upload-ready Beanstalk deployment ZIP or proof of final acceptance.

## What is included

The transfer ZIP contains `project/`, a complete tracked snapshot of `codex/field-complete-checklist`, including shared dependencies required by the field app:

- `prototype/`: operational `/field/` PWA, encrypted offline capture/queue, main admin review/public results, assets, lockfiles and browser verification scripts.
- `deploy/beanstalk/`: Express API, existing auth/shared DB pool, full field workflow and security, admin/editor integration, deployment packager and tests. Preserve these as one connected application.
- `ops/database/`: all 37 migration sources, generated forward installer, runtime grants, catalog verification, separate owner preparation and recovery guidance. Includes prepared 102/103; their presence is not evidence of live installation.
- `.github/workflows/`: actual build/database/package/runtime gates and existing AWS release workflow. Hidden folders must be retained when extracting.
- `docs/`, `AGENTS.md`, `README.md`, `AI_START_HERE.md`: requirements, user/admin guide, acceptance register, release runbooks and recorded QA evidence.

ZIP root also includes `START-HERE.md` (this guide), `TRANSFER-MANIFEST.json`, `SHA256SUMS.txt` and `field-changes-from-d49159d.patch`. The manifest records the exact source commit and patch base; checksums cover every payload file except the checksum list itself. The patch is a review/integration aid against the exact old base, not an instruction to overwrite current main.

No `.git` directory, installed dependencies, generated build output, local environment files, AWS credentials, database dumps or browser profiles are bundled. The tracked public RDS CA certificate is intentional and is not a private credential. The snapshot includes the shared website because isolated field folders would omit required imports, auth, admin and build wiring.

## Integrate before releasing

1. Use an authorized checkout of [the team repository](https://github.com/DanielTsao0103/SRC-intex-S1-6). Preserve local work, fetch fresh main and read repository instructions. Existing field work is [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28), branch `codex/field-complete-checklist`; prefer reconciling that branch over creating duplicate implementations.
2. The tested application snapshot is `fe0664104d87b9effc303d6e574642353a0560a6` integrated with main `d49159d27f93ef68cb4ec2b5a868175972581517`. Later handoff commits change documentation only. Latest observed main is `2d62c8c07f518f5f49edfecb1190e70be757859c`; PR28 reports conflicts. Preserve newer website/editor changes and all concurrent work-log records. Do not replace live main with this older whole-folder snapshot. If using the patch offline, apply only to a clean disposable checkout of its exact recorded base and review the result before integration.
3. Install pinned dependencies with Node26 and `npm ci --prefix prototype` / `npm ci --prefix deploy/beanstalk`. Run `npm run verify --prefix prototype`, generated schema checks and all four CI gates after reconciliation. The workflow shows the exact disposable PostgreSQL setup, restricted-runtime tests, Windows packaging and extracted-ZIP runtime checks. Never point synthetic/reset tests at production.
4. Read [database integration](../backend/aws-intex-db-integration.md), [schema/owner guide](../../ops/database/README.md), [activation order and rollback](2026-12-02-drew-field-completion.md#operator-activation-and-reviewed-release), [latest QA](2026-12-03-drew-field-three-round-qa.md), [field API](../backend/field-records-api.md), [acceptance register](../backend/field-acceptance.md) and [user/admin guide](../field-app-guide.md).

## Launch prerequisites and order

Target: AWS account `754947719325`, region `us-west-1`; private RDS `intex-db`, SQL DB `intex`, endpoint `intex-db.cf4os46uazm8.us-west-1.rds.amazonaws.com`; existing app `intex`, environment `intex-web`, website `https://solomonriseandcare.1-06.is404.net`. Keep the shared runtime login `intex_app` and hostname-verified TLS.

An authorized database owner must inspect the current ledger, review exact forward 102/103 and runtime grants, verify an available recovery snapshot, apply through the separate `intex_migration_owner` path, then verify all 37 source digests/catalog and runtime privilege probes. Preserve existing 001–101 bytes, accounts and data. The installer intentionally rejects the app-deployer identity; do not remove that control, self-grant permissions or use runtime credentials for DDL. Reconcile any unknown/new migration before applying. See the owner guide for precise commands and privilege requirements.

Configure verified one-to-one same-person `FIELD_STAFF_ACCOUNT_MAP` and real operational reference data. Password mode requires protected `FIELD_MFA_SEAL_KEY` (32 random bytes base64) with an approved recovery copy; existing server-verified Cognito MFA can be reused when already configured. Preserve the site's current staff auth mode. Keep key/password values out of chat, git, shell history and logs. Keep `FIELD_CONNECTION_ENABLED` off until migration/configuration/HTTPS verification succeeds. No actual credentials, staff mappings or key values are included in this handoff.

After reviewed integration and CI, use the existing GitHub release pipeline. Main app pushes may auto-deploy, so coordinate schema/config readiness before merge. The Windows packager `pwsh -File deploy/beanstalk/package-bundle.ps1` builds the separate **upload-ready** application ZIP; it uses `npm.cmd` and is designed for Windows/Windows CI. Do not upload this source-transfer ZIP to Beanstalk. Record deployed commit/version, migration IDs, snapshot and health checks; check `/health/live`, `/health/ready` and actual feature behavior. A passing readiness probe alone proves neither migrations nor field operation.

Then enable only the approved synthetic acceptance workflow with separate recorder and reviewer/admin: ten photo entries offline, close/reopen, reconnect/resume/lost-ACK duplicate protection, exact database/main-admin readback, independent consent/guardian checks, review, explicit public release, correction/conflict and withdrawal/direct-photo404. Use generated/non-identifying images and fictional identities. Never publish real unreviewed field data. Follow rollback guidance: disable delivery, preserve encrypted local work and server evidence, restore prior reviewed app artifact without destructive down migrations, and retain latest withdrawals.

## Evidence and outstanding gates

Recorded local results: 50 backend/auth/release tests without skips, 25 frontend suites, 37 migration/catalog/runtime probes, three independent AI review rounds, native desktop ten-photo/offline/reopen/resume/admin/recovery journeys, six accessibility100 snapshots and 373,033-byte raw offline installation. [Latest frozen CI](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47149386348) passed all four gates for `fe06641`; later main integration needs fresh checks. These are existing receipts, not tests rerun for the transfer archive.

Still open: authorized live owner migration/configuration and deployed synthetic proof; physical Android installation/camera/GPS/airplane mode/force-stop/storage pressure; independent human staff acceptance; manual WCAG/screen-reader; production backup/isolated restore and withdrawal reconciliation. Drew has no Android available yet. AI review is not human acceptance.

Current access blocker: correct project console is reached as `Intex-AppDeployer/student-admin`; CloudShell credential retrieval returned500. Drew approved a restart of `intex-daniel-dev-shell`, but AWS denied `cloudshell:StopEnvironment`; restart did not proceed. Default environment creation also lacks `cloudshell:CreateEnvironment`. An authorized AWS administrator must repair access/credential forwarding or provide an already approved working owner session. The error does not establish its exact underlying cause. [Access receipt](2026-12-03-drew-field-live-integration.md#daniels-cloudshell-follow-up).

**State:** existing implementation pushed in PR28; not merged, live-owner-applied, activated or deployed by this task. Source-transfer packaging makes no AWS changes. Teammate owns integration/release and returns the actual receipts to the shared brain; Drew owns device/tester coordination.

## Visual mismatch reported after transfer — December 3, 21:26 UTC

**Confirmed reference — Drew:** expected appearance is the existing `http://127.0.0.1:5191/field/` preview. **Verified result:** read-only inspection of that browser tab shows the earlier local-practice Field notes shell: Records, intro, Your field workspace status, Records/Review & send navigation, + New, rounded saved-record cards with details/attention/edit/Trash and an Add to your phone section. It explicitly says staff sign-in/sending are not connected. Do not clear this origin's browser data or replace its existing saved drafts during diagnosis.

The transfer archive's `main.tsx`, `shell.css`, `complete/Workspace.tsx`, old demo route and app router exactly match commit36b1f5b/current checkout. Default `/field/` renders `FieldWorkspace`; `VITE_FIELD_PRACTICE=true` renders the older practice shell; `?training=1` renders separate paired training. The public site's `/#/field` has an additional demo path only with staff gating explicitly off. The connected workspace changed header navigation, initial authentication and record rendering; equal source paths do not imply equal visual/state behavior. The transfer did not establish visual parity against Drew's live preview.

**Unresolved:** Seth's actual URL, screenshot, build flags, deployed commit and screen state have not been provided; do not assert that he chose the wrong route or that caching is the cause. Drew's original preview is the required visual reference for correcting the connected interface. Preserve the connected runtime, identity/MFA, encryption, review/consent and deployment safeguards while investigating; switching production to unsecured practice mode is not a fix. No UI correction or replacement ZIP is claimed here. Next: obtain Seth's screen/URL, compare and correct the connected presentation/handoff, then verify and repackage the actual reviewed result. AWS remains paused.
