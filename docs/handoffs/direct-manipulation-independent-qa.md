# Independent canvas manipulation review

Date: 2026-12-01 UTC. Requester: Daniel Tsao. Tool: Codex QA subagent. Scope: continuation of the local SR&C editor prototype, specifically direct heading/text/bubble movement and resizing, responsive geometry and the full-tab editor shell.

## Verified result

`node prototype/verification/direct-manipulation-checks.mjs` passes all 15 focused groups. The script bundles the actual hook and validation modules into an in-memory React/jsdom harness with deterministic geometry. It does not rebuild or alter the application’s `dist` output. This reviewer changed only the new test and this handoff; the root agent implemented the fixes and owns browser/build verification.

Checks cover:

- Desktop/tablet/mobile geometry inheritance, including preserving the other axis when only one offset changes.
- Bounds, unknown properties, nonfinite values and invalid layer values rejected by the geometry/page validators.
- Layer declarations preserve existing absolute positioning; z-index values are integers.
- Pointer movement remains temporary, then commits once on the originating pointer-up with the original document reference.
- Small/no-motion clicks create no history entry; a completed drag suppresses its synthetic selection-clearing click exactly once.
- A different pointer cannot finish or cancel the active gesture.
- Escape, pointer cancellation, blur and iframe resize cancel temporary styles without committing.
- Preview mode, breakpoint changes and concurrent document changes cancel an active gesture.
- Hiding selected content removes its overlay and cancels its gesture.
- Resize and keyboard nudges produce the expected bounded geometry.
- Unmount restores inline styles and removes active window listeners.

## Findings and corrections

The first test run reproduced five failures: changing a bubble’s layer replaced its absolute positioning; a different pointer could end a gesture; iframe resize did not cancel; concurrent draft changes did not immediately cancel; and hidden selected content kept a detached overlay. Root corrected these; the same cases pass now.

Source review also found editing-only touch/cursor styles active in Preview mode and Viewer mode. Root now gates them on the `canvas-inspecting` class and passes the effective inspect/role state to `PreviewFrame`. Root’s browser investigation separately found that the captured click following a drag cleared selection; the hook now exposes a one-use click suppression flag, covered by this test.

## Evidence limits and remaining checks

Simulated element dimensions establish lifecycle and data behavior, not physical rendering. Browser verification remains necessary for actual pointer capture across a scaled iframe, touch scrolling, pinch behavior, rotated corner resizing, text/bubble layering, responsive overflow and the full-tab shell’s scrolling/focus behavior. The root agent owns those observations; this handoff does not claim they passed.

The existing local prototype boundaries remain: edits live in session memory, publication updates the local renderer, and role guards are illustrative. No real-device compatibility, accessibility conformance, performance threshold, persistence, server authorization or unrestricted Framer-equivalent editing is certified by this check.

One read-only usability observation remains for review: mobile Pages/Inspector tabs and Website tools are disabled in Viewer mode, so that role cannot inspect those panels. This is not a write-authorization defect.

No commit, push or deployment was performed by this reviewer.
