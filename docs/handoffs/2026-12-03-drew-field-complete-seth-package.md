# Seth: complete Drew field-app handoff

**Confirmed direction — Drew, December 3, 2026:** compile everything developed for the low-bandwidth app so Seth can integrate/deploy exactly Drew's work. Preserve the original Field notes design at localhost5191 `/field/` and every later functional/security/consent/recovery requirement. AWS actions remain paused. This handoff supersedes the earlier single-snapshot ZIP, which omitted the exact uncommitted original preview source.

## Open this first

The new ZIP deliberately preserves two source snapshots and one exact built reference. They are parts of one integration handoff, not three interchangeable production apps.

1. **`01-drew-original/` — original design and original local work.** `prototype/` is copied from Drew's actual original local project, including its uncommitted field files, delivery/resumable-upload lab, tests, assets, configs and pinned dependencies. Its `docs/` preserves the original field guides, requirements, research and handoffs. This is the source of the appearance Drew expects. It is not connected production code. Preserve the layout, cards, navigation, details, editing, Trash, forms and interactions when integrating the connected functionality.
2. **`02-connected-project/` — complete connected implementation.** Exact tracked source from the field task branch: encrypted per-account offline workspace, immutable resumable queue, authentication/MFA, database-backed four-type capture, photos/GPS/consent, independent review, public release/withdrawal, shared main admin integration, all prepared SQL/grants, server/build/deployment configuration, requirements and local QA evidence. This folder includes shared website dependencies needed to build. Do not replace newer main wholesale with it.
3. **`03-exact-original-preview/` — existing built `/field/` files**, copied without rebuilding from the original project. Its HTML names `index-DHWLp3Kz.js` and `index-D70QzH79.css`, matching the actual reference browser tab. Original CSS and both font files also match the browser-exported assets byte-for-byte. No saved browser records, photos, location, sessions or credentials are copied. An empty record list on Seth's computer is expected; Drew's saved records live in Drew's browser and are not source code.
4. **`04-history-and-evidence/`** — field-related commit/path index, original-to-connected field source comparison and source inventory/checksums. Current detailed handoffs, test receipts, complete HTML PRD, decisions and shared work log are also in `02-connected-project/docs/`.

`TRANSFER-MANIFEST.json` records exact commits, dirty-original provenance, file counts and checks. `SHA256SUMS.txt` covers all payload files except itself. Preserve hidden `.github` and `.ebextensions` directories.

## Preview the exact original appearance

From the ZIP's `03-exact-original-preview` directory, run:

```sh
python3 -m http.server 5395 --bind 127.0.0.1
```

Open `http://127.0.0.1:5395/field/`. This serves the captured original build without rebuilding or choosing a different mode. Use this separate port/profile; do not clear Drew's localhost5191 browser data. The original says practice/no staff delivery because that is what the original build actually implements. It must not be passed off as the connected production app.

To work from original source, use Node26, run `npm ci` and `npm run build` inside `01-drew-original/prototype`, then `npm run preview -- --host 127.0.0.1 --port 5396 --strictPort`; open `/field/`. Existing source and prebuilt reference are preserved separately so a rebuild never destroys the reference. Do not copy `node_modules` between machines.

## What must survive integration

Use original presentation as the visual reference and connected source for operational behavior. Do not resolve the mismatch by switching production to unsecured practice mode. The connected workspace's initial identity/MFA/unlock state can differ from an already open practice record list, but its record/form/navigation presentation must be checked against Drew's reference before claiming it matches.

The existing [field acceptance register](../backend/field-acceptance.md), [user/admin guide](../field-app-guide.md), [API contract](../backend/field-records-api.md), [initial completion/activation handoff](2026-12-02-drew-field-completion.md) and [three-round QA handoff](2026-12-03-drew-field-three-round-qa.md) retain the detailed requirements and evidence. Read those fully; this index does not replace them. In particular preserve:

- Four capture types, actual project/business/pillar references, authenticated recorder, private GPS acquisition time/accuracy, source-defined metrics and reporting period/currency/basis.
- Bounded compressed photos, exact consent wording/evidence/allowed uses and child/guardian facts; independent verification, independent review, explicit Admin public release and durable withdrawal checks.
- AES-GCM encrypted account-bound IndexedDB, passphrase key wrapping, encrypted backup/restore, recoverable Trash, atomic saves, local version conflicts, unsaved-edit/quota/lock protections and retained alternatives.
- Immutable operation IDs/snapshots, server idempotency, 32KB resumable checksummed chunks, exact acknowledgments, bounded retries, foreground/reconnect and supported background delivery, expiry/account/MFA pauses, correction/conflict recovery and audit.
- Same-origin protected staff sessions, CSRF/Origin/role/account checks, trusted existing Cognito MFA or protected password-mode fallback, shared server-side SQL pool and least runtime privileges.
- Actual main-admin review and private-photo readback, review status/receipts, approved scoped public totals/results, no raw GPS/names/drafts in public outputs and no rollback revival of withdrawn media.
- Isolated installable offline entry, integrity-checked rolling updates, no private API/photo cache, local network/size/accessibility evidence and honest physical-device/manual/restore acceptance limits.

Original delivery lab and old tests are historical/synthetic tools, not replacements for current server/database workflows. Keep their findings; do not accidentally register test-only routes in production.

## AWS/database release

