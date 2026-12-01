# Generated PRD reading copy

Derived from INTEX_Team_1-06_PRD.html, planning version v8. The HTML remains authoritative. Table rows below use vertical bars; no requirements were intentionally summarized. Do not edit this copy independently.

Fall 2026 INTEX · Solomon Rise and Care Association

# Product requirements and delivery plan

Build a trustworthy donor and partner website connected to a practical staff system and an offline field app. Prove that information can move from a phone in the field to staff review to an accurate public result, and deploy the system on the AWS infrastructure required by IS 404.

Team 1-06 · Daniel Tsao · Drew Ferguson · Ivy Sanford · Seth Sherman
Prepared November 30, 2026 · Planning template v8 · All deadlines below are Mountain Standard Time

#### How to use this plan:

- Keep the course requirements in your plan.
- Review the needs behind the client wishlist and decide their priority.
- The brief permits changing the wishlist when you can explain why your solution serves SR&C better.
- Your team still needs to agree on the proposed priorities, assignments, system design, and internal deadlines below.
- These are planning suggestions, not extra instructor requirements.

First team decision: Agree on the smallest complete version you can demonstrate by Thursday. Preserve evidence as you work. Connect the page design, hosting, and database work early. Do not wait until Wednesday to bring them together.

## Start here

This is the complete plan, reorganized for easier reading. All original requirements, caveats, proposed assignments, deadlines, tests, worksheets, commands, and sources are retained.

- What are we building? Read the users and connected workflows.
- What does each part need to do? Read the feature requirements and the checks that prove they work.
- Who handles what? Review the proposed four-person split.
- What should we do each day? Use the sprint plan, then check the daily evidence requirements.
- How do we deploy and turn it in? Follow the AWS plan and final submission checklist.

Two labels to watch: Required means the assignment calls for it. Proposed means your team still needs to decide. Client wishlist items may be changed with a documented reason; fixed course requirements stay in scope.

Need a term explained? Use the plain-English glossary.

## Contents

- Assignment facts and deadlines
- Problem statement and success measures
- Scope and decision rules
- Users and connected workflows
- Functional requirements and acceptance criteria
- Performance security and privacy
- Database and API planning
- AWS deployment plan
- Build configure or buy and cost worksheet
- Four person ownership
- Daily Scrum sprint plan
- Daily FigJam and Trello evidence
- Starter backlog and card template
- Testing and release gates
- Submission and presentation plan
- Questions risks and decision log
- Sources and review coverage
- Background and separate activities
- Source QA findings and corrections
- Daniel additions and mentorship planning
- Daniel addition linking dollars to impact
- Visual design and editor
- Meeting notes: pages, CRM and dashboards

Source labels: Original course requirements and client wishlist items are identified as C and W below. Confirmed team roles are labeled as decisions. Proposed architecture, priorities and work assignments are planning suggestions. Section 20 records Daniel’s added mentorship and fundraising ideas separately; they are not attributed to the original assignment.

## 1 Assignment facts and deadlines

The client has three pillars: education, basic human needs, and job creation.

Its business model aims to give people experience holding a job before they run businesses themselves.

The brief describes about 115 employees; the client deck reports 110 local employees.

Resolve the date and definition before using either number as a public impact claim.

When | Required outcome | Observed status or planning note

Mon Nov 30 at 2:00 PM | Separate Anyone Anywhere service project submission | Submission page already contains AnyoneAnywhere_Group1-6.pdf, 59.8 KB. Presence was verified; contents and grading were not evaluated.

Mon Nov 30 at 11:59 PM | Team FigJam URL, Trello URL, Monday PNG deliverables including problem and solution matrix | Verified December 1, 2026: all three Monday items are present and closed. Two PNG files are uploaded; content quality was not reviewed. See the dated source audit.

Tue Dec 1 at 11:59 PM | Tuesday FigJam PNG deliverables | Design evidence and technical diagrams.

Wed Dec 2 at 11:59 PM | Wednesday FigJam PNG deliverables | Working deployed feature, usability evidence, feedback.

Thu Dec 3 at 11:59 PM | All remaining project deliverables | Website URL, Thursday evidence, database artifacts, code ZIP, infrastructure PDF, AI disclosure.

Fri Dec 4 at 11:30 AM | KPMG student lunch | W408/410.

Fri Dec 4 from 1:15 to 2:00 PM | Team 1-06 presentation slot | TNRB 2325. Schedule is subject to faculty changes; check Friday morning.

Fri Dec 4 at 11:59 PM | Individual peer evaluations | Open at 12:00 AM Friday. Rate all teammates and yourself across five dimensions; mark complete at the end.

Rubric visibility: The Rubrics page says no rubrics have been shared. Results are not published. This plan maps to the brief and visible submission slots, not to an unseen grading rubric.

### Fixed course requirements

- IS 401: Daily sprints; one Product Owner and one Scrum Master for the whole week, both also developers; copied FigJam and Trello boards; daily PNG submissions; problem and solution matrix Monday and Thursday; one weekly burndown covering all work across all classes; track time on exactly the card currently being worked.

- IS 402: Normalize to 3NF with each step on a separate Excel tab, then add appropriate surrogate keys on a separate tab. Deliver an ERD with all fields, types, relationships, cardinality, and optionality. Create and populate PostgreSQL through a SQL script. App reads and updates the database.

- IS 403: Professional landing page, staff login that controls access, at least one meaningful metric after login, cookies, at least one external API call, and code comments explaining decisions.

- IS 404: Elastic Beanstalk, a VPC that does not overlap 10.10.0.0/16, load balancing with multiple AZ support, custom DNS, HTTPS with redirect, PostgreSQL-compatible RDS or Aurora, database credentials retrieved from Secrets Manager into Beanstalk environment properties, merged feature-branch PR, infrastructure handoff PDF. Minimum app capacity may be one. Foundational VPC CloudFormation is optional extra credit worth one point.

## 2 Problem statement and success measures

SR&C needs a credible way to explain its work, attract support, and follow through with potential donors and partners. Staff also need a reliable way to record results where internet access is inconsistent and publish those results without relying on a developer or exposing people’s private information.

Proposed Product Goal: A donor can discover credible, dated evidence of SR&C’s work and submit an inquiry; staff can act on it, while field staff can capture results offline and publish approved information through the same system.

Each item covers: Measure · Release target · How to prove it

#### Offline reliability

Release target

10 entries with photos survive airplane mode and sync with zero lost or duplicate entries

How to prove it

Compare device queue, API IDs, database rows, and admin results after reconnect and retry.

#### Public evidence integrity

Release target

Every displayed impact number has a defined calculation, approved sources, and an as-of date

How to prove it

Change an approved entry and verify public output; rejected and pending entries never contribute.

#### Staff independence

Release target

Staff tester publishes an update, approves an entry, and exports CRM without developer help

How to prove it

Observed task checklist. If tester is a proxy rather than SR&C staff, label it accordingly.

#### In-country performance

Release target

First load under 1 MB and main content readable within 5 seconds on slow 3G

How to prove it

Cold-cache network recording on representative screens; record device and throttle settings.

#### AI evaluation

Release target

At least 30 realistic inquiries evaluated; actual accuracy and overrides reported

How to prove it

Frozen labeled set, output comparison, per-field results, failure examples. Suggested target: 80% type and pillar accuracy; team hypothesis, not brief threshold.

#### Recovery

Release target

Daily backup configured and one restore completed before launch

How to prove it

Restore into a separate database and verify representative data plus app connection.

#### Course completion

Release target

All fixed class requirements and submission slots have verified evidence

How to prove it

Final traceability review by someone other than each artifact’s author.

Proposed OKR for Monday: Objective: Make SR&C’s impact credible and manageable. KR1: Complete the 10-entry offline test without data loss. KR2: Have a staff tester complete the three handoff tasks unaided. These are measurable release outcomes, not claims about real donor conversion.

## 3 Scope and decision rules

#### Priority labels:

- C means fixed course constraint.
- W means explicit client wishlist item.
- P0 means our proposed release core;
- P1 means the next work selected once the core works.
- A W item placed in P1 is still a client request: defer it only with a recorded reason and an honest presentation of the resulting gap.

Each item covers: Tier · Proposed contents · Decision rule

#### C and P0

Proposed contents

All fixed course requirements and their evidence; deployable integrated app

Decision rule

Never silently cut to gain visual polish.

#### W and P0

Proposed contents

Public mission and impact, inquiry to CRM, staff MFA and roles, field capture and sync, approval gate, consent withdrawal, essential staff editing

Decision rule

Core workflows must be real and connected.

#### W and P1

Proposed contents

Full university application scoring and milestone workflow, richer map, broad CMS revision tooling, complete AI newsletter workflow, additional CRM conveniences

Decision rule

Decide on Monday; implement, simplify, or explicitly defer. Do not present mock screens as working functionality.

#### Optional

Proposed contents

VPC CloudFormation extra credit; nonessential animations and enhancements

Decision rule

Only after submission and recovery risks are controlled.

#### Recommended boundaries to discuss:

- No payment-card processing or real bank transfers in the student build; the wishlist’s funding milestones can be tracked as approvals and recorded releases after clarification.
- No native iOS or Android app; the requested field app is an installable PWA.
- No video dependence in-country; the brief places video later.
- No automated AI messages sent outside SR&C.
- No invented governance documents, leadership facts, beneficiary stories, or financial results.
- Clearly label demonstration data.

### Problem and solution matrix starter

Use these as hypotheses to validate, not interview findings. On Monday complete requested feature and underlying problem for every wishlist item. On Thursday add what you actually built, whether it matches the request, and why it fits.

Each item covers: Client request · Problem hypothesis · Proposed response · Thursday result

#### Impact map

Problem hypothesis

Supporters cannot see where work happens or verify its reach.

Proposed response

Approved project list with a lightweight, optional map and generalized public locations.

Thursday result

[Built / changed / deferred, evidence, why]

#### CRM and AI triage

Problem hypothesis

A small staff may lose inquiries and struggle to prioritize replies.

Proposed response

Owner and status workflow, overdue queue, staff-reviewed AI suggestions.

Thursday result

[Complete after testing]

#### Offline field app

Problem hypothesis

Unreliable access prevents timely, accurate reporting.

Proposed response

Local durable queue with conflict handling and visible sync status.

Thursday result

[Complete after testing]

#### University funding board

Problem hypothesis

Staff need to choose useful projects and maintain accountability.

Proposed response

Start with opportunities and applications; decide how much rubric and milestone tracking is feasible.

Thursday result

[State all omitted steps]

#### Editable pages and version history

Problem hypothesis

SR&C cannot depend on student developers for every update.

Proposed response

Structured editable content with draft, publish, and recoverable revisions.

Thursday result

[Complete after staff test]

## 4 Users and connected workflows

Each item covers: User · Key task · Design implication

#### Individual donor

Key task

Understand mission, inspect credible results, contact a named person.

Design implication

Clear calls to action, dated outcomes, short donor inquiry path.

#### Institutional funder

Key task

Review legal status, governance, reporting, and funding fit.

Design implication

Findable accountability documents and honest gaps.

#### University or business partner

Key task

Find a useful project or partnership and submit a proposal.

Design implication

Separate paths that prefill inquiry type; visible partner information.

#### US staff and board

Key task

Manage inquiries, approve field data, edit and publish content.

Design implication

Desktop review queues, clear roles, traceable changes.

#### Solomon Islands field staff

Key task

Record activity, photos, metrics, and location with weak or no data.

Design implication

Low-cost Android first, durable offline saves, small payloads, clear retry state.

Workflow A: Get involved path → consented inquiry → contact deduplication plus separate inquiry record → assigned owner and status → staff-reviewed draft response → response recorded → overdue flag cleared.

Workflow B: Field capture → local save → queued metadata and photo upload → authenticated sync → admin review → approved data feeds public results, pillar pages, and map → withdrawal removes the affected public story or photo.

Workflow C: Staff edits content → saved draft revision → editor or admin publishes → public page updates → previous revision remains recoverable and audit event records actor and time.

Workflow D if retained: University opportunity → application → rubric scores and review → approval → milestone progress report → staff authorizes and records funding release. Actual disbursement integration is unresolved.

### Hypothesis personas for the FigJam board

Use a prospective institutional donor and an SR&C field staff member as two contrasting initial personas.

Fill demographics only when relevant and supported; use behaviors, goals, frustrations, and pain points from evidence.

Do not invent quotes.

Explain why these two expose the strongest trust and connectivity problems, while still covering other users in the requirements.

## 5 Functional requirements and acceptance criteria

Source QA clarification: These are client requests even when the team proposes a simpler version or a later priority. A proposed alternative is not a source requirement and must be explained if chosen.

### Public site and brand

Each item covers: ID and source · Requirement · Acceptance criteria

PUB01 · W · P0

#### Home and About

Acceptance criteria

- Mission and three pillars are clear;
- About includes verified history, leadership, legal status, and partners.
- Missing facts are tracked for client confirmation.
- Named contact is visible.

PUB02 · W · P0

#### Pillar and business pages

Acceptance criteria

- One page per pillar shows goals, projects, approved stories and results.
- Business profiles include activity, employees, start date, and self-sustaining progress with defined meaning.

PUB03 · W · P0

#### Results calculated from approved field data

Acceptance criteria

Pending/rejected entries do not change results. Each figure has an as-of date. Repeated headcount snapshots are not incorrectly summed as new jobs.

PUB04 · W · P1

#### Impact map

Acceptance criteria

- Only approved, safe public data is visible; projects and businesses expose permitted photos/details.
- List fallback works when map resources fail.
- Precise private GPS is withheld unless specifically approved for publication.

PUB05 · W · P0

#### Accountability and contact

Acceptance criteria

Governance/report links open actual approved documents; privacy policy and named contact are reachable. No fabricated annual report or financial allocation chart.

PUB06 · W · P0

#### Get involved and inquiry

Acceptance criteria

Donor, university, and business paths prefill the correct inquiry type; conditional fields follow rules below; source page is captured server-side or validated; consent is required.

BR01 · W

#### Original brand package

Acceptance criteria

- Full logo and compact icon each in color, black, and white; readable small and on a one-color printer.
- Editable sources plus SVG, PNG, PDF; accessible palette, free fonts and photo guidance; ownership handed to SR&C.

#### Inquiry form contract:

- Required: inquiry type (donor, funder, university, business, volunteer/mentor, other), name, email, country/state, pillars of interest, support types, message, contact consent, and automatically captured source page.
- Phone and newsletter opt-in are optional.
- Organization and role are required for non-individuals; giving range for donors/funders; university and program for universities.
- Keep contact consent separate from newsletter subscription.
- Normalize email for matching without treating every new inquiry as the same conversation.

### Exact inquiry fields from the brief

The earlier contract listed the required data but omitted some input types and option lists. This table restores them. These are the brief’s draft fields, which the team may refine with a documented reason.

Field | Input type or choices | Required when
Inquiry type | Dropdown: donor, funder, university, business, volunteer/mentor, other | Always
Name | Text | Always
Email | Email | Always
Phone | Text | Optional
Organization and role | Text | When not an individual
Country / state | Dropdown | Always
Pillars of interest | Multi-select | Always
Type of support | Multi-select: funding, student projects, mentoring, expertise, in-kind | Always
Giving range | Dropdown | Donors and funders only
University and program | Text | Universities only
Message | Long text | Always
Newsletter opt-in | Checkbox | Optional
Consent to be contacted | Checkbox | Always
Source page | Hidden; captured automatically | Always

