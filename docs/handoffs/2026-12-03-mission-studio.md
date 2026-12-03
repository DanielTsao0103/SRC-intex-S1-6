# Mission scroll choreography and editor controls

[Author guide](../../prototype/EDITOR-GUIDE.md) · [Reader and video provenance](2026-12-03-motion-paths.md) · [Reader PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/66) · [Backlog](https://trello.com/c/Wc1jjmpm)

**Confirmed request from Daniel.** Home should introduce the Mission text as a unit, then move that text left while a video enters from the right. Authors need to move endpoints on the canvas, choose how the motion starts, and select, group and copy multiple layers. Preserve the rest of the public design.

## Implementation decisions

- Home uses two editable wrappers in the existing intro section. Existing text fields retain their IDs. The template supplies a reversible path for each column without writing to anyone’s Home draft. The shared clock is the resting row center. The editor preview shows both columns even when only one is being edited.
- A viewport width of 900 px or less switches the row to reading order. The Play button starts the locally hosted 18-second silent overview. A transcript and credits are available before playback. The planned community film is still a separate deliverable. Replace the media, credits, duration and transcript together when an approved cut is available.
- Normal scroll uses a single animation frame to measure resting bounds, then update the animations. Grouped items share their trigger bounds. Keyboard focus reveals controls. An open transcript or started player keeps the row still. Reduced motion leaves the content in its resting layout.
- A drag box or Shift-click creates a temporary selection in one section. Group membership persists in the existing page document. Text and link copies have their own IDs and are appended in reading order. The tab-local clipboard does not clone a photo, form, protected source record or executable markup. Style paste preserves the destination link and placement.
- Use the inspector to set a path or disable it. An absent Mission override inherits the template, while an explicit false path disables it. Changing one phase preserves the others. No new database tables, roles, external video hosts or dependencies are needed.

## Repeatable checks

Use the disposable HTTPS fixture described in the editor verification scripts. Use a new database for each publishing test. Never point a synthetic publication at a shared site.

- Run the prototype verification suite and build both hosted entry points. Rehearse the production package and its service worker.
- Run the existing hosted framing, gesture, recovery, canvas and motion tests. Run hosted-editor-paths.py for Mission shortcuts, endpoint handles, paired preview, four triggers, Undo, draft readback, publication and reduced motion. Run hosted-editor-selection.py for marquee, grouping, movement, independent copies, deletion, redo and fresh readback.
- Run mission-scroll.py as a signed-out visitor. Check the starting, middle and ending positions, reversal, focus, reduced motion, transcript and real on-demand playback in Chromium and WebKit. Compare the rest of Home with the reader build at desktop, tablet and phone sizes.
- After deployment, compare public and field HTML and the offline worker against the uploaded ZIP. Verify the health, database and staff checks. Run only read-only public checks or isolated private synthetic drafts on the hosted site. Record production evidence in the release PR.

## Release and recovery

The reader was released first to the intex-web environment at 5dc0b74. The production HTML, field entry and worker matched the deployment ZIP. The server returned HTTP 206 for the first 1,024 bytes of the MP4 and the bytes matched the source file. To roll back authoring, use that compatible reader or a later verified version. Do not downgrade the validator below the reader once new drafts exist. If a specific path needs to change, restore the previous page revision to a draft and review before publishing. No data rollback is needed for the template update.

**Verified reader deployment.** [Workflow 47168607340](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47168607340) released version `gh-5dc0b747784b8d44c6808f5c4d8aeceee1155bf8-47168607340-1`. During the single-batch update, Beanstalk reported Yellow and Red before the two consecutive Green readings. Database and staff checks passed all 13 times. All 849 independent HTTP samples succeeded, including 283 each for Home, readiness and the public Home data. No sampled 502 occurred. Sampling cannot establish continuous uptime.

**Verified local authoring checks.** The 25 prototype suites, 16 packaging tests and disposable PostgreSQL editor workflows passed. The Home comparison excluded the requested Mission block. The remaining Home pixels matched the reader build at 1,420, 900, 390 and 320 pixels. Across 15 routes and four widths the other measured content, targets and geometry matched and automated accessibility checks reported no violations. This does not replace human accessibility review or physical-device testing.

**Group playback regression.** A browser test first reproduced two grouped links failing to enter together on the published page despite successful manual replay. Group bounds now read the measured width explicitly. Both links ran on a new visitor load after the fix. Keep the automatic publication assertion in the path test.

**Selection timing.** One repeat run lost the active group just after paste. The current draft now supplies new copy IDs while the iframe catches up and preserves selection order. Five consecutive isolated Chromium runs verified that both copies were selected before duplication, then saved and reloaded group state and exercised Undo and Redo.
