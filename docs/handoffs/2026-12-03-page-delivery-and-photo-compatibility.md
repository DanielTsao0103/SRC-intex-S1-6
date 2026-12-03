# Page delivery and photo compatibility

[Website editor](https://trello.com/c/Wc1jjmpm) · [Accessibility and speed](https://trello.com/c/7wWd6kNf)

## Changes visitors can see

A live accessibility check flagged low-contrast blue text on interior pages and faded content in closed university projects. Interior links use a darker shade, and closed projects keep their readable text and status label. On small screens a keyboard user can focus the sample impact table and scroll it horizontally. At 320 px the table spanned 422 px in a 242 px viewport. ArrowRight moved the table while the document stayed in place. The Home composition, colors, imagery and text stay intact.

## How delivery works

The package build compresses the standalone page once and places `website.br` beside the server, outside the static assets directory. Startup verifies decompressed bytes against the HTML. Absent or mismatched files use in-memory compression instead. The server honors explicit client encoding weights. A tie favors Brotli, then gzip, then identity. Responses vary by Accept-Encoding and retain revalidation. The live content and consent query still runs separately.

The local release candidate used 709,358 bytes for the uncompressed page, 197,720 for a local gzip comparison and 164,209 for the prebuilt Brotli file. The last two sizes differ by about 17%. This only measures the HTML transfer. Repeat on a cold mobile browser after deployment and time visible content separately from the largest image. A screen-reader heading can appear before any visible text. The benchmark now waits for visible text on Home.

## Deployment order

1. Roll out this build alone. Existing drafts need no conversion. A photo position consists of two percentages from 0 to 100 on the image element in one breakpoint. Smaller previews inherit a complete point. Replacing the photo clears the previous subject’s positions at every width, with the asset and framing in a single undo step.
2. Check the production ZIP, two stable green health samples, database and staff readiness and the public bundle after rotation. Older instances can reject a document containing an unknown property. Wait for this release to settle before deploying the picker.
3. Deploy the picker separately. Use a fresh editor tab after saving any existing work. No automatic reload discards an in-progress draft. Confirm a private save in a fresh session, responsive inheritance and Undo. Do not publish Home as a test.
4. To withdraw the picker, retain this compatibility release. After a position has been saved, avoid dropping below the first build that can read and write it. Keep revisions intact and restore a compatible build before continuing edits.

## Local evidence

- The contrast pass compared text, destinations and layout across 15 visitor screens at 320, 390, 900 and 1,420 px with fixed fixtures. All 60 comparisons matched. No automated accessibility findings remained in that run. Four Home screenshot pairs were identical.
- On the combined build, all 25 prototype suites, 16 package and release checks, a staged server boot and the packaged field entry checks passed. Fresh PostgreSQL fixtures passed five editor, eight inquiry and six field checks.
- Admin, Editor and Viewer workflows, synthetic inquiry history, CSV, queue paging, recovery, staff access and ten field visits with lost responses passed locally. Automated checks covered 58 staff states and 72 enlarged text layouts. Physical devices and assisted screen reader testing remain separate.
- The pre-release mixed-version rehearsal paired the future authoring screen and this compatibility layer on an isolated fixture. A stale write retained the draft. Replacing an image reset framing, and Undo restored the image and all positions.

See the [editor guide](2026-12-03-visual-editor.md) for saving, preview and publication, and [inquiry handoff](2026-12-03-inquiry-history-and-export.md) for the previous release.