### Admin and CRM

Each item covers: ID and source · Requirement · Acceptance criteria

ADM01 · W and C

#### Staff login and meaningful metric

Acceptance criteria

- Authentication gates staff routes;
- MFA is actually exercised; admin, editor, viewer rules are enforced on server requests.
- Dashboard shows a database-backed metric such as pending reviews or overdue inquiries.

CRM01 · W · P0

#### Contact and inquiry management

Acceptance criteria

- Staff add notes and additional contacts, assign owners, and move records through New, Contacted, In conversation, Partner/Donor, Closed.
- A repeat email matches one contact but preserves distinct inquiries and history.

CRM02 · W

#### Filters and CSV

Acceptance criteria

- Filter by type, status, pillar, owner.
- Only admins export; direct URL/API attempt by viewer/editor is denied and logged.
- CSV output handles spreadsheet formula injection.

CRM03 · W

#### Acknowledgment and notification

Acceptance criteria

- One fixed acknowledgment and one staff notification per submitted inquiry, with retry-safe processing.
- Failures do not lose the inquiry.
- AI response drafts are never sent automatically.

CRM04 · W

#### Spam and aging

Acceptance criteria

- Rate limiting and spam checks protect intake.
- No staff response after five business days triggers a visible flag; an automatic acknowledgment does not count as staff follow-up.
- Confirm timezone and holidays.

ADM02 · W

#### CRUD and integrity

Acceptance criteria

- Inventory CRUD coverage for all business tables.
- Protect audit/version records from ordinary edits or deletion; document this proposed exception to the literal all-tables request.
- Foreign keys prevent broken references.

CMS01 · W · P0

#### Staff content management

Acceptance criteria

- Pages, stories and business profiles can be edited without code; drafts stay private until editor/admin publishes; prior revisions remain available.
- Derived results are corrected through reviewed source data rather than arbitrary headline text.

CONS01 · W · P0

#### Story and photo consent

Acceptance criteria

- Each media/story record links to each depicted person’s consent, giver, date, and scope.
- Children require guardian consent.
- Withdrawal unpublishes the item and removes public access, including cached or object-storage copies as applicable.

### Offline field app

#### Entry contract:

- Project or business, pillar, entry type (visit, people served, business metrics, story), date, automatically captured GPS, type-specific metrics, optional photos and note, consent for each person in a photo or story, the identity of the signed-in staff member who recorded the entry, and review status.
- Business metrics include employees, hours, monthly revenue.
- Store currency and reporting period explicitly.
- GPS permission denial and absent location require a visible unresolved-location workflow; do not invent coordinates or silently claim the requirement was met.

Each item covers: ID · Requirement · Acceptance criteria

FLD01 · W · P0

#### Installable mobile PWA

Acceptance criteria

- Manifest, icon, service worker, and cached app shell support a previously installed/loaded app opening without signal.
- Initial installation and authentication need a connection; state this limitation.

FLD02 · W · P0

#### Durable local capture

Acceptance criteria

- Save entry and compressed photo blobs in IndexedDB before showing Saved on this phone.
- Closing and reopening preserves queued data.
- Quota/storage failures are visible and do not falsely report success.

FLD03 · W · P0

#### Reliable synchronization

Acceptance criteria

- Client-generated UUID and server uniqueness enforce retry safety.
- Show queued, syncing, synced, failed states.
- Retain local data until server acknowledgment.
- Sync on reconnect while app is available; provide manual retry and test background behavior on the target Android browser.

FLD04 · W · P0

#### Photo uploads resume

Acceptance criteria

- Compress/resize before transfer; interrupted uploads resume using persistent upload state or a justified resumable protocol.
- Entry metadata and each photo have independent completion state.
- Do not claim restart-only uploads meet resume behavior.

FLD05 · W · P0

#### Conflict resolution

Acceptance criteria

- Send base version on edit.
- If another user has changed the record, retain both versions and show a comparison for staff choice.
- Last-write-wins without notice fails.

FLD06 · W · P0

#### Review gate

Acceptance criteria

- Synced entries are pending.
- Authorized staff approve or reject with actor/time.
- Editing an approved entry creates a new pending revision while keeping the approved version until the new version is reviewed.

FLD07 · W · P0

#### Airplane-mode acceptance

Acceptance criteria

Record 10 entries with photos offline, close/reopen, reconnect, interrupt/retry an upload, and verify all 10 in admin with no loss or duplication.

#### Offline security decision:

- Cache the minimum operational data.
- Keep each user’s drafts accessible only to that signed-in user, show device-storage risk on shared phones, and require renewed server authorization before sync after a session expires.
- A queued record is not permission to bypass revoked access.
- Provide a deliberate sign-out policy so unsynced drafts are not silently destroyed or exposed to the next user.

### Exact field-entry inputs from the brief

Field | Input type | Required when
Project or business | Dropdown | Always
Pillar | Dropdown | Always
Entry type | Dropdown: visit, people served, business metrics, story | Always
Date | Date | Always
Location | GPS coordinates captured automatically | Always
Metrics | Numbers: people served, employees, hours, monthly revenue | Depends on entry type
Photos | Image upload | Optional
Consent for each person shown | Checkbox and name | When photos or a story are used
Note | Long text | Optional
Recorded by | Staff user; captured automatically | Always
Review status | Dropdown: pending, approved, rejected | Always

Keep the original sync expectation visible: The wishlist calls for automatic sync when connectivity returns, photo uploads in the background, and resuming interrupted uploads. The browser-support caveat and manual retry in this plan are implementation safeguards; they do not replace those requested behaviors. If a target device cannot support part of the request, record the limitation and the proposed alternative.

### AI and university workflow

#### AI01 inquiry triage:

 Suggest inquiry type, pillar, likely value, spam flag, owner, and rationale; staff may override and overrides are logged. 

#### AI02 reply drafting:

 Give staff an editable first-reply draft with an explicit approval/send action. 

#### AI03 donor updates:

 Generate a draft from approved entries for a selected period, linking every figure to its source. These are all wishlist items; record any deferred feature explicitly.

#### AI acceptance:

- Human approval precedes any AI output sent outside SR&C.
- Send only fields on an explicitly approved list; do not send beneficiary personal information or unconsented photos.
- Prefer no photo input at all in this version.
- Record provider/model, input fields, cost assumptions, a record of where the output came from, and downtime behavior.
- On provider failure, keep manual intake and staff editing available.
- Evaluate at least 30 realistic inquiries with expected labels fixed before execution; report actual results, class-specific errors, and override rates.
- Never count a fabricated or unexecuted evaluation as complete.

#### UNI01 university board:

- If included, list open problems, accept applications, score against a stored rubric, record approvals, maintain milestone progress reports, and record authorized funding releases.
- Define applicant access, reviewer access, currency, approval authority, and what happens after rejection or a missed milestone.
- If simplified to an inquiry pathway, the presentation must state that scoring and milestone funding are not implemented.

AI evaluation detail: The source permits at least 30 real or realistic inquiries. It also encourages AI help with MFA. The team remains responsible for the result.

## 6 Performance security and privacy

#### Local conditions:

- The Solomon Islands government reported completion of 161 telecom towers in July 2026, with expected expanded broadband coverage.
- Coverage is not a guarantee of affordable or reliable access at a worksite.
- UNDP’s March 2026 analysis distinguishes near-universal urban Honiara electricity access from substantial gaps in outer provinces.
- Design for interrupted connectivity and power rather than treating the country as having one network condition.
- Confirm staff devices, carriers, locations, data budgets, language needs, and charging routines with the client.
- [S10, S11]

Each item covers: Area · Implementation plan · Evidence

#### Bandwidth

Implementation plan

- Every in-country screen under 1 MB cold first load; readable in five seconds on slow 3G.
- Avoid mandatory video, heavy maps, font families, and large initial bundles.
- Automatically compress uploaded images.

Evidence

Record all initial requests and total transferred bytes, screenshot readable-content timing, compare offline and reconnect behavior.

#### Accessibility

Implementation plan

- Target WCAG 2.2 AA: labels, keyboard access, visible focus, alt text, contrast, error identification, usable touch targets.
- Test flows manually as well as with Lighthouse.

Evidence

Keyboard walkthrough, contrast checks, labeled forms, mobile screenshots, issue/fix list. The Trello template requires a Lighthouse Accessibility score of at least 90. This score alone does not prove WCAG 2.2 AA conformance.

#### Sessions and roles

Implementation plan

Secure, HttpOnly, SameSite cookies; shared session state across app instances; server-side authorization and CSRF protection where needed. MFA, rate limits, validation, parameterized SQL.

Evidence

Negative role tests, cookie inspection, login and session-expiration checks. Do not rely on hiding buttons.

#### Privacy and consent

Implementation plan

Collect only needed data; publish privacy policy; consent on forms; separate newsletter opt-in; private media storage before approval; minimize public coordinates.

Evidence

Withdraw media and confirm public access ends; test missing guardian consent and unapproved API queries.

#### Audit

Implementation plan

- Record who changed, approved, published, withdrew, exported, or overrode AI suggestions, with timestamps and object IDs.
- Keep sensitive values and secrets out of logs.

Evidence

Audit records for representative operations; protected write path.

#### Backups

Implementation plan

Daily database backups plus an explicit media recovery plan; retain restore instructions and chosen retention policy.

Evidence

Restore test record, counts, timestamps, sample attachments, and recovery limitations.

### Proposed role permissions

Action | Admin | Editor | Viewer

View allowed staff dashboard | Yes | Yes | Read only, restricted fields
Create assigned field entries | Yes | Yes | No
Edit assigned CRM records and drafts | Yes | Yes | No
Approve entries and publish | Yes | Yes | No
Export CRM | Yes | No | No
Manage users and roles | Yes | No | No

This is a proposed mapping. The brief names three roles but does not fully define field-worker privileges. Decide whether field staff are editors with narrowed permissions or need a separate capability. Avoid accidentally allowing every field recorder to publish or read all donor data.

### Short threat model starter

Protect donor contact information, consent records, unpublished stories, field drafts, credentials, and integrity of public results.

Main entry points are public forms, staff login, upload endpoints, sync endpoints, and cloud administration.

Test spam, unauthorized export, injection/XSS, malicious uploads, stolen/shared phones, leaked photos, duplicate sync, and accidental public publication.

Each risk needs an owner, mitigation, and verification result.

Treat this as engineering analysis, not a legal compliance certification.

### Public content and brand details to keep

Where people use it: Individual donors are mostly in the US and use desktop and phone. Institutional funders use desktop and scrutinize governance/reporting. University, NGO and business partners use desktop and phone. US board/staff have reliable desktop internet. Field staff use low-cost Android phones, with slow, expensive or unavailable data outside Honiara.

- SR&C has no established visual identity. The new brand should work across the website, field app and printed materials, and reflect the Solomon Islands respectfully.
- The logo must remain legible as an app icon and favicon, and print cleanly on low-cost local printers. SR&C owns all rights to the logo and brand, not just the exported files.
- Home needs leading photos as well as mission, pillars and headline results. Video is a later idea.
- About includes the board as well as leadership, history, legal status and current partners. Partner users include other NGOs, not only universities and businesses.
- Each pillar page includes goals, projects, photos, success stories and results. The impact map specifically shows the Solomon Islands and its projects and businesses, with photos and details from approved field entries.
- Accountability needs to explain where money goes and provide annual reports and governance documents. Show only approved information; record any unavailable document as a gap.
- The client asks for useful additional CRM ideas. Record them in the nice-to-have backlog and assess value before adding scope.

## 7 Database and API planning

#### Recommended starting approach:

- Use one repository, one deployable application, one PostgreSQL database, and object storage for media.
- Public, admin, and field experiences can be routes in the same app.
- Node.js and Express are a reasonable familiar option if the team agrees; the brief does not mandate that framework.
- Agree early on the data fields and API request/response formats so frontend and backend work can integrate.

Each item covers: Entity group · Candidate tables · Important relationships and rules

#### Identity

Candidate tables

StaffUser, Role, UserRole or explicit permission mapping, Session

Important relationships and rules

Unique auth identity; role enforcement; shared sessions. Do not put secrets in application rows.

#### CRM

Candidate tables

Organization, Contact, Inquiry, InquiryPillar, SupportType, InquirySupport, ContactNote, StatusHistory

Important relationships and rules

One contact can submit many inquiries. Many-to-many pillars and support types use join tables. Define where additional contacts attach.

#### Programs

Candidate tables

Pillar, Project, Business, ProjectPillar if needed

Important relationships and rules

Define whether a project can span pillars. Field entry must reference a valid project or business with an explicit integrity constraint.

#### Field results

Candidate tables

FieldEntry, FieldEntryRevision, MetricObservation, SyncOperation, Conflict

Important relationships and rules

Unique client operation IDs; record version; entry date, captured time, synced time, reviewer/time; metric units, period and currency.

#### Media and publication

Candidate tables

MediaAsset, Consent, MediaConsent, Story, ContentPage, ContentRevision

Important relationships and rules

Multiple people require multiple consent links. Draft/published/withdrawn lifecycle; object keys rather than image bytes in SQL.

#### University if retained

Candidate tables

Opportunity, Application, RubricCriterion, ApplicationScore, Milestone, ProgressReport, FundingRelease

Important relationships and rules

Separate applications, scoring and milestone approvals; releases tracked without inventing payment execution.

#### Operations

Candidate tables

AuditEvent, AIRecommendation, AIOverride, AIOutputSource, EmailOutbox

Important relationships and rules

Provenance and retry safety; staff approval; email delivery status and idempotency key.

These are candidate entities, not a completed normalized schema. Your team must document actual functional dependencies, repeating groups, partial dependencies, and transitive dependencies through normalization. Suggested workbook tabs: original data and assumptions, 1NF, 2NF, 3NF, then 3NF with surrogate IDs. ERD and create/seed SQL must agree with the running application.

### Metric definitions to settle before coding

- People served: Are you counting unique people, service instances, households, or visits? Without stable beneficiary identification, label aggregate service counts accurately and avoid claiming deduplicated individuals.
- Employees: Use latest approved snapshot per business for a specified date; summing monthly snapshots overstates jobs.
- Hours: Sum only non-overlapping activity periods with a clear unit and scope.
- Revenue: Require business, currency and month; prevent duplicate business-month submissions from double-counting. Do not mix currencies without a defined conversion source and date.
- As-of date: Define whether it is latest observation date, approval cutoff, or reporting-period end. Show it consistently.

### API contract starter

Each item covers: Operation · Contract decision

#### Submit inquiry

Contract decision

POST /api/inquiries; validated conditional fields, consent, source, idempotency key; returns stable inquiry ID without revealing private contact details.

#### Sync field entry

Contract decision

POST /api/field-entries/sync; client UUID, base version, entry payload; returns accepted version or conflict with recoverable versions.

#### Upload media

Contract decision

Create resumable upload session; persist progress; verify owner, type, size, consent, and completion before review/publication.

