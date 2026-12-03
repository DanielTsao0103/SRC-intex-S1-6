# Website images and live publication

Daniel reported that staff could not replace pictures or logos and could not tell whether changes reached the main site. The [editor guide](../../prototype/EDITOR-GUIDE.md#replace-a-logo-or-picture) explains the controls. The hosted editor and the public site share PostgreSQL. Editing a page requires no code deployment once this release is installed.

## What changes

- Admins and Editors can select existing photos and upload PNG, JPEG or WebP artwork. Shared settings cover the header, footer, two partner marks and three menu photos. Page revisions own the other images, including the Mission poster, the three pillar cards, the accountability background and both galleries. The hero wordmark remains editable text. A sample placeholder without an image is still a placeholder.
- **Save draft** remains private. **Save & publish** saves a revision, uses its returned version and revision number to publish it, then compares the public document with the intended revision. The two writes are separate. If the second fails, reload the saved draft and check the public address before retrying. If a write reply is lost, the editor reads back the committed state once. It never resends the write automatically.
- Tabs in the same browser profile receive a refresh signal after confirmation. Other visitors get the publication on their next load. The public response carries only the requested page and shared settings with the image metadata they use. A hidden, archived or replaced image stops being served publicly when its last visible reference disappears.

## Storage and review

The editor sends a re-encoded image to the staff API, capped at 300 KiB. Each immutable library entry uses an unlisted content page with a null editor key and a single revision. The title stores public-facing metadata and the body stores the review attestations and encoded bytes. No schema change, new database grant or separate bucket is required. A maximum-sized image uses roughly 400 KiB before database overhead. The staff library retains unused uploads and revision history. There is no deletion or bulk cleanup control. Keep this limited to a small editorial library and monitor storage.

The staff member must confirm rights and the absence of identifiable people, and supply the location and source for a Solomon Islands photograph. These are human attestations. Format and size checks cannot verify permission or location. Keep photos involving people in the separate consent review process. An original draft-only photo can block publication. **Use approved replacements** only affects the listed photos in the draft and is undoable. Existing default layout and photos stay unchanged until publication.

## Verification

The client model, inspector and reader live under `prototype/src/editor`. The server handlers are in `deploy/beanstalk/editor.mjs` and `editor-images.mjs`. The package includes the new module alongside the AI modules from PR #69.

- Local hosted build, 26 prototype verification groups, 22 PostgreSQL integration tests across editor, inquiries and field, and 16 packaging and release tests passed. A staged package served the public site and field app.
- Run `prototype/verification/hosted-editor-images.py` only with disposable loopback HTTPS and fresh test data. Chromium verified the private page and header after reload, the original site in a separate browser, independent publication, automatic tab refresh, decoded images and transparency on desktop and phone, then replacement and restoration. The receipts test also interrupts publication after saving and interrupts visitor confirmation after publication.
- The browser inventory covered 14 editor templates, 18 photo targets and seven shared controls. Against the PR #69 package, public copy, links and measured layout matched at 15 routes and four widths. The four full homepage screenshots were identical. These simulations do not establish physical-device acceptance or copyright clearance.

## Rollout and recovery

Use the reviewed GitHub workflow for `intex-web`. Wait for the whole environment to serve the new reader before saving image references. Attach the deployed version, health, fresh visitor proof and cleanup to the release PR. Protect the existing unpublished website settings. Use a synthetic page without a pending draft for live writes.

To undo an editorial change, restore a reviewed revision or original artwork, preview and republish. For a code regression, prefer a forward fix once any uploads are referenced. Earlier packages cannot interpret uploaded image IDs or named slots. Before reverting to one, remove references from active drafts and publications using the current editor and check the visitor result. Retain historical library rows and revisions. Never restore withdrawn material.
