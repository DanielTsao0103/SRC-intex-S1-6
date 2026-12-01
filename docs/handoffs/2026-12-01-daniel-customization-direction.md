# SR&C customization direction and local prototype status

Recorded 2026-12-01. Requester/owner: Daniel Tsao. Tool: Codex desktop, with three explicitly requested subagents for public refinement, the AI bridge and independent QA.

## Confirmed direction from Daniel

- The admin website editor is a core product feature. Aim for comprehensive public-page customization with a beginner-friendly Framer/Wix-style interface, page creation/deletion and desktop/tablet/mobile design controls including different phone sizes.
- The public site should feel personal, joyful, lively and community-centered. Family is central. SR&C supports opportunities people choose through education, essential resources, livelihoods and locally led work; it does not portray communities as needing outsiders to impose advancement.
- Keep the established Cirro-derived proportions, blue/navy palette, hover effects and motion while customizing the story. A later palette change remains deferred.
- Use the name SR&C. Place photography depicts verified Solomon Islands locations. Real international Latter-day Saint service photographs are allowed when their country/date/source and separation from SR&C projects are clear.
- The volunteer choice should feature happy people participating in service. Brainstorm donor photography rather than inventing project evidence.
- Provide an optional AI/API/MCP path for advanced draft edits. Record new direction and findings in GitHub's shared brain.
- Website implementation remains local; this documentation-only update does not authorize pushing app code or deploying it.

## Verified local implementation

The native React/TypeScript prototype now registers 14 original public pages and supports new pages. The editor provides page naming/address changes, duplication, draft archive/restore, guarded deletion of custom pages, reusable text/photo/action sections, reorder/hide/duplicate/remove, section undo/redo and saved page revisions. Renamed published addresses remain aliases; unpublished addresses do not leak into routing. The homepage stays at the root.

Registered marketing text and buttons can be selected on the canvas or in the inspector. The preview uses the real public header, footer and page components in an iframe. Shared header/footer labels and link lists have separate draft/save/publish controls. Style controls include per-breakpoint heading/body size, spacing, alignment and text width. Desktop is the base; tablet/mobile overrides inherit it. Eleven device presets include iPhone/Android sizes, iPads and desktops, plus custom width/height. These are browser viewport previews, not physical-device emulation.

Draft backups download as JSON. Imports validate all pages atomically, preserve published revisions, reject malformed/unsafe data and exclude private staff records. There is no default network/storage access. Edits are session-only: reload or Reset clears them, so export a backup to keep work.

An optional, dependency-free stdio MCP server plus token-paired loopback bridge provides snapshot and bounded draft commands. It is off by default, requires manual pairing, rejects stale versions, stops on role changes/reset/leaving the editor, and cannot publish or delete pages. It exposes website drafts only, not staff inquiries or field records. The chosen AI provider may receive the connected website content. No real AI-client account was configured during this task.

The volunteer split panel now uses the existing public-domain Cambodia 2010 service photograph of Georgia Ferris/Latter-day Saint Charities and a smiling community, with visible country/date/source/non-SR&C credit. The donor panel retains Uepi, Solomon Islands scenery. Public copy emphasizes family, listening and local agency.

Two browser issues were found and fixed: the `main:focus` rule drawing a blue outline around the whole page, and a decorative SVG wordmark intercepting hero-button clicks. Keyboard focus cues on interactive controls and form errors remain; decorative wordmarks no longer capture pointer input.

## Donor photo ideas — proposals, not selected assets

1. **Family learning together (preferred):** a consented Solomon Islands family sharing a book or practical lesson, photographed at eye level with natural expressions.
2. **A local mentor and learner:** people working side by side on a useful skill, showing local knowledge and initiative.
3. **A shared community moment:** neighbors preparing a meal, making something or gathering after an activity.

Use verified context and permission; do not imply an SR&C-funded activity without evidence. The current landscape remains until a suitable authentic image is approved.

## Checks actually performed

- TypeScript and Vite production build passed. JavaScript 361.02 kB uncompressed / 109.33 kB gzip; CSS 72.39 kB / 16.27 kB gzip. These are bundle measurements, not total first-load acceptance.
- All nine application/source suites passed: dom, admin, field, fix2, fix3, polish, journey, editor and builder.
- The new independent suite covers 35 malformed imports, all 14 original routes, draft isolation, published aliases, archive/restore, guarded deletion, global publication, responsive inheritance/reset, literal text rendering, Viewer guards and stale AI versions across edit/undo/reset.
- Both additional AI suites passed: stdio MCP protocol/loopback pairing/security/timeout/disconnect and React connection lifecycle/Viewer/reset races.
- Actual browser checks covered new-page creation/publication, granular button editing, an independent 38px mobile heading versus 64px desktop heading, a 320px iframe without horizontal overflow, real shared navigation, the 480px public split view, volunteer photo crop, whole-main outline removal, and the repaired hero hit target. The editor is left open locally at http://127.0.0.1:5173/#/admin/content.
- `git diff --check` passed. No app code was committed, pushed or deployed.

## Boundaries and next ownership

This is a substantial public-page editor prototype, not arbitrary HTML/CSS/JavaScript editing or complete Framer/Wix parity. Source/evidence labels, photo provenance, impact figures, payment/status/privacy notices and staff workflows retain their controls. New content uses registered section types and a credited image library; arbitrary media upload, arbitrary nested layouts, custom animation authoring and executable plugins are not implemented. Global settings do not yet have page-style undo/revision history. Original registered pages can be archived; permanent deletion is for custom pages, with backup recovery.

Production still needs durable storage, actual server authorization, real asset approval/consent, conflict handling, deployment/release operations and AI-client integration testing. No real Safari/Android-device, complete keyboard/screen-reader audit, Lighthouse accessibility score, slow-3G test or new WCAG/performance acceptance is claimed. Preserve the original course/client requirements and PRD §22; this direction is not approval of financial assumptions, programs, partnerships or all production scope.

Daniel reviews the local UX and donor concept. The team owns production integration and course evidence. This record supersedes the previous local three-page-only editor scope and protected-global-navigation limitation, while retaining session-only operation and protected evidence.

## Design references

The page/section/inspector approach takes inspiration from [Framer on-page editing](https://www.framer.com/help/articles/on-page-editing/) and [Wix Studio Inspector](https://support.wix.com/en/article/studio-editor-using-the-inspector-panel), alongside the requested [Cirro reference](https://cirro-ai.framer.website/). This implementation uses the project's own React components; it does not embed those products' editor runtimes.
