# Website editor

Sign in as an Admin or Editor and open **Website editor**. Use **Page** to choose the page and **Pages** to jump to a section. On a phone, tap an item to keep it on the canvas. Tap **Edit** for the inspector or **Animate** to move it directly.

## Find your way around the canvas

- **Layers** lists the page sections. Choose a section to see its individual items, then choose a layer to select it on the page. The speaker icon marks text for screen readers. The crossed eye marks a hidden section. Shared artwork and navigation are below the section list.
- Select visible text to get **Edit text** and **Animate** beside it. On phones, **Edit** opens the inspector. The inspector keeps the selected section and item at the top as you scroll.
- The three device buttons change the layout you are editing. Use the sliders icon for a specific viewport size, snapping and measurements. **Preview** lets you see the page without editing handles.
- The bottom toolbar has **Select**, **Box select**, zoom and focus controls. Use minus or plus to zoom. Click the percentage for 100%, or **Fit to width** to fit the available space. Magnification leaves the responsive breakpoint and draft untouched. Changing the preview dimensions resets zoom to fit.
- Use the four corners at the right of the toolbar to hide the panels for a larger canvas. Press the same button to bring them back. On phones this also makes room by hiding the save controls and review strip. Bring them back to save or review photos.

## Change a page without publishing it

On Home, the original title is logo artwork. Editing **Visible title** replaces the artwork with text. **Reset this element** brings back the original logo and its scroll animation. The logo stays still during direct editing so you can select it.

1. Select a title, paragraph, link, photo or decoration. Double-click text to type directly, then choose **Apply**. Escape cancels. Use **Element text** in the inspector for longer changes or touch screens.
2. Set type size, weight, line height, letter spacing, alignment, colors and padding where available. Check the actual background when the text sits over a photo. The contrast estimate uses solid colors only.
3. Choose **Save draft** or press Command-S or Ctrl-S. Wait for the saved version before closing the tab. On the hosted website the server keeps the draft after reload. Visitors still see the last published page. **View public page** opens it in another tab when available.
4. Review each screen size, photo and link. **Save & publish** keeps the files currently on the page. If a photo is unavailable, choose a replacement in its section before publishing. The editor never chooses substitutes for you.
5. Open the published address in a fresh browser to verify the result. **Navigation and footer** has a separate draft. Publish a page before adding its link to a live menu.

## Arrange the header and edit buttons

Select **Edit header** or tap a header button. Drag left or right to put the buttons side by side, or up and down to stack them. The same choices are available under **Arrangement** for each screen size. Header changes belong to the current page. Shared navigation and footer settings have their own publish action.

Tap a button or the plus sign on a question to edit the whole item. **Element text** changes its label. When available, **Answer text** or **Description** edits the second line. Shift-click several rows or use **Box select** to move them together. Test disclosures in **Preview**. Reporting, consent, sign-in and payment operations retain their application behavior.

Use **Link destination** to select a page or type a full HTTPS address. A social preview or local button keeps its original action until you set a link. To move a link, choose **Move to another page**, pick the page and section, then **Move button**. The link appears at the end of that section. Both drafts change locally. Save both and publish the destination first. Undo each page separately to reverse the move.

## Verify a save or publication

- **Saved privately** shows the saved revision number. Reload the editor to reopen that draft. Visitors keep seeing the last public version. A new page stays off the site until published.
- **Save & publish** saves and publishes just the current page. **Publish** sends an already saved revision. Wait for **Live page verified**, then choose **View public page** to inspect the result. Other drafts stay private.
- Visitors opening that page get the published version. Open tabs in the same browser update immediately when supported. Other visible tabs check for changes about every 10 seconds and refresh the content in place. A hidden tab checks when reopened.
- To verify again, open **Version history** and choose **Check live version**. It reads the published page without changing your draft. A later edit can remain unsaved while you check.
- **Live status unknown** means the editor could not confirm what visitors see. Choose **Check live version** if offered. If the editor offers **Reload editor** or **Reload settings**, copy any new unsaved work first. Reload to see the server version before deciding whether to publish again.
- Shared logos and navigation have their own save and publish controls under **Navigation and footer**. Publishing a page leaves those settings alone.

