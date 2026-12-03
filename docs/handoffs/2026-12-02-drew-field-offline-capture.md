# Lightweight field capture implementation — 2026-12-02T19:15:46Z

Requester/owner: Drew. Tool: Codex. Branch: codex/openrouter-triage-prep. User authorized starting the low-bandwidth app using the existing field experience and supplied a comprehensive acceptance checklist. This is an incremental local implementation, not acceptance of the entire system.

## Implemented in this step

- Extended the existing separate `/field/` entry, reusing its forms/types without importing public/editor assets. The existing main website/hash-route demo remains separate.
- Automatic GPS request when a new draft is first edited; explicit retry, finite coordinate/accuracy/timestamp checks, captured timestamp/accuracy, visible permission/unavailable/timeout states. Drafts can save unresolved location. Stale callbacks cannot replace another opened draft's location. No real coordinates were authorized/captured during browser testing.
- Sequential JPEG/PNG/WebP processing through browser decoding and canvas: max 1280-pixel edge, JPEG re-encoding, target at most 250,000 bytes, progressive downsize if necessary. Reject empty/over-12-MB files and decoded images over 24 megapixels. Up to four photos; failed batches attach none. These are provisional client defaults, not approved server limits. Original files stay on the user's device outside the app; only compressed Blobs are retained by this app. Low-memory Android decode behavior remains unverified.
- Store compressed Blob files, location and consent evidence inside the existing record's IndexedDB transaction; no schema version reset or existing-draft deletion. Only completed transactions report success. Save failure retains inputs and old persisted record/photos. Resave uses the same record ID.
- Per-person consent giver/date/scope and guardian name/confirmation, plus a declaration that every depicted person is listed (or no people are depicted). Missing/invalid/future consent dates and missing guardian evidence appear as unresolved issues. Unfinished consent details remain saveable locally; saving grants no publication permission. There is no submission button/server authorization in this slice.
- Object-URL photo previews are released; compression bitmaps are closed. Processing locks conflicting edit/save actions. Unsaved-change warning retained. Existing text-only drafts remain readable.

## Verification actually performed

- Strict TypeScript plus both Vite builds passed.
- `field-capture-checks.mjs`: API doubles cover GPS success/denied/unavailable/timeout/invalid input, image type/source size/resize/output byte limits, encoder failures/cleanup, consent guardian/date/scope checks.
- `field-capture-ui-checks.mjs`: built React bundle with deterministic IndexedDB/codec/GPS doubles verifies photo Blob round-trip, zero counts, consent date/guardian/scope persistence, failed save preserving old file and unsaved inputs, retry with one record ID. This is not a native codec or real-device persistence test.
- Existing storage transaction/abort/blocked-connection tests, field-shell offline/root/subpath/API-exclusion/cache tests, and existing main field/admin DOM regressions pass. New capture suites registered in existing runner; no unrelated full-suite rerun claimed.
- Desktop Chrome: observed GPS timeout/recoverable unresolved status; filled and saved fictional story/participant/guardian/scope/note, closed tab, reopened and edited the same persisted draft successfully. Native date interaction left the consent date empty; actual date persistence was verified only by DOM integration tests, not this browser run. Real photo chooser was blocked by extension file-access permission; no native photo codec/persistence claim. Browser permission prompt was dismissed without allowing real location. No real personal records uploaded or published.
- Final installation artifacts total **217,570 raw bytes** including worker; field JS is 211.44 KB raw / 66.95 KB gzip in the build output. This measures raw emitted allowlisted shell files including worker, not actual HTTP transfer or timing. Uploaded photos are separate from first-load assets.

## Remaining acceptance gates

All seven user categories remain tracked in [field acceptance register](../backend/field-acceptance.md). In particular: native Android installation/photo/GPS/persistence and ten-entry airplane test, actual slow-3G transfer/timing across every in-country screen, local account isolation, real sync/resume/permissions/review/public calculations, consent withdrawal, accessibility and backup/restore are not complete.

## Preview / instructions

Use `npm run build --prefix prototype`, then `npm run preview --prefix prototype -- --host 127.0.0.1 --port 5191 --strictPort` from the repo root. Open http://127.0.0.1:5191/field/. A preview is running on this port from this session. Existing open tabs may retain the previous worker: close field tabs and reopen after a rebuild to activate the next version without forcing changes into unsaved work.

Use fictional names and non-identifying test photos only. This unauthenticated local browser store is shared by anyone using the browser; it is not suitable for real beneficiary records. Save explicitly before closing; unfinished unsaved inputs are not autosaved. Do not clear site data to fix an error; that destroys local drafts. Keep original practice photos until native persistence and backend recovery are proven. First offline preparation needs a connection. The app does not yet send or back up records.

Browser testing upload limitation: To enable file upload, open chrome://extensions, click Details under the ChatGPT browser extension, and enable "Allow access to file URLs." This was not changed automatically. Native Android photo capture remains a separate test.

## Sources, publication and next owner

Sources: user's seven-part checklist; original PRD FLD01–07 and bandwidth/security requirements; existing backend build checklist; [MDN geolocation](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition), [image decoding](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap), [canvas encoding](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob). Browser APIs require deployment/browser verification; offline GPS acquisition is not promised.

Local/uncommitted/unsynced. No push, PR, merge, deployment, cloud/schema mutation or production-data action. Existing dirty AI/research/field work preserved. Shared DB/API/dependency manifests not altered in this step. This implementation and its documentation need the normal review/publication path together. Next: finish native photo/GPS evidence, coordinate reference-data/media/staff-session contracts with backend owner, then implement protected delivery/resume and review in the existing backend. No requirement waived and no production completion claimed.

Final layout check: desktop Chrome at a simulated 360×740 viewport reported viewport/content width both 360 and labels on every input/select/textarea; screenshot inspected. Viewport restored. This is not Android hardware or a WCAG audit. A small saved-record status-spacing fix followed; final build/worker/built-UI suites pass. One fixed-delay test flaked while React still showed Saving; the test now waits for the visible completion state before asserting. No product success gate was relaxed.
