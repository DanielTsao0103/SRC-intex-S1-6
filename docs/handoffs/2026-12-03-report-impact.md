# Public map and program totals

Daniel Tsao · December 3, 2026 · [Trello 54](https://trello.com/c/HgSxLqlB) · [Client brief](../sources/2026-12-01/brief.txt)

## What changes

Home, Impact, Education, Basic Needs, Job Creation and Businesses read current field results. About, Businesses, Impact and the relevant pillars read the dated program history. November's published figures use different units, including stations, loans and people. They stay in history. Public gift and inquiry tickers already have their own publication rules. Country statistics, dates, contact details and planned pilot durations are editorial facts.

The database groups all current releases by public province before the 100-detail limit. The map uses approximate label positions. Only the province and reviewed public material leave the server. Every released people-served report adds its count once. Repeat help may count again. Business headcounts use each business's latest released month. Visible pages refresh every 30 seconds and when the visitor returns.

## Installation order

1. The database owner reviews [migration 107](../../ops/database/migrations/107_public_impact.sql) and follows the [owner procedure](../../ops/database/README.md) for the private database. Verify the recovery snapshot and migration ledger first. Apply the generated installer and runtime grants before merging the app. Run the catalog and grant checks. The new tables and view are read-only for the runtime.
2. To populate the empty preview, run [impact-examples.sql](../../ops/database/impact-examples.sql) in the same authorized operator session. This separate, transactional import generates counts once for 12 fictional reports. Repeating it preserves the original values. It creates zero staff, field review, donor or financial records. Only requests with `preview=1` can show examples. The first public field release with a province retires the examples across all pages, including after a withdrawal.
3. After review and deployment, check readiness and compare `/api/v1/public/field/results?preview=1` with `/api/v1/public/field/program-figures?preview=1` and the query below. Confirm the sample label on a signed-out phone and desktop. Use a designated test environment to exercise a new report through independent review, release and withdrawal.
4. For rollback, restore the previous app version. The additive migration can stay installed. The owner can disable examples by removing only rows 1–12 from `src_course.public_impact_example` after checking the rows. Preserve the migration ledger, history and operational releases.

```sql
SELECT sample, province_code, count(*) AS reports, sum(service_count) AS services
FROM src_course.public_impact_report
GROUP BY sample, province_code ORDER BY province_code;
```

## Verified locally

PostgreSQL 16 passed a fresh install and upgrade from 106. Catalog verification returned 41 migrations, 127 tables, 773 columns, 232 foreign keys and 28 views. The backend suite passed 37 checks, including approval, withdrawal, repeat sync and an older location with a released zero beyond the 100-detail window. The frontend suite, hosted builds and Chrome recovery checks passed.

Importing twice yielded 12 examples in 10 locations, 430 services and 11 employees on this run. Chrome matched the database across Home, Impact, all three pillars and Businesses. Selection and reset worked at 320, 390 and 1280 pixels. In a separate test database, an open map changed from 16 to 25 services and gained a second province after publication. Both areas remained in the aggregate with 112 reports and 100 visible details. Installing the examples there left only the 112 released rows in the public view.

## Accountability layout

**Daniel’s correction, December 3.** [Ivy’s December 2 dashboard](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/4fd5ed278d49e036259567c7fae3c1ebd8ea1a36) landed at 4:07 p.m. Mountain time, followed by [sample labels](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/4a6b9324ea2640b46c8dc02433fd3dfe237eca05) at 4:11. Local commit `88b9bc0` restores her navy introduction, blue band with five headline cards, four funding steps and map dashboard. The shared navigation stays current. The water card combines the station and service figures only when their source and month agree.

**Implementation choice.** Use program and report type for the checkboxes and pills. The release data has no project status. Orange bubbles indicate multiple programs in a province. Bars and circles show service counts, or report counts for views without service measurements. Detail rows open reviewed summaries and available photos. The API and dashboard should ship together after the owner install above. This layout requires no further schema change.

**Verified locally.** Built Ivy’s commit separately and compared the two rendered pages. The connected build passed type checking, both PostgreSQL field workflow tests and the public recovery browser checks. Chrome at 320, 390 and 1440 CSS pixels showed all five cards and four steps without horizontal page overflow. The 12 examples matched all four dashboard totals. Checked keyboard province filtering and reset, program combinations, business and empty results, and report selection. A separate database returned 112 published test reports and 126 services in two provinces. The table showed 100 reports and filtering Malaita returned the older report with nine services. These were viewport simulations.

## Pending

The live public endpoint returned zero reports at the start. The AWS connection confirmed private RDS availability. The owner SQL session, production migration, sample import, app deployment and hosted comparison remain pending.

**Unsynced Trello update.** Move [Daniel’s card](https://trello.com/c/HgSxLqlB) to In progress. Automatic approval review blocked the move. Suggested note follows.

> Dec 3. I tested 12 labeled sample reports in 10 locations locally. A new published report updated the map and raised the total from 16 to 25. The map still covers older reports after the list reaches 100. Next, the database owner needs to install migration 107 and the sample rows. Then we can deploy and check the live site.