## Replace a logo or picture

1. Open **Logos and menu photos** for header, footer, partner or menu artwork. You can also select a logo in the preview. For a page photo, click it on the canvas or select it from **Elements**. If another item covers the image, select the section first.
2. Choose a reviewed image or select **Upload logo** or **Upload photo**. Use a PNG, JPEG or WebP up to 12 MB. Enter a short name, meaningful alt text, credit or owner, and the photo location. Use a verified Solomon Islands location and include source and license information with the credit. Choose **Upload and use** for permitted logos. For a photo without identifiable people, choose **Send for review**. An Admin reviews the upload in **Image consent**. Reload the editor after approval and select the photo. For photos with people, upload directly in **Image consent** and enter a separate release for each person. See [the review guide](../docs/handoffs/2026-12-04-photo-screening.md).
3. The existing SR&C photos are cleared for this website. Check the crop, attribution and contrast at desktop and phone sizes. A withdrawn file cannot be reused. Pick another file yourself if an image becomes unavailable.
4. To keep a choice private, use **Save draft** for a page or **Save website settings** for shared artwork. Reload to check the saved choice.
5. To publish just one shared image, choose the button beside the picker, such as **Publish only header logo**. If the button says **Save & publish only header logo**, it saves any other settings edits privately first. Those edits can still appear as **Ready to publish**. Use **Publish website settings** only when all shared changes should go live. For a page photo, **Save & publish** publishes the entire page.
6. Wait for live verification, then open the public page to check the image. To remove a shared mark, choose **Restore original** and use the same single-image button. If the result is uncertain, follow the recovery instructions above before publishing again.

## Animate an element

