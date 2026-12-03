# Recoverable local field Trash — 2026-12-02T22:43:33Z

Drew authorized adding Move to Trash and Restore now. Codex implemented this on existing dirty codex/openrouter-triage-prep, preserving unrelated work. Local-only metadata; no database/server/deployment changes.

Records and Review & send cards have Move to Trash. Trashed entries disappear from active lists and queue counts, and appear in Records → Trash. Restore keeps the same ID, fields and photo Blobs and returns the entry to local draft, never automatically queued. No permanent delete or browser-data clearing. Unsaved inputs disable conflicting actions. A version-checked IndexedDB transaction rejects stale cross-tab trash/restore operations without overwriting newer work. Success is shown only after transaction completion. Conflict-related records remain preserved and blocked from readiness as before.

Verification: strict dual build; built-UI integration covers failed trash writes, queued-count removal, all photo bytes retained, Trash surviving reopen, Restore retaining ID/photos as draft, and stale-action rejection. Existing capture/recovery tests pass. Worker/root/subpath/cache/size checks pass; raw field install276,249 bytes, not actual HTTP transfer/slow-3G proof. DOM/IDB-double evidence, no new manual Android/browser Trash test claimed.

Usage: save unfinished changes first; return to Records, Move to Trash on the relevant card; expand Trash and choose Restore entry to recover it. Keep site data. Actual field server deletion/retention/consent withdrawal remain separate requirements. Synthetic delivery-lab jobs are separate and unaffected.

Local/uncommitted/unsynced; no commit/PR/push/merge/deploy. Normal review/publication with existing field implementation remains pending.
