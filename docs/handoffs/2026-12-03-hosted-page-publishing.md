# Hosted website drafts and publication

Daniel requested a patch after the hosted editor lost changes across reloads. This branch follows the merged inquiry and field fixes and uses the existing course content tables and staff sign-in.

## What staff can do

Admins and Editors can create a page, edit a built-in page, save a private draft, reopen it, restore a recent revision to the canvas, publish, rename or archive. New pages are reachable at their published hash address. When photos need review, the editor offers approved library replacements for staff to preview before saving. Viewer accounts cannot open private drafts.

The hosted editor supports individual pages. Shared menu and footer publishing, permanent deletion, source-linked page editing and field-photo publication need separate work. The standalone prototype retains its session-only controls.

## Runtime

The Beanstalk packager enables `VITE_WEBSITE_API=true` and includes the shared document validators beside the Node.js 26 server. There are no schema, grant or production data changes. Private requests use HTTPS, the existing staff session and the existing write checks. The API reuses the disabled audit reference behind the inquiry history.

- `GET /api/v1/pages` returns the latest ten revisions per active page to authorized staff.
- `POST /api/v1/pages/:id/draft` takes a document and expected page version. Zero creates a new record. Each save appends an immutable revision.
- `POST /api/v1/pages/:id/publish` takes the expected page version and saved revision number. Publication reads the document from PostgreSQL. The page lock rejects stale writes with 409. Both operations preserve prior public addresses.
- `GET /api/v1/public/pages?slug=/community` returns the requested document through `safe_public_content` and any built-in routes to hide. The browser keeps the bundled version until first publication. The server checks current library availability at save, publish and public read.

## Verification and release

Isolated PostgreSQL with the restricted application role passed all five integration tests, including concurrent saves, private and published readback, rename conflicts, archival, role checks, protected evidence and an edit above the sign-in body limit. In Chrome, a synthetic admin opened the HTTPS staff editor, created and reloaded a private draft, published it to an independent visitor, saved a second private revision, republished, archived and edited Home. The original Home photos required an explicit selection of approved replacements. The hosted frontend build and 24 prototype verification suites passed locally.

Daniel and the release owner still need to review this branch and verify the selected Beanstalk build against a synthetic page and independent visitor after deployment. The prior package can be redeployed if needed. Page revisions and publication events remain in PostgreSQL across a package rollback.
