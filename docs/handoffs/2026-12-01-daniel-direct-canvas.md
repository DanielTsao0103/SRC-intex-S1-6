# Full-tab editor and direct element manipulation

Requester/owner: Daniel Tsao. Tool: Codex desktop with independent QA subagent. Date: December 1, 2026. Implementation remains in the existing dirty local main checkout, uncommitted and undeployed.

## Confirmed request

The editor must fill the browser tab. Users must be able to click headings and bubbles, then resize and move them directly. This continues the beginner-friendly responsive editing prototype; it does not establish complete Framer feature parity.

## Implemented locally

- Full-tab editor with pinned toolbar, scrolling canvas/side panels, and compact Pages/Canvas/Inspector tabs on narrow screens. Shared settings, backups and optional AI tools open in a drawer.
- Registered headings, text/buttons and five hero bubbles can be selected directly or from Elements. Drag the selected element to move; use four corner handles to resize. Text resize also scales its font. Arrow keys nudge the move/resize handles; Shift moves 10px.
- Inspector controls for width, height, offsets, text size, rotation, opacity, corner radius and layer. Desktop/tablet/mobile overrides inherit downward and can be reset independently. Device presets and custom viewport dimensions remain available.
- One completed pointer gesture creates one undo step. Escape, pointer cancellation, blur, iframe resize, breakpoint/preview changes, hidden elements and concurrent document edits cancel temporary movement. Only the originating pointer can end a gesture.
- Numeric-only bounded geometry is validated during imports and AI draft commands. Published local pages use the same geometry renderer. Layers preserve absolute bubble positioning; preview mode restores normal touch behavior.
- QA identified and root fixed wrong-pointer termination, stale selection overlays, incomplete cancellation, layer positioning and a captured click clearing selection after dragging.

Affected source: prototype/src/editor/{CanvasTransform.tsx,ElementInspector.tsx,elementLayout.ts,PageComposer.tsx,PreviewFrame.tsx,VisualEditor.tsx,model.ts,actions.ts,editor.css}, prototype/src/app/Layout.tsx and prototype/src/routes/public/Home.tsx. New verification/direct-manipulation-checks.mjs tests the actual hook and validation modules.

## Verified results

TypeScript/Vite build and editor, builder, admin, public DOM suites passed. Independent QA's 15 focused groups passed, covering gesture lifecycle, cancellation, history boundaries, hidden targets, geometry validation/inheritance and stale draft protection. Whitespace check passed.

Actual browser checks verified H1 dragging at scaled iframe coordinates, retained selection, corner resizing with font scaling, exactly one Undo per gesture, bubble corner resizing, preserved absolute placement after layer changes, H2 numeric width and Shift-arrow movement, distinct 600px desktop/280px iPhone width overrides, and local publication rendering the edited geometry. Preview computed touch-action/cursor returned to auto. Desktop 1695x1560 and narrow 480x933 outer documents matched their viewports without outer overflow; compact Inspector opened and retained desktop controls. Test edits were cleared by reload after verification; editor left open at its normal viewport.

## Limits and next owner

Session-only prototype: reload/reset clears edits; Save stores memory and Publish affects only the local demo. Registered presentation elements are editable; this is not unrestricted DOM/code editing. Protected factual content, image evidence and workflow behavior retain their guards. Device previews are not physical iOS/Android testing. Real touch/pinch behavior, rotated corner precision, full accessibility/performance acceptance, persistence and server authorization remain unverified or future work. Daniel reviews interaction/design; team owns production persistence, authorization and broader canvas capabilities.

The documentation-only GitHub sync records this local result; it contains no application implementation or deployment.
