# Local admin refinement and visual editor

Recorded 2026-12-01T06:39:07Z. Requester/owner: Daniel Tsao. AI: OpenAI Codex. Existing branch: main. Local working tree only; no commit, PR, push, merge or deployment.

## Request and source

**Confirmed Daniel request:** refine the admin experience and build a Framer-like website-editing prototype. This implements a bounded prototype of the existing visual-editor direction in authoritative PRD §22 / CMS01 and second-brain “The visual editor staff would use.” Original AWS/database/authentication/consent/performance requirements remain unchanged.

**GitHub refresh:** remote main remains `91f1cbef375b3a612fae11cffac6e5fa2d69641e` in `DanielTsao0103/SRC-intex-S1-6`. Verified with the GitHub API this turn. Earlier local changes were preserved; no merge over the dirty working tree. This implementation is not the deployed Pages version.

## Implemented

- Refined staff shell, compact navigation, neutral/blue controls, clearer metric cards and a prominent editor entry on staff Home. Existing inquiry, field-review, roles, consent and dashboard workflows retained.
- Website editor at `http://127.0.0.1:5173/#/admin/content`: Home, Work With Us and Volunteer page selection; section outline; actual public component preview; click-to-select canvas; content inspector.
- Live heading/supporting-copy editing on registered fields; media picker with the five existing credited images and immutable source captions/alt text. A credited archive picture never becomes an approved SR&C project photo through this editor.
- Add text, photo-story and call-to-action sections; duplicate, remove, hide/show, native drag/drop ordering and keyboard-accessible Move up/down controls. First hero is protected. Bounded light/soft-blue themes and spacing for compatible sections; arbitrary styles/scripts are not accepted.
- Desktop 1280px, tablet 768px and mobile 390px iframe viewports activate the actual public CSS media queries. A simplified fixed header/footer surrounds the same page components; global navigation/footer are not editable in this prototype. Preview mode keeps navigation inside the editor.
- In-memory drafts survive route changes. Undo/redo, validation, explicit Save draft, saved-revision publication and restore-to-draft. Public routes read only the published page document. Save alone does not change the public page; Publish requires a valid saved draft. Revisions keep immutable document references through immutable updates.
- Admin/Editor mutation guards, Viewer read-only controls, route isolation, literal React text rendering and known CTA destinations. All state resets with Reset demo or reload; nothing is transmitted or written to storage.
- Fixed outdated image-consent page prose: fictional consent records are separate from the real credited public image library. Restoring content never changes those consent records; none of the fictional media records are rendered publicly.

## Implementation map

- `prototype/src/editor/model.ts`: typed page documents, section registry defaults, registered media/destinations, validation.
- `actions.ts`: draft mutations, bounded undo/redo, revision saves and local publication with role guards.
- `PageComposer.tsx`: same section ordering/content renderer for public pages and canvas, editable field/image adapters, attribution, added sections.
- `PreviewFrame.tsx`: isolated iframe viewport and React portal; copies local application styles, uses no Framer runtime or remote editor service.
- `VisualEditor.tsx` and `editor.css`: editor interaction/layout and scoped staff refinements.
- Public Home/Journeys now expose selected fields and registered sections. Staff Tools replaces the old one-headline Content screen; App Layout/admin Home/state connect the editor.
- No dependencies, manifests, production schemas, hosting or permissions changed.

## Verification actually performed

- TypeScript + Vite production build passed. Current main JS approximately 318 KB / 96 KB gzip, CSS 67 KB / 15 KB gzip; these bundle sizes are not first-load network or slow-3G acceptance measurements.
- All seven existing suites passed: public DOM, admin, field, fix2, fix3, polish and journey checks.
- New `prototype/verification/editor-checks.mjs` passed: draft isolation and retention across routes; save/publish separation; undo/redo; protected hero; add/reorder/duplicate/remove; undo deletion; hide/show; themed CTA and destination; invalid-heading block; full-page revision restore; donor isolation/image attribution; Viewer read-only; Editor publication; literal HTML-looking text; Reset across pages; no network/storage calls.
- Browser verified live heading edits in the iframe, 390px phone preview, selecting a section on canvas, adding a synthetic text section, saving/publishing, and seeing both headline and new section on public Home. Test edits were reset afterward.
- Browser verified donor image replacement and credited source, editor without horizontal overflow at 1280 and 480 CSS pixels, mobile staff navigation, refined dashboard, and empty sampled console error log. Temporary viewport overrides were reset, and the editor tab left open.
- Fixed preview initialization (explicit iframe srcDoc) after the first preview appeared blank. Fixed heading newline/title normalization and auto-scroll to the selected canvas section without moving the inspector.
- Native drag/drop handlers are implemented; ordering was exercised through Move up/down in automated tests, not a native browser drag gesture. No screen-reader audit, new Lighthouse run, true phone/network test or WCAG conformance claim.

## Limits and next owner

This is a functional local prototype, not Framer parity or production CMS completion. No persistent database, real authentication/server authorization, private preview URLs, autosave, concurrent-editor conflict resolution, upload/compression workflow, asset withdrawal/caching enforcement, global header/footer editing, new page creation, arbitrary nested canvas design or deployment integration. Editor code is currently bundled with the prototype; production should split it from public code. Known library assets carry license/source metadata, not new client consent approval. Richer page/component fields and complete About/pillar editing remain future scope.

Daniel reviews the workflow. Database/schema coordination, permission decisions, persistence, approved client media and original performance/accessibility acceptance remain team work. This handoff and linked context updates are uncommitted/unsynced per the local-only instruction.
