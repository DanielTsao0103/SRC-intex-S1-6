# SR&C field app guide

Current implementation: `codex/field-navigation`. This supersedes the earlier practice-only guide. Connected behavior is verified with synthetic data on disposable local PostgreSQL and desktop Chrome. Production activation, physical Android and independent staff acceptance remain open; see the [acceptance register](backend/field-acceptance.md) and [release handoff](handoffs/2026-12-02-drew-field-completion.md). Use synthetic data until the operator clears those gates.

## Field users

1. Open the configured **HTTPS** `/field/` address online. Wait for “App cached. Enable screen lock to reopen offline.” Android Chrome’s Install app/Add to Home screen prepares the installed shortcut; first setup requires signal. Physical-device installation is still unverified.
2. Choose **Continue to staff sign-in**. Use the admin site’s employee account and authenticator. A current verified session opens Records directly. An administrator must link the account and grant field access. Reconnect and verify again if delivery pauses for authentication.
3. Before leaving coverage on a personal phone, choose **Enable offline screen lock** under Account & backup. Test reopening in airplane mode. Anyone who can unlock the device could open offline records. Without setup you can keep working in the open app, but hiding or closing it can require a connection. Older encrypted workspaces and restored backups need their original passphrase or backup code once.
4. In Records choose New entry. Choose an actual project/business and its associated pillar. Choose visit, people served, business metrics or story. The recorder comes from authenticated identity. Business reports distinguish paid employee headcount, paid/volunteer minutes, sales, donations and grants; enter explicit zeroes only when supported. Record source and measurement scope. Completed months and confirmed revenue basis are required for approval.
5. Allow GPS or retry it. The private capture stores coordinates, device accuracy and acquisition time. Unresolved location can be saved but cannot be queued. Never invent coordinates. Public locations are separately cleared provinces.
6. Take/select up to four photos. JPEG/PNG/WebP sources are processed sequentially into JPEGs, at most 1280 pixels per edge and 250 KB each; sources are limited to 12 MB/24 megapixels. Add photo descriptions. List all depicted/described people, grant giver/date/scope, the actual policy wording and recorded evidence, allowed uses, and guardian/relationship/confirmation for children. Alternatively explicitly declare no depicted people. A checkbox does not verify permission.
7. Save draft on this device; success appears only after storage commits. Changes also autosave after a short pause. Save explicitly before closing. Unfinished entries remain drafts. Browser eviction/clearing is not prevented by requesting persistent storage.
8. Review & send checks completeness and queues an immutable saved version. Foreground retries run automatically when connected, with manual retry and per-photo server-confirmed byte progress. Supported browsers may retry in the background; suspension and force-stop can stop them. Open the workspace to resume. Delivery receipts, staff review and public release are separate states. Refresh staff decisions to see current database review status.
9. Save corrections as a new version after the previous snapshot has delivered. Concurrent local edits preserve separate copies; inspect before choosing. Server conflicts preserve both complete versions and require an explicit reasoned choice in Staff review. Choosing creates another pending revision; it does not approve it.
10. On shared devices, leave offline screen lock off. Choose **Sign out** online and confirm the staff sign-in screen appears before handing over the phone. Offline **Lock** pauses delivery and hides records. Reconnect to end the staff session. If you return to a hidden tab, choose **Continue with staff sign-in**.

## Staff and administrators

Open Staff review in the field app or Field review in authenticated administration. Renew MFA if requested. Load a persisted entry; inspect its capture, private GPS, each photo and the exact consent evidence. A different eligible staff member verifies or rejects each grant with a reason. The recorder/author cannot approve their own evidence or entry. Incomplete uploads and unresolved conflicts block approval. Approval/rejection and report review commit together and remain auditable.

For conflicts, inspect both captures and their photos/history, then choose a preserved source with a reason. For rejected input ask the recorder to save a correction; do not overwrite a reviewed revision. Earlier approved/released results remain until a new approved revision is explicitly released or the old release is withdrawn.

Only an Admin explicitly releases an approved revision: supply cleared title/summary, coarse province and optional eligible photo. Depicted people require independently verified relevant story/media grants; children require guardian evidence. The database enforces this separately from capture and review. Public results/pillar/map read only eligible releases. Employee figures use the latest released month-end snapshot per business; service counts are instances, not unique people. Currency and revenue basis remain distinct. No protected historical headline is overwritten.

For withdrawal record a reason and use Withdraw consent and public access, or Withdraw public release. Public queries and direct photo URLs recheck eligibility every request and use no-store caching. Withdrawal retains private evidence/history. Already downloaded images cannot be recalled from third-party devices.

## Recovery and privacy

