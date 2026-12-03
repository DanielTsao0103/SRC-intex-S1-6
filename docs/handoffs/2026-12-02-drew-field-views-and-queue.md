# Field views, validation and local queue — 2026-12-02T19:58:59Z

Requester/owner: Drew. AI: Codex. Existing dirty branch codex/openrouter-triage-prep preserved. User explicitly authorized continuing the low-bandwidth build while strictly retaining all requirements. Local app/runtime work only; shared database schema, backend services, dependencies, hosting and secrets unchanged.

## Implemented

- Restored separate Records, New entry and Review & send hash views inside `/field/` using the original field navigation pattern and navy/blue cards. Active navigation, title/focus and unknown-route recovery. New-entry form remains mounted so switching views does not silently discard inputs; closing unsaved work still requires explicit save.
- Record details include relevant metrics, currency/month, stored-photo count/bytes, consent giver/date/scope/guardian, note and explicit unauthenticated/unsubmitted status.
- Capture completeness gate checks known practice projects/pillars/types, valid dates, finite nonnegative metrics and safe integer counts, business currency/month, valid GPS, actual bounded JPEG Blob metadata, depicted-person declaration and consent/guardian evidence. It does NOT establish real reference IDs, staff identity or authority.
- Durable local queue after completed storage transaction; queued status means on-browser preparation only. Actual Send is disabled with an explicit backend/auth/reference-data limitation. No fake syncing/acknowledgment/approval. Editing/resaving a queued record resets it to local draft.
- One version-aware write path atomically compares localVersion (or old savedAt fallback); on mismatch it persists a new alternative with photos instead of overwriting the current record. Both versions remain inspectable; both conflict-related records are blocked from local queuing pending staff resolution. No server conflict/authorized-resolution completion claimed.
- Failed reads no longer claim there are zero saved records. Writes pause and Retry reading is available without clearing storage. Save/queue failures preserve current inputs and earlier committed files.
- Removed the parallel unversioned write export. Added developer-only native browser harness; it is not imported into the production entry or precache.

## Verification

- Strict dual TypeScript/Vite build and focused capture logic, validation, storage transaction and worker suites pass.
- Built-UI double-based integration verifies photo/zero/consent round-trip; save/queue failure preservation; navigation preserving unfinished inputs; two concurrent local versions persist both files; ten drafts locally queued/reopened with ten photo files, no duplicate IDs; queued edits revert to draft; read failure pauses writes without false-empty state and retry recovers.
- Desktop Chrome native harness at isolated origin 127.0.0.1:5193 generated ten PNG images (no people/GPS), used production compression to JPEG and production versioned saving to IndexedDB. All ten decodable files and zero metrics verified after closing/reopening harness. Run ID 0ba7f2ef-6843-41d7-a113-ad22878b2544. These records were created via the harness, not ten manual file-picker submissions.
- Copied the built field entry into that temporary test origin; actual app displayed exactly ten drafts. Stopped test server (process exit confirmed), closed app tab and reopened from cached worker. Exactly ten drafts remained; individually opened all ten, each JPEG decoded at 1280×960 in the real form with server still stopped. Native harness/test tabs closed; no main app drafts cleared. This proves desktop cached-shell/photo storage behavior, not Android airplane mode, real GPS/file chooser or backend delivery.
- Main preview desktop navigation/details/send-disabled checks and 360×740 review screenshot inspected; document and viewport width both 360. Viewport restored and main preview left available. Existing fictional draft preserved.
- Native/browser checks preceded the final small read-error/retry/last-participant-removal and repeated-local-queue correction; final build and double-based regression rerun passed after those corrections. No claim of a second full native run on the final build.
- Final static field install allowlist including worker/fonts: **266,024 raw bytes**. No actual cold-network transfer/slow-3G timing claim, and this size does not certify public/admin screens.

## Research and guides

[Connectivity/data-cost/power research](../research/field-connectivity-and-power-2026-12-02.md) records dated primary sources, Honiara/province distinctions, stale-map and price/currency/tax uncertainty and concrete design responses. No speed/coverage/charging survey fabricated. [Field/admin/local recovery/technical guide](../field-app-guide.md) describes actual implemented controls and pending production dependencies. [Acceptance register](../backend/field-acceptance.md) remains explicit about every unmet category.

## Remaining required work / handoff

Real staff login/MFA/account isolation/HTTPS, shared-phone/sign-out policy, actual reference data and server validation, automatic reconnect delivery, persisted background/resumable photo upload and server idempotency/acknowledgment, cross-device conflict resolution, real admin review/audit, approved dated public aggregates/map, consent withdrawal/private media, daily backup/test restore/recovery, physical Android installation/capture/airplane acceptance, slow-3G all-screen transfer/timing and WCAG/Lighthouse/manual review remain open. No local queue label substitutes for these.

## Publication

Local/uncommitted/unsynced; no push/PR/merge/deployment or cloud mutation. This work and shared-brain docs must follow normal implementation review/publication together. Preview remains http://127.0.0.1:5191/field/#/field. Temporary native server on 5193 was stopped. Preserve older site data; do not clear it to refresh a worker. Next integration depends on backend-owner agreement on real staff/reference/media/delivery/review contracts, not direct database credentials in a browser.

Final source refresh: read-only fetch inspected origin/main 1aba02f. New commits update website/admin styles and database-management documentation; server still mounts health/setup/auth routes and no field/media/review endpoints. No merge into dirty checkout and no remote mutation. A stale second-tab repeat of the same local queue capture now reuses the existing queued record instead of creating a conflict fork (immutable local photo IDs/metadata); focused test passes. This is not server/photo-chunk idempotency acceptance.
