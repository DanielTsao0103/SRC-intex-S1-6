# Withdrawing website image consent

## Scope for review

The [hosted editor](2026-12-03-hosted-page-publishing.md) uses the database view `safe_public_content` to decide whether to serve a published page. This change connects the staff Image consent screen to existing personal grants linked through `media_consent`. Only an Admin can list these records or withdraw a grant. This follows [CONS01](../prd-readable.md#story-and-photo-consent) and the [database table guide](../../ops/database/table-guide.md). It adds no migration, permission, capture or publication authority.

Three workflows remain separate.

- Personal grants attached to non-field media appear here. A grant may cover several images. Check the subject, giver, relationship when relevant, date, scope, reference and linked images before confirming. A recorded grant alone does not establish that an image may be published.
- A grant tied to a field revision or a field attachment stays in the [field workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28). This screen cannot release or withdraw it. The field feature flags and account mappings remain unchanged.
- The licensed library uses `editor_library_image`, a separate operator-managed list. The application role can read that list. It has no update grant. This feature does not map any existing website photo to a person, assign a license or alter the library.

If no qualifying grants exist, the hosted page shows an empty state. The standalone demo still uses fictional records. Synthetic test data is confined to the disposable integration database.

## Admin workflow

1. Open **Image consent**, review the grant and linked images, and verify the withdrawal request with the responsible staff member.
2. Select **Withdraw consent**. Cancel leaves the record as it was. **Confirm withdrawal** is final. The service checks the Admin session, requested grant reference and workflow eligibility in a transaction shared with audit logging.
3. Refresh the page. A second Admin can see the withdrawal date and the staff member recorded for this action. Repeating a confirmation preserves the first actor and date. No one can restore the original grant through the editor.
4. Verify public access separately. The linked revision drops out of `safe_public_content`. The hosted editor already prevents ordinary draft or publish operations from stripping protected media links. A later publication event cannot restore the withdrawn grant.

## Evidence and remaining work

**Verified locally.** The restricted PostgreSQL integration fixture created two fictional grants, approved synthetic evidence, metadata for a fictional image and a previously public page depending on that image. No real image bytes were used. The test confirmed that the field-linked grant stayed outside the list and remained active, repeats produced one withdrawal audit, both draft restore and publish were rejected on the linked page, and even a later publication event for the same historical revision returned no public row. The original private link remained.

On local HTTPS, Chromium opened the eligible page as a visitor. An Admin canceled first and the page remained available. After confirmation, an independent Admin saw the same actor and timestamp, Editor and Viewer sessions could not access the grant, and both a refreshed visitor and a new visitor lost the page. A direct SQL read counted one withdrawn grant, one audit and zero eligible page revisions.

**Release limits.** The website returns API data with `Cache-Control: no-store`. The tests cover subsequent reads through this service. They do not recall an already displayed page, erase downloads, purge an external cache, delete stored images or prove that a separate object URL is private. The media custodian must verify storage, access and cache controls separately before treating CONS01 as complete. No real withdrawal, release, public file change or deployment was performed. The team should repeat acceptance in a controlled environment with a disposable grant, never a real person’s consent for testing.

## Linked page copies

The combined editor and consent check used an exhibit with one fictional media link. Before the fix, **Duplicate page** saved the copy without that link. Withdrawal hid the original while the copied exhibit text remained available to a visitor. The fixture contains no image bytes.

Pages with media or field references anywhere in their revision history now show **Read only**. The hosted editor disables editing, restoration, duplication and publication for these pages. For an ordinary saved source, the first save of a duplicate includes the source identifier and version. The server checks the source again inside the creation transaction. Copies of unsaved copies retain the same source until saved.

**Verified locally.** Six PostgreSQL checks passed, including stale source rejection, clean copy publication and linked copy rejection before and after withdrawal. Local Chrome verified the read-only controls, independent visitor readback of a clean copy and removal of the linked page after withdrawal. SQL retained the original link with zero eligible public rows and no detached duplicate. Previously detached copies and manually retyped material need independent review.