- Storage full/write failure: keep the tab open, retain browser data and retry. The committed previous copy remains. An encrypted in-memory recovery buffer can recover this tab’s failed edit after reopening its workspace. Closing the tab before a successful save/backup can lose that edit.
- Read failure: writes pause; an unreadable store is not presented as empty. Retry without clearing data.
- Backups: download an encrypted workspace backup after saving. Save the displayed recovery code separately. For a linked legacy workspace or restored backup, retain its original passphrase or code. Restore through the locked screen. Conflicting existing data aborts the whole import; use a separate browser profile to preserve both. Backup includes immutable delivery operations, so restored retry uses original server identities. It excludes session cookies, recovery codes and active background keys. The current import limit is 50 MB.
- Network/expired login: retain the snapshot; renew the same account’s sign-in/MFA. Chunks resume from server offsets. Lost acknowledgments replay the same operation, not a new entry. Permanent validation/permission errors require attention rather than endless retries.
- Trash: save first; moving an entry pauses future local attempts and retains its encrypted copy. Restore as a draft. Already delivered server data is retained; Trash does not withdraw public consent.
- Lost browser data/device/passphrase: restore an encrypted backup if available. Delivered evidence remains on the server, but no general server-to-device draft recovery is promised. Unsent records without usable backups are unrecoverable.
- Updates: save and back up first, then close/reopen after a reviewed release. The encrypted operational recorder does not read the old unauthenticated practice store. Migrate old fictional practice data manually; do not silently import it into a real account.

## Technical setup

Build both entries with `npm run build --prefix prototype`. The static preview alone cannot deliver records: use the Express server with the existing staff schema, restricted pool, explicit `FIELD_STAFF_ACCOUNT_MAP`, `FIELD_CONNECTION_ENABLED`, and secret-backed `FIELD_MFA_SEAL_KEY`. New forward migrations 102/103 require separate owner application before activation. Never put that seal key, credentials, recovery codes or private capture data in git. See the [operator handoff](handoffs/2026-12-02-drew-field-completion.md).

IndexedDB holds AES-GCM encrypted records, photos and jobs alongside a nonextractable browser key. The app checks authorized staff access online or uses optional platform verification (WebAuthn) offline. This is an application-level gate. It does not isolate keys from scripts running on the same origin. Locking pauses delivery and retains the workspace key. Portable backups exclude device keys and retain a PBKDF2-wrapped key protected by a random recovery code or the original legacy secret.

Server photos are bounded immutable PostgreSQL chunks with SHA-256/JPEG completion checks. Existing private media archive/backup operations remain operator-owned. Restore database/media into an isolated environment first; reapply current consent/release withdrawals before public traffic. Never revive withdrawn media by rolling back to an older snapshot. A tested production restore, exact deployed version and rollback receipt remain mandatory acceptance gates.

## Separate fictional course practice

Merged teammate PR36 adds an operator-paired text-visit exercise. Open `/field/?training=1` after ordinary staff sign-in, or the fictional-practice link in Field review. This entry generates its own note and coordinates(0,0); it mounts no GPS/camera or real-data form. It retains only tagged fictional text visits in the older practice store and uses the existing recorder/reviewer pair. It never enables version2 capture or public results. Operational legacy/full routes still require MFA. No training result satisfies the real-app, Android or independent operational acceptance gates. [Pair setup and cleanup](handoffs/field-training-access.md).

## December 3 recovery and existing staff MFA

[Latest verification and owner gates](handoffs/2026-12-03-drew-field-three-round-qa.md). The in-app Cognito employee form returns field users to Records after MFA. Password-mode test servers retain their separate fixture enrollment.

If staff resolved a delivery conflict, use **Use staff-selected resolution as correction base; retain both**, inspect the selected note/version, and deliberately correct your local draft before queuing. Both original versions remain. For an unaccepted blocked snapshot choose **Check rejected snapshot so I can correct it**; after the server confirms retirement, fix the saved draft and queue again. It uses a new operation and the same entry identity. If already accepted, the original receipt resumes instead.

If storage fails, keep the tab open. Backup stops rather than excluding unsaved edits. A failed lock hides private work and pauses delivery while retaining unsaved edits and a close warning. Unlock that tab and retry saving before closing or backing up. This memory-only fallback cannot survive a tab/browser crash or device loss.

The final field document contains its script and styles together. Offline installation verifies that the downloaded document matches the worker before replacing the old shell; a stale rolling-release response retries without deleting the active cache. Save and back up before closing tabs for an update. For a connected shipping build, use the Windows package script or set `VITE_REQUIRE_STAFF_LOGIN=true VITE_WEBSITE_API=true VITE_WORK_WITH_US_API=true` before building; the package now verifies these modes.