#### Review

Contract decision

POST /api/field-entries/:id/review; authorized reviewer, decision, expected version; audit recorded atomically.

#### Public impact

Contract decision

GET /api/public/impact; approved aggregates, definitions, as-of dates; no private notes or contact fields.

#### Export and AI

Contract decision

Admin-only export endpoint; staff-only AI draft endpoints with explicit approval state and traceable source IDs.

Integration agreement: Record schema version, sample request/response, validation errors, role requirements, null behavior, and owner for each contract. Coordinate all database structure changes (migrations); do not let four teammates independently rename shared fields.

## 8 AWS deployment plan

Required destination: AWS Elastic Beanstalk. A deployment on another hosting service does not satisfy IS 404. Start infrastructure on Monday and get a real database-backed route reachable early, then keep deploying increments.

Each item covers: Layer · Proposed implementation · Required verification

#### Region and VPC

Proposed implementation

Team chooses one region and checks latency/cost. Candidate VPC: 10.20.0.0/16, after verifying no overlap with existing connected networks. At least two AZs.

Required verification

No CIDR includes 10.10.0.0–10.10.255.255. Capture required CloudShell output.

#### Subnets

Proposed implementation

Example public subnets 10.20.1.0/24 and 10.20.2.0/24; private app 10.20.11.0/24 and 10.20.12.0/24; private DB 10.20.21.0/24 and 10.20.22.0/24.

Required verification

Document actual AZ/subnet IDs and routes, not just this proposed scheme.

#### Ingress

Proposed implementation

Custom DNS points to internet-facing Application Load Balancer; ACM certificate; port 80 redirects to 443.

Required verification

Custom URL loads with valid certificate and redirect; ALB uses at least two AZ subnets. [S9]

#### Compute

Proposed implementation

Load-balanced Beanstalk environment with app subnets across AZs. Minimum one instance permitted; set a bounded maximum and choose deployment policy.

Required verification

Configuration supports multi-AZ scale-out. With one instance, do not claim simultaneous multi-AZ application redundancy.

#### Database

Proposed implementation

- RDS PostgreSQL is a proposed simple starting option;
- Aurora PostgreSQL is also allowed.
- Private DB subnet group; port 5432 reachable only from app security group.

Required verification

- Runtime connection works, no public DB exposure, create/seed script succeeds.
- Multi-AZ database standby is a separate cost/reliability choice, not explicitly demanded by the brief.

#### Secrets

Proposed implementation

DB username/password stored in Secrets Manager; referenced by Beanstalk environment properties using a supported platform and narrow instance-role permissions.

Required verification

- App receives resolved credentials; neither source nor evidence contains secret values.
- Beanstalk supports this on platform versions released from March 26, 2025; refresh after secret rotation.
- [S8]

#### Media and sessions

Proposed implementation

Store uploads as private S3 objects. Keep session state in a shared store that all app instances can use. Published media gets controlled access.

Required verification

Redeploy/restart does not lose photos or logged-in state unexpectedly. Never depend on one EC2 disk for durable user uploads.

#### Outbound network

Proposed implementation

Private app subnets require a deliberate egress path for external AI/email APIs and relevant AWS services; compare NAT and endpoints before committing.

Required verification

Dependency calls work from deployed app. Price NAT and endpoints explicitly. Public-instance alternative must still restrict app ingress to ALB; document tradeoffs.

#### Operations

Proposed implementation

CloudWatch logs/alarms, Beanstalk health checks, daily RDS backup, restore procedure, last-known-good release.

Required verification

Health route, failure troubleshooting, backup restore, and rollback are demonstrated or documented with honest limits.

### Architecture diagram specification

Draw the final architecture using actual deployed resources.

Show public internet and custom DNS, a VPC boundary, two labeled AZs, public/private subnets, ALB, Beanstalk EC2 instances or capacity configuration, DB instance and subnet group, and traffic directions.

Add S3, Secrets Manager, logging, and egress where used.

A proposed layout in this plan is not evidence of a deployed layout.

#### Traffic explanation:

- DNS resolves the custom hostname to the ALB.
- The ALB accepts HTTPS and forwards approved traffic to healthy Beanstalk app instances.
- The app checks session/role and queries private PostgreSQL over the allowed security-group path.
- Media flows through authorized upload/read paths; only approved public projections are returned to visitors.
- Browser clients never receive DB credentials.

### Deployment sequence and gate checklist

- Choose account owner, region, domain/subdomain, runtime, spending limits, naming, and who can deploy. Request DNS and email access early.
- Create non-overlapping VPC, subnets, security groups, routes and egress. Prepare the diagram as resources are created.
- Create RDS/Aurora PostgreSQL, application DB role, Secrets Manager values, and least-privilege instance access.
- Run migrations and seed with clearly labeled demo data. Do not run destructive reseeding on each app startup.
- Create load-balanced Beanstalk environment with at least two AZs configured. Deploy a working route and database read/write.
- Configure custom DNS, certificate, HTTPS redirect, cookies and proxy handling. Verify health checks.
- Integrate media, email, AI and offline sync. Test using the deployed hostname, not just localhost.
- Set daily backups; restore separately; test rollback to a prior release with schema compatibility.
- Export Saved Configuration and required evidence, compile handoff PDF, check all links and freeze the final release.

### Exact CloudShell evidence commands from the brief

```
VPC_ID="vpc-REPLACE_ME"

aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query "Subnets[*].{Name:Tags[?Key=='Name']|[0].Value,SubnetId:SubnetId,AZ:AvailabilityZone,CIDR:CidrBlock,State:State}" --output table

aws ec2 describe-vpcs \
  --vpc-ids "$VPC_ID" \
  --query 'Vpcs[0].{VpcId:VpcId,IsDefault:IsDefault,PrimaryIPv4:CidrBlock,AssociatedIPv4CIDRs:CidrBlockAssociationSet[?CidrBlockState.State==`associated`].CidrBlock}' \
  --output json
```

Replace the placeholder with your actual VPC ID and include complete command output in the PDF. Include the full Beanstalk Saved Configuration text; keep credential values out of source and deliverables through proper secret references.

## 9 Build configure or buy and cost worksheet

The brief requires a comparison for CRM, site management, and email. Do not pick tools by habit alone. The table gives candidate directions, not verified vendor quotes or a completed purchasing analysis.

Capability | Build | Configure existing tool | Buy managed service | Proposed direction

CRM | Small SQL-backed workflow integrated with app; more code to maintain. | Adapt an open-source CRM; licensing, role and upgrade work. | Hosted CRM; integration and per-seat pricing to verify. | Build a narrow workflow for this exercise; document production maintenance burden.

Site management | Structured forms for known content types. | Configure headless CMS with draft/revision support. | Hosted CMS with recurring charges and API limits. | Compare existing CMS against a narrow editor; decide based on revision support and integration time.

Email | Operating your own mail server adds delivery and security work. | Configure an existing SR&C mail provider plus templates. | Transactional provider with domain authentication and API. | Use an approved existing or transactional service; verify sandbox restrictions and domain access early.

For each category, add actual candidate names, dated official pricing links, integration hours, operational owner, export/exit path, and final rationale. SR&C must own accounts and domains. Establish how the student environment would transfer into SR&C ownership.

Cost item | Inputs needed | Monthly low / high USD | Owner

EC2 and EBS | Region, instance class, 730-hour month, one-instance floor and scale-out scenario | [Quote] / [Quote] | D
ALB and public IPv4 | Hours, traffic/LCUs, number of billed addresses | [Quote] / [Quote] | D
RDS or Aurora | Engine/class, storage, I/O, backup retention, single or multi-AZ | [Quote] / [Quote] | B + D
NAT and endpoints | Gateway count, hourly fees, processed GB, AZ reliability choice | [Quote] / [Quote] | D
S3 and data transfer | Photo volume, requests, retention/versioning, public downloads | [Quote] / [Quote] | C + D
Secrets and monitoring | Secret count/API calls, log ingest/retention, alarms | [Quote] / [Quote] | D
Domain and DNS | Annual registration divided by 12, zone and query charges | [Quote] / [Quote] | A + D
Email auth and map services | Provider, staff seats, MFA method, messages, API calls and quota | [Quote] / [Quote] | B
AI | Requests, input/output tokens, chosen model, retry/cap assumptions | [Quote] / [Quote] | B
Total and budget | Sum all items; budget confirmed by SR&C [amount] | [Total] / [Total] | D reviews with A

No dollar total is asserted here because region, services, capacity, usage and SR&C’s budget remain undecided.

Use official provider prices and AWS Pricing Calculator before submission.

State free-tier/credit assumptions separately; credits are not the normal operating cost.

Budget alerts help detect spend but are not a hard spending cap.

The team is collectively responsible for AWS charges.

## 10 Four person ownership

Use one four-person Scrum Team. Assign primary areas and reviewers, with shared responsibility for the integrated result. Confirmed Scrum roles for the whole week: Daniel is Product Owner and Ivy is Scrum Master. Both also work as developers. The technical work assignments below remain proposals; adjust them based on skill, interest and available hours. Every person develops and must be able to explain the full system. These confirmed roles do not confirm the proposed technical assignments.

Each item covers: Person and lane · Primary responsibility · Reviewer and shared work · Boundary

#### A · Daniel
Confirmed Product Owner

Primary responsibility

Problem/solution decisions, public site, inquiry UX, brand/content coordination, presentation narrative

Reviewer and shared work

C reviews mobile/consent UX. A helps B with CRM UI and D with submission verification.

Boundary

PO orders backlog and clarifies value; does not assign all implementation decisions alone.

#### B · Drew

Primary responsibility

Database model and normalization, ERD/SQL, shared API contracts, CRM, AI/email integration

Reviewer and shared work

D reviews SQL/security. A builds CRM screens. C helps sync schema. Move AI work to A if B becomes a bottleneck.

Boundary

Own shared schema coordination, not every line of backend code.

#### C · Ivy
Confirmed Scrum Master

Primary responsibility

Offline PWA, local queue, photos/consent capture, sync/conflicts, field-review integration

Reviewer and shared work

B pairs on sync and review API. A supports brand/UI. D tests on deployed origin.

Boundary

As Scrum Master, Ivy facilitates the team’s process and helps remove blockers. Leave time for this alongside development. Offline work is high risk; reserve pairing time rather than leaving it to one person.

#### D · Seth

Primary responsibility

AWS deployment, DNS/HTTPS/secrets, shared authentication setup with B, operational evidence and infrastructure PDF

Reviewer and shared work

B reviews auth/network boundaries; C runs reconnect tests; A checks final links.

Boundary

Seth’s proposed focus is infrastructure and deployment. Ivy holds the Scrum Master role; the team should share coordination tasks so they do not consume anyone’s whole development allocation.

Capacity worksheet: Daniel [Mon/Tue/Wed/Thu hours]; Drew [hours]; Ivy [hours]; Seth [hours]. Subtract meetings, classes, meals, documentation and rehearsal. Initially commit only about 65–70% of the remaining engineering time, reserving the rest for integration and surprises. This reserve is a planning suggestion, not a Scrum rule.

#### Work agreements:

- One active card per person; every card has exactly one accountable owner plus any helpers; blocked work is flagged promptly.
- Use small feature branches, a second-person review, and frequent merges.
- Agree route ownership to reduce conflicts.
- Pair on authentication, shared schema, offline sync, and the first AWS deployment.
- Do a brief system walkthrough at each daily review so knowledge spreads.

## 11 Daily Scrum sprint plan

The assignment specifically requires daily sprints.

Keep Daniel as Product Owner and Ivy as Scrum Master for the whole week. Both also contribute as developers.

The official Scrum Guide supports one team, one Product Backlog, a Sprint Goal and a shared Definition of Done; the PO orders value and Developers plan delivery.

The short meeting lengths below are recommendations for this exercise, not official timeboxes.

[S7]

Each item covers: Day · Proposed Sprint Goal · Integrated result and main work · Exit evidence

#### Monday Nov 30

Proposed Sprint Goal

A donor can submit one inquiry that remains saved after closing or restarting the app. Staff can see it through a protected staff page.

Integrated result and main work

- A: problem matrix, personas, initial UI and intake.
- B: normalization start, core schema, inquiry API.
- C: offline shell and local-save spike.
- D: AWS foundation and first deployment.
- If the day is already partly spent, reduce selected scope to remaining capacity rather than invent completed work.

Exit evidence

Monday board links/PNG, initial burndown, scope choices, one database-backed slice if feasible.

#### Tuesday Dec 1

Proposed Sprint Goal

A field entry can move from offline capture to staff review on the deployed system.

Integrated result and main work

- C+B pair on sync and conflict contract;
- A designs alternatives and builds public/CRM screens;
- D finishes DNS, HTTPS, MFA and operational setup.
- Integrate photo/consent path early.
- Refine ERD and SQL.

Exit evidence

Tuesday PNG: sprint backlog captured before work, 3 design options × 3 screens, evaluations/selection, ERD, architecture and data-flow diagrams.

#### Wednesday Dec 2

Proposed Sprint Goal

Approved field data changes public impact and staff can complete the core workflows.

Integrated result and main work

- Connect approval/public aggregates.
- Complete role enforcement, CRM filters/response workflow, consent withdrawal, email/AI work selected for scope.
- Run real user testing, offline test, 30-inquiry evaluation and performance checks; assign fixes.

Exit evidence

Wednesday PNG, five key-page evaluations, deployed data-persistence proof, five planned feedback changes; actual pass/fail test log.

#### Thursday Dec 3

Proposed Sprint Goal

The release is recoverable, documented and ready for staff handoff and judging.

Integrated result and main work

- Fix blocking defects, test restore, complete brand exports and handoff guides, reconcile schema/docs/code, final scope review, cost range, final AI disclosure, rehearse.
- Suggested feature freeze 5 PM, release checks 7 PM, upload target 9 PM.

Exit evidence

Thursday PNG plus matrix, all final artifacts and URLs verified before official 11:59 PM deadline.

#### Friday Dec 4

Proposed Sprint Goal

Explain and demonstrate the submitted system confidently.

Integrated result and main work

Check schedule, rehearse, inspect live health, present, answer questions, complete individual evaluations.

Exit evidence

Presentation and peer evaluation; any post-deadline changes only if instructors permit.

### Daily operating rhythm

- Planning, 20–30 minutes: Agree today’s user outcome, inspect dependencies and real capacity, select small cards, clarify acceptance and owner, and take required pre-work screenshots.
- Daily Scrum, up to 15 minutes: Inspect progress toward the Sprint Goal and adjust the plan. Since a Sprint is one day, place this during the day after useful progress. Use the board to finish nearly complete work and surface blockers.
- Integration checkpoint, about 10 minutes: Merge reviewed changes and run a complete shared workflow. This is an engineering practice, not an extra Scrum event.
- Review, 15–20 minutes: Demonstrate actual behavior against acceptance criteria and update the backlog with stakeholder feedback when available.
- Retrospective, 10 minutes: Pick one process improvement with an owner for tomorrow. Then complete the evidence export and submission.

#### When work slips:

