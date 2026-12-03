# Hosted website drafts and publication

Daniel requested a patch after the hosted editor lost changes across reloads. This branch follows the merged inquiry and field fixes and uses the existing course content tables and staff sign-in.

## What staff can do

Admins and Editors can create a page, edit a built-in page, save a private draft, reopen it, restore a recent revision to the canvas, publish, rename or archive. New pages are reachable at their published hash address. When photos need review, the editor offers approved library replacements for staff to preview before saving. Viewer accounts cannot open private drafts.

Under Settings → Website settings, staff can also save and publish the shared name, tagline, footer message, header action and menus. The server checks internal destinations at publication. An unavailable page drops out of visitor navigation when it is archived or its media is withdrawn. External HTTPS links receive format checks only. Permanent deletion, source-linked page editing and field-photo publication need separate work. The standalone prototype retains its session-only controls.

## Runtime

The Beanstalk packager enables `VITE_WEBSITE_API=true` and includes the shared document validators beside the Node.js 26 server. There are no schema, grant or production data changes. Private requests use HTTPS, the existing staff session and the existing write checks. The API reuses the disabled audit reference behind the inquiry history.

- `GET /api/v1/pages` returns the latest ten revisions per active page to authorized staff.
- `POST /api/v1/pages/:id/draft` takes a document and expected page version. Zero creates a new record. A changed document appends an immutable revision. An identical document at the current version returns the saved draft and preserves the version other editors have open. A stale version still returns 409.
- `POST /api/v1/pages/:id/publish` takes the expected page version and saved revision number. Publication reads the document from PostgreSQL. The page lock rejects stale writes with 409. Both operations preserve prior public addresses.
- `GET /api/v1/public/pages?slug=/community` returns the requested document through `safe_public_content` and any built-in routes to hide. The browser keeps the bundled version until first publication. The same response carries published settings and currently available destinations. The reserved `_website` record uses the page draft and publish endpoints for shared settings and never reserves a public slug. The server checks current library availability at save, publish and public read.

## Verification and release

### December 3 editor follow-up

On a hosted-mode build with disposable PostgreSQL, an unchanged save previously moved a published page from version 2 to 3 and blocked a second tab’s real change. The editor now disables that save. The API also leaves unchanged documents at the current version. Chrome confirmed that the second tab saved successfully and that a genuinely stale edit stayed on the canvas after a 409 response.

Reload reopens the selected page from the server using only its ID in the tab’s history. The editor marks unsaved pages in the selector, warns before reload and ordinary staff link clicks, and opens the public view in a new tab. Chrome showed the public link and the full toolbar without horizontal overflow at 320, 390, 760, 768, 1024 and 1280 CSS pixels. Browser Back, tab termination and session expiration can still discard local changes. Save before leaving.

To repeat the browser check, set `STAFF_TEST_URL`, `STAFF_TEST_USERNAME` and `STAFF_TEST_PASSWORD` for an isolated local HTTPS build with a synthetic Admin or Editor. Run `python3 prototype/verification/hosted-editor-browser.py` from the repository root. Each run creates and publishes one synthetic page inside that fixture. The 24 frontend suites and 14 PostgreSQL integration checks also passed locally.

### Original hosted editor validation

Isolated PostgreSQL with the restricted application role passed all five integration tests, including concurrent saves, private and published readback, rename conflicts, archival, role checks, protected evidence and an edit above the sign-in body limit. In Chrome, a synthetic admin opened the HTTPS staff editor, created and reloaded a private draft, published it to an independent visitor, saved a second private revision, republished, archived and edited Home. The original Home photos required an explicit selection of approved replacements. A separate Viewer session could not open drafts. Withdrawing a library image suppressed the published page. Staff saved shared settings with a missing link, reloaded the private changes and corrected the target before publishing. A new visitor verified the shared labels, followed the custom page link and saw it disappear after archival. A subsequent private tagline stayed hidden. The hosted frontend build and 24 prototype verification suites passed locally.

Daniel and the release owner still need to review this branch and verify the selected Beanstalk build against a synthetic page and independent visitor after deployment. The prior package can be redeployed if needed. Page revisions and publication events remain in PostgreSQL across a package rollback.

## December 3 receipt checks

**Implementation.** After the draft transaction commits, the runtime pool reads one immutable revision by editor key and revision number. The submitted document must match the stored body. The same check covers shared website settings. The editor compares successful replies and recovered writes against the expected version and JSON document, including array order. A first save creates the first history entry. A no-op keeps the existing version. Publication still uses the saved revision and a separate public read. Recovery never sends a second write.

**Verified locally.** With the isolated schema and runtime role, the editor integration tests covered missing and mismatched committed readbacks, an unchanged save, private revision history, publication, media and withdrawal. The Chrome test in `prototype/verification/hosted-editor-receipts.py` also exercised a false success response, stale public content, a read-only recheck with a newer unsaved edit and loss of both the publish reply and recovery read. The page and settings tests use disposable loopback HTTPS with synthetic records. The layout suite compares the actual preview and a fresh visitor using in-memory responses. It covers default Home, copied Home and Contact, renamed journeys and a custom header link. Four same-content homepage comparisons at 320, 390, 1024 and 1440 CSS pixels matched with motion disabled.

**Release procedure.** Use an existing unlinked synthetic page with a published archive and no newer draft. Record its version. Save a distinct heading privately, reload the editor and confirm the visitor route is still absent. Publish, check the heading from a fresh signed-out browser, then restore the original archived revision, publish the archive and verify the route is absent again. Stop on any competing change. Keep the audit history. Do not publish a pending staff draft or replace unreviewed photos for this test. Package rollback leaves revision history intact. No schema or permission changes are required.
