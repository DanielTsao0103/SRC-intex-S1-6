# Editor recovery and navigation refinement

Date: December 1, 2026. Requester: Daniel Tsao. Implementer: Codex recovery/navigation subagent, coordinated by root. Source edits limited to editor actions/model, BuilderTools and SiteSettingsPanel; no commit, push, deployment or shared CSS edits by this agent.

## Confirmed request and implementation

Daniel requested comprehensive, beginner-friendly ways to undo changes, add/delete pages and manage navigation, alongside the root agent's alignment work.

- Shared website settings now have 60-step undo/redo history, including imported settings. Revert-to-saved and revert-to-published both change only the draft and are themselves undoable. Page drafts have a `revertPageDraft` helper for root's toolbar.
- Custom page deletion moves the complete page snapshot and version history into a session-only Deleted pages list. Restore brings it back as an unpublished draft, with optional replacement address if the old address is now in use. Previously published pages still require archive + publication before deletion. Homepage/built-in deletion remains blocked; built-ins can be archived except Home.
- A separate explicit confirmation permits permanent deletion from Deleted pages. Active pages and deleted pages each have a 40-page cap. Restore is blocked at the active cap or on an occupied/invalid address. Reset/reload clears recovery; no durable persistence is claimed.
- Page management is expanded by default, adds a one-click current-page navigation action, and lets the user opt into a navigation draft link when creating/duplicating a page.
- Website settings opens its Main navigation editor. Page pickers identify Published versus Draft destinations; existing link labels, custom destinations, up/down ordering and removal remain available. Footer links receive the same picker.
- Menu drafts may be saved while linked pages are unpublished, but publication rejects missing, archived or unpublished internal destinations. Error copy explains to publish the page first or choose another destination. External HTTPS and existing form/mentorship routes retain their established validation.
- Draft backup copy explicitly says deleted pages are omitted and must be restored before downloading a backup. Imports remove matching deleted-page snapshots so the same ID cannot remain both active and deleted. Backups still omit inquiries/staff data and do not include version history.

## Verification

- TypeScript check passed after the scoped implementation.
- New `prototype/verification/editor-recovery-checks.mjs` passed against bundled current source modules and actual React UI handlers: settings history/reverts, import undo, no public draft leakage, recoverable deletion, active-public-page guard, restore address collision and alternate address, history preservation, save-before-publication after restore, repeated delete/restore, explicit permanent delete, menu publication guards, import/trash reconciliation, Viewer mutation guards, Reset and 40 active-page limit; UI creation with a menu draft, deletion, restoration and settings undo/redo.
- Existing builder suite passed its source contract tests plus built-application tests against the available previous build. Root owns a fresh combined build and final browser/integration checks.
- Scoped whitespace checks passed. No new runtime dependency.

## Integration notes

Root may call `revertPageDraft(pageId, 'saved' | 'published')` from the main editor toolbar. Other new actions are `travelSite`, `revertSiteDraft`, `restoreDeletedPage(id, optionalSlug)`, `permanentlyDeletePage` and `siteDestinationErrors`.

`initialSite()` now returns typed `SiteEditorState`, including `past`, `future` and `deletedPages`; these remain in the same resettable demo store. UI wrappers use existing layout classes; optional new classes available for refinement are `deleted-pages`, `deleted-page-row`, `settings-recovery` and `editor-check`.

Remaining limits: this is a browser-session prototype, not a production CMS, durable undo system or server authorization boundary. This agent's checks do not establish actual CSS layout, native device behavior or accessibility conformance. Root owns combined QA, shared-brain current-state writeback and any publication.
