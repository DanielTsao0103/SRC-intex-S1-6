# Website editor motion support

[Website editor card](https://trello.com/c/Wc1jjmpm) · [Editor guide](../../prototype/EDITOR-GUIDE.md)

**Confirmed request from Daniel.** Add editable entrances and exits to individual website elements. The [project brief](../prd-readable.md) calls for respecting reduced motion and retaining normal scrolling. Staff controls are a product enhancement. The course does not require a particular animation library.

## How it works

The optional `motion` property belongs to the same section and element as the existing type, layout and link overrides. The shared validator in `prototype/src/editor/model.ts` accepts independent `enter` and `exit` steps. Each step has a named effect, an integer duration from 100 to 1,200 ms, and a delay from 0 to 1,000 ms. A slide may set a distance from 4 to 120 CSS pixels. Without an explicit distance it travels 24 px. Fade and zoom have no distance. There is no script or freeform CSS field. No new table, service, dependency or permission is required.

The public page and Editor preview both use `elementMotion.ts`. The inspector stays still while the author is working. An entrance runs on first appearance. Adding an exit allows a return entrance when the element has fully left and comes back. The exit starts near the departing viewport edge, with the last part of the item still visible. Reversing scroll cancels the departure. If scrolling stops partway through, the item returns to its resting appearance. Internal links never wait on an animation.

Web Animations adds transforms and opacity filters to the existing artwork and geometry. A custom wordmark entrance takes precedence over its stock arrival. An unconfigured element keeps the template behavior. Keyboard focus and pointer interaction cancel active movement. A reduced-motion preference bypasses these effects. Existing photo permissions, attribution, publication and historical revisions stay in effect.

## Release sequence and rollback

1. Deploy this reader and validator first. A current server can accept legacy documents without animation settings. An older server can reject newly introduced fields.
2. Verify the production package, database, staff setup, stable health and public bundle after the last batch. Only then deploy the inspector. Editors with a stale tab should save any current work and reopen the editor.
3. To withdraw authoring controls later, keep this compatibility release. If an animated document has already been saved, avoid older builds that cannot validate it. Preserve stored revisions and restore a compatible reader before editing again.

## Verification

The local test in `deploy/beanstalk/editor.integration.test.mjs` uses a fresh database and synthetic staff. A second session read the private settings. A visitor saw them only after explicit publication. Restoring prior and animated revisions preserved each version. Malformed settings failed validation. The follow-up inspector test exercises the same support through a real browser.

This change does not resolve the separate intermittent gateway errors recorded in the [earlier inquiry release notes](2026-12-03-editor-framing.md). Track those independently.
