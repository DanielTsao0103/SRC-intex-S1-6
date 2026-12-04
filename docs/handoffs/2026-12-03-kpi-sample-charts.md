# Database-backed KPI sample charts

**Confirmed decision from Daniel, December 3 Mountain time.** Populate the KPI page with dummy data so the team has charts to inspect. Show actual and projected funding as a line chart, estimated net burn as a dollar amount, and estimated runway as months. Remove the fields for typing estimates. This supersedes the editable in-memory financial scenarios on this page.

## Implementation

The Admin KPI page reads `/api/v1/metrics/kpi-sample`. The existing PostgreSQL CMS tables hold one private, unpublished `@staff/kpi-sample-v1` policy document. Startup inserts it only when absent and preserves it on later starts. Its disabled system author has no staff login or access role. No new schema, migration or runtime grant is needed. A new request reads the latest stored revision, so changes to the stored dataset appear without rebuilding the browser.

The dashboard clearly says Sample data. Its inquiry cards, status bars and donut use the saved sample summary; they have no links to unrelated actual inbox records. Staff overview and the operational inbox still use actual inquiries. The financial plot compares actual and projected monthly figures over the same six months. It has independent lines, responsive axes, keyboard month selection, selected-month amounts and a data table. The retired zero-only funding/impact preview and manual estimate controls are removed from the KPI page. Existing public-total publishing controls stay collapsed and continue using their existing real-data endpoints.

The seeded USD funding pairs, earliest to latest, are 7,200/8,000; 8,600/8,500; 7,900/9,200; 10,400/10,000; 11,200/11,800; and 12,800/13,500. Monthly costs 16,800 minus reliable income 9,800 gives net burn 7,000. Unrestricted cash 42,000 divided by 7,000 gives six months of runway. Sample inquiry statuses are 42 New, 38 Contacted, 31 In conversation, 24 Partner/Donor and 15 Closed; 150 total. New inquiry types are 24 donors/funders, 12 volunteers/mentors and 6 other. Nine replies are overdue.

These are fictional demonstration figures, not real receipts, people or outcomes. No dummy inquiry, donation, expense or public result is inserted. The existing live financial and public-total APIs are unchanged. Failed sample reads show unavailable with retry rather than fabricated values.

## Verification and limits

- TypeScript and all 31 frontend suites passed again after the final responsive chart and static sample-row changes.
- A fresh disposable PostgreSQL 18 database passed all 13 CRUD checks. The new check verifies anonymous/Editor/Viewer rejection, Admin reads, idempotent seeding, exactly one unpublished version, no operational inquiry/donation/expense count changes, and a new stored revision returned by a later API read. Running initialization again preserved the changed stored figure.
- Chromium at 1440, 390 and 320 CSS pixels verified populated charts, differing line paths, $7,000 burn, six months, keyboard month selection and the six-row data table. A simulated 503 displayed no financial figures; retry restored the database snapshot. The final pass verified a readable phone plot height of at least 180 CSS pixels. Screenshots and logs are in `/tmp/kpi-sample-qa/`.
- The browser fixture uses the repository's synthetic login setting; production authentication and MFA are unchanged. These are viewport simulations, not physical-device or full WCAG acceptance.

Branch `daniel/kpi-sample-charts`, based on current main `a989ab2`, commit `5101510`, pushed in [PR #125](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/125). Merged as `3737687` and deployed; the containing release and current live-check limitation are recorded in the [professional review release receipt](2026-12-03-admin-professional-review.md#release-receipt). NordVPN blocks the sample API in the connected Chrome profile, so authenticated live chart-value verification remains pending Daniel’s review of that browser warning. The sample is initialized on deployment using existing application privileges. To retire the demonstration later, switch the Admin dashboard to an approved live dataset and archive the private sample document; never move it into the real ledger.

## Pending Trello update

The earlier automatic approval review rejected private Trello card access as outside the explicit coding request. No retry or board change was made, and current ownership remains unchecked. Recheck Daniel's ownership of the existing KPI dashboard card before applying this update:

> Dec 3: The KPI page now reads a separate sample dataset from PostgreSQL. Inquiry charts are populated. Actual and projected funding share a line chart. Net burn is a dollar total and runway is shown in months. Manual estimate fields are removed. Local database and phone/desktop checks passed. Next: review, deploy and verify the live dashboard. Keep the card In progress until those checks pass.

[Current status](../status.md) · [Decision](../decisions.md) · [Work log](../ai-work-log.md)
