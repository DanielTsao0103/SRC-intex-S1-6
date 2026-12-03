# Direct animation editing

[Staff instructions](../../prototype/EDITOR-GUIDE.md#set-a-start-and-end-position) · [Previous workshop](2026-12-03-mission-studio.md) · [Editor backlog](https://trello.com/c/Wc1jjmpm)

## What changed

Daniel asked to move the selected item in place and watch the same numbers change in the inspector. Before the fix, dragging the Start grip by 64 screen pixels left moved an outline. The heading stayed still and the inspector showed zero until release.

The editor now offers Animate next to the selected item. Start and End each accept a drag of the actual item, a drag of the button, keyboard nudges or precise inspector values. The positions share one temporary preview. Release writes one change to draft history. Escape discards a held drag. A new path starts at the current location and defaults to On entry. Opening and closing the controls alone creates no path. A phone tap offers Edit and Animate on the canvas.

## Implementation

- MotionAnchor measures the selected node in the scaled iframe and keeps controls reachable in the outer pane. FrameSurface avoids passing fractional programmatic scroll changes back to WebKit.
- CanvasPath uses a paused, additive transform during positioning. Measurement uses its resting frame so the projected offset never becomes the next origin. Preview uses authored opacity, including a fully hidden start. During positioning the item remains visible at a minimum of 40% of its original opacity.
- MotionInspector and PathControls share the gesture preview and existing page history. Closing the tool leaves the normal responsive layout intact. Mission playback still includes both columns. Editing one column preserves the other.
- No new dependencies, schema, IAM or configuration changes. No edits to default homepage content. A rollback can use the prior application package because authored paths use the existing format. Do not restore site drafts to roll back this UI change.

## Verification

Run `npm run verify` under `prototype`. On a disposable loopback HTTPS build, run `prototype/verification/hosted-editor-direct-motion.py` separately with Chromium and WebKit. The script checks a scaled preview, coordinates before release, real item movement, Escape, both points, keyboard movement, one-step undo and redo, and 320 and 390 pixel mobile screens. Chromium also exercises a touch drag followed by End and Play. The browser suites for paths, gestures, framing, layout, selection, images and preset motion cover adjacent controls. Some publish synthetic pages and must use fresh local databases.

**Verified results.** All 26 frontend verification groups passed. The eight local browser suites above passed in Chromium. Direct editing also passed in WebKit. A separate PostgreSQL rehearsal saved Start at (−70, −48) and End at (32, −13), reopened the draft, checked privacy and read both exact transforms in a fresh visitor browser after local publication. No live content was used as a test fixture. Browser simulation does not establish physical-device or human usability acceptance.

For release, use the existing reviewed workflow and record its exact version and health on the PR. Check the live editor without saving an unrelated draft. The deployed public build must match the reviewed package.