- Keep the team focused on the Sprint Goal, discuss scope with the PO, and return unfinished items transparently to the Product Backlog.
- Do not mark partial work Done or count screenshots as functional completion.
- The template’s Accepted by Product Owner column is a course workflow step;
- PO acceptance does not replace the team’s Definition of Done.

### Shared Definition of Done

The linked Trello template adds six specific checks. Keep these as well as the team’s checks below.

- Pages look good and respond correctly on desktop and mobile screens.
- Functionality works all the way from the user through the frontend and backend to the database.
- Lighthouse Accessibility score is at least 90.
- The README lists the behavioral requirements and marks each one Complete or Not complete.
- Code is merged into the main branch.
- Changes are live in the cloud at a real URL other people can open. Staff-only features still require login.

Source: Trello Definition of Done card (https://trello.com/c/wxVoOiYn/13-definition-of-done-see-description).

- Acceptance criteria demonstrably pass, including relevant bad input and failure states.
- Code is reviewed, merged, and works with current migrations and shared contracts.
- Feature operates on the deployed environment when applicable; does not depend on services that work only on a developer’s computer.
- Authorization, consent, privacy, accessibility and performance criteria relevant to the feature are checked.
- Audit/provenance is present where required; no secrets committed or leaked into evidence.
- Documentation, test evidence and known limits are current; PO can inspect the result.

## 12 Daily FigJam and Trello evidence

The linked FigJam template is more detailed than the high-level brief. Copy it and inspect every instruction at readable zoom before working. If a screenshot moment has passed, record the omission honestly and ask the instructor how to handle it; never reconstruct historical evidence.

Each item covers: Day · Template contents to complete · Timing that matters

#### Monday

Template contents to complete

- Team roles; two personas with an AI-generated picture for each, demographics, behaviors, goals, frustrations, pain points and quotes, plus a justification of why these personas matter most; record missing evidence rather than inventing quotes;
- MoSCoW covering all INTEX requirements plus at least five nice-to-have ideas; justify one Won’t Have feature; one objective/two key results and justification; a current-state journey for one persona with at least 10 steps, recording task, emotion and pain points for each step; identify the biggest pain points;
- 5 Whys or MECE cause tree; each teammate’s pen-and-paper wireframe;
- Trello URL, Product Goal, board screenshot and burndown; first two matrix columns.

Timing that matters

- Take the board screenshot after Monday planning and before starting Monday’s work. Show the planned work in the Product Backlog. Every card needs Scrum Poker points, and each Sprint Backlog card needs one teammate assigned. Capture the burndown after Monday planning and before finishing Monday’s work.

#### Tuesday

Template contents to complete

- Sprint Goal and backlog; three AI-generated design alternatives, each across three screens; evaluate each option, identify the final choice as design 1, 2 or 3, and write a short paragraph explaining why;
- ERD, system architecture and data-flow diagrams.

Timing that matters

- Backlog screenshot before work.
- Template calls for 8+ cards sized 1–8 and exactly one owner per card; split larger work.
- Keep this exact instruction visible in your copied board.

#### Wednesday

Template contents to complete

- Burndown;
- Sprint Goal/backlog; five most important pages with desktop and mobile evidence, functional items circled and nonfunctional crossed out;
- Lighthouse accessibility score; error handling caught/missed; heuristic issues, impact and fixes; deployed working page URL plus page and database screenshots; tester identity/justification and five planned feedback changes.

Timing that matters

Take burndown and sprint-backlog screenshots before Wednesday work. The sprint backlog needs at least eight cards, each sized 1–8, with exactly one owner per card. The working page must save actual data to the database, not just display a mock.

#### Thursday

Template contents to complete

Sprint Goal/backlog; original wireframes versus final screens; scope removed/added and reasons; presentation plan; future plans and handoff gaps; two shoutout notes and two improvement notes per person; honest paragraph on problem fit; each person’s total hours, top three contributions and a resolved blocker; completed matrix.

Timing that matters

Capture sprint backlog before work: at least eight cards, each sized 1–8, with exactly one owner per card. Export the full daily section as PNG; include the matrix again.

#### Trello setup:

- Keep the template’s Product Backlog → Sprint Backlog → In progress → Done → Accepted by Product Owner flow.
- Put every class’s work in the board, including normalization, diagrams, tests, documentation and submission.
- Use one whole-week burndown; do not omit unselected backlog work or reset it each morning.
- Record scope changes and agree whether the chart burns at Done or Accepted so it stays consistent with the course tooling.
- Track time on only the card currently being worked; all four people should do this throughout the week.

## 13 Starter backlog and card template

These are starting cards to split and estimate together.

Do not copy an oversized epic into a one-day sprint as if it were a small task.

Use the template’s 1–8 sizing range for selected cards and make smaller cards where needed.

Dependencies identify coordination needs, not permission to delay all other work.

Card | Owner | Suggested day | Dependency and proof

Agree Product Goal, scope and problem matrix | A | Mon | Team discussion; decisions and hypotheses recorded.
Copy boards and preserve planning evidence | D | Mon | All team members; URLs and valid pre-work screenshots.
Personas, pain points and paper wireframes | A coordinates | Mon | Each person contributes; evidence-based labels.
Core normalization and schema contract | B | Mon | Separate normalization steps; agreed inquiry/entry sample payload.
Inquiry form with durable storage | A + B | Mon | One accountable owner chosen when split; conditional fields and duplicate-contact test.
AWS foundation and deployed DB slice | D | Mon–Tue | Split network/DB/deploy into cards; live verified read/write.
Offline entry and durable photo queue | C | Mon–Tue | Close/reopen offline proof.
MFA, session store and route permissions | D with B | Tue | Role matrix and negative endpoint tests.
Retry-safe sync and resumable photos | C with B | Tue | Server UUID contract; interrupted transfer proof.
Review API and conflict resolution | B with C | Tue–Wed | Version checks and both versions preserved.
Public pages and approved impact calculations | A with B | Tue–Wed | Metric definitions; public result changes on approval only.
CRM filters, notes, ownership and CSV | B with A | Tue–Wed | Split cards; admin-only export and history verified.
Domain email acknowledgment and notifications | B | Tue–Wed | Domain access; SPF/DKIM/DMARC and retry evidence.
Content revisions and consent withdrawal | A with C | Wed | Editor publish and media revocation proof.
AI triage and editable reply drafting | B or A | Wed | Provider/redaction decision; human approval; 30-case results in separate card.
University workflow or documented scope alternative | A coordinates | Decide Mon | Never silently omit scoring and milestone funding.
Offline, performance and user testing | C coordinates | Wed | Each teammate owns a test set; record failures and fixes.
Restore, cost analysis and infrastructure PDF | D with B | Wed–Thu | Split restore/cost/evidence tasks; reviewer checks PDF against brief.
Brand exports, guides, code ZIP and disclosure | A coordinates | Thu | Each artifact assigned its own owner and reviewer.
Cross-system rehearsal and submission audit | All | Thu | Check final URL/file state in submission page.

### Reusable story card

```
Title: [User outcome]
Story: As a [specific user], I want [capability] so that [benefit].
Underlying problem: [Why this matters]
Requirement IDs and source: [C / W / team proposal]
Owner: [one person]    Reviewer: [person]    Helpers: [optional]
Estimate: [team sizes 1–8]    Sprint: [date]
Dependencies: [API, schema, design, access, other cards]
Acceptance:
  Given [state], when [action], then [observable result].
  Invalid input: [expected behavior]
  Authorization / offline / failure: [relevant behavior]
Evidence: [test, screenshot, URL, query, artifact]
Definition of Done: [shared checklist]
Time log: [track on this card while doing this work]
Known limitations: [honest and specific]
```

## 14 Testing and release gates

Each item covers: Test · Pass condition · Lead

#### Donor and partner intake

Pass condition

Each path prefills type; invalid/conditional fields rejected; consent enforced; contact dedup and separate inquiries verified.

Lead

A

#### Authorization

Pass condition

Anonymous, viewer and editor direct API attempts cannot perform forbidden actions; MFA and expiration behave as documented.

Lead

D + B

#### Offline reliability

Pass condition

10 entries/photos survive offline close/reopen; sync retries yield exactly 10 records; interrupted photo upload resumes.

Lead

C

#### Conflicting edits

Pass condition

Two offline editors cannot silently overwrite each other; staff can inspect and resolve both versions.

Lead

C + B

#### Publication and counts

Pass condition

Pending/rejected data stays private; approved aggregates use correct units, periods and latest-snapshot rules.

Lead

B

#### Consent withdrawal

Pass condition

Withdrawn story/photo disappears from pages and direct public asset access; guardian consent required.

Lead

C + A

#### AI

Pass condition

30-case report exists; provider failure preserves manual workflows; sensitive inputs excluded; no automatic outward output.

Lead

B or A

#### Low bandwidth and accessibility

Pass condition

Relevant screens meet payload/timing goals; five key pages have evaluation evidence; critical keyboard/form issues fixed.

Lead

A + C

#### Infrastructure

Pass condition

Custom DNS/HTTPS redirect; Beanstalk multi-AZ configuration; private DB; Secrets Manager; saved config; merged PR.

Lead

D

#### Recovery

Pass condition

Daily backup configuration verified; separate restore and release rollback procedure tested with recorded limits.

Lead

D + B

#### Staff handoff

Pass condition

An SR&C staff member independently publishes, approves, and exports without developer help before sign-off. Proxy testing is useful preparation but does not replace that client acceptance requirement; failures become actionable fixes.

Lead

A coordinates

#### Submission

Pass condition

All required files/links present and open correctly; code ZIP has setup instructions and no secrets.

Lead

Non-author reviewer

#### Test log template:

- ID [ ]; environment/commit [ ]; date/device/network [ ]; prerequisites [ ]; steps [ ]; expected [ ]; actual [ ]; evidence [ ]; pass/fail [ ]; defect card [ ]; retest result [ ].
- Showing a feature and proving that a test passed are separate things.
- Record the actual test result.

Release gate: No unresolved data-loss, unauthorized-access, private-media exposure, or false public-impact defect. Course requirements have evidence. Remaining wishlist gaps are explicitly documented with the alternative and rationale. Feature freeze is an internal target; the official submission deadline remains Thursday 11:59 PM.

## 15 Submission and presentation plan

### Submission inventory

Slot or package | Contents and format | Proposed owner

IS 401 | Team FigJam URL, team Trello URL, Monday/Tuesday/Wednesday/Thursday PNG files; matrix Monday and Thursday. | D coordinates, all contribute
Finished website | Working custom HTTPS hostname entered into URL slot. | D
IS 402 normalization | Excel workbook, one step per tab, surrogate-key tab after 3NF. | B
IS 402 SQL script | Required file upload containing the create/populate SQL; verified on the live submission form December 1, 2026. | B
IS 402 ERD | Required ERD file upload showing complete fields/types, relationships, cardinality and optionality; verified December 1, 2026. | B
IS 403 project | Zipped project code with comments, dependency/setup instructions, example variable names but no secret values. | A coordinates
IS 404 infrastructure handoff | PDF with all required infrastructure evidence listed below. | D
AI disclosure | File explaining actual tools/uses, human work, review, testing, and responsibility. | A, all verify
Client handoff package | Admin guide, technical README, operational runbook, brand source/exports, ownership/account transfer plan, service costs and known gaps. | All by area

### Required infrastructure PDF contents

- Custom DNS URL.
- Full text of Beanstalk Saved Configuration.
- Complete output of the two specified CloudShell queries.
- Screenshot of Aurora & RDS database list showing DB identifier, status, role, engine, Region & AZ.
- GitHub URL of a merged feature-branch pull request into main.
- Handoff narrative: 2–4 sentences explaining trust; separate security, reliability and scalability feature lists; labeled diagram including AZs, subnets, EC2, ALB, DB; public-to-database traffic explanation; health/troubleshooting instructions; all database roles and their grants; monthly total cost range with assumptions.
- Optional VPC CloudFormation template including implemented foundational network resources. Database and Beanstalk-created components are not required for the extra-credit template.

### Twenty minute presentation proposal

Minutes | Story and demonstration | Speaker lead

0–2 | Client problems, target users, chosen scope and why. | A
2–5 | Donor/funder/partner journeys and inquiry handoff into CRM. | A + B
5–10 | Offline capture, queued photo sync, staff review and updated public impact; show prior test evidence where a full 10-entry run would consume demo time. | C + B
10–13 | Staff operations, roles, AI review, consent withdrawal and meaningful metric. | B
13–16 | AWS architecture, request/data flow, secrets, health and tested recovery. | D
16–18 | Staff handoff tasks, costs and ownership. | D + A
18–20 | Scope changes, finished/unfinished items, known issues and next step. | All

After the demo, expect about five minutes of questions, five minutes of deliberation outside, five to ten minutes of feedback, and a judge break.

Rehearse with one person explaining a teammate’s area.

Have a clearly labeled backup recording and screenshots for network failure, but distinguish recorded evidence from a live feature.

Never conceal nonfunctional behavior.

### AI and collaboration rules from the assignment

- The brief allows technical questions to classmates, feedback from professionals and opinions from others. No one outside the team may do any part of the project for the team.
- AI tools are explicitly encouraged. The team owns responsibility for everything it submits: understand the code, explain how it works, test it, and handle edge cases and bad input.
- Submit an AI disclosure explaining what AI did and what the team did itself. This is separate from the app rule that humans approve AI output before it leaves SR&C.

### Submission mechanics from the website

- The four teammates share one set of submission links and files; any teammate can edit them. Link edits save automatically.
- Editing closes at the overall deadline or at an item’s own earlier deadline. A later overall deadline does not extend Monday, Tuesday or Wednesday items.
- To replace an uploaded file, upload the replacement with the same filename. Graders can see these files, and instructors can open them in Box.
- Label added links clearly so graders know what each link contains.
- To export daily FigJam evidence, select the complete daily section, right-click, then choose Export Selection, PNG and Export. Include the matrix on Monday and Thursday.
- The judge break is five minutes. The presentation schedule may change, so check your team’s slot Friday morning.

### Handoff guide outline

Admin guide: Login/MFA recovery, inquiry ownership/status, editing/publishing, reviewing field entries, consent withdrawal, export. README: Architecture, setup, versions, environment variable names, migrations/seeds, external APIs, local tests, deployment and known issues. Runbook: Check health, investigate errors, retry email/sync, rotate/refresh secrets, restore DB/media, rollback release, manage costs and renew domains/certificates.

AI disclosure starter to complete truthfully: We used [tools] for [specific research/planning/design/code/debugging work]. Our team made [decisions], implemented or revised [items], and verified [tests]. AI-assisted outputs were reviewed by [people/process]. Known limitations are [items]. This planning document itself was prepared with ChatGPT from the assignment pages and linked materials.

## 16 Questions risks and decision log

Each item covers: Question · Why it matters · Owner and timing

#### What monthly operating budget has SR&C set?

Why it matters

Service selection and architecture cannot be financially justified without it.

Owner and timing

A asks client; D models Monday.

#### Which wishlist problems matter most this week?

Why it matters

Validate P0/P1 and any university-board simplification.

Owner and timing

A with client/instructor Monday.

#### Who owns domain, DNS, email and cloud account?

Why it matters

Certificate, SPF/DKIM/DMARC, sending access, eventual handoff.

Owner and timing

D Monday.

#### Which phones, browsers, locations, carriers and languages?

Why it matters

Offline support, bandwidth testing, GPS and charging assumptions.

Owner and timing

C Monday; test Tuesday.

#### How are metrics defined and deduplicated?

Why it matters

Public accuracy and schema design; historical imports versus new field data.

Owner and timing

B with client Monday.

#### What are the actual staff permissions?

Why it matters

Three named roles do not settle field capture versus publishing or donor access.

Owner and timing

B + D Monday.

#### Which legal/governance facts and consent records are approved?

Why it matters

Avoid publishing invented facts or unauthorized media; confirm 110 versus about 115 employees.

Owner and timing

A + C before content publication.

#### Does milestone funding mean tracking or executing payments?

Why it matters

Different workflow, permissions and operational risk.

Owner and timing

A before implementing university workflow.

#### What counts as five business days?

Why it matters

Timezone, holidays, when the clock starts and what counts as staff response.

Owner and timing

B before overdue logic.

#### Can an SR&C staff member perform sign-off tasks?

Why it matters

Arrange handoff testing before Thursday; proxy test must be labeled honestly.

Owner and timing

A Monday.

### Highest delivery risks

#### Offline data loss:

 C+B spike local persistence, retries and conflict handling early. 

#### Deployment access/DNS delays:

 D starts Monday, uses a team-controlled hostname with a documented transfer path. 

#### Backend bottleneck:

 Agree on the shared data and API formats, share implementation with A/C, keep normalization evidence current. 

#### Email service restrictions:

 Verify provider access and domain settings before promising live delivery. 

#### Late evidence:

 D checks the daily template before work starts. 

#### Scope overload:

 A records deliberate alternatives rather than allowing hidden omissions. 

#### AWS spend:

 D models NAT/ALB/DB costs, sets alerts and bounded scaling, and records a post-assignment ownership/retention decision.

### Thursday reflection detail

The FigJam template asks for an honest team paragraph about how well the solution addresses the customer problem. It says the purpose is accurate reflection, not persuading the grader, and that this answer does not affect the score on the rest of the project. Future plans should explain what you would build and why if you had another INTEX week, alongside what is built, unfinished and known to be problematic.

### Peer evaluation and kudos details

- Rate each person, including yourself, one dimension at a time, from 1 to 5. Required dimensions are contribution, interactions, keeping the team on track, setting a high standard, and relevant knowledge and skills.
- The 1/3/5 examples distinguish under-contribution, adequate participation and strong performance. Strong examples include usable work delivered on time, respectful communication and feedback, helping the team coordinate, improving quality, and learning needed skills.
- Your teammates do not see the ratings. Self-ratings help the instructor compare perspectives but do not count toward grades.
- Final written comments are optional: what each teammate did best, one improvement, your own contribution and what you would change, and a confidential note to the instructor. Faculty may paraphrase an improvement suggestion as constructive feedback.
- Saving as you go is not the final completion step. Mark the evaluation complete when finished; otherwise the site counts you as not having responded and sends reminders.
- Kudos are optional, named and not confidential. You may thank classmates or teams, including several recipients together, with a message up to 500 characters. The December 1 live form has an optional Show in the class feed setting checked by default, and a current feed is visible. Do not assume kudos stay hidden until results publish; instructors can read them.
- Press Give kudos to save a kudos. You may edit or delete it until Friday December 4 at 11:59 PM MST.
- Results and feedback are released together when instructors finish grading and judging. Some class rubrics may remain private even if others are later shared.

### Decision record template

```
Date and owner: [ ]
Problem and source: [ ]
Options considered: [ ]
Decision and reason: [ ]
Effect on user workflow, cost, security and schedule: [ ]
Requirement changed or deferred: [ ]
Client/instructor clarification if needed: [ ]
Evidence and revisit trigger: [ ]
```

### First sixty minutes together

- Read this plan alongside the actual brief and copied FigJam board. Record the confirmed roles: Daniel as Product Owner and Ivy as Scrum Master. Confirm each person’s remaining hours.
- Check tonight’s submission slots and any evidence already captured. Submit actual board links when ready.
- Agree Product Goal, scope, two core workflows and metric meanings. Fill the Monday matrix as hypotheses with source notes.
- Confirm stack, repository, schema/API contract, domain/account access and deployment owner.
- Select small cards for the remaining day, capture valid planning evidence before work, then begin with paired integration work.

## Plain-English glossary

Keep the technical names when implementing or submitting evidence. These explanations help you read the plan.

PRDProduct requirements document: what the app must do, why it matters, and how to check it.Acceptance criteriaSpecific results that must be true before a feature is considered complete.P0 and P1P0 is the proposed release core. P1 comes next. These priority labels do not erase a client request.CRMThe staff system for managing donor and partner contacts, inquiries, notes, owners, and follow-up.PWAProgressive web app: a website that can be installed on a phone and can support offline work.API and API contractAn API lets software parts exchange information. Its contract defines the fields, responses, errors, and access rules they agree to use.3NF and normalizationDatabase design steps that reduce repeated data and prevent inconsistent updates. The assignment requires showing the steps to third normal form.ERDEntity relationship diagram: the database tables, their fields, and how the tables connect.MFA and role-based accessMFA adds another authentication factor to login. Role-based access controls what each staff role can do.AWS Elastic BeanstalkThe required AWS service for deploying and managing the app.VPC CIDR subnet and AZA VPC is a private AWS network. CIDR describes an IP address range. Subnets divide the network. An Availability Zone (AZ) is a separate infrastructure location inside an AWS region.ALB and EC2The Application Load Balancer (ALB) sends incoming requests to app servers. EC2 instances are the servers running the app.RDS and AuroraAWS database services. The assignment allows a PostgreSQL-compatible database on either.S3 and Secrets ManagerS3 stores files such as photos. Secrets Manager stores protected values such as database credentials.DNS HTTPS and ACMDNS connects a domain name to the app. HTTPS encrypts web traffic. AWS Certificate Manager (ACM) manages certificates used for HTTPS.NAT and egressEgress means outgoing network traffic. A NAT gateway is one option for letting private app servers call outside services.SPF DKIM and DMARCDomain email settings that help receiving mail systems verify who sent an email and how to handle authentication failures.Idempotency and retry safetyRepeating the same operation does not create duplicate entries, notifications, or other unintended effects.Conflict and base versionA conflict happens when two edits compete. The base version records which saved version a user started editing.Audit log and provenanceAn audit log records who did what and when. Provenance records where a figure, recommendation, or output came from.Migration seed and rollbackA migration changes database structure. A seed adds starting data. A rollback returns to an earlier release, with database compatibility considered.Burndown and Sprint GoalA burndown shows remaining work over time. A Sprint Goal states the useful result the team is working toward that sprint.Build slice and integrationA complete slice connects a user action to the API and database. Integration means connecting the parts and testing the full workflow.WCAG 2.2 AAThe accessibility standard named in the brief. Check actual usability as well as automated scores.

## 17 Sources and review coverage

Reviewed November 30, 2026. Assignment pages were read in the signed-in browser. No assignment fields, ratings, uploads, or messages were submitted or changed during this investigation. External links below support requirements and recommendations; they are not evidence that your app is already built.

- S1 Assignment brief: Fall 2026 INTEX (https://intex.schuetzler.net/projects/intex-f26). Read all sections, including client wishlist, class requirements, AWS evidence commands, presentation, AI policy, dates, separate service challenge and resources.

- S2 Team submission: Team 1-06 submission page (https://intex.schuetzler.net/projects/intex-f26/submission). Read every slot and item-specific deadline. Historical November 30 observation: only the service-project upload was present. Superseded December 1: 4 of 14 required items received, including all three Monday items; Tuesday, Wednesday and eight Thursday slots still missing.

- S3 Project subpages: Rubrics (https://intex.schuetzler.net/projects/intex-f26/criteria), My results (https://intex.schuetzler.net/projects/intex-f26/results), Peer evaluation (https://intex.schuetzler.net/projects/intex-f26/peer-evaluation) including all five dimensions and final step, and Kudos (https://intex.schuetzler.net/projects/intex-f26/kudos). Peer dimensions cover contribution, interactions, keeping team on track, quality standards, and relevant knowledge/skills. Kudos are optional and named, while ratings are confidential.

- S4 Presentation schedule: Standalone schedule (https://intex.schuetzler.net/p/intex-f26/schedule). Team 1-06 at 1:15–2:00 PM Friday in TNRB 2325 at inspection.

- S5 Planning templates: FigJam template (https://www.figma.com/board/fo97q2szO85yE9ZJ4fC0yj/2026F-INTEX-Figma-template), visually reviewed Monday, Tuesday, Wednesday, Thursday and shared matrix; Trello template (https://trello.com/b/SNRJ3PzG/2026f-intex-template), reviewed board structure and explanatory overview; source QA also directly read the Definition of Done card, including the 90-point Lighthouse threshold and README completion labels. These are source templates, not verified team copies.

- S6 Kickoff resources: Client deck (https://byu.box.com/s/n9xjvrza2im4r5qqrwi7fewdt08c74vi) and Professor kickoff deck (https://byu.box.com/s/do3ii3bzbyhe2tppjig83ltachx274um). The original review covered the nine client pages and professor slides 1–28. Source QA also verified professor slide 29: it repeats the official site, Slack, Friday lunch, presentation-time check and AIS social reminders. The linked Slack channel is the place for clarification; its message history has not been audited.

- S7 Scrum authority: Official Scrum Guide (https://scrumguides.org/scrum-guide.html) and official version page (https://scrumguides.org/download.html). November 2020 is listed as the current official version. Course-specific daily sprints and template evidence take their requirements from S1 and S5.

- S8 AWS secrets documentation: Fetching secrets into Beanstalk environment variables (https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.secrets.env-vars.html). Supported platform versions, secret ARN references, instance permissions and refresh behavior.

- S9 AWS load balancing documentation: Load balancer for Beanstalk (https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.managing.elb.html). ALB requires subnets in at least two AZs.

- S10 Connectivity: Solomon Islands Government announcement on 161 towers (https://solomons.gov.sb/from-vision-to-reality-161-telecommunications-towers-delivered-nationwide/). July 31, 2026 ceremony; expected coverage expansion is not proof of dependable worksite service.

- S11 Power: UNDP energy access and affordability (https://www.undp.org/pacific/blog/energy-access-and-affordability-solomon-islands-how-much-power-enough), March 16, 2026. Urban/provincial differences motivate durable local saves and interruption testing.

## 18 Background and separate activities from the source materials

These details preserve context from the linked materials. They are not additional app features. Figures below are what the client deck reports, with its dates and source labels. They should not be presented as new results calculated by your app.

### Client identity and operating model

- The brief describes SR&C as a charitable nonprofit founded in 2025 by a couple serving a mission in the Solomon Islands. It has no internal or external web presence yet.

- The client deck describes a mission centered on helping families move from need toward opportunity through dignity, faith and self-reliance.

- The deck says SR&C serves members of The Church of Jesus Christ of Latter-day Saints and others in the community when Church leaders direct. Local Church leaders, Relief Society sisters and ministering visits identify needs.

- A local team operates from Honiara. Orchard Charities has been its main funder; it plans to broaden support and generate revenue.

- The professor deck also mentions a BYU Pathway partnership to equip and mentor students. Confirm current partnership details before publication.

### Client deck baseline figures and program details

Program | What the deck reports | Source context
Education | 977 children/youth kept in school through school fees. Support covers nursery through Form 7 (roughly K–12), uniforms, books, supplies and academic/spiritual mentoring. SR&C is an authorized provider of Church P-13 education funds. | SR&C program data, November 2026. Families pay school fees; inability to pay can prevent attendance.
Water and sanitation | 105 WASH stations, serving more than 450 people. Stations at members’ homes include a water tank, toilet, shower and sink. | SR&C program data, November 2026.
Shelter and food | Repairs/rebuilding for widows, elderly people and single parents, including cyclone/disaster resilience. Food support for 65 widows/single mothers who cannot earn and have no family support. Local crews also create jobs. | SR&C program data, November 2026.
Jobs and earlier loans | 110 local employees, described as Church members, including local priesthood leaders. More than 600 microloans were provided. Most businesses did not succeed despite borrowers taking a Starting and Growing a Business class; many had never held a job and business money went to family needs. | Deck explains the shift toward employment experience before business ownership. Brief separately says about 115 employees; confirm definition/date.
Labor market | Approximately 9,000 young people enter the job market each year, compared with approximately 2,100 new formal jobs. | Client deck cites World Bank Solomon Islands Economic Update, June 2026. Preserve date and definitions; do not treat the gap as an app-produced metric.

### Businesses discussed by the client

- Two six-month pilots are described as SR&C-owned businesses.
- A café/shave-ice shop led by the women’s team is considering a location outside hotels, such as Pematina Plaza or the port. Rent quotes and a forecast were in progress.
- A farming/gardening pilot would raise chickens, pigs and crops for local markets. The deck notes strong poultry demand and a supplier importing day-old chicks.
- A possible HER Project with World Vision would support women making/selling reusable sanitary pads and menstrual-health education for girls in Makira Province.
- The deck cites SR&C program data, a November 2026 Solomon Islands trip report and the World Vision HER concept note. Pilot descriptions are proposals, not proof that the businesses are already operating.

### Country context reported in the client deck

- History: British protectorate in 1893; Guadalcanal campaign in 1942–43; independence in 1978; ethnic conflict known as the Tensions in 1998–2003; Australian-led RAMSI mission in 2003–17; Honiara riots in 2021.

- Deck figures: approximately 840,000 people; about 75% rural; nearly 1,000 islands; roughly US$2,300 GDP per person; Human Development Index rank 156 of 193; 61% below US$3.65/day in the cited household survey; 17% connected to the power grid; approximately 29% internet use.

- The deck describes the country as one of 44 UN Least Developed Countries, with more than three-quarters of workers relying on subsistence farming/fishing, few formal jobs, dispersed communities and weak roads/power/internet.

- Its source labels include World Bank Country Diagnostic 2024, UNDP Human Development Report 2022, IMF, ITU 2024 and UN DESA. These are historical source claims, not all freshly verified 2026 statistics; newer connectivity/power sources elsewhere in this plan have different scopes and dates.

### Separate Anyone Anywhere challenge

This is a separate one-page team pitch, due Monday November 30 at 2 PM MST. The existing uploaded file is noted in Section 1; this QA does not grade its content.

- Identify the specific person or audience and the problem holding them back.
- Explain the social-impact startup or small business you would create.
- Explain local fit: connectivity, cost, electricity and language.
- Explain how it sustains itself financially and creates jobs; the kickoff deck asks it to earn enough to at least break even.
- Explain how SR&C could help launch it.

Technology is optional. If included, it must work on inexpensive phones with unreliable data and electricity. Orchard Charities judges impact on a real person, local fit, sustainability/jobs and feasibility for SR&C or Orchard to support. The top three teams receive prizes; the client deck says winners are announced Friday December 4.

The client deck lists possible prizes, not guaranteed awards: fifth-row Utah Jazz tickets, Bridle Up Hope horse rides in Mapleton, Ruth Theater tickets, gift cards, cash, and possible support/funding/mentorship to continue an idea.

The client deck says to submit through the professor; the assignment website and professor kickoff deck specify submission through the INTEX site. Follow the website’s visible submission slot, and seek clarification if instructions change.

The challenge’s inspiration is Alexander Hamilton learning bookkeeping, shipping and trade as a teenage clerk in St. Croix before leaving the islands; the deck also notes his birth on Nevis and early orphanhood. It points to Elder Gerrit W. Gong’s 2026 address about faith, dignity, human flourishing and AI, at 55:15–57:33 in the linked video (https://www.youtube.com/watch?v=Ts5Z64A0Vv4&t=3315s). The video itself was not reviewed here.

### Kickoff people and other reminders

- Corey Lindley’s kickoff bio describes more than 30 years in direct selling, much of it in C-suite roles at Nu Skin and doTERRA, with a career beginning at Deloitte in 1987 before direct selling in 1990. It lists an accounting bachelor’s and an MBA.

- Devin Lindley’s kickoff bio lists a BYU accounting degree, a Wharton MBA, investment banking/private equity/venture experience, and his role at the time as Skill Struck CFO. These are deck-at-the-time biographies, not a fresh verification of current employment.

- INTEX kickoff was Monday November 30 at 9 AM in W408/410. KPMG sponsors Friday lunch and top-team prizes.

- Join the IS 401 Slack workspace’s #intex channel (https://is401f2026.slack.com/archives/C0CK7S88E31) for questions. The deck also provides the official INTEX site and a shortened sign-in link, bit.ly/48JPcPs (https://bit.ly/48JPcPs).

- The kickoff slides mention an AIS closing social at 7 PM on Thursday December 10. It is a separate calendar reminder, not the INTEX submission deadline.

## 19 Source QA review

Result: The main app, database, Scrum and AWS requirements were represented, but the source comparison found omitted details and one incorrect Monday screenshot instruction. The corrections below are now incorporated into the working sections, with background preserved in Section 18.

The earlier formatting check verified retention from the first PRD draft. It did not verify that the first draft contained every source requirement. This review checks source coverage separately.

Finding | Correction made | Where to use it
Monday card assignments were incorrectly described as absent. | Every card needs Scrum Poker points; each Sprint Backlog card needs one teammate assigned in the post-planning, pre-work screenshot. | Daily evidence, Section 12.
Two quantified Monday exercises were incomplete. | Journey has at least 10 current steps with task/emotion/pain; MoSCoW covers all INTEX requirements plus at least five nice-to-have ideas and one justified Won’t Have. | Daily evidence, Section 12.
Trello Definition of Done details were missing. | Added Lighthouse Accessibility at least 90 and README behavioral requirements marked Complete or Not complete; included all six template checks. | Definition of Done, Section 11; accessibility, Section 6.
Some form-field input types and option lists were lost in the initial summary. | Restored all 14 inquiry fields and all 11 field-entry fields, their types/choices and required conditions. | Functional requirements, Section 5.
Some client context and public-content/brand specifics were compressed away. | Restored cultural respect, app/favicon and print use, full brand rights, leading photos, board, NGOs, money allocation and annual-report expectations; preserved deck baselines and pilot context. | Sections 6 and 18.
The outside-help rule and team responsibility for AI were missing or scattered. | Added explicit collaboration boundaries, allowed AI use, understanding/testing responsibility and disclosure. | Submission and presentation, Section 15.
Subpage mechanics and separate challenge were compressed. | Restored upload/link mechanics, evaluation privacy/optional text, completion step, kudos behavior and one-page challenge criteria. | Sections 15, 16 and 18.
The professor slide counter showed 29 but only 28 slides were previously inspected. | Verified slide 29 during QA; it adds reminders rather than a new app feature. | Sources, Section 17; context, Section 18.
Some technical suggestions could be mistaken for source requirements. | Kept proposed stack, subnet scheme, permissions and priorities labeled as proposals; retained original automatic/background sync expectation beside support caveats. | Sections 3, 5, 7 and 8.

### Coverage and remaining limits

- Rechecked the assignment brief, the full submission-slot list, rubric/results status, peer-evaluation and kudos instructions, and the team’s schedule shown in the brief.

- Rechecked the FigJam Monday/Tuesday/Wednesday/Thursday sections, including readable zoom on Monday card ownership, pain-point step count, MoSCoW additions and Tuesday card sizing. The shared problem/solution matrix remains represented.

- Read the Trello Definition of Done card directly. Sample cards are teaching examples; example 13-point work does not override the FigJam instruction to use sizes 1–8 for the requested sprint screenshots.

- Client deck context is now retained with its dates and qualifications. Professor slides 1–28 were inspected earlier in this chat, and slide 29 was verified in this QA.

- This is a requirements/content QA, not a test of a built application, a grade prediction, or a proof that your team has completed these deliverables.

- No published rubrics were available at inspection. Slack message history and the linked inspiration video were not audited; new instructor clarifications may add or change requirements. This is not a claim that every page reachable from every external link has been reviewed.

- Confirmed team decisions remain unchanged: Daniel is Product Owner and Ivy is Scrum Master for the whole week; both are also developers.

## 20 Daniel additions and mentorship planning

Origin: Daniel’s ideas, discussed November 30, 2026. This section records additions requested in conversation. These are not requirements from the original client brief or instructors. The team still needs to agree on implementation scope and priorities.

Open the living mentorship and funding second brain (https://chatgpt.com/space/page_1e1897c74bd08191b3cbcbdf9f84bef1) for the idea register, goals, funding options, assumptions, decisions and change log.

### How to distinguish sources and decisions

Label | What it means

Original assignment | Fixed course requirements and the original client wishlist. Existing C and W labels distinguish these. Client requests can be revised with justification; fixed course requirements remain in scope.

Daniel idea | An addition Daniel proposed. Keep its origin even if the team later approves it.

Team decision | A choice explicitly confirmed in conversation. Daniel is Product Owner and Ivy is Scrum Master; both also develop. Other technical assignments remain proposed.

Assistant suggestion | A recommendation for planning or implementation, not an agreed requirement.

Research finding | A fact supported by a dated source. It does not establish a partnership or funding commitment.

Assumption or scenario | An exploratory input. It must not be presented as measured impact or a validated forecast.

Origin and status are different. Record both: who proposed an item, and whether it is proposed, approved, deferred, implemented or tested. An approval changes status, not origin.

### Original scope compared with Daniel’s additions

Topic | Original source | Daniel addition

Mentoring | The inquiry form includes volunteer/mentor as a type and mentoring as a support option. SR&C’s education context includes mentoring. | A dedicated job-readiness hub connecting people from outlying islands with mentors and employers.

Admin controls | Staff manage drafts, public content, business profiles and stories. | An admin toggle to enable or disable the mentorship section.

Jobs | SR&C’s job-creation pillar, business profiles and approved field business metrics. | Paid local mentors, training before relocation, employer discovery and a comparison of program employment scenarios.

Funding | Donor/partner pathways, inquiries, accountability, costs and a university project/funding workflow. | Social fundraising through Instagram, Facebook and Twitter/X; mentor/cohort sponsorship and a sustainable operating model for the program.

Partnerships | Public partner information and university/business engagement. | Explore HXP/formerly HEFY and similar organizations as launch partners.

### Daniel’s concept to preserve

- People from outlying islands may arrive at the main employment center without the training needed for available work. This is the problem hypothesis to validate with participants and employers.

- Connect people to the mentorship program before they travel, so they can prepare for work. Honiara on Guadalcanal is the working destination assumption; confirm the pilot geography.

- Employers should be able to find consenting, trained candidates. Daniel describes this as reverse headhunting or reverse recruiting.

- Mentors themselves create paid work. Prioritize local teachers/mentors and ongoing local operations roles, with a goal of keeping wages in the Solomon Islands.

- Explore HXP or similar programs as early partners, while building continuing local delivery capacity.

- Use social accounts to share approved impact and invite funding.

- Explore the example of 9 jobs without the program versus up to 50 with it. Both numbers remain illustrative, not a measured baseline, forecast or achieved outcome.

- Work out who pays wages and how recurring funding covers delivery, technology, maintenance and growth. Preserve the goal of more paid work and more cash reaching local people.

### Suggested INTEX feature scope

Origin: assistant suggestion. Demonstrate a small end-to-end path: admin enables the hub; a learner or mentor submits interest; an employer submits a skill or vacancy need; staff manage these records in the existing CRM. Show a training opportunity with an honest concept/pilot/active status. Use clearly labeled demo data. Full course delivery, automated job matching, payroll and a large hiring marketplace are later scope decisions.

- Only authorized admins can change the toggle, and changes are audited. Enforce the restriction on the server.

- Turning the hub off disables public access and its public intake routes, rather than just hiding navigation. Staff retain existing records.

- Learner, mentor and employer intake is clearly identified, consented, validated and stored with source and status.

- Candidate sharing needs participant consent and staff review. Private profiles and contact/location details are not publicly searchable.

- Employer matching is staff-mediated; the demo does not make automated hiring decisions or guarantee training or jobs.

- In-country use meets the assignment’s bandwidth and accessibility goals. Plan offline/local enrollment and training access for people who cannot use the web hub.

- Social links appear only for verified SR&C-owned accounts. Stories/photos follow consent and human-approval rules.

### Suggested program goals

Origin: assistant suggestions, not confirmed targets. Treat these as goals for a funded pilot after the student build, not promises to deliver employment during INTEX week.

Goal | Starting target to discuss | Measure

Confirm demand | Interview 10 employers and 10 potential learners; obtain 3 employer expressions of interest. | Specific skills, vacancies and willingness to participate; interest is not a funded job offer.

Deliver a small pilot | 10 learners supported by 2 paid local mentors, after funding and delivery arrangements are secured. | Unique learners; mentor hours, pay and full-time equivalents.

Demonstrate skills | 8 of 10 learners pass an employer-relevant practical assessment. | Entry and completion assessment results; attendance alone does not establish skill.

Reach sustained paid work | Aim for 6 of 10 learners entering paid work within 90 days of completion, subject to employer demand. | Verified starts/wages and retention at 90 days after job start.

Keep value local | Aim for 100% of paid ongoing program roles held by Solomon Islanders. | Local paid headcount, hours and wages; outside volunteers reported separately.

Fund continuity | Planning case: launch costs, 6 months of pilot operations and a 3-month operating reserve before hiring. | Available cash and dependable commitments, separated from verbal pledges and spending restrictions.

Make fundraising repeatable | Test a focused campaign and a recurring donor/sponsor offer. | Net funds collected, recurring funding, conversion and fundraising cost; followers are secondary.

### How to compare jobs and local income

Report paid direct program roles, participants placed into existing vacancies, and genuinely additional employer positions separately. A placement into an existing vacancy helps someone earn but does not automatically create a new economic job. Track unique people, paid hours/FTE, employment duration, wages/currency and retention. Deduplicate overlapping roles and exclude unpaid volunteers from paid job counts.

If 9 and 50 eventually use the same definitions, geography and period, the arithmetic is 41 more positions, or about 5.6 times the total. This does not validate the inputs or prove the program caused the difference. Label the presentation comparison Illustrative scenario to validate, and disclose any extra funding needed. Include local program payroll and verified graduate wages as separate income measures.

### Funding and maintenance goals

A financially sustainable nonprofit can use dependable grants, donations, contracts and earned income. If donations fund wages, describe it as a sustainably funded program; do not imply trading revenue pays for everything unless that has been demonstrated.

- Separate startup costs from recurring local wages, training materials/venue/tools, participant access/transport, administration, technology and ongoing maintenance.

- Include website support after students leave, cloud/database/backups/email/domain/API costs, fundraising expenses, fees and equipment replacement.

- Record cost per unit, quantity, timing, currency, source, cash/in-kind status and who pays. Donated inputs still have a replacement cost.

- Monthly funding gap equals operating cost minus dependable funding available for those costs. Runway equals available unrestricted cash divided by monthly net burn when burn is positive.

- Cost per retained placement uses the cohort cost and unique people still in paid work at a defined retention date.

- Explore recurring donors, mentor/cohort sponsors, employer training contributions, eligible grants, university support, local training partnerships, service organizations and approved SR&C business surplus.

- Social media is a route to donors and partners, not a funding source by itself. Measure conversion to collected support and include content/fundraising costs.

### Partner research

Research finding: HXP’s official history (https://hxp.org/about/) identifies HEFY as its earlier name/nickname, changed to HXP in 2021. Treat it as one prospect, with no partnership or commitment assumed. A service organization may help with connections or launch resources; continuing training needs local mentors and employer input.

The official Solomon Islands Labour Division (https://commerce.gov.sb/labour/) lists Employment Services and National Trade, Training and Testing functions. Explore current collaboration/referral pathways without assuming funding eligibility or an agreement.

### Maintaining the second brain

Use the linked second brain as the living idea and decision record in this discussion. Record origin, date, status, assumptions, evidence and open questions. Keep confirmed decisions and hypotheses separate, retain a dated change log, and update this PRD when the team accepts a scope change. No recurring or background update has been scheduled.

## 21 Daniel addition linking dollars to impact

Origin: Daniel idea, November 30, 2026. Track where the Lindleys’ funding goes and translate additional website-related support into understandable local benefits. The original brief already requests accountability and data-driven results. This addition connects receipts, currency conversion, spending and verified delivery to a transparent impact model.

The living second brain (https://chatgpt.com/space/page_1e1897c74bd08191b3cbcbdf9f84bef1) contains the detailed cost catalog, goals, data request and calculation rules. US$10 funding a student for a year is a question to validate, not a cost claim.

### Verified reference points and their limits

CBSI’s November 30, 2026 USD reference is 0.1224 per SBD, equivalent to about SBD 8.1699 per US$1. US$10 is therefore about SBD 81.70 before fees and spreads. Use actual local receipts and the transaction’s own FX rate for accounting; never recalculate old receipts at today’s rate. Currency conversion alone does not establish local purchasing power.

Education benchmark | Published annual fee ceiling | Indicative USD equivalent

Non-urban primary day student | SBD 250 | US$30.60

Urban primary day student | SBD 1,200 | US$146.88

Non-urban junior-secondary day student | SBD 800 | US$97.92

These figures come from the education ministry’s January 21, 2026 notice; USD conversions use the November 30 reference. They are fee ceilings, not actual SR&C bills or full education costs. Actual schools, co-funding, remaining balances and approved exceptions must be checked. On a bill equal to SBD 250, US$10 would cover about 33% of the fee before other costs. A smaller remaining gap could be fully covered; neither case establishes a universal one-year sponsorship price.

Sources: CBSI daily rates (https://www.cbsi.com.sb/data-statistics/exchange-rates/todays-exchange-rates); MEHRD 2026 academic-year notice (https://solomons.gov.sb/commencement-date-of-the-2026-academic-year/). The ministry’s 2024 explanation (https://solomons.gov.sb/compulsory-school-fees-limits/) also identifies family costs such as stationery, uniforms and transport. Do not confuse fees-only support with covering all those costs.

### Suggested funding to impact workflow

Origin: assistant implementation suggestion. Link these records so staff can explain where money went without exposing private donor, student or invoice details.

- Receipt: funding source, date, gross amount/currency, donor restrictions, campaign/source and external payment reference.

- Transfer: sent/received amounts, currencies, actual FX direction/date/rate, transfer fees and net local receipt. Internal transfers are not another donation or an expense.

- Allocation: approved program/project and purpose, restricted/unrestricted balance, committed and available funds. Allocation is not spending.

- Expense: payee reference, date, paid amount/currency, cost category, program, receipt/invoice, reviewer and status.

- Delivery: approved field record showing what was paid for or completed, when, where and how many distinct units/people were supported.

- Outcome: follow-up evidence of attendance/completion, sustained water access or paid work/retention. A payment does not by itself prove the outcome.

Use documented allocation rules for pooled donations rather than inventing a one-dollar-to-one-beneficiary connection. Reconcile receipts, fees, refunds, expenses and remaining balances in the appropriate currencies using actual transfers and recorded FX differences. Keep allocated portions of unspent balances visible.

### Three separate public measures

Measure | Meaning | Display rule

Projected support | What additional usable money could support at an approved unit cost. | Label assumptions, scope, date, capacity and partial funding. No guaranteed outcomes.

Funded support | Resources actually received and allocated; commitments shown separately. | Separate cash from pledges and show restrictions. Do not imply completion.

Delivered support and outcomes | Approved evidence of payments/services, with later outcome evidence where available. | Use actual records and an as-of date; never add projected equivalents to delivered counts.

### Approved local cost catalog

- Student support: actual school, grade, year, invoiced fees or full-cost scope, contributions from others and remaining unfunded gap.

- Mentor time: paid hour or mentor-month at defined hours, wage and chosen delivery/overhead allocation.

- Training cohort: local staff, venue, materials/tools, access/connectivity and coordination, with known capacity.

- Water and shelter: site-specific materials, transport, labor and maintenance costs linked to verified work.

- Every cost definition needs its source, date, location, currency, quantity, validity period, direct/fully loaded scope, co-funding and approving staff member.

No itemized Lindley/SR&C financial ledger has been supplied or verified in this conversation. The client deck’s 977-student figure and other totals do not establish unit costs without matching expense scope and dates.

### Calculator logic and additional funding

- Net usable local funds: actual local receipt minus relevant local charges and the stated shared-cost/reserve allocation, without deducting the same fee twice.

- Potential units: usable additional funding divided by the approved unit cost, then limited by demand, staff, capacity, timing and fixed costs.

- Incremental capacity: capacity with additional resources minus capacity under a comparable baseline. Average and marginal costs can differ.

- Student gap: verified relevant education cost minus confirmed contributions from others, floored at zero.

- Cost per delivered unit: consistently scoped actual expense divided by verified output for the same period.

- Website-attributed donations are not automatically caused by the website. Capture channel/campaign references and label estimated uplift against a defined baseline.

Illustration only: If US$1,000 were wholly available for verified fee gaps of SBD 250 each, the indicative conversion is SBD 8,169.93, enough for 32 complete gaps before fees/capacity constraints, with a remainder. This is not a forecast of 32 additional students attending or completing school. Replace both funding and unit costs with real inputs before making a donor claim.

### Suggested goals and acceptance checks

- Every recorded receipt/expense has a source, category and evidence, or a visible unresolved flag. Review reporting periods for unexplained differences.

- Every public cost-to-impact claim uses an approved, dated cost definition. Missing, expired or unapproved prices cannot appear as verified conversions.

- Staff can record or import receipts, transfers, allocations and expenses under permissions and audit logging; corrections remain traceable.

- Test mixed currencies, partial payments, co-funded support, charges, refunds, absent receipts, expired unit costs and repeated imports.

- Separate local payroll, service delivery, technology/maintenance, administration/fundraising and unspent resources honestly.

- Establish one validated education-support unit and one mentor/training unit before making numeric sponsorship promises.

- For INTEX, demonstrate one cost unit and a small funding-to-approved-delivery path with labeled demo data. A full accounting replacement or bank integration needs its own scope decision.

### Data request to prepare for the Lindleys

Ask for current program budgets and actual expenditure, recent school invoices and unpaid fee balances, local wages and hours, supplier invoices/quotes, transfer and processing fees, funding restrictions and matching delivery records. Clarify whether a dollar example refers to fees only, all support, a term, a year or a student’s remaining gap. Keep this new idea’s origin separate from research findings and proposed implementation details.

## 22. Daniel design direction and visual website editor

Origin: Daniel idea and requested design direction, November 30, 2026. The public website should feel modern, warm, personal and inviting, with the polish Daniel associates with Framer, React and TypeScript. The emotional focus is the Solomon Islanders and their lives, rather than a corporate presentation of SR&C. Daniel wants genuine photos from the organization, some fun and personality, and a fundraising page that encourages people to help.

Daniel also wants an admin experience inspired primarily by Framer and Wix: staff can edit the fundraising page, About and other public pages, add elements and arrange React-based sections without programming. He mentioned GoDaddy Airo and Replit as other reference points, with Framer/Wix the main emphasis. This is a design/editor expansion; a full replica of those platforms is not an original assignment requirement.

### Original requirements and the new scope

Origin | Requirement or idea
Original client wishlist | Staff manage public pages, results, business profiles and stories without a developer; drafts, editor/admin publishing and version history; consent withdrawal; original brand; responsive and accessible public experiences.
Original technical constraints | AWS Beanstalk, PostgreSQL-compatible RDS/Aurora, required course evidence, under 1 MB first load on screens used in-country, readable content within 5 seconds on slow 3G, WCAG 2.2 AA and Trello Lighthouse Accessibility at least 90.
Daniel addition | People-first visual identity, strong genuine photography, warm fundraising page and a much richer Framer/Wix-style visual React component editor across public pages.
Assistant recommendation | A reusable section builder with a live preview, controlled design options and an approval workflow first; advanced freeform canvas editing later.

Status: capture the full vision, then choose its release scope with the team. React and TypeScript are Daniel’s preferred direction; package/framework choices and editor scope below remain proposals. Creating this specification does not mean the website/editor has been implemented.

### Public design brief

Desired first impression: a person should quickly understand who lives here, what people are building, what stands in their way and how a useful contribution could help. Empathy should come from real lives, agency and evidence.

Suggested visual direction: warm off-white backgrounds, deep green/ocean tones, a restrained sun-warm accent, generous spacing, readable type, softly rounded images/buttons, varied editorial layouts and subtle motion. Use free licensed web fonts, preferably one compact family or a carefully budgeted pair. These are suggestions, not approved brand tokens.

Avoid a generic corporate/SaaS treatment: repetitive feature-card grids, stock business imagery, invented testimonials, excessive gradients, giant unexplained numbers or animation that delays the story. A playful detail is useful when it supports the content rather than distracting from it.

Use authentic SR&C-supplied photos showing local work, learning, relationships and everyday activity. Choose images with participants’ agency and dignity, supported by consent, captions and context. Do not manufacture beneficiary stories or use synthetic people as evidence of actual impact. Keep donor-facing language clear and inviting; donors/sponsors are not being offered investment returns.

### Fundraising page story and public page map

Assistant suggestion for the fundraising page sequence:

- A compelling real photograph and a short people-centered headline explaining the opportunity.
- A specific, consented story in the person’s own verified voice where available.
- A clear need and what local staff/community members are doing about it.
- A few approved, dated results with understandable definitions.
- Concrete contribution options, with a funding-to-impact explanation and assumptions.
- A simple account of where money goes, with maintenance and staff costs visible.
- The next action: an approved donation route, sponsor inquiry or partnership conversation.

The primary action should be easy to find early and available again after the story. It must lead to an actual authorized payment service or an honest inquiry flow; do not simulate a completed donation. The site should work for people who want to learn before contributing.

Public route or content type | Purpose and editable content
Home | Human introduction, mission/pillars, featured stories/photos, approved results and clear next action.
Fund or Give | Campaign story, funding purpose, approved contribution options and transparency; final route/name to decide.
About | History, board/leadership, local team, partners and legal facts.
Pillar pages | Education, basic needs and job creation with approved projects, photos, stories and results.
Businesses | Profiles, employment information and progress toward self-sustaining operation.
Impact and Accountability | Approved data, map/list, as-of dates, money allocation and reports.
Get involved and Contact | Existing donor/university/business paths, named contacts and required inquiry forms.
Mentorship | Daniel’s separately labeled proposed hub; visibility controlled by admin.
Story or campaign detail | Reusable templates driven by staff content rather than hardcoded pages.

The fundraiser page is a conversion destination, not a replacement for the rest of the original sitemap. Admin and field workflows remain application features, not arbitrary public page layouts.

### The visual editor staff would use

Assistant recommendation: implement one staff-facing website editor with these areas:

- Pages: page list, status, navigation placement and creation from approved templates.
- Sections: a catalog of available components and a readable outline of the current page.
- Live preview: the actual public renderer, with desktop, tablet and mobile preview sizes.
- Selected section controls: plain-language content fields, image selection, layout variant, approved color theme and spacing choices.
- Media library: image search, upload, resize/compression, crop/focal point, caption, alt text and consent details.
- Publishing bar: saved status, validation issues, preview, version history, submit/publish and revert.

A staff member selects a page, clicks a section, edits fields, adds another section, moves it up or down, checks mobile preview and publishes through the allowed role. They never need to edit JSX, TypeScript, deployment settings or database queries. Drag-and-drop is convenient, but every ordering task also needs keyboard-accessible controls.

### Editing capabilities and boundaries

Capability | First release recommendation | Expanded editor vision
Content | Edit text, photos, captions, buttons, links and selected collection content. | Richer inline editing and more content types.
Structure | Add, reorder, duplicate, hide/show and remove approved sections; create pages from templates. | Nested layout containers and more flexible composition.
Design | Choose approved variants, themes, spacing, image ratio/focal point and alignment. | Advanced layout controls with responsive overrides and validation.
Shared elements | Manage global navigation/footer/contact/social links with preview of site-wide effects. | Reusable saved sections and controlled global instances.
Publishing | Draft, autosave, preview, version history, editor/admin publish, unpublish where appropriate and rollback. | Scheduled publishing, collaborative editing and richer approval workflows.
Component creation | Staff create new page elements by combining registered components. Developers add entirely new component types. | A funded developer extension system; arbitrary executable staff code is not required for no-code editing.

The full Framer/Wix-like canvas vision remains recorded. A general-purpose builder, arbitrary CSS/JavaScript, nested freeform layouts, multiplayer editing and marketplace-style plugins are separate engineering projects. The first release should prove the real publishing workflow instead of only showing a mock canvas.

### Suggested initial component library

Component | Staff edits | Protected data or behavior
Hero | Headline, supporting text, real image, approved CTA, crop and layout variant. | Semantic structure, contrast-safe options and responsive behavior.
Story with photo | Verified story text, consented image, caption and layout. | Consent status and attribution.
Photo gallery | Approved assets, order, captions and alt text. | Compression, accessible navigation and privacy filtering.
Impact numbers | Display labels and approved metric selection. | Figures, definitions and as-of dates come from approved data.
Funding to impact | Explanation, selected approved cost unit and CTA. | Cost source/date, funding calculation and projected/funded/delivered distinctions.
Program cards | Select approved pillar, business or mentorship records. | Record permissions and program status.
People quote | Real quote, attribution and consented portrait. | No invented testimonial; consent and source required.
Partner strip | Approved partner records and logo assets. | Verified relationship; prospects are not displayed as confirmed partners.
Accountability summary | Explanation and approved report links. | Financial figures and documents approved through the data workflow.
FAQ | Questions and answers in simple fields. | Keyboard-operable disclosure behavior.
Inquiry or support CTA | Audience, wording and approved route. | Validation, consent, rate limiting and actual form/API behavior.
Rich text section | Accessible headings, paragraphs, lists and links. | Sanitized content and permitted semantic formatting.

Prioritize a smaller subset for INTEX if needed. Keep global header/footer consistent and protected from accidental removal. Required privacy/contact access must remain available. Impact maps and other heavier modules are separate optional loads that still need their own performance evaluation.

### How React components become editable pages

Assistant architecture proposal: developers register each React component once with a type identifier, typed properties, editable fields, defaults, allowed variants, validation rules, responsive behavior and an explicit schema version. Staff change validated content/layout data; the app renders it through those approved components.

A saved page stores stable section IDs, component types, validated properties and approved data references in PostgreSQL. The public application reads only the published revision. The admin editor reads drafts and renders a preview with the same components. Text and approved layout changes need publication, not a fresh code deployment. Entirely new component logic still needs a developer and normal deployment.

Do not compile arbitrary staff-authored JSX or execute code stored in the database. Do not let layout controls overwrite calculated impact, fee benchmarks, consent requirements or financial records. References point to the existing approval-protected records.

### Build or configure decision

Research finding: Puck’s official documentation describes an MIT-licensed, open-source React visual editor supporting custom components and fields, stored data, viewport previews and editor permissions. It is a candidate to embed in the team’s app, not an adopted dependency or proof that the whole system is ready. Official Puck overview (https://puckeditor.com/docs/editor/overview)

Assistant recommendation: time-box a technical spike comparing a Puck-based editor with a simple custom section/form editor. In the spike, register a Hero and Story section, persist a draft, reload it, preview at mobile width and publish through the real server. Measure bundle size, keyboard usability, server validation and migration effort. If the candidate fails those constraints, use the simpler editor and keep the richer canvas as future scope.

Framer and Wix are interaction/design references, not replacement production hosting for this assignment. The required app deployment remains on AWS Beanstalk.

### Application structure and data

Proposed stack: React and TypeScript for the public component system and editor, with the team’s selected Node backend on Beanstalk, PostgreSQL-compatible RDS/Aurora, S3 for media and existing authentication/MFA/roles. Confirm the exact React/framework/build versions before implementation.

Server-render or otherwise pre-render public content so the story is readable before large client bundles load; React supports rendering HTML from a Node server. Keep editor code out of public visitor bundles. Restrict hydration to necessary interactions where the chosen framework supports it. Hosting a Framer-like experience does not require hosting on Framer. React server-rendering reference (https://react.dev/reference/react-dom/server/renderToPipeableStream)

Candidate table or record | Purpose
Page | Stable ID, title, unique slug, page type, navigation and draft/published revision pointers.
PageRevision | Immutable revision, schema version, author, timestamps, base version, status and validated section data.
Section identity or typed relational section | Stable section ID, type, position, allowed properties and approved data references; structure depends on final normalized model.
SiteSettingsRevision | Global navigation, footer, approved theme/font choices, social/contact links and mentorship visibility setting.
Existing media and consent records | Reuse approved assets, consent metadata and withdrawal state.
PublicationAudit | Actor, revision, action, checks, time and rollback relationship.

A JSONB layout can be a practical bounded page document, but do not move all business data into opaque JSON. IS 402 still requires documented 3NF normalization, surrogate keys, ERD, SQL create/populate scripts and explicit relationships. Decide with the database lead how to represent sections and references, and document any layout-document boundary. Enforce reference integrity server-side if some references live inside JSON.

### Save preview publish and restore

- Open the current draft and its base revision.
- Edit through constrained fields and section controls. Show Unsaved, Saving, Saved or Failed accurately; preserve unsaved work on a network error.
- Save with optimistic version checking. If someone else saved first, show a conflict; do not silently overwrite their work.
- Preview the exact revision through an authenticated preview path; draft URLs are private and previews are not indexed.
- Validate schema, required content, links, approved assets/consent, safe theme choices and known accessibility/performance issues.
- Editor/admin publishes an exact saved revision. Commit the published pointer and audit event atomically; refresh caches so visitors see one coherent revision.
- Revert by publishing a validated earlier revision as a new event. Revalidate references and consent; restoring a page never restores withdrawn permission to show a person’s photo.

Live approval/consent filters remain active even when a page revision is cached. Publish errors leave the last good revision available. Unknown component/schema versions produce a safe editor error and keep the valid live page; they do not execute untrusted code or leak drafts.

### Accessibility and performance acceptance

Original requirement: WCAG 2.2 AA; Trello template Lighthouse Accessibility at least 90. Assistant quality target: aim higher, while keeping the required threshold explicit. W3C says conformance evaluation combines automated tests with human evaluation; a Lighthouse score alone is not proof of conformance. W3C conformance guidance (https://www.w3.org/WAI/WCAG22/Understanding/conformance)

- Public pages and admin editing work by keyboard; section movement has move-up/down controls and announced state changes.
- Use semantic headings/landmarks, visible focus, descriptive links, labeled forms and meaningful error messages. Check focus order when sections move.
- Use contrast-checked themes; warn/block unsafe combinations. Meaningful images require useful alt text, while decorative images are explicitly marked and handled appropriately.
- Motion respects reduced-motion settings; no scroll hijacking or required autoplay video. Dialogs manage focus and return it on close.
- Test mobile, desktop, zoom/reflow, long text and missing-image cases. Manual review is still needed for alt-text quality, reading order and story comprehension.
- Use compressed responsive image derivatives and a focal point, reserve image dimensions, prioritize only the main image and lazy-load lower content. Remove location metadata from public derivatives where appropriate.
- Keep each in-country page/screen under 1 MB on first load, with main content readable in five seconds on the required slow-3G setup. Preview sizes do not replace real device/network testing.
- Measure the editor itself if staff use it in-country. If the rich editor cannot meet the requirement, provide a lighter section/form editing path for those users or defer the rich canvas; do not silently exempt admin pages.
- Consent withdrawal removes public display and access through the existing media workflow, including references from old revisions and published copies.

### Proposed acceptance demonstration

A nontechnical staff tester can, without developer assistance, open the fundraising page in admin, edit a headline, choose a consented image, add/reorder a section, preview mobile, publish and see the change on the real public URL. They can then restore a prior revision. Record the time, errors and help required; a suggested usability target is completion within ten minutes after sign-in.

Verify that drafts remain private, viewer roles cannot write, impact numbers cannot be typed over, concurrent edits preserve both versions, and a withdrawn photo stays hidden after rollback. Run Lighthouse on the required key pages and manual keyboard checks on both public and editor flows.

For the emotional direction, ask five representative testers what they think the site is about, who it helps and how they can help. Suggested target: at least four can answer all three and describe the experience as warm/trustworthy. This is a proposed research measure, not a measured result.

### Sprint work and scope tradeoffs

Work package | Suggested lead and pairing | Completion evidence
Human story and visual direction | Daniel leads product decisions; all sketch, test and review. | Photo/consent inventory, story hierarchy, original required design alternatives.
Component schema and shared rendering | Developers choose a primary owner; pair with database lead. | Hero/Story type definitions, save/reload test, public and admin render parity.
Visual editing and media controls | Developer assigned by team; review with actual staff/proxy tester. | Add/edit/reorder/preview with keyboard controls and image consent checks.
Data, roles and publishing | Pair database/backend and infrastructure owners. | Versioned saves, permissions, publication/rollback and audit tests.
AWS integration and performance | Infrastructure lead plus component/editor developer. | Live URL, no public editor bundle, measured load/keyboard/Lighthouse results.

These do not change the confirmed Scrum roles: Daniel is Product Owner and Ivy is Scrum Master, and both develop. The team should estimate actual cards and decide what fits before adding sprint commitments. A fuller visual builder competes with offline sync, database evidence and AWS work. Preserve those original deliverables and explicitly record any staged editor scope.

### Research references and decisions still open

Framer documents editing text, images, component properties and CMS content, with permissioned review/publication. Wix documents a selection/Inspector model for design, layout and responsive controls. These are inspiration references; our feature list above is a proposed design. Framer on-page editing (https://www.framer.com/help/articles/on-page-editing/) · Wix Inspector (https://support.wix.com/en/article/studio-editor-using-the-inspector-panel)

Decide: which approved photos and stories are available; final fundraising route and donation destination; first-release section types; simple custom versus embedded editor; exact publish roles/global-edit permissions; database representation; maintenance owner after students leave; and whether any enhanced editing will be used on Solomon Islands devices.

Change log, November 30, 2026: Recorded Daniel’s warm people-first visual direction and Framer/Wix-style public-page editing vision. Added an assistant-proposed implementation spec, phased scope, data/publishing model and accessibility/performance checks. No production website or editor was built or published by this planning update.

## 23. Meeting notes: navigation, partnership inquiries and dashboards

Recorded November 30, 2026. Origin labels distinguish original brief requirements restated in this conversation from Daniel/team design directions and assistant-proposed implementation details. Discussion is captured as planning direction, not proof of completed features or team-wide acceptance. Earlier requirements remain in force.

### Public pages and navigation

Page or element | Direction from the discussion | Planning interpretation
Home / landing page | A visually rich introduction, inspired by the University of Utah site’s welcoming opening view. Show the mission and what the organization does, with attractive UI. | Home is the entry point. About Us content may be incorporated, but whether Home and About Us are one page remains open. Inspiration is not permission to copy branding or assets.
Work With Us | The fundraising/fund page is described as Work With Us. Bring opportunities and the partnership inquiry together so organizations can see what SR&C does in one place. | This is the current proposed public label for the previously named Fund/Give page. Keep clear donor and business/partner paths; potential supporters should immediately understand how to help.
About Us | Explain the organization and present charts: money raised, people helped and jobs created. | Use approved, dated measures with explicit units and definitions. Decide whether this is a separate navigation destination or a homepage section.
Solomon Islands | A page introducing the islands and people, building understanding and an emotional connection alongside the organization’s work. | New proposed page. Use locally informed, accurate stories and geographic context; clarify Honiara is on Guadalcanal.
Header and page actions | Organization logo in the corner; top navigation tabs/links, plus buttons within page sections such as What We Do, Work With Us and Learn More. | Navigation links and section buttons may lead to the same destination. Use links for navigation and buttons for actions; distinguish them visually and accessibly.
Admin | Internal editing, CRM and dashboards. | Staff access through a discreet sign-in route; not a primary public navigation tab. This interpretation of “won’t be a tab” is provisional because its reference in the transcript is unclear.
Social media | Include the organization’s social presence. | Retain Daniel’s earlier Instagram, Facebook and Twitter/X ideas; actual account URLs and ownership remain to be supplied.

Previously discussed program/pillar, accountability, contact and optional mentorship pages remain in the plan. This conversation does not silently delete them or the original required workflows.

### Mission video and content dependencies

Daniel/team proposes a mission video compiled from the organization’s photographs and materials using Higgsfield AI (the transcript says “Hicksfield”; product name interpretation). Learn More can lead to or reveal this video. This is a planned tool choice for making media, not an instruction to generate a video now or an original assignment requirement.

Materials were reportedly being sent “today” during the November 30 discussion. Record their actual receipt rather than assuming delivery. Collect the logo, original photographs, captions, names/quotes where authorized, organization descriptions, financial/impact documents and social links. Assign a content owner and verify dates, permissions and permitted uses before publication. Preserve the authentic people-first direction; the “sad puppy” remark appears to be conversational humor, not an approved design requirement.

Assistant-proposed video acceptance criteria: a poster image and click-to-play playback; no automatic video download or autoplay that defeats the bandwidth target; captions for speech and meaningful audio, a transcript and descriptions of meaningful visual information as needed; keyboard-operable controls; consented assets and accurate claims. Validate the player on the actual low-bandwidth test profile. An AI-assisted edit must not fabricate beneficiary evidence or testimonials.

### Original CRM requirements restated in the meeting

The existing brief already requires notes and additional contacts for records, an assigned owner, status tracking, filtering and admin-only CSV export. Preserve the canonical five statuses: New → Contacted → In conversation → Partner/Donor → Closed. The transcription “partner and donor enclosed” is interpreted using this existing source list; it is not evidence of a new combined status or separate Partner and Donor stages.

Filter by inquiry type, status, pillar and owner. CSV export is admin only, enforced by the server as well as the UI. Preserve the existing requirements for inquiry history, repeat-contact handling, spam protection, the five-business-day follow-up flag and safe CSV formatting. Proposed record detail shows organization, primary contact, additional contacts, original submission, dated notes, owner and status-change history in one place.

### Who submits the inquiry and what happens next

The discussion clarifies a core journey: another company or organization wants to work with SR&C, opens Work With Us and submits the inquiry form. That person is the submitter. This business partnership path does not remove the original form’s donor, funder, university, volunteer/mentor and other inquiry types.

Assistant-proposed workflow: validate the submission and contact consent; save the inquiry and contact linkage; set status New; assign staff using a configurable rule or a designated intake owner; send a fixed acknowledgment to the submitter and notify the assigned staff member by email; staff then add notes/contacts and advance the relationship. Provide an unassigned queue and intake fallback notification if assignment cannot be resolved, so a record cannot disappear.

Keep the acknowledgment distinct from a staff response. Acknowledge receipt without promising a partnership or response date that has not been agreed. Use durable, retry-safe email jobs so retries do not produce duplicate acknowledgments or lose the inquiry. Show delivery failures to staff. AI-written response drafts retain human review before sending. Proposed test: one valid submission creates one inquiry and one of each notification; a mail outage preserves the record and allows recovery.

### Three roles: preserve the source and record the wording conflict

The original brief and current PRD specify Admin, Editor and Viewer. The meeting transcript sounds like “admin, editor, reviewer.” Keep Viewer as the working third role until the team clarifies whether Reviewer was a spoken synonym, a rename or a role with approval powers. Do not introduce a fourth role or silently grant approvals.

Role | Current baseline | Clarification needed
Admin | Manage staff/permissions and privileged settings; CSV export permitted. | Final permission matrix for financial approvals, publishing and administration.
Editor | Perform authorized content/record editing within the existing matrix; no CSV export. | Which proposed financial/scenario inputs this role can maintain.
Viewer | Read authorized information; no write or CSV export. | If Reviewer was intended, whether review/approval is genuinely required and how this reconciles with the original third role.

Record approval capabilities as explicit permissions. Naming a person “reviewer” for a task does not itself grant application privileges.

### Public impact and internal financial visualizations

Daniel/team additions: show money raised, people helped and jobs created publicly where approved; inside admin, show this month’s money, next month’s projected money, remaining runway, how many employees funding can sustain and how many local jobs the program supports. Use clear, clean charts connected to stored records.

Visualization | Definition and proposed behavior | Safeguard
Monthly funding | Actual receipts by month, with selected reporting currency and optional comparison period. | Separate gross receipts, fees, net available resources and restricted balances. State whether month refers to receipt or accounting recognition.
Next-month projection | A scenario built from recurring support, dated commitments and separately labeled assumptions. | Never count projected donations as cash received. Show method, forecast date and low/base/high cases where useful.
Runway | Under a constant-burn scenario: unrestricted cash available ÷ monthly net cash burn. | Include wages, program delivery, hosting, maintenance, fundraising/admin and fees; exclude restricted cash unavailable for these costs. If burn is zero/negative, show “no finite runway under these assumptions,” not a misleading month count. A dated cash-flow schedule is needed for lumpy payments or changing income.
Employees sustainable | Affordable paid roles or full-time equivalents over a stated funding horizon, using local wage and employment-cost inputs. | State horizon, hours/FTE basis, recurring costs and non-payroll commitments. Do not infer permanent jobs from a one-time donation.
Local jobs supported | Unique paid local people, roles and/or FTE, each named and counted consistently for the selected period. | Separate SR&C/mentor payroll from external employer placements, jobs created from existing jobs supported, and current counts from projections. Avoid duplicate counting.
People helped | Verified unique recipients or service events according to the approved metric. | A person and a visit are different units; define timeframe and deduplication.
Money raised publicly | Approved period total and clearly labeled currency, with a link to accountability details. | Reconcile to the ledger; no donor identities or restricted internal details leaked.

These are assistant-proposed definitions for Daniel’s requested displays, not validated budgets or forecasts. Use actual wage, cost and funding records before numerical claims. Earlier illustrative 9 versus 50 jobs remains an illustration, not evidence.

### Dashboard behavior and acceptance checks

Assistant proposals: common date/program/pillar filters; actual-versus-projected series with distinct styling and explicit labels; drill-down from an authorized total to supporting receipts, expenses and employment records; currency/rate date and data-as-of labels; empty/missing/stale-data states; accessible text summaries and data tables so color or chart shape is not the only information channel. Public pages use approved aggregates; internal projections, payroll and contact information stay permission-protected.

Proposed checks: totals reconcile to the selected ledger period; partial months and USD/SBD conversion do not mix silently; forecasts change when assumptions change while actuals remain unchanged; restricted funds do not inflate payroll runway; zero burn and missing wage inputs show understandable states; duplicate recipients/jobs are excluded according to the metric definition; public charts never disclose unapproved records; all charts can be understood with a keyboard and a text/table alternative.

### Next decisions and work packages

- Confirm whether About Us is its own page or the homepage, and confirm Work With Us as the final navigation label.
- Confirm whether the third role is Viewer or Reviewer and document any permission change against the original requirement.
- Confirm content delivery, accountable asset owner and permission/consent evidence.
- Identify who makes the mission video, its story/script, approved assets and accessible output.
- Choose the intake owner/assignment rules and configure email delivery/recovery.
- Approve metric definitions, reporting period/currency, local cost inputs and forecast assumptions before writing chart claims.
- Split implementation into public navigation/content, CRM/email/roles, ledger/metrics API, and dashboard/integration checks; the four teammates choose actual card owners and estimates. Daniel remains Product Owner and Ivy Scrum Master; technical assignments are not newly confirmed here.

Change log: Captured the November 30 discussion, reconciled CRM restatements with existing requirements, preserved ambiguous wording explicitly, and added proposed dashboard definitions and acceptance checks. No website, video, email or dashboard was built, published or sent by this notes update.



## 24 December 1 source verification

December 1, 2026 source audit: all project subpages, the complete brief and schedule, 9 client pages, 29 professor slides and planning templates were rechecked. SQL and ERD are file uploads; Monday is submitted; kudos may appear in the current feed. The no-direct-payment-processing boundary in section 3 is an assistant recommendation, not an original instructor prohibition. See the dated coverage report for evidence, remaining slots and limits.

[Dated source coverage report and snapshots](research/course-source-audit-2026-12-01.md)

Team decisions, estimates, vendor selections and test results remain to be filled with actual evidence. Keep this document aligned with changes to the assignment brief, your copied templates and instructor clarifications.
