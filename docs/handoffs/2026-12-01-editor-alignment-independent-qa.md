# Editor alignment and recovery: independent QA

Date: December 1, 2026. Requester/owner: Daniel Tsao. Reviewer: Codex independent QA subagent. Root owns implementation integration, actual browser inspection and publication decisions. This reviewer does not commit or push.

## Requested behavior

Beginner-friendly direct manipulation should include alignment guides, snapping and explicit spacing measurements, plus reliable ways to undo/revert, create/delete/restore pages and edit the shared navigation. Distances on a responsive website should use CSS pixels; centimeters or millimeters are not physical screen measurements without device calibration.

## Initial source review

Reviewed CanvasTransform, PageComposer, PreviewFrame, VisualEditor, ElementInspector, elementLayout, actions, model, BuilderTools, SiteSettingsPanel and existing direct-manipulation/builder regressions.

The baseline already commits a drag once on pointer-up, keeps intermediate movement out of history and cancels on Escape, blur, pointer cancellation, viewport/breakpoint changes, stale documents and unmount. Alignment must preserve these protections. The iframe uses CSS pixels internally; applying the outer preview zoom again would corrupt movement/spacing. Existing numeric controls provide a non-dragging path.

Gaps supplied to the implementation owners: no site-settings undo history; draft imports bypass that history; irreversible custom-page deletion; no one-click revert to saved/published draft; no cross-frame undo shortcut; and no alignment/spacing feedback. Suggested negative checks cover stale or missing page/element selection, archived navigation destinations, slug conflicts during recovery, Viewer guards, guide cleanup and valid nonnegative gap measurements.

## Verification status

The independent geometry suite and expanded pointer-lifecycle suite pass against the current source. Root owns the final integrated build and actual browser checks; this subagent has not claimed those results.

## Focused verification completed

- Added `prototype/verification/alignment-checks.mjs`: 13 grouped checks cover invalid/empty bounds, inclusive six-pixel snap tolerance, nearest-target and deterministic tie behavior, moving-corner resize snapping, grid fallback and bypass, nearest actual gaps, overlap/diagonal exclusions, CSS unit labels, all six alignment actions, equal/manual spacing, original-order mapping, input immutability and DOM content-box/peer filtering. The varied-geometry check exercises 120 deterministic size/position combinations.
- Expanded `prototype/verification/direct-manipulation-checks.mjs` to 23 grouped checks while preserving the previous gesture/validation coverage. New cases check actual achieved guide coordinates, one commit and cleared guides, Alt bypass, no misleading guide after layout bounds clamp movement, no axis-aligned snapping during rotated-element resize, canvas option changes, scroll cancellation, cross-frame keyboard undo/redo cancellation and preserving text-field native undo.
- Both suites bundle the current TypeScript source with the existing development esbuild/jsdom dependencies. No network, persistence, package changes or browser interaction is introduced by these tests.
- One initial geometry-test fixture accidentally placed the selected center closer to the target than its edge; corrected the fixture width so it isolates the intended tolerance boundary. No implementation behavior was changed to satisfy a mistaken expectation.

## Findings and implementation follow-up

1. **P2, fixed by root:** scrolling during an active drag invalidated the captured viewport rectangles. Root changed scroll handling to cancel the transient gesture and remeasure; the new scroll-cancel regression passes.
2. **P3, implementation guidance adopted:** manual exact-gap spacing keeps the first item fixed and moves later items; only automatic distribution preserves both outer items. The UI now describes the distinction.
3. **P2, reported for integration follow-up:** stale catalog reconciliation can discard a newly clicked element from another section if it evaluates against the previous section's catalog. Root changed reconciliation to run only when the catalog refreshes; actual cross-section selection remains part of the final browser verification.

## Limits

The geometry tests use controlled CSS-pixel rectangles. They do not prove actual rotated browser bounds, iframe zoom, touch pointer capture, mobile viewport proportions, guide legibility, screen-reader speech or physical millimeter measurement. CSS mm/cm are explicitly layout conversions (96 CSS px = 25.4 CSS mm), not a calibrated physical ruler. Root owns rendered browser inspection, full regression integration, source-release status and the shared-brain publication receipt. Recovery/navigation implementation and its focused source/UI checks belong to the separate recovery agent.

## Resize observer follow-up

Root identified that sharing the cancellation callback between scroll and ResizeObserver would cancel an active resize whenever the resized element reported its new dimensions. The hook now uses a measurement-only ResizeObserver callback and separate scroll/viewport-resize cancellation callbacks. A new controlled ResizeObserver regression reports two intermediate size changes during one active gesture, verifies both remain transient, and verifies exactly one final size commit on pointer-up. Unmount also verifies observer disconnection. All 23 direct-manipulation groups pass with the observer enabled.

## Root integration verification

After the reviewer handoff, root changed catalog reconciliation to run only when the catalog refreshes. Actual browser selection of the uniquely named intro-about-action from a different section retained the selected element and inspector. Real pointer resize completed and two Undos restored resize/move. Final combined build and all 16 suites passed, including the 23 manipulation groups. See the [combined handoff](2026-12-01-daniel-editor-alignment-recovery.md) for responsive/browser evidence and limits.
