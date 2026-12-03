# SR&C live backend audit

**Latest follow-up.** The [five-round hosted QA handoff](2026-12-03-five-round-hosted-qa.md) records the subsequent staff, field, publishing and inquiry releases through `1036c8f`. The entries below preserve what was observed on each earlier version.

## Hosted field training verified

On December 2, 2026, Mountain time, the course site deployed `c83a4e5` from [PR #36](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/36). Elastic Beanstalk reported Ready and Green, and RDS was available. The deployment verified the running version, database readiness and staff setup. The previous application version was `9f3fbf5`. [Release run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47039241534)

An Admin paired two dedicated training Editors and verified account recovery by resetting each password. The recorder queued one synthetic Education visit, reloaded, sent it and received revision 1. The saved revision appeared again after reload. The recorder had read-only review access. A separate reviewer approved the visit privately. Both accounts independently reloaded the same decision and reason. The Admin then disabled both accounts and verified that the pairing remained available for reuse. [Access and recovery guide](field-training-access.md)

The six previously archived test inquiries survived deployment, including the Contacted status on the donor inquiry. This verification covers private text visits in the training project. General field operations and media delivery still require separate acceptance. The [inquiry follow-up](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/32), [website publishing](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/33), [staff overview](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/34) and [consent changes](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/35) were in review at this release.

## Hosted release follow-up

The December 2 audit below describes build `76482e6`. The team subsequently released the [field recorder patch](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30) and the [inquiry integration](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31). The combined GitHub tree matched a separate merge of the two reviewed revisions. Each deployment passed PostgreSQL tests, packaging, and checks for the active application version, database readiness and staff setup. Both releases used the existing schema.

| Release on intex-web | AWS version | Deployment |
| --- | --- | --- |
| Field recorder and previous version for rollback | `gh-68fb6678595380e1079004ba312d21f47f2b5608-47036717759-1` | [Field workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47036717759) |
| Field recorder and inquiry intake | `gh-9f3fbf5277a98ac38099398ec477aea68b143d78-47036844561-1` | [Combined workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47036844561) |

### Live results on December 2, 2026, Mountain time

AWS reported the Beanstalk application Ready and Green and the database available. The [hosted website](https://solomonriseandcare.1-06.is404.net/) returned a distinct receipt for each of the six inquiry types. All six receipts survived reload. The form enforced contact consent. An administrator independently read back all six messages and checked the phone, university program and business source fields. An editor marked the donor inquiry Contacted and reopened it. The administrator saw the new status and who recorded it. The viewer saw the restricted detail and status. After the administrator archived the six synthetic inquiries, all six appeared in the archive and zero matched in the active queue.

The staff field shortcut opened the [offline recorder](https://solomonriseandcare.1-06.is404.net/field/). Four distinct drafts covering a visit, people served, business metrics and a story survived an offline reload. The recorder preserved explicit zero values and one synthetic photo. The authenticated recorder and staff review screens still reported that the database connection was disabled.

The website editor, tagline, simulated consent withdrawal, practice field approval and mentorship changes reverted on reload. The dashboard still showed placeholders, and email delivery remained inactive. The initial audit and branch checks below remain historical evidence for comparison with this release.

## Original audit on build `76482e6`

**December 2, 2026, Mountain time.** The hosted staff directory and staff sign-in use PostgreSQL. The public inquiry form, staff inbox, website editor, consent screen and website settings lose their changes on reload. The field recorder can retain a draft on one device, but the hosted service currently declines delivery and review. A green database health check coexists with all of these failures.

## What the team would lose today

| Priority | Workflow | What happened on the live site | Acceptance check for the fix |
| --- | --- | --- | --- |
| High | Public inquiries and staff intake | Submitted Donor, Funder, University, Business or NGO partner, Volunteer and Other with synthetic names. All six showed a confirmation that nothing was sent or saved. The originating tab showed six new entries, numbered `INQ-SESSION-5` through `INQ-SESSION-10`. A second authenticated tab showed only four built-in examples. Reloading the donor detail returned “Inquiry not found.” The documented inquiries endpoint returned HTTP 404. The donor page tells visitors the team will reply. | A visitor gets a stable receipt. A different employee finds the same submission after signing in. Retrying creates one submission. Staff can retrieve it after a reload. |
| High | CRM follow-up, triage and communication | The admin changed the donor inquiry from New to Contacted, assigned Demo Editor, added a dated note and a fictional contact, accepted a triage suggestion and approved a reply. The tab displayed the changes and history. Reload lost the whole record. The reply approval said nothing was sent. The Email screen offered explanatory text only. Admin CSV export was disabled. | Another authorized employee can read the owner, status, notes, contact and audit history. Acknowledgment and staff notification have traceable delivery states. Reply approval, actual delivery, export and archive each have a separate acceptance check. |
| High | Website edits and publication | Created a uniquely named page, saved its draft and published it. The public route showed the new heading in the same tab. Reloading that exact public URL returned “Page not found.” Saving and publishing a new site tagline also appeared to work. Reload restored the original tagline. The documented pages endpoint returned HTTP 404. | A private draft survives reopening. A fresh visitor sees the published revision and shared settings. The prior revision remains recoverable. |
| High | Image consent | Withdrew consent for the fictional Story placeholder A. The screen showed Withdrawn and recorded the action. Reload restored Active. The screen labels its records as simulated. | An authorized reviewer can read the withdrawal in a fresh session. The public media and its old URL stay withdrawn, including after a content restore. |
| High | Offline field drafts overwrite earlier work | In offline Chromium, four saves through **Records → + New** left just one draft after reload. The last three openings said **Edit local draft** and reused the prior record. The final story replaced the visit, people count and business metrics. | Save all four types through **+ New**. After an offline reload, find each distinct record and the story photo. Editing a saved draft should update only that draft. [Reproduction and retest](#offline-field-retest) |
| High | Field capture, delivery and review | The admin header’s **Field app** link opens `/#/field`, a session-only demonstration. The separately deployed `/field/` app saved a synthetic visit on this browser and recovered its exact note after reload. **Check database connection** in the recorder and **Load database visits** in staff review both reported that the database connection was disabled. In the explicitly simulated review queue, an admin resolved the example conflict and approved the entry. Reload returned it to Pending with the conflict present again. | The staff shortcut opens the durable recorder. With the operator-approved account mapping and feature configuration in place, one synthetic visit receives a server receipt, a second staff member sees and reviews it, and both can reopen the result. |
| Medium | Dashboard and public accountability | Staff Home explicitly counted sample inquiries and field entries. The KPI dashboard switched between six and twelve months, but the charts still identified placeholder zeroes and missing source data. Public Accountability labeled its map data as samples. The active backend has no operational reporting handler. | A reviewed input changes the correct period's figure once, with a traceable source. Missing data remains distinguishable from a measured zero. |
| Medium | University, volunteer, donation and mentorship entry points | The university board filtered sample projects. Its application link opened the demonstration inquiry with University selected. Volunteer and contact links also lead into that form. Work With Us showed an inquiry fallback for giving. The mentorship preview toggle changed the view in one tab and reverted on reload. There was no hosted acceptance evidence for application scoring, milestones, enrollment, financial transactions or donor reporting. | Validate each required journey with a record created by one actor and recovered by its intended recipient. Confirm which later program workflows the team has accepted for this release. |
| Low | Account navigation and messaging | **Settings → My account** promises an account view and opens the staff overview. The public login screen’s global banner says nothing entered is saved, even though staff credentials and sessions are backed by the live database. | The link leads to the account function it describes. Sign-in, administration and practice screens accurately identify what is stored. |

## What actually persisted

| Role | Live verification |
| --- | --- |
| Administrator | Used the existing main Administrator session. Created a synthetic Viewer and reread it after reload. Changed its role to Editor and reread that role. Created a separate Viewer, reset its password and reread both final account statuses. |
| Viewer | Signed in from a separate browser using the first account. The employee page explained that only an Admin could create accounts. Save draft and Publish were disabled. The inbox detail described read-only contact restrictions. A separate Viewer subsequently signed in using its reset password. |
| Editor | After the role change the first browser session for the tester returned to login. Fresh credentials reopened the protected destination as Editor. The editor could use Save draft, which reported an in-memory save. Staff account administration remained restricted. |
| Cleanup | Both synthetic accounts were disabled and reread as Disabled after a full admin reload. The Viewer’s existing session returned to login and its credentials were refused. The main Administrator remained signed in. The synthetic device-local field draft was moved to the recorder’s recoverable Trash. |

## How persistence was established

AWS reported the Beanstalk environment Ready and Green on application commit `76482e6c7e5c15595fe747058a293bb6c926a357`. Both the deployed JavaScript and CSS matched the corresponding reviewed build byte for byte. The live readiness and staff setup endpoints returned HTTP 200. AWS identified the private `intex-db` instance as available on PostgreSQL 18.3. [Live website](https://solomonriseandcare.1-06.is404.net/) · [Deployment run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47029661989)

The employee handler inserts, selects and updates `staff_auth.staff_account` and creates or revokes rows in `staff_auth.staff_session`. It uses the deployed PostgreSQL connection. Successful credentials and role changes were observed from a second browser, and final disabled statuses came back through the live directory on reload. The shipped server registers the staff and field routers. The frontend handles inquiries and publishing in its demo state. [Deployed server](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/76482e6c7e5c15595fe747058a293bb6c926a357/deploy/beanstalk/server.mjs) · [Staff SQL](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/76482e6c7e5c15595fe747058a293bb6c926a357/deploy/beanstalk/auth.mjs) · [Public submission handler](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/76482e6c7e5c15595fe747058a293bb6c926a357/prototype/src/app/App.tsx)

**Direct SQL limitation.** This audit confirmed persistence through the production application's SQL-backed reads. An independent SQL session did not read these particular rows. A follow-up access check also left those rows unverified through independent SQL. The earlier database audit separately records a direct SQL catalog comparison and a rolled-back synthetic write. [Earlier database verification](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/0bd7e69/docs/handoffs/2026-12-02-live-db-migration.md)

**Other limits.** Gifts, hours, expenses, annual reports and organizational affiliations exist in a separate local implementation. The deployed router and staff navigation do not expose those workflows. Their local results cannot establish hosted persistence. Field configuration blocked a real second-person review. The field draft used an unresolved location and no photos. No physical-device acceptance, real payment, donor communication, or provider delivery was performed.

**Staff reliability finding from source review.** The employee handler applies account changes and deletes the affected sessions in separate database calls. Normal role changes, password reset and disable worked. A database interruption between calls could leave the account update and session revocation out of step. Cover them in one transaction and verify rollback in a disposable database. [Employee update handler](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/76482e6c7e5c15595fe747058a293bb6c926a357/deploy/beanstalk/auth.mjs#L166)

## Patch handoff

Dan selected inquiry persistence and the staff field-app link for the first reviewable branches. Two browser sessions exercised inquiry submission, retry after a lost response, staff status change and archive against disposable PostgreSQL. SQL readback found one person, inquiry, revision and receipt, two status events and one archive audit. The field shortcut opened the durable recorder at root and prefixed deployment paths, then reopened offline in Chromium. Both patches are open for review. Hosted acceptance remains pending. [Inquiry integration](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31) · [Original inquiry draft](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/23) · [Field shortcut](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30)

## Offline field retest

The JavaScript served at [the live recorder](https://solomonriseandcare.1-06.is404.net/field/) matched the isolated test build byte for byte. The SHA-256 of `index-w6ZMYpBk.js` was `a2d7a198eff64dd6598a6dfb8c8e3527a7eedd5f38f3b13772e9700e1125d996`. Chromium ran offline with simulated GPS. The test saved a visit, people served, business metrics and a story with a synthetic photo, then reloaded the recorder.

| Build and action | Drafts recovered |
| --- | --- |
| Shipped bundle, **Records → + New → Save** for each record | 1 of 4. Only the story remained. |
| Shipped bundle, choosing **Start another record** when the previous draft opened | 4 of 4. |
| Local field patch, **Records → + New → Save** for each record | 4 of 4 and the compressed photo. |

These checks measured local device storage. Hosted delivery and second-person review still require separate acceptance. The inquiry branch also passed checks for all six inquiry types. [Field changes](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30) · [Inquiry changes](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31)
