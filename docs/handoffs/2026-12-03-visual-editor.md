# Website editor guide and release checks

## Editing a page

1. Sign in with an existing Admin or Editor account. Open **Website editor** and choose the page. A Viewer uses the public site. Keep a second tab open on the public page if you want to compare versions.
2. Select a heading, paragraph, action, photo or decoration in the canvas. On desktop, double-click text to edit it in place. Apply commits the entire edit as one Undo step. Escape cancels. On a narrow screen, tap once to open Inspector. Swipe to scroll and switch back with Canvas.
3. Use Pages to jump to a section, then choose an element in Inspector if it is hard to point at. Drag the selected handle to move, drag a corner to resize, or type exact measurements. Hold Alt to bypass snapping temporarily. Adjust the device under Canvas settings.
4. Start with Desktop. Tablet inherits Desktop and Mobile inherits both. A smaller-screen override applies at its breakpoint and below. Clear a number or reset the property to inherit again. Text and link edits apply at every width. Check all three previews for wrapping, overlap, focus and contrast. A numeric color ratio applies to solid swatches only. A checkerboard means there is no solid swatch. Check photos and transparency visually.
5. **Save draft** or use Command-S / Ctrl-S to retain a private version. The public site stays unchanged. A photo banner links to each unresolved section. A shipped photo may remain in its original slot on a private draft. Choose a reviewed alternative before publishing. A withdrawn library image must be replaced before saving.
6. Verify the saved version, then **Publish** when authorized. Check the public page independently. Restoring a revision puts that content in the draft. Review and save it before publishing again. Navigation and footer settings have their own save and publish actions.

If the connection breaks after submission, the editor checks the server once for the expected document and version. It does not repeat the write. If the result is uncertain or another person saved first, copy any unsaved text before reloading. Compare the latest version before retrying.

## What can change

Daniel requested precise manual editing while retaining Ivy’s public design. The canvas registers content explicitly. It does not turn the rendered website into arbitrary HTML. The title people see on Home is distinct from its underlying heading. Editing link text preserves the arrow. Blank action labels and malformed destinations block saving, with the error shown beside the control. Explicit line breaks in edited display text are preserved. Original photos keep their source labels. Public defaults are unchanged.

Use registered copy, actions, section pictures, layout controls and added sections. Reviewed figures, source attribution, privacy copy, form behavior, account controls and transaction logic remain outside free-form editing. Existing permission checks and explicit publication still apply. The editor cannot approve a photograph or release field evidence.

## Maintenance

- The shared model and element layout rules live in `prototype/src/editor`. Keep the element IDs stable. A bounded numeric property needs a range, a render rule, an inspector control and a saved-document check. The server imports the same rules from the release bundle.
- `PageComposer` registers editable content. `CanvasTransform` translates scaled gestures into document coordinates. `FrameSurface` handles browsers that silence listeners in the preview. Keep the preview sandbox in place. A phone swipe scrolls the page. Only a tap selects an item.
- `hosted.ts` compares the returned revision and exact saved document after a lost reply. It also checks the published revision on a publish request. Keep the page and site settings histories separate.
- No new schema, login, permission grant or third-party editor service is required. During a mixed deployment, allow the older instance to reject unfamiliar styling. Keep the draft open and retry after rollout. A rollback to the earlier build cannot author the new style properties. Preserve saved revisions and recover forward before making further edits.

## Verification before deployment

Use a disposable PostgreSQL database and loopback HTTPS hosted build with the synthetic staff fixture. Never point the publishing checks at a shared environment. Run `npm run verify` in `prototype` and the editor integration suite against that database. The browser scripts below use the same fixture variables as `hosted-editor-browser.py`. Keep passwords out of the repository.

| Check | Evidence |
| --- | --- |
| Private draft and publication | Five PostgreSQL editor checks. The Chromium canvas test saved a new visible title, size, tracking and color, reloaded privately, checked the public original, replaced both photos and verified publication in an independent browser context. Use a fresh database for this check. |
| Lost acknowledgments | The receipts test dropped six successful page replies and two settings replies after commit, checked one read per uncertainty, then exercised a missed write and a conflicting tab. It accepts a pre-existing settings version. |
| Gestures | The gestures test covers desktop and 320 px, move, resize, Undo, double-click, scrolling, section jumps and switching pages. Chromium also exercises touch swipes. Both engines passed on the final build at 1280 and 320 px. The canvas test also compared inspector measurements against the selected heading at five widths, including changes within a single breakpoint. Use the matching Playwright browser binaries. |
| Supporting workflows | Local synthetic inquiry and field retries, role navigation, settings, staff and save recovery passed. Automated checks across Admin, Editor and Viewer found an accessible-name mismatch in Canvas settings. After the fix, 58 scans were clear. All 72 enlarged-text checks had no page overflow. |
| Public presentation | The actual previous package and candidate matched on main text, link destinations and measured heading, paragraph, image, link and button geometry on 13 routes at 320, 390, 900 and 1420 px. This comparison used the default pages. Pixel-level differences and human accessibility still require review. |

## Prior hosted release

[PR #57](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/57) reached [successful deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47081269664/job/144166277272) on 14493bc. The environment showed 13 Red readings before two consecutive Green readings. Database and staff checks passed on all 15. The independent two-second sample from 09:57 to 10:07 UTC recorded 909 successful HTTP responses, no 502s and 104 standard plus 55 landscape browser passes. The median and 95th percentile for the public page API were 48 and 110 ms. The live entries and worker matched the package. Ten offline photo visits reopened with matching content in a disposable browser.

The separate long-running connection monitor has also seen transport failures. Concurrent independent reads have returned HTTP 200 in paired samples. Keep the transport failures in the record. Neither those errors nor the Red readings alone establish a user-visible 502. Physical Android, manual accessibility acceptance, a tested private RDS restore and a confirmed production notification recipient remain open.
