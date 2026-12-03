# Inquiry source pages

**Verified locally on December 3.** An Admin published a shared inquiry button and an outreach page using the hosted build over local HTTPS. In separate Chrome sessions, visitors submitted from About and the new page. Before the fix, the form had the correct source but PostgreSQL stored **Direct entry** for both. The server recognized only seven fixed routes.

## Decision for review

Check each new submission’s source against the same eligible addresses used for public navigation, including visible built-in pages and published aliases. Mentorship keeps its separate public route. A direct visit, draft, withdrawn page, archived page or unknown address still resolves to **Direct entry**. The validated path describes the submitted navigation context. It cannot establish how a person originally reached the site. No historical records are rewritten.

A receipt uses the submitted path when identifying an exact retry. It does not depend on the current publication state. The previous receipt format remains readable, including older submissions that mapped an otherwise valid path to direct entry. Rolling back to an older application version would leave it unable to interpret newer receipt fingerprints, so check the inbox before attempting another submission after a rollback.

## Checks

1. In **Website settings**, publish a header button pointing to `#/inquiry?type=other`. Create and publish an unlisted **Synthetic outreach** page. Use only a disposable test environment.
2. In separate visitor sessions, select that button from About and the outreach page. Complete each inquiry with fictional names and reserved example addresses.
3. Check **Source** on each original inquiry and compare with `inquiry_revision.source_page`. The local browser and PostgreSQL checks now agree on `#/about` and `#/synthetic-outreach`.
4. The integration check also covers a private draft, renaming with an alias, archival, old and new retries, and changing the submitted source on a reused request key. All 12 database feature checks passed with the restricted runtime login.

This addresses the [inquiry intake requirements](../prd-readable.md#get-involved-and-inquiry) alongside the [CRM workflow](2026-12-02-work-with-us-crud.md). Hosted verification remains open.
