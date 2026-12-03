# Focused delivery/recovery pass — 2026-12-02T20:16:20Z

Requester/owner: Drew. Tool: Codex. Existing dirty codex/openrouter-triage-prep preserved. User authorized one bounded delivery/recovery step against a local test service, with limited remaining usage. No agents spawned, no packages added, no broad unrelated test reruns, no AWS/database or live-site changes.

## Implemented

- Shared foreground delivery runner for startup/reconnect/manual retry; stable client/revision/photo IDs; 32,768-byte chunks; SHA-256 photo declarations and final server verification; server-reported offsets resume after interruptions/lost responses.
- Separate IndexedDB src-field-delivery-test/jobs holds immutable generated-file snapshots, offsets, attempt/retry times, errors and receipts. Original test files remain even after acknowledgment. Local checkpoint must commit before its corresponding network action. A late failing tab cannot erase an already committed matching test receipt.
- queued/syncing/synced/failed/blocked-auth/conflict engine states. UI translates synced to Test acknowledgment received — not staff submission. Persistent exponential backoff capped at60s, explicit manual retry, bounded15s request timeout, blocked expired/denied sessions require explicit reconnection. No service-worker background upload implementation or closed-app execution promise.
- Loopback-only Node test service with approved Origin/Host and per-process capability, bounded request/chunk/photo/entry sizes, immutable revision payload checks, idempotent repeated chunks/completion, atomic test-state file replacement and rollback of in-memory state after a failed persistence operation. Restart reuses stored offsets/receipts but invalidates the capability. This is not real staff authentication, media validation, MFA or an approved production API contract.
- Collapsed developer controls appear only on loopback previews, using generated images only. They never read/send the field-record database. Actual records' Send button remains disabled until real auth/reference/server integration. No private data or real GPS was sent.

## Delivery/recovery checks

Focused suite field-delivery-checks.mjs uses native temporary loopback HTTP and disk state with synthetic byte fixtures and a client-store memory double. Nine scenario groups pass: lost chunk acknowledgment resumes at32768 without resending from zero; lost final acknowledgment returns one receipt; restart retains bytes and expired capability blocks until explicit renew; repeated chunk/revision protection; server persistence failure cannot leave a false receipt; local checkpoint failure prevents network writes; mismatched receipt cannot mark synced; persisted backoff suppresses premature attempts; unapproved Origin cannot obtain capability. [Machine-readable evidence](../../prototype/verification/field-delivery-results.json).

Strict TypeScript/dual Vite build, existing built capture-UI and worker/cache/budget regressions pass. Final field installation allowlist **274,071 raw bytes**, including fonts/worker. Actual cold HTTP transfer, slow-3G readable-content timing and other in-country screens remain unverified.

## Native browser smoke check

Chrome generated a170,396-byte JPEG in the developer lab, stored it in real IndexedDB, connected through real cross-origin loopback HTTP and received a matching test receipt after chunk delivery. Client ID0c6e3c3a-590e-4464-910f-5f878ada3ea5. Closing/reopening the field tab and explicitly reconnecting preserved the receipt and170,396/170,396 acknowledged bytes. No field draft left its own store or changed review state. This smoke check is a happy-path native browser test; injected interruption/restart/error scenarios are covered by the HTTP suite with client-store doubles, not repeated on Android.

Test server8791 was stopped after verification. Preview5191 remains available; reopened idle with no automatic test runner connected. Test state on disk is synthetic only. No production/deployment acceptance claimed.

## Run locally

From repository root: `node prototype/verification/field-delivery-lab/server.mjs`. It binds127.0.0.1:8791 and stores synthetic server data at /private/tmp/src-field-delivery-lab/state.json. Open built preview http://127.0.0.1:5191/field/#/field/queue; expand Developer delivery checks, create a generated test delivery and connect. This origin/port is intentionally allowlisted. Stop the server with Ctrl-C; close the field tab to stop its foreground test scheduler. Reopen and explicitly connect to recover jobs/receipts. No credentials or AWS environment configuration required.

Automated checks: `node prototype/verification/field-delivery-checks.mjs` from root. Test servers and temporary state are removed by the suite. Test fixture bytes are not real-photo MIME validation evidence. Do not expose this test service publicly or interpret its protocol as approved main-backend/schema design.

## Remaining requirements

Adapter agreement/integration with real staff auth/object permissions/CSRF/session ownership, actual field metadata/reference IDs and server versions, private resumable media storage and production idempotency; automatic background behavior on supported Android; cross-device conflicts/review/public calculations/consent withdrawal; per-user/shared-phone draft isolation; Android/airplane/device-storage failures, accessibility, slow-3G all-screen proof and backup/restore all remain required. A local lab receipt is not staff approval or public publication. Developer polling/full-job checkpoints are test scaffolding and require production battery/write-budget review. No estimate of percentage account usage is available.

## Publication

Local/uncommitted/unsynced; no commit/PR/push/merge/deployment. Existing unrelated work preserved. Implementation and associated docs need normal review/publication together. Current acceptance register remains partial until the real connected system and target devices are proven.