To set positions by dragging, use [Start and End](#set-a-start-and-end-position). For a preset like Fade, select the item and open **Animation** in the inspector. On a phone, tap **Edit** after selecting the item.

1. Choose **Entrance** or **Exit**. Each has its own settings. For example, choose **Slide up** for the entrance and **Fade** for the exit.
2. Choose an effect and adjust **Duration** for speed or **Delay** for how long to wait. Both use milliseconds. A slide also has a **Distance** in pixels. Press Enter or leave a field to apply it.
3. Choose **Play entrance** or **Play exit** to see that movement in place. Try **Preview mode** and scroll to see when it plays. On a phone, Play switches back to the canvas.
4. Choose **Save draft** to keep the change private. Publish after review. To clear one effect, select its phase and choose **Remove**. **Undo** restores it.

An entrance plays when the item first appears. An exit plays near the edge as you scroll past. With both set, the entrance replays when the item comes back into view. If you stop scrolling partway through an exit, the item returns so it stays readable. If Reduce Motion is on, the item stays still.

Animations apply across screen sizes. Text intended only for screen readers stays editable without motion controls. When an item has an entrance, its surrounding group no longer fades in over it. Choosing **Page default** restores the original entrance, which can include movement built into the template. Choosing **None** clears the exit.

## Set a start and end position

1. Select an item and choose **Animate** beside it. **Start** is already selected. Drag the item to where it should begin. Release to set that point.
2. Choose **End** and drag the same item to where it should finish. Leave End in place if it should finish in its normal spot. The solid outline follows the active point and the dashed outline shows the other position.
3. Choose when to move, then press **Play**. Use **Done** to return to normal editing. **Save draft** keeps the change private. Use **Save & publish** after review.

The coordinates beside the item and in the inspector update as you drag. On a phone, use the numbers next to the item or tap **Inspector** for precise values. Escape cancels a drag. Each completed drag is one **Undo** step. Opening and closing Animate alone leaves the draft unchanged.

If a point is off the canvas, drag the **Start** or **End** button itself to bring it back. Focus either button to nudge with the arrow keys. Hold Shift for ten-unit steps. A faded item stays partly visible while you position it. Playback uses its true opacity.

To edit the homepage example, choose **Home → Our purpose → Animate text** or **Animate video**. Each column has its own settings.

| Movement trigger | When it moves |
| --- | --- |
| Page load | Once when the page opens. A layer below the fold can finish before you see it. |
| On entry | Once when the layer first enters the screen. |
| At scroll line | Once when its center reaches the start line. Use 50% for the middle of the screen. |
| While scrolling | As you scroll from the start line to the end line. Scroll back to reverse. |

1. For precise adjustments, open **Animation → Path**. Choose **Edit points on canvas** to continue dragging.
2. Fine-tune X, Y and opacity. Zero means the resting position. Positive X goes right and positive Y goes down. Percentage offsets use the element’s own width and height. Set both end offsets to zero to finish in the normal layout.
3. For timed movement, choose a duration, delay and easing. For scrolling, use two lines measured from the top of the screen. The start line must be lower on the screen, with a larger percentage. A group uses its shared center.
4. Drag **Preview** to inspect any point or choose **Play path**. Use **Preview mode** to test actual scrolling. Check phone and desktop and save the draft. **Remove** disables a path. **Restore Mission path** returns a customized Mission column to its template settings.

**Mission example.** The text starts 56% of its width to the right of its resting place, centered on the page. The video starts 106% to the right at zero opacity. Both arrive when the row center travels from 84% to 48% down the screen. Give both columns matching scroll lines to keep them together. At widths of 900 pixels or less they stack. Reduced motion, keyboard focus inside the row, an open transcript and video playback keep the layout still.

## Select, group and copy

With **Select**, drag from an empty spot or a photo across the items you want in one section. The photo stays in place. Click it to edit the photo. On a touch screen or to start on top of text or a button, choose **Box select** (the dashed square) below the canvas first. You can also Shift-click to add or remove items. Escape cancels an active box. Use **Group** to keep the selection together after saving. Select a member to move the group. **Ungroup** keeps the items selected for your next edit. A temporary selection alone is not saved.

| Action | Mac | Windows |
| --- | --- | --- |
| Group or ungroup | Command-G or Command-Shift-G | Ctrl-G or Ctrl-Shift-G |
| Copy or paste | Command-C or Command-V | Ctrl-C or Ctrl-V |
| Duplicate | Command-D | Ctrl-D |
| Paste style and motion | Command-Shift-V | Ctrl-Shift-V |

The editor keeps a private clipboard in the current tab. Use the inspector menu when a browser reserves a shortcut. Copies of editable text and links appear at the end of the destination section and can be moved independently. A copied group stays grouped. **Remove copies** deletes only those copies. Use **Undo** to reverse a change. Pasting style and motion uses the first selected item and leaves the destination’s position, content and link intact.

Photos keep their own framing controls. Media, interactive controls, protected records and decorative wrappers cannot be duplicated as text. A box around a wrapper and its contents selects the contents so movement is applied once. Use **Elements** to choose the whole wrapper.

## Frame a photo

Select a page photo, including any of the three Home pillar cards. **Photo framing** shows the file already on the page. Drag the point to choose what stays in frame or enter X and Y percentages. The outline shows the visible crop. **Zoom** in to create space to pan when the entire photo fits. Use arrow keys or Enter to center the point. The original file stays intact. Open **Change photo** or **Image library** only when you want to replace it.

A phone can have a different focus from a desktop. **Use desktop**, **Use tablet** or **Reset framing** removes the override for that size. Replacing the picture clears all of its old focal points. **Undo** restores both the picture and its framing.

## Place things precisely

1. Click a heading, text, button or bubble, or choose it in **Elements**.
2. After selecting a text element, press Enter to edit it or use the arrow keys to move it. Hold Shift for ten pixels. Escape leaves the selection or cancels an active drag. Drag the handle to move. Pink guides snap visible edges and centers to nearby elements in the same section or the containing layout. **Snap** starts on; hold **Alt** to bypass it. **Grid snap** adds a 4, 8, 16, 24 or 32 pixel grid as a fallback.
3. **Distances** shows dimensions and nearest horizontal/vertical empty gaps while moving or resizing. Overlapping or diagonal objects are not reported as empty space.
4. In **Align & space**, select the containing layout, entire section, selection bounds or another element as reference. Choose Left, Center, Right, Top, Middle or Bottom.
5. Expand **Arrange several elements** to include others in this section. Distribute requires three items and keeps the outer two fixed. Exact gaps require two items and keep the first fixed. Each action is one Undo step. Match width/height uses a chosen element as reference.
6. **Size & position** accepts numeric offsets, dimensions, text size, rotation, opacity, corner radius and layer. Arrow keys on the Move handle nudge one pixel; Shift nudges ten. Corner handles resize; Escape cancels.

Measurements use CSS pixels inside the preview, independent of display zoom. Optional CSS mm/cm are conversions (96px = 25.4 CSS mm), not a physical ruler on a screen. See [W3C absolute lengths](https://www.w3.org/TR/css-values-4/#absolute-lengths). Geometry uses visible bounding rectangles. Rotated-resize snapping is disabled because rotated edges are not axis-aligned; alignment commands can align rotated items' visible bounds.

Choose Desktop, Tablet, Mobile or a named device preset. Desktop is the base; tablet/mobile inherit until overridden. Layout changes apply to the active breakpoint; wording is shared. Viewport simulations are not proof of real-device behavior.

## Recover and manage hosted work

- **Undo** and **Redo** apply to the current editing session. Command-Z or Ctrl-Z works outside text inputs. Add Shift to redo. A text input keeps its normal editing shortcuts.
- For a built-in page without a publication, **Restore original template** brings the original layout back into the draft. Confirm and review it, or choose **Undo**. The option stays hidden on custom and archived pages. See [first draft recovery](../docs/handoffs/2026-12-03-first-draft-recovery.md).
- Use **Restore** to return to an available saved or published version, or choose an earlier entry in **Version history**. Review the result in the draft. Save it before publishing. If another person saved first, copy any unsaved edits before reloading the latest version. If a save response was interrupted, check the server version before repeating the action.
- **Manage pages** creates, duplicates, renames and archives pages. Page names, addresses and archive state take effect for visitors after publishing. Home stays available. Use **Restore page to draft** to bring back an archived page. Publish when it should be visible again.
- A page supports registered content and sections. Edit menus in website settings. Evidence, reporting totals, consent and transaction processing have their own workflows. See the [coverage map](../docs/handoffs/2026-12-03-editor-framing.md) for individual pages.

## Session-only demo

A local build without the hosted editor uses **Publish (demo)**. Reloading clears the session, including saved drafts. Export a backup before closing it. The following controls are specific to that demo.

- **Navigation** opens shared website settings. Its own Undo/Redo and saved/published restore cover name, menu, header button and footer together. Keyboard undo outside inputs in that panel targets settings.
- **Backup & restore drafts** downloads/imports JSON. Import does not publish. Restore deleted pages before including them in a backup.

### Demo pages and navigation

**Manage pages** creates a blank page, duplicates a page, renames it, changes its address and archives it. Check **Also add to navigation draft** while creating a page, or use **Add page to navigation** afterward. Existing published addresses remain aliases after a rename.

Custom pages move to **Deleted pages** and can be restored as private drafts, including their versions. Published custom pages must first be archived and that archive published. If an old address has been reused, restore to another valid address. Only explicit **Delete forever** removes the recovery copy. Built-in pages can be archived except Home; they cannot be permanently deleted. Limits are 40 active and 40 deleted pages.

In **Navigation**, choose a website page, rename its label, move it up/down or remove it. Custom HTTPS links are supported. Main navigation and footer each allow ten links. Publish new pages before their menu links; settings publication rejects missing/unpublished/archived destinations. Larger or long-label menus use the compact Menu control.

## Check a website photo’s permissions

On the connected site, open **Admin → Image consent**. Search by photo name, source or permission reference. Choose **Refresh photos** to see another editor’s latest uploads. Open **Source and permission history** to see the original evidence. A staff confirmation alone cannot approve a new upload. Only enter an internal file ID in the private reference box. The credit and location can appear publicly. Photos showing identifiable people require separate review. The standalone demo has fictional records.
