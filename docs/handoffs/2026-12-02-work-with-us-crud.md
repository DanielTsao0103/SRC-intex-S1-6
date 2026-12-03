# Work With Us database-backed intake

## Scope

The existing Work With Us links open the existing inquiry form. The Beanstalk build uses the same-origin inquiry API. The public form validates contact consent, stores the original answers using the existing `src_course` tables, and returns an opaque inquiry reference. Identical retries with the same key return that reference. Intake uses configured routing when it finds an active owner and otherwise uses the unassigned queue.

The existing staff inquiry routes list active or archived records, read the permitted details, update status, and archive. Admins and Editors can update status with Origin, CSRF, and current-version checks. Admins can archive. Viewers receive a restricted projection. Status and archive retain the original submission and record the acting staff member. Staff identities for audit are disabled domain references tied to the existing staff login. There are no schema, role, or grant changes.

Static and local demo builds retain their in-memory flows. The initial release covered contact intake and workflow status. The [staff follow-up](#staff-follow-up) adds ownership, contacts and dated notes on a separate review branch. Triage, reply sending, newsletter signup and restoring an archived inquiry remain separate work. The combined organization/role and university/program answers are retained as submitted. Production donor/funder intake offers the existing “discuss first” preference until SR&C defines actual ranges.

## Verification

On disposable PostgreSQL 18, the restricted `intex_app` login exercised HTTP create, read, status update, archive, idempotent retry and conflict, Viewer masking, CSRF/Origin and role denials, stale-version rejection, audit rows, and retained submission history. A live-mode DOM test exercised the existing Work With Us form, reference confirmation, staff inbox and detail, status update, archive confirmation, and archive list against that API and database. These are synthetic local checks.

## Earlier production release prerequisite

The [later HTTPS verification](2026-12-02-aws-vertical-slice-validation.md#live-https-and-admin-sign-in) supersedes the DNS blocker below. This branch retains the deployed staff login and field routes alongside inquiry intake. Production acceptance still requires a reviewed merge and a receipt read back from the deployed inbox.

The custom website hostname timed out over HTTPS. ACM certificate `419af14c-dc73-4e87-b2bf-e529df7277f6` is pending DNS validation. The Cloudflare connector returned no access to the relevant zone. The existing `intex-web` load balancer showed only HTTP port 80.

The authorized `is404.net` DNS owner needs to create the DNS-only CNAME below. After ACM issues the certificate, the AWS owner must configure the existing Beanstalk load balancer’s HTTPS listener and verify the hostname’s certificate. Keep the current public service and deployment path intact while configuring TLS.

| Record | Value |
| --- | --- |
| Type | CNAME |
| Name | `_0fb4073db117f716910e13c58431370a.solomonriseandcare.1-06.is404.net.` |
| Target | `_1b0fca2cf52c9beb49ce178b1e0b6f35.wzccmgtwzk.acm-validations.aws.` |

After release, use the confirmed HTTPS hostname. Submit an explicitly named synthetic inquiry using an `example.invalid` address, verify the reference in the staff inbox after reload, change the status, reload again, archive it, and verify the record in the archive view. Record the release commit, reference, and results without logging any staff credentials or contact details.

## Integration with the current field and staff release

The review branch combines the existing inquiry changes with the staff sign-in and field module from main. Both feature routers share the production pool, and the release packager builds both frontends and includes both modules. A fresh staff session opened the database inbox and recovered the visitor's reference. A lost response followed by a retry returned the same receipt. Reloading the confirmation preserved its opaque reference. The staff status survived reload and archive preserved the original message. SQL counted one person, inquiry, revision and receipt, two status events and one archive event. A second run submitted all six inquiry types through the browser and read each original message as a different staff browser. It also verified the optional phone, the business page as the referring page, and the conditional university program. These checks used disposable local records.

## Staff follow-up

The [backend audit](2026-12-02-live-backend-audit.md) reproduced lost notes, contacts and owner changes. Branch `daniel/inquiry-crm` adds those actions to the database inbox on top of [the merged intake change](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31). It uses the [existing inquiry relations and permissions](../../ops/database/table-guide.md#inquiry-reviewed-drafting-and-communications). No migration, grant, new login, outbound email or field rollout is involved.

- Admins and Editors can assign a current Admin or Editor or send the inquiry back to the unassigned queue. Existing routed owners remain visible until replaced. New assignments use the same disabled domain reference as the staff member’s audit history. The active staff directory determines eligibility. Changing access later does not silently transfer past work.
- Staff notes keep the author and database timestamp. To correct one, add another. An additional contact belongs to the selected inquiry and never changes the visitor’s submitted details. Only an Admin can archive or restore the link. Viewers receive neither notes, contact data, assignment choices nor audit events.
- For [Workflow A and CRM04](../prd-readable.md#spam-and-aging), a staff member can confirm a reply already made outside the website and select **Record staff response**. The first such action appends one status event with the current status, actor and database recording time. It clears the overdue flag. Notes, assignment, ordinary status changes and automatic acknowledgments do not qualify. This records a staff attestation and sends no message. Calendar settings still come from the installed inquiry calendar. The team needs to confirm local timezone and holidays.
- Every change checks the inquiry version and locks that inquiry. The two append operations also require an idempotency key. Retrying an accepted append with the original key returns current detail without another insert. If another employee saved first, reload the inquiry to see their work. The page keeps a pending note or contact while it refreshes.
- The [API contract](../backend/api-contract.md) documents the payloads. Each successful change returns the updated detail and version except whole-inquiry archive, which returns 204. Assignment, note and contact events preserve the history without copying note bodies or contact information into the audit summary.

### Verification and release handoff

**Verified locally.** With the same restricted PostgreSQL role as the service, the HTTP suite checked the owner filter and unassignment, active staff choices, append-only notes, idempotent retries, preserved submissions, contact archiving and restoration, the role projections and archived readback. Independent SQL reads confirmed the assigned staff reference, one contact, two notes and one unchanged submission revision in the integration case.

In a separate HTTPS Chromium run an Admin assigned an Editor, retried a note after its successful response was lost, added a contact and archived and restored its link. The Editor and Viewer opened fresh sessions at phone width. The Editor read the contact and dated note, then saved a second note. A stale Admin save was refused and the unsaved text survived an in-page reload. The synthetic inquiry was dated 14 days earlier. It remained overdue after three notes, the assignment and the Contacted status change. Recording a manual reply removed the flag for both staff members and preserved Contacted. After archive, SQL found exactly one response event, three notes, one active link, the chosen owner, one original revision and one intake receipt. All six public inquiry types still reached the staff inbox.

**Next check after a reviewed release.** The release owner can repeat these actions with a synthetic submission and two approved staff accounts, confirm the owner filter and dated history across sessions, then archive the test inquiry. Hosted acceptance and any direct production SQL read remain unverified for this change.

## Repeat public inquiries

CRM01 requires one contact for a repeat email and separate conversations. On the review branch, the intake transaction locks the trimmed, lowercased email before looking for an earlier public submission. The original inquiry reference must match the person's reference, the original submitted email and current person email must match the new address, and the person must have no account. Plus tags and punctuation remain significant.

One eligible match reuses the contact. Zero or multiple eligible matches create a separate person. Existing duplicates require review. Intake leaves previous profiles, archived records and submitted answers intact. Only a retry of the same accepted request reuses a receipt. New requests get separate inquiry references, answers and history. This change needs no migration.

**Local verification.** Before the fix, two concurrent requests with the same normalized email created two people. The regression now verifies one contact, separate status histories, unchanged original details, retry receipts, distinct aliases, unrelated contacts and ambiguous legacy matches. With the CRM and overview changes together, Chrome submitted all six inquiry types using one synthetic address. SQL counted one submitter, six inquiries, six names and six messages. Staff saw two new donor or funder inquiries and one new volunteer inquiry. Each count opened the matching list.

**Hosted follow-up.** After review and deployment, the release owner should repeat the two-submission test with a fresh synthetic address, verify the distinct receipts and separate histories, and confirm one submitter in PostgreSQL. Archive the test inquiries after readback.
