# Inquiry source pages

**Verified locally on December 3.** An Admin published a shared inquiry button and an outreach page using the hosted build over local HTTPS. In separate Chrome sessions, visitors submitted from About and the new page. Before the fix, the form had the correct source but PostgreSQL stored **Direct entry** for both. The server recognized only seven fixed routes.

## Decision for review

Check each new submission’s source against the same eligible addresses used for public navigation, including visible built-in pages and published aliases. Mentorship keeps its separate public route. A direct visit, draft, withdrawn page, archived page or unknown address still resolves to **Direct entry**. The validated path describes the submitted navigation context. It cannot establish how a person originally reached the site. No historical records are rewritten.

## Mixed-version receipts

**Superseding decision.** Keep the deployed receipt hash format. This replaces the proposed `v2:` fingerprint in `0b15768`, which the earlier application could not replay during a rollout or rollback. Only the stored source on first intake uses the current eligible public destinations.

The original seven route values retain their separate identities for receipt matching. Other sources still map to the same **Direct entry** value for that comparison alone. Reusing the same request key and otherwise identical content with a different source in that group returns the original receipt and leaves its original source untouched. A change to the form content or a different original source group still returns a conflict. New intentional submissions require a new request key.

## Checks

1. In **Website settings**, publish a header button pointing to `#/inquiry?type=other`. Create and publish an unlisted **Synthetic outreach** page. Use only a disposable test environment.
2. In separate visitor sessions, select that button from About and the outreach page. Complete each inquiry with fictional names and reserved example addresses.
3. Check **Source** on each original inquiry and compare with `inquiry_revision.source_page`. The local browser and PostgreSQL checks now agree on `#/about` and `#/synthetic-outreach`.
4. The integration check also covers a private draft, renaming with an alias, archival, old and new retries, and changing the submitted source on a reused request key. All 13 database feature checks and 24 frontend suites passed locally. The regression test checks the stored hash against the earlier format.
5. A separate local test ran both the `82e510c` and candidate inquiry routers against one disposable PostgreSQL instance. Five requests, including retries in both directions and a changed source in the same group, returned two distinct inquiry IDs. SQL confirmed exactly two original rows with their initial values, `Direct entry` and `#/about`.

This addresses the [inquiry intake requirements](../prd-readable.md#get-involved-and-inquiry) alongside the [CRM workflow](2026-12-02-work-with-us-crud.md). Hosted verification remains open.
