# Independent website-builder verification

Date: 2026-12-01 UTC. Requester: Daniel Tsao. Tool: Codex independent QA subagent. Scope: local SR&C frontend prototype. No source code was committed, pushed or deployed by this reviewer.

## Confirmed request and verification boundary

Daniel requested independent subagents to verify the expanded beginner-friendly editor, responsive customization, page management and optional AI connection. This is implementation verification of a local prototype, not client acceptance, Framer/Wix parity, server authorization or production readiness. Root agent owns browser checks and shared-brain publication; the bridge agent owns protocol and connection-race tests.

The reviewer inspected AGENTS.md, project entry points, current status/decisions/work log, the PRD and relevant second-brain editor requirements. CMS01 and PRD §22 require draft/public separation, recoverable revisions, constrained rendering and role checks; original persistence, authenticated server roles, performance and accessibility requirements remain outstanding beyond this frontend slice.

## Verified results

`node prototype/verification/builder-checks.mjs` passed. It bundles the actual TypeScript model/actions/store into an isolated temporary module and also exercises the built application in jsdom. Temporary artifacts are removed. No network or persistent browser storage is allowed by the DOM harness; the AI bridge remains disconnected by default.

| Check | Evidence and result |
| --- | --- |
| All original public routes | All 14 registered page routes render a heading and avoid “Page not found.” |
| Malformed backup handling | 35 malformed cases reject without mutating the store: null/incorrect structures, missing fields, unknown slots/kinds, duplicate/reserved IDs, unsafe links, hidden invalid content, nonfinite/out-of-range styles, invalid templates, conflicting addresses, wrong page identity and unknown site fields. |
| Backup isolation | Valid imports affect drafts only. Changing the caller’s imported/exported object cannot mutate draft or published state. Imported content supports undo/redo. Exports omit inquiries and field records. |
| Page lifecycle | New and duplicated pages have no public revision. Changed content must be saved before publication. Draft slug/archive changes do not change public routes. Former published addresses remain aliases after renaming; unused draft addresses never become aliases. Alias collisions reject in page creation and import. Navigation still resolves former published addresses, and both addresses show the archive state together. Published archives can be restored; a live custom page cannot be deleted before archive/publication. Deleted custom pages can be recovered from an exported backup as unpublished drafts. Home cannot be deleted or moved from the root. |
| Publication | Public content changes only to the exact saved revision; global header/footer settings have separate save/publish boundaries. |
| Responsive controls | Android and iPhone presets set expected viewport sizes. Custom widths clamp to the supported range. Desktop/mobile values remain separate; resetting an override and undoing that reset work. Published output includes the expected media-query rules. Actual layout is a browser check, not established by jsdom. |
| Granular text and links | Imported registered element text/link overrides remain private until publication; HTML-looking text renders literally, without inserting an image or executing markup. |
| AI adapter | Fresh-version draft edits succeed; stale commands reject after an edit, undo or Reset, including when text returns to the original value. Unsupported publication, hero removal, unsafe URLs, malformed sections and style payloads reject atomically. |
| Roles and reset | Viewer cannot mutate pages, website settings, imports or AI commands through the tested store contracts; corresponding UI controls disable. Reset restores fixture page count/content/settings and removes custom pages. These frontend guards are illustrative, not access control. |

`npm run typecheck` passed after the reviewer’s model/action changes. Root agent owns the full app build and other regression suites. Browser observations reported by the root agent include new-page creation/publication, a selected introductory CTA edit, mobile-versus-desktop heading sizes, and the volunteer image at 480px without overflow. These observations are attributed to that agent, not independently repeated here.

## Findings corrected during review

- Runtime validation now rejects unknown schema keys, invalid registered slots/fields, unsafe links and reserved prototype keys, including hidden content and responsive style properties.
- Unknown page IDs no longer throw in save, publish or undo/redo paths.
- Import/export copies detach caller-owned objects; rejected imports remain atomic; imported page count is bounded after merging with existing pages.
- Built-in page templates retain their renderer identity. Home remains visible at `/`; other page addresses may change through publication.
- AI draft versions now include immutable store-instance identity, so a queued command from before Reset or an undo cannot become valid merely because the content matches again.
- Review identified a basic-needs route/registry mismatch. Root corrected it, and all-original-route checks now pass.
- Root added former-published-address aliases to preserve inbound links after page renaming; independent source and built-DOM checks passed. The reviewer also noted missing `h3` size controls and static-page spacing coverage; root adjusted those selectors. Visual layout remains a browser verification boundary.

## Acceptance still requiring browser or production work

- Verify iframe selection, drag and keyboard reordering, focus after deletion/restoration, nested controls, zoom/reflow and CSS proportions in actual browsers. The script checks data/media-rule behavior, not visual rendering.
- Device presets emulate viewport dimensions only. They do not prove Safari/iOS/Android engine compatibility, touch interaction, orientation, safe areas, screen-reader behavior or low-bandwidth performance.
- The builder edits registered presentation elements and sections. It does not expose every paragraph, photo, form, nested layout or component as arbitrary editable source. Source-backed figures, attribution and application workflows remain protected. Do not call this full Framer/Wix parity or unrestricted website manipulation.
- Global website settings currently have save/publish and backup recovery but no independent undo/revision history; page history covers page documents. Permanent custom-page deletion intentionally requires confirmation and has no in-session undo; export a backup before deletion.
- Draft backups restore presentation drafts, not publication state or the deleted page’s former published-address alias history. Review links and republish after restoring a deleted page or a new browser session.
- Durable database storage, real authentication/authorization, multi-user conflicts, approved client media/consent integration and a public publishing backend are not implemented by this prototype. Reload or Reset clears session changes.
- No fresh Lighthouse, axe, WCAG conformance, slow-3G timing, real-device or staff usability acceptance was performed by this reviewer. Complete the PRD’s original accessibility/performance/client-signoff gates before production claims.

Run the suite from the repository root after a fresh app build. It uses the project’s installed esbuild and the existing jsdom installation at `/private/tmp/srca-qa/package.json`, matching other local verification scripts.


Parent integration follow-up: final full build and all nine application suites plus both AI suites pass. Browser inspection verified element selection, 320px preview, mobile-versus-desktop typography, new-page publication, real shared header/footer, 480px choice layout and actual main outline removal. Browser hit testing found the decorative hero SVG intercepted CTA clicks; pointer-events:none fixed it and live canvas hit/selection was reverified after reload. No physical-device/accessibility/performance acceptance is inferred.
