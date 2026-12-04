# Staff form save actions

**Confirmed decision, Daniel, December 3 Mountain time.** Replace the per-field Update buttons on inquiry detail with one blue Save changes button at the bottom. Make Archive red and apply the action hierarchy to related staff pages. This refines CRM01/CRM02/CRM04 presentation; it does not change reply approval or send permissions.

## Result

The connected inquiry form submits pending status, owner, outside-response confirmation, note and new contact together. Empty optional inputs do not block other changes. The API validates the complete change, locks the inquiry, applies all changes in one transaction and rolls back the entire form on failure. Retries retain a receipt key and cannot duplicate the note or contact. Explicit owner and status choices take precedence over automatic note claiming. Existing stale-version checks, Editor ownership scope, staff authentication, audit history and archive confirmation remain active.

Archive inquiry and contact, employee Disable, startup deletion and website page archive/delete use red outlined buttons. Restore, Enable and Cancel keep secondary styling. Ordinary form saves keep blue primary styling; public donation inclusion now follows that rule. AI review and sending remain separate explicit actions.

## Verification

- TypeScript passed and all 30 existing frontend verification suites passed again after the final page-delete style adjustment.
- A fresh disposable PostgreSQL 18 install passed all 13 CRUD tests, including whole-form persistence, invalid-contact validation, invalid-owner rollback, Viewer denial, stale writes, identical retry, changed-payload rejection and explicit unassignment with a note.
- Chromium at 1280 and 320 CSS pixels saved all five categories, retained every field after simulated HTTP 503, reused the exact request and retry key, confirmed one note and one contact via the API and displayed persisted text after reload. Archive text was red and neither viewport overflowed horizontally. Screenshots and local runner evidence are in `/tmp/staff-form-qa/`. The synthetic-login build's reload is read-only; production MFA is unchanged.
- [PR #118](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/118) merged as `c6fa1f6` and is deployed. The authenticated live synthetic timing-test inquiry retained a combined status/owner save after reload, then was restored to New/Unassigned and reloaded again. Archive rendered red; no archive or outgoing email occurred. No schema migration. [Exact release receipt and remaining KPI browser dependency](2026-12-03-admin-professional-review.md#release-receipt).

## Trello sync pending

Matching staff inbox card: https://trello.com/c/ZZreFJ2y . Current ownership was not read: automatic approval review rejected access to the signed-in private card as outside the explicit coding request. No board change was made. Recheck Daniel's ownership before applying this exact pending update:

> Dec 3: The staff inquiry form now has one blue Save changes button for status, owner, reply confirmation, note and a new contact. Archive is red. The same red treatment applies to staff Disable and page/startup deletion. Local desktop, phone and PostgreSQL checks passed, including rollback and duplicate-free retries. Next: review and deploy the change, then verify it on the live staff site. Keep the card In progress until those checks are complete.

[Status](../status.md) · [Decision](../decisions.md) · [Work log](../ai-work-log.md)
