# Field app resumed implementation and three independent QA rounds

**Requester/owner:** Drew Ferguson. **Tool:** Codex with the explicitly requested independent AI reviewer `independent_field_qa`. **Branch:** `codex/field-complete-checklist`; [PR 28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28).

**Confirmed decision, December 3:** Drew resumed the paused work, requested strict compliance with the existing low-bandwidth checklist, full admin/database integration, adversarial tests and fixes, and three independent QA rounds. This supersedes his pause; it does not waive physical Android, independent human staff testing, owner migrations, or deployed evidence. The original course/client requirements remain the HTML PRD, particularly FLD01–07, CONS01, PUB03–04 and performance/security requirements. The prior [completion handoff](2026-12-02-drew-field-completion.md), [acceptance register](../backend/field-acceptance.md) and [guide](../field-app-guide.md) retain source distinctions.

## Implemented corrections

**Assistant implementation, locally verified:** encrypted operational capture remains separate from fictional practice. The four entry types, GPS/photo/consent evidence, immutable resumable delivery, restricted shared PostgreSQL pool, independent review and explicit public release remain intact. No new payroll subsystem or competing identity/database was created.

- Workspace and background-queue first-use keys now have atomic single-winner IndexedDB initialization. Concurrent tabs cannot overwrite the key wrapper or encrypt jobs under an orphaned auxiliary key.
- A resolved server conflict can be adopted as the next correction's base while retaining both original captures/files. The client does not silently overwrite its draft with the chosen server version.
- A rejected unaccepted operation can be retired through an audited, idempotent tombstone. Corrected data uses a new operation and the same client identity. Metadata delivery and retirement share the entry lock: an already accepted operation returns its original receipt, while retired operations cannot later replay. Permission and validation errors remain visible.
- Public pillar/province filters scope result lists, monthly facts and aggregate totals on the server. Aggregates do not depend on the 100-row display limit. Consent dates are validated before queuing.
- Existing server-verified Cognito MFA sessions can bootstrap the field workspace without enrolling a duplicate factor or supplying the fallback TOTP seal key. Password-mode sessions retain the local field MFA requirement. Request headers cannot assert MFA. Online logout refreshes CSRF after reload, verifies the current account and follows the validated absolute provider logout destination after local work is safe.
- Failed saves block a misleading backup. A failed lock pauses delivery and hides the private view while retaining unsaved edits and the tab-close warning. Recovery saves clear stale in-memory recovery copies. Native injected storage failure, recovery and reload were exercised.
- Current admin integration retains pending review filtering and includes delivered full-capture records in the pending count. Training retains the newer teammate connection props. The release build retains a single root website module and the separate installable field PWA; the browser fixture exercises the actual assembled HTML through `registerWebsiteEntry`, with editor/inquiry routes retained.

## Independent review record

All three requested rounds completed. [Machine-readable audit](../verification/2026-12-03-field/independent-review.json).

| Round | Actual findings and response |
| --- | --- |
| 1 | Reviewer found concurrent vault creation, stuck conflict recovery, uncorrectable rejected snapshots, unscoped public monthly facts and the trusted-MFA bootstrap gap. Implemented fixes and added backend/vault/queue regressions. |
| 2 | Reviewer independently rechecked first-round fixes, reproduced a second first-use race in the background key, and identified release-splitting and failed-save/backup/lock gaps. Fixed all three. Reviewer reran isolated queue races, recovery and restore checks. |
| 3 | Reviewer independently passed vault/queue/account recovery tests, assembled actual dist, and found the ignored absolute Cognito logout URL. Fixed destination validation. Parent's native test then found missing CSRF after reopen; reviewer independently rechecked the narrow refresh/account-guard fix with mocked HTTP. Final reviewer report: no remaining reproducible P1/P2 within its scope. |

These are independent AI reviews, not human field acceptance. The reviewer did not execute the shared PostgreSQL/browser fixture, AWS, physical Android or screen-reader testing. Parent browser/database proof is recorded separately.

## Verification actually performed

On integration with main `c62845f`: 31 backend/release tests passed, plus all nine password-authentication tests using isolated PGlite (none skipped in that separate run). Tests include signed Cognito callback/assurance, full field bootstrap without a local seal key, forged-header denial, staff roles/CSRF, real restricted PostgreSQL persistence, all four types, guardian permission, independent review, rejected-operation retirement, conflict recovery, filtered public totals, direct-photo withdrawal, idempotency and restart. All 24 frontend verification suites, TypeScript and both normal/shipping builds passed. Pure encrypted vault/queue suites pass.

Native desktop Chrome 158, synthetic identities and generated images only:

- [Ten-entry proof](../verification/2026-12-03-field/native-result.json): ten offline photo entries; close/reopen and decode all ten; reconnect with one dropped metadata ACK and one dropped chunk ACK; exactly ten entries, revisions and photos; private facts absent from raw encrypted storage.
- [Storage/recovery proof](../verification/2026-12-03-field/recovery-result.json): injected quota error, no misleading backup, hidden failed lock, retained close warning/newest edit, successful recovery save/backup/reload, real session logout then intercepted synthetic provider navigation. Initial harness waits/selectors were corrected; a real post-reload logout 403 was fixed, then rerun passed.
- [Training proof](../verification/2026-12-03-field/training-result.json): operator-paired generated visit, offline reopen and separate reviewer; one entry/review, zero public releases, no GPS/camera inputs, operational API disabled.
- [Quality proof](../verification/2026-12-03-field/quality-result.json): six Lighthouse accessibility snapshots scored 100. Cold local shipping-mode screens at 500 kbit/s down/up and 400 ms latency were readable in 2.513–3.997 seconds, with 133,376–266,548 encoded bytes. This measures heading/main content readiness on desktop CPU, not full-page LCP, real Android or carrier performance. Raw installed field shell was 366,159 bytes. Manual WCAG 2.2 AA remains open.

The final main reconciliation, reruns and publication receipt follow below; the measurements above do not claim to cover later teammate changes automatically.

## Remaining acceptance and owner work

Full acceptance is **not complete**. Drew has no Android phone available. Physical install/camera/GPS/airplane-mode/background/force-stop/storage-pressure and independent staff use without developer help remain required. Manual keyboard/screen-reader coverage and production restore/withdrawal reconciliation are distinct gates.

Schema/AWS owners must review and apply prepared forward migrations 102/103 and runtime grants through the separate owner path; verify the migration ledger/catalog, approved recovery snapshot and exact target. They must provide verified one-to-one staff/domain mappings, operational reference data and approved consent wording. Password mode additionally requires secret-backed `FIELD_MFA_SEAL_KEY`; configured verified Cognito mode uses the existing trusted MFA session instead. Activate `FIELD_CONNECTION_ENABLED` only after these checks. No secrets belong in Git. This session made no live DDL, production data/mapping/secret/permission change or field activation.

The earlier automatic approval rejection of private IAM-console access remains in force; it was not bypassed. Live owner work still needs an authorized operator/access. Code preparation and local review continued independently.

Follow the [prior owner/release/rollback runbook](2026-12-02-drew-field-completion.md#owner-activation-runbook). Record exact merged and deployed commit/version, migration IDs, health checks, synthetic hosted admin/database/public journey and rollback. A pushed PR or merged source is not successful deployment or enabled field acceptance.
