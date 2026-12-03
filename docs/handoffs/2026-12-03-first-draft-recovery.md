# Website editor recovery before first publication

December 3, 2026 · Admin and Editor workflows · [Website editor card](https://trello.com/c/Wc1jjmpm)

**Original client requirement.** [CMS01 in the project requirements](../prd-readable.md) requires private drafts, explicit publication and revision history. Daniel asked for direct editing and reliable recovery.

**Verified regression.** On the local package built from `656771d`, saving the first Home edit and reloading left both recovery buttons and Undo unavailable. The sole version already contained the edit. A custom page also said “Saved privately” after publication and reload.

**Decision.** Use the original built-in document already loaded by the hosted editor when no publication exists. Staff can select **Restore → Restore original template**, review the prompt and choose **Restore draft**. This replaces the entire working draft, including page settings, without writing to the server. Cancel keeps all edits. Undo reverses a confirmed restore. The save and publication steps stay separate. Existing photo review and protected-content rules still apply.

Custom pages, archived templates and drafts marked for archiving cannot use this fallback. Pages with a saved publication keep that revision as their recovery source. Publishing an archive records an archived version. The toolbar and history now distinguish that state from published and privately saved changes, including after reload.

**Local verification.** Use the disposable HTTPS and PostgreSQL fixture specified by `prototype/verification/hosted-editor-canvas.py`. Run that script against fresh Home data, then `hosted-editor-browser.py` and `hosted-editor-receipts.py` with separate clean fixtures. The tests cover recovery without writes, keyboard focus, Undo, independent visitor readback, private drafts, publication, archive, reload and lost replies. These tests publish synthetic content locally. Never point them at the hosted site.

The staged package passed 16 release checks. The canvas workflow passed with synthetic Admin and Editor accounts. Chromium and WebKit both passed template recovery at 320, 390, 844 and 1280 pixels. These checks used browser viewports and disposable data. The AWS release and hosted verification are separate.

No migration, API contract, public design or staff permission changes. Rollback is a frontend redeploy of the preceding compatible build. Saved drafts and publication pointers stay in PostgreSQL.
