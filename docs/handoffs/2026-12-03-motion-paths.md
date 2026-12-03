# Motion paths and copied elements

[Website editor backlog](https://trello.com/c/Wc1jjmpm) · [Previous animation controls](2026-12-03-animation-inspector.md) · [Project brief](../prd-readable.md)

**Confirmed request from Daniel.** Let authors choose start and end points, triggers and continuous scroll movement, group items and copy them. In the Home mission section, the existing copy should arrive together and then slide left as a video enters from the right. This is a team enhancement to the editor. Other public sections retain their current design.

## Reader and storage

This first release supplies the reader, shared validator and video asset ahead of the new controls. Existing page documents stay valid. No migration, role change or manual change to production drafts is required. The reader handles a path independently of a preset entrance or exit. The start and end thresholds are percentages from the top of the viewport. The resting center of the target determines progress. This avoids motion changing its own trigger. Paths use additive Web Animations with the original style underneath. The two Mission wrappers share one stationary measurement. Reduced motion and keyboard focus keep controls usable.

The shared model in `prototype/src/editor/model.ts` checks coordinate units and ranges, opacity, timing, easing and trigger. A section stores disjoint groups of element IDs and may have editable text or link copies in its own flow after the original content. Copies require text and a valid link when applicable. The existing server rejects edits to protected source data and retains its 80 KB document limit.

## Mission overview

The separately planned community film has not been supplied. The new 18-second silent overview uses existing public mission language and two licensed landscape photographs, without testimonials, beneficiary footage or new impact claims. Uepi is by Yvonne Green / DFAT and Marovo Lagoon by Xplore Dive. Both are CC BY 2.0. [Image sources and licenses](../../prototype/public/images/credits.txt) identify the originals. Each slide includes the photographer. Crops, a dark overlay, typography, short transitions and the SR&C shell mark were added. The images depict places in the Solomon Islands. No endorsement by the photographers is implied.

To regenerate the optional clip, use a local Playwright Chromium installation with ffmpeg and the libx264 encoder. From the prototype directory run `node scripts/render-mission.mjs`. The generator uses local assets and requires no external service or runtime package change. Verify the silent 1,280 × 720 MP4 plays on demand and that no video is downloaded before activation.

## Release verification

Seven editor tests passed locally with disposable PostgreSQL, including private readback, publication, restoration of paths, groups and copies, and rejection of malformed documents. Eight CRUD and six field tests also passed. Deploy through the existing workflow to `intex-web` before activating the controls. Check the hosted package, byte-range video delivery and two stable readings for the deployed version, database and staff setup. Once a workshop draft has been saved, retain this reader as the rollback floor. Older releases cannot validate the new fields.
