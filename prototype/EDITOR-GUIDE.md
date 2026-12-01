# Website editor: alignment and recovery

Open `#/admin/content`. The editor fills the tab; Pages, Canvas and Inspector switch panels on a narrow screen. Draft changes remain separate from the public demo until Save draft and Publish (demo).

## Place things precisely

1. Click a heading, text, button or bubble, or choose it in **Elements**.
2. Drag to move. Pink guides snap visible edges and centers to nearby elements in the same section or the containing layout. **Snap** starts on; hold **Alt** to bypass it. **Grid snap** adds a 4, 8, 16, 24 or 32 pixel grid as a fallback.
3. **Distances** shows dimensions and nearest horizontal/vertical empty gaps. Overlapping or diagonal objects are not reported as empty space.
4. In **Align & space**, select the containing layout, entire section, selection bounds or another element as reference. Choose Left, Center, Right, Top, Middle or Bottom.
5. Expand **Arrange several elements** to include others in this section. Distribute requires three items and keeps the outer two fixed. Exact gaps require two items and keep the first fixed. Each action is one Undo step. Match width/height uses a chosen element as reference.
6. **Size & position** accepts numeric offsets, dimensions, text size, rotation, opacity, corner radius and layer. Arrow keys on the Move handle nudge one pixel; Shift nudges ten. Corner handles resize; Escape cancels.

Measurements use CSS pixels inside the preview, independent of display zoom. Optional CSS mm/cm are conversions (96px = 25.4 CSS mm), not a physical ruler on a screen. See [W3C absolute lengths](https://www.w3.org/TR/css-values-4/#absolute-lengths). Geometry uses visible bounding rectangles. Rotated-resize snapping is disabled because rotated edges are not axis-aligned; alignment commands can align rotated items' visible bounds.

Choose Desktop, Tablet, Mobile or a named device preset. Desktop is the base; tablet/mobile inherit until overridden. Layout changes apply to the active breakpoint; wording is shared. Viewport simulations are not proof of real-device behavior.

## Undo and restore

- **Undo / Redo** reverse page changes. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z work in the workspace and editing canvas. Text fields retain native text undo.
- **Restore** in the toolbar offers the saved draft or published version. Confirming changes only the draft; the restore itself can be undone.
- **Version history** restores saved revisions to the draft.
- **Navigation** opens shared website settings. Its own Undo/Redo and saved/published restore cover name, menu, header button and footer together. Keyboard undo outside inputs in that panel targets settings.
- **Backup & restore drafts** downloads/imports JSON. Import does not publish. Restore deleted pages before including them in a backup.

## Pages and navigation

**Manage pages** creates a blank page, duplicates a page, renames it, changes its address and archives it. Check **Also add to navigation draft** while creating a page, or use **Add page to navigation** afterward. Existing published addresses remain aliases after a rename.

Custom pages move to **Deleted pages** and can be restored as private drafts, including their versions. Published custom pages must first be archived and that archive published. If an old address has been reused, restore to another valid address. Only explicit **Delete forever** removes the recovery copy. Built-in pages can be archived except Home; they cannot be permanently deleted. Limits are 40 active and 40 deleted pages.

In **Navigation**, choose a website page, rename its label, move it up/down or remove it. Custom HTTPS links are supported. Main navigation and footer each allow ten links. Publish new pages before their menu links; settings publication rejects missing/unpublished/archived destinations. Larger or long-label menus use the compact Menu control.

## Prototype limits

All changes, undo history and deleted pages exist only in this session. Reload or Reset clears them; download a backup first. No production authentication, durable database or server publication is added. Protected evidence, source labels and consent rules remain protected. The tool edits registered content and supported sections; it is not an arbitrary HTML/CSS or code editor.
