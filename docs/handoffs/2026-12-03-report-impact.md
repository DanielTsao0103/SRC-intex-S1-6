# Public map and program totals

Daniel Tsao · December 3, 2026 · [Trello 54](https://trello.com/c/HgSxLqlB) · [Client brief](../sources/2026-12-01/brief.txt)

## Homepage numbers release

**Verified result · December 4 UTC.** Daniel authorized [PR #126](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/126). All four PR checks passed. Main commit [c2383d3](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/c2383d3dfc84b7215c8bdf4a97ea563189b0cb3b) shipped in [run 47277867063](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47277867063) as `gh-c2383d3dfc84b7215c8bdf4a97ea563189b0cb3b-47277867063-1` to Elastic Beanstalk `intex-web` in us-west-1. No production migration, grant change, sample import or staff publication. The exact version passed Ready, Green, database and staff setup checks at 06:12:47 and 06:13:00 UTC.

**Live checks.** The [homepage](https://solomonriseandcare.1-06.is404.net/) matched the packaged HTML with inline JS and CSS. During rotation, a browser initially saw the earlier page. Two subsequent batches of six fresh requests each matched the new build. After reload, Chrome showed 977, 450+ and 110 above their matching captions, each dated November 2026. The [Admin editor](#website-numbers-in-admin) showed the same values in Automatic mode. Verified manual previews for the three Home rows and all three corresponding Impact rows. Changed the values in the preview only, checked the month, lower bound and enabled publish action, then canceled. The public website stayed on revision 1. In a disposable PostgreSQL fixture, published and restored both sets of three edits through Admin and verified an open visitor updated without reloading. The dated edits also appeared on Impact.

**Availability and recovery.** The project monitor recorded 1,222 successful requests out of 1,224, with no 502 responses. At 06:05:10 UTC one Home request and one readiness request timed out after eight seconds. Cause unknown. The previous healthy version was `gh-a989ab26506d22f4381e681662e024ea44f933fd-47274926421-1`. Check for subsequent deployments and any new manual publications before recovery. The older client omits manual figures. Preserve the publication history and verify both public and staff pages after recovery.

## Homepage figures

**Daniel request, December 3 Mountain time.** Put a number above each caption in the Home results section. The screenshot showed empty field counts in all three columns.

**Implementation choice for review.** A manual Home value takes priority. In Automatic mode, a released field count, including zero, takes priority over the corresponding dated Impact figure. Until that count exists, Home uses the published Impact figure, including any staff update to that measure. The caption, date and source change with it. The [November program records](../../ops/database/migrations/108_public_impact.sql) give these starting values.

| Home column | Dated Impact figure | November 2026 |
| --- | --- | ---: |
| Education | Students supported with school fees | 977 |
| Basic needs | People with safe water and sanitation | 450+ |
| Employment | Local employees | 110 |

The combined service total stays independent. No dated figure enters the report calculations. Missing or unavailable evidence is never converted to zero. Hosted pages use the public APIs. The offline preview shares the initial CMS import values.

**Verified locally.** Chrome showed each number above its caption at 320, 390, 1024 and 1440 CSS pixels. A second PostgreSQL fixture showed 116 education services, the dated 450+ water figure and 7 paid employees. The [browser check](../../prototype/verification/site-numbers-browser.py) tested manual publication and restoration, then simulated a released zero. A separate simulated query tested the CMS import and read path before migration 108. Hosted verification and physical phones remain open.

## Website numbers in Admin

**Live procedure · December 4 UTC.** This replaces the older Manage public totals procedure below. Open [Website numbers](https://solomonriseandcare.1-06.is404.net/#/admin/numbers) in the staff menu, KPI dashboard or Settings. Search by page, number or label. Select **Edit** to see where the number appears and compare the current and proposed values.

To update the currently displayed figures across Home and Impact, use **Impact & accountability**. Find **Children and youth in school through school fees**, **People with safe water and sanitation** or **Local employees**. Choose **Edit**, then **Manual**. Enter the approved value, month and source. For a lower bound like 450+, enter 450 and check **Show as a minimum**. Review the preview and select **Publish change**. Use **Homepage results** for education service counts, basic needs service counts or paid employees at reporting businesses. Those choices change the homepage measure and caption together.

- **Automatic** follows published reports. Home uses field releases and business headcounts. When one of the three columns has no released count, it shows a dated measure from Impact with its own caption. See [Homepage figures](#homepage-figures). The dashboard keeps the underlying KPI separate from the website value.
- **Manual** uses a separately approved number. Enter the amount and reporting month, select the minimum option for a lower bound, and record the approval reference. Choose **Publish change**. Each visitor sees the reporting month and staff attribution. Select **Automatic** and publish again to follow reports. Staff should correct field records through Field review. Map calculations always follow the released records.
- The 27 website facts each have a manual value. Some belong to the archived Solomon Islands page. Page-specific custom prose, historical dates, citations and step numbers stay with their authors. Gift and inquiry disclosure controls affect the existing aggregate feed. The public totals box was removed in `c3cec26`. Funding scenarios, private inbox counts and individual gifts stay out of the number selector.

The existing website policy revision holds the display selections. The private revision title records the source. An older facts-only client preserves selections. A concurrent publication prompts the second editor to review the latest website value with their draft still open. Visible pages refresh every 30 seconds and on return. No schema change is needed. To recover a figure, select Automatic or publish the corrected fact with its source.

**Verified locally with synthetic records.** PostgreSQL 16 passed 37 server and integration checks. The frontend passed type checking and 29 suites. [Browser check](../../prototype/verification/site-numbers-browser.py) covered a live Home refresh, Work With Us, Job Creation, a manual education figure and return to Automatic. A second fixture showed 116 education services on the dashboard, editor and Home. A dated 265+ reached Impact, About and Job Creation before restoration. Concurrent Admin sessions preserved both edits for review. Editor and Viewer had no publishing controls.

Chrome exercised ten admin destinations at 320, 390 and 1366 CSS pixels. The password fixture lacked a linked field queue. The [connected Field review test](../../prototype/verification/field-review-feedback.py) separately passed with synthetic responses at 320, 390 and 1280 pixels. Axe reported zero violations in 13 tested states. Mobile Lighthouse accessibility snapshots scored 100 on staff home, KPIs, Website numbers and the edit dialog. Physical-device, hosted staff and human usability checks remain open.

## What changes

Home, Impact, Education, Basic Needs, Job Creation and Businesses read current field results. About, Businesses, Impact and the relevant pillars read the dated program history. November's published figures use different units, including stations, loans and people. They stay in history. Public gift and inquiry tickers already have their own publication rules. Country statistics, dates, contact details and planned pilot durations are editorial facts.

The database groups all current releases by public province before the 100-detail limit. The map uses approximate label positions. Only the province and reviewed public material leave the server. Every released people-served report adds its count once. Repeat help may count again. Business headcounts use each business's latest released month. Visible pages refresh every 30 seconds and when the visitor returns.

## Current RDS release

**Confirmed by Daniel on December 3.** Deploy on the current RDS schema. This supersedes the earlier installation prerequisite below. No production DDL, grants, sample import or invented field results. Migration 107 and the example import remain optional owner operations. The connected app also supports databases where the owner has installed 107.

**Earlier Admin procedure, superseded by [Website numbers in Admin](#website-numbers-in-admin).** In KPI dashboard, expand Manage public totals. Under Website numbers, check the current fields, change the verified facts, enter the source or approval reference and choose Publish website numbers. Reload current values before reapplying an edit after a version conflict. To correct a publication, publish a new verified revision. The gift threshold changes website guidance only. Zeffy manages its own form.

| Source | Where the numbers change | Public behavior |
| --- | --- | --- |
| Existing PostgreSQL content tables | Admin publication at `@policy/website-numbers` | 27 fields for country statistics, employment context, founding and family facts, planned pilot length, volunteer ages, phones, postal box and donor guidance. Open pages poll every 30 seconds and refresh when visible. |
| Approved dated evidence | November 2026 SR&C measures retained in the published policy on the existing schema, or owner-managed program history after 107 | The five headline cards show six measures with the original month and source. Ordinary settings edits cannot change those figures. |
| Field and business records | Review and explicitly publish, supersede or withdraw a report | Public counts, province bubbles, bars and details use current releases. Service totals count repeat help. Latest business headcounts use their reporting month. No release gives an empty state. |
| Finance and inquiries | Existing verified ledger and staff publication controls | The staff KPI snapshot is independent of public site settings. |

**Scope.** Screen order, form constraints, media timing, curriculum and legal names, citation years, historical events and login instructions retain their actual meanings. Editor-authored custom prose remains owned by its published page. Archived content stays archived. Layout-only previews remain labeled. The original site copy is the fallback for editorial facts on initial load. After a successful read, failed refreshes retain the last good facts and display a warning. Operational results have no fallback to fictional counts.

**Technical handoff.** The server imports existing website facts once in a transaction under the restricted app role. A unique policy slug prevents two rolling servers from duplicating the record. The import author is a disabled attribution record with no login, credentials or assigned permissions. Later publications use the authenticated Admin, source and version number. The page editor cannot replace this record or publish unrelated drafts through it. Read through `safe_public_content`. Reverting the app leaves the published content and all revisions intact.

**Local verification.** 31 PostgreSQL tests and 29 frontend suites passed before the last Field integration. After integrating PR #105, the hosted build and Field integration tests passed against the pre-107 schema, including approval, corrections, withdrawal, separate observation dates and public photo descriptions. The [browser test](../../prototype/verification/site-numbers-browser.py) used separate staff fixture and hosted visitor builds over one disposable pre-107 database. An Admin published 9,123 annual job entrants, the open Home tab refreshed without navigation, Work With Us and Job Creation matched, then the test restored 9,000. No production test edit.

## Verified AWS release

**Daniel Tsao · Codex · 2026-12-04T02:55:48Z.** [PR #109](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/109) merged as [`e9960bf`](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/e9960bfa8a3368ddba7e9f902435b070d74f06c2). Ivy’s [four additional funds, reporting and governance cards](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/8a7cf1a47af9e2603fc900bfbb4ac4107a431fa2) appear alongside her dated results and four funding steps. The [AWS workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47254001759) passed all five jobs. Elastic Beanstalk `intex-web` in us-west-1 reported Ready and Green on `gh-e9960bfa8a3368ddba7e9f902435b070d74f06c2-47254001759-1`. The app initialized the publication through the existing PostgreSQL content tables. No production schema migration, grant change or sample import.

**Hosted verification.** Checked [Accountability](https://solomonriseandcare.1-06.is404.net/#/impact), readiness, website facts, history, program totals and province queries without sending a form or editing public data. Chrome at 1440 and 390 CSS pixels passed 11 routes each. The open mobile tab refetched facts and field results after 30 seconds without navigation. Publication 1 returned 27 facts and six dated measures. The five cards, four steps and four governance boxes rendered. The live map showed zero public reports, no sample rows and no measured service or employee totals. Repeat visits can count toward the total number of times people received help. The write and restore test above used a disposable database. The homepage, readiness and published page sampler passed 765 of 765 requests. While old and new instances overlapped, the two new API routes intermittently returned 404. Two of 40 mobile checks saw this on website numbers. After rotation, both routes returned 200 consistently and all 12 repeat mobile checks passed. The temporary single-instance health warning cleared. The deployment workflow confirmed Green, database readiness and staff setup twice.

**Rollback.** The preceding Beanstalk version was `gh-0c4b2f2cdf19cc0265e7dca69b5ea224ab8afb1d-47253114303-1`. If rollback is needed, check it still respects publication and withdrawal rules, redeploy the prior application package and recheck readiness, public content and protected staff entry. Keep PostgreSQL revisions intact. For an incorrect fact, publish a sourced correction in the dashboard.

**Follow-up.** Staff can publish reviewed field reports normally. Daniel’s [Trello card](https://trello.com/c/HgSxLqlB) remains unsynced after the earlier automatic approval rejection. The prior suggestion below to require migration 107 and samples is superseded by the current RDS decision.

## Optional owner installation order

The production photo register already occupies migration 107. The optional Impact SQL from the earlier draft retains its original contents at 108. Confirm the production ledger matches through the photo register before any separately approved installation.

1. The database owner reviews [migration 108](../../ops/database/migrations/108_public_impact.sql) and follows the [owner procedure](../../ops/database/README.md) for the private database. Verify the recovery snapshot and migration ledger first. Apply the generated installer and runtime grants before enabling the optional examples. Run the catalog and grant checks. The new tables and view are read-only for the runtime.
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

## Prior local handoff before the current RDS decision

The live public endpoint returned zero reports at the start. The AWS connection confirmed private RDS availability. The owner SQL session, production migration, sample import, app deployment and hosted comparison remain pending.

**Unsynced Trello update.** Move [Daniel’s card](https://trello.com/c/HgSxLqlB) to In progress. Automatic approval review blocked the move. Suggested note follows.

> Dec 3. I tested 12 labeled sample reports in 10 locations locally. A new published report updated the map and raised the total from 16 to 25. The map still covers older reports after the list reaches 100. Next, the database owner needs to install migration 107 and the sample rows. Then we can deploy and check the live site.