Follow `02-connected-project/docs/backend/aws-intex-db-integration.md`, `ops/database/README.md`, `.github/workflows/intex-beanstalk.yml` and `deploy/beanstalk/README.md`. Target remains account754947719325, us-west-1, private `intex-db` / DB `intex`, Beanstalk `intex` / `intex-web`, HTTPS `https://solomonriseandcare.1-06.is404.net`. Preserve existing runtime `intex_app` and hostname-verified TLS.

The authorized database owner must review exact prepared102/103 and runtime grants, inspect current ledger, verify an available recovery snapshot, apply through the separate owner path, then verify37 digests/catalog/runtime privileges. Preserve001–101 and existing data. The installer rejects the app-deployer identity intentionally; never remove the guard, self-grant access or run DDL as the web/runtime user. Unknown newer migrations require reconciliation first.

Configure explicit verified same-person `FIELD_STAFF_ACCOUNT_MAP`, operational reference data and approved policy. Password mode needs approved secret-backed32-byte-base64 `FIELD_MFA_SEAL_KEY` plus protected recovery; already configured server-verified Cognito can be reused. Preserve existing staff auth mode. Keep `FIELD_CONNECTION_ENABLED` off until schema/configuration/HTTPS prerequisites pass. No actual password, key, mappings or private data are provided in this ZIP.

Reconcile [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28) with fresh main and preserve teammate work. It last reported conflicts after main2d62c8c; do not overwrite main with either snapshot or blindly apply comparison patches. The tested connected implementation is fe06641 on main baselined49159d; later commits record handoffs. Rerun all four current CI gates after integration. Main app merges may auto-deploy, so coordinate owner/configuration readiness before merge.

The Windows/Windows-CI `deploy/beanstalk/package-bundle.ps1` creates the separate upload-ready app ZIP. **Do not upload this complete handoff ZIP to Beanstalk.** Record exact deployed commit/version/artifact, migrations, snapshot, health/readiness, staff setup and actual feature evidence. Verify synthetic ten-entry offline/photo/reopen/resume/idempotency/exact-admin/database/consent/review/release/correction/withdrawal journey. Use generated images and fictional identities, never real unreviewed public captures.

Rollback: pause delivery, retain encrypted drafts and immutable server evidence, restore the prior reviewed app artifact without destructive down migrations, preserve MFA recovery and apply latest withdrawals before public traffic. Read the full owner runbook.

## Known state and remaining acceptance

The previously recorded50 backend/auth/release tests,25 frontend suites,37 catalog/digest/runtime probes, three independent AI QA rounds, native desktop ten-photo/recovery/admin checks and six accessibility100 snapshots apply to their stated source snapshots. They do not automatically certify a new UI integration or live deployment. Package-specific reproduction/integrity results are in the manifest.

Still open: owner102/103/configuration, hosted synthetic acceptance, physical Android install/camera/GPS/airplane-mode/force-stop/storage-pressure, independent human staff testing, manual WCAG/screen-reader and production isolated restore/withdrawal reconciliation. Drew has no Android yet. Local Lighthouse/AI checks do not waive these requirements.

Last access attempt reached the correct project console as `Intex-AppDeployer/student-admin`, but CloudShell credentials returned500; the approved restart was denied for `cloudshell:StopEnvironment`. Default creation was denied for `cloudshell:CreateEnvironment`. No migration, snapshot, configuration, merge, activation or deployment occurred in that attempt. An authorized owner must repair access/provide a working approved operator session. See the live integration handoff. AWS remains paused in this chat.

**Handoff ownership:** Seth integrates and deploys under existing review/owner controls, preserves Drew's reference design and returns actual test/release receipts to the shared work log. Drew supplies design confirmation and device/tester coordination. Original files and connected source are both supplied; this package does not claim their visual/functional integration is already complete.

## Package-specific verified results

The exact original source was located in Drew's separate `Documents/ChatGPT/intex/srca-shared` checkout, base345b3a3 on `codex/openrouter-triage-prep`, with uncommitted/untracked field work. It was read/copied only. A temporary isolated copy of its192 selected source/context files passed TypeScript and both Vite builds. **All eight rebuilt field files match the existing original build byte-for-byte**, including JS/CSS/worker/fonts. The browser-reported asset names match; exported browser CSS and both fonts independently match the original disk files. This establishes the original source/build identity that the earlier ZIP lacked.

Original root/subpath worker checks pass at276,249 raw install bytes. Original capture, validation, storage and capture-UI/Trash suites pass; UI tests use doubles. All nine original delivery-lab loss/retry/restart/persistence/capability scenarios pass against a synthetic loopback server. These results validate preservation of the original work, not production activation or a newly completed visual integration. Existing original build/source/browser storage were not modified. Source ZIP integrity, required paths, source equality and per-file hashes are verified when packaging; see root manifest.

## Completed archive receipt

`SRC-Drew-Complete-Field-App-for-Seth-2026-12-03.zip`:15,746,202 bytes,721 files. Contains192 exact original source/context files,8 exact original preview files and512 connected tracked files at `c09bb07e24f95f772e704d8723d43bb5d4dd2d1d`, plus root guide/manifests/history/comparison evidence. SHA256 `9c0ef0ffb004967a908c3800350a418463ccc02a0f6eb5bc6349a5b94bd38ae0`. [Machine-readable receipt](../verification/2026-12-03-field/seth-complete-package.json).

CRC, every file hash, original-disk equality, required paths, root-guide links and sensitive/generated-file exclusions pass. Connected review patch applies to its exact d49159d base. The source ZIP is fixed at c09bb07; this later receipt does not change application source or imply a new deployment. The complete ZIP replaces the earlier13.9MB single-snapshot ZIP.
