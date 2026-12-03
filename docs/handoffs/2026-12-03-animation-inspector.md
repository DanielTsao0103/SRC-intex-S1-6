# Website editor animations

[Website editor card](https://trello.com/c/Wc1jjmpm) · [How to animate an element](../../prototype/EDITOR-GUIDE.md#animate-an-element) · [Motion storage and playback](2026-12-03-element-motion-support.md)

**Confirmed request from Daniel.** Let staff add and adjust individual entrances and exits. The [project brief](../prd-readable.md) calls for reduced motion and normal scrolling. The controls are a team enhancement.

## What changed

An Admin or Editor can select an editable page element and open **Animation**. Each phase offers Fade, Zoom and a slide in any of four directions. Duration and delay are independent. Distance appears only for slides. A summary shows which phases are set. Each change participates in Undo and Redo. **Play** uses the selected element on the canvas and leaves the draft unchanged. In Preview mode, scroll to test the actual trigger. Reduced motion also applies to manual playback.

Settings belong to the element across all breakpoints. There is no timeline, page-transition delay or animation of the admin interface. An element without an override keeps the template behavior. The inspector does not publish or change existing public pages on install.

## How to verify

Use a disposable HTTPS fixture and a fresh database. The [browser check](../../prototype/verification/hosted-editor-motion.py) accepts only a loopback URL in `STAFF_TEST_URL`. Supply the local staff fixture through `STAFF_TEST_USERNAME` and `STAFF_TEST_PASSWORD`. Run `python3 prototype/verification/hosted-editor-motion.py` with Playwright Chromium installed. It publishes a synthetic Home in that fixture. Never run the publication test on shared data.

- Set Slide up on entrance and Slide right on exit. Check distance at a known frame, preservation of the original shadow, Undo, Redo and removal of only one phase.
- Save, refresh and confirm a separate visitor still sees the original. Publish the synthetic revision and verify entrance, scroll departure, reversal, reduced motion and phone playback.
- In WebKit, replay twice, then continue editing. The selection handles must return. Scroll inside Preview mode to test the exit. WebKit can omit the iframe finish event, so cleanup awaits the animation promise. The preview also observes the host scroll surface.

## Short entrances and assistive text

An independent review found that a 100 ms entrance could finish while its template group was still transparent. An authored entrance now replaces the reveal on its enclosing group. Home keeps the neighboring action link’s original timing. Screen-reader-only copy remains editable without motion controls. The browser check covers both cases and verifies that moving keyboard focus does not restart the neighboring link.

## Release and rollback

The [framing prerequisite](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/61) and [compatible reader](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/64) precede this change. Deploy through the existing workflow to `intex-web`. No database migration, role change or new service is needed. Confirm two healthy readings, database readiness, staff setup and the hosted entry digest. A merge alone does not prove a successful deployment.

To remove the controls, roll back only as far as the compatible reader. It can still read previously saved animations. To remove an individual effect, edit its phase and save the revised document. A public change requires the usual publishing review. Preserve earlier revisions and photo withdrawal rules.

## Verified locally on December 3

The inspector build passed TypeScript, all 25 frontend verification scripts and 16 package checks. A synthetic editor and independent visitor passed the steps above with PostgreSQL. A second rehearsal used the new editor with the earlier reader and server. Separate checks covered photo and link motion together, a heading further down the page, keyboard focus during movement and navigation on desktop and phone.

Chromium and WebKit each played the six effects at 320 and 1,440 px, for 24 effect checks. Both phases of the expanded inspector passed automated contrast and labeling checks, keyboard order and overflow checks at 320, 390, 900 and 1,440 px. Another 58 staff views had no automated accessibility findings. None of 72 enlarged layouts overflowed. The 15 default public routes retained the compared text and layout at four widths. Physical device testing and human accessibility review remain separate.

The [prerequisite deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47152022774) reached stable Green twice and passed database and staff setup. The [compatible reader deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47153992158) has its own health checks. The release owner should check the inspector's separate deployment receipt before announcing availability.
