# IS 402 normalization discussion

This is a working discussion record, not the required Excel workbook or a completed 3NF proof. The [course requirement](../prd-readable.md#2-course-constraints-and-evidence) calls for separate workbook tabs for original/unstructured data, 1NF, 2NF, 3NF, then 3NF with surrogate IDs, followed by an ERD and PostgreSQL create/populate SQL that matches the app.

## Confirmed source decisions

- Drew, December 1: public users need logins and may have distinct donor, funder and partner roles/profiles.
- Drew, December 1: a project or business may belong to multiple pillars.
- Drew, December 1: a person may simultaneously be a personal donor, funder and institutional representative (for example, president), and the institution may offer volunteers. Public role categories are **not mutually exclusive**.

## ERD scope answers — December 1, 2026

**Confirmed by Drew:** include the full core app (public accounts, CRM, programs, field review, consent/media and CMS) plus actual donations and volunteer hours. Leave optional university scoring and financial forecasts for later. Zeffy gifts may be made without a website login, and a donor is linked to an account only after identity is confirmed. Staff also record received cash/check/bank gifts outside Zeffy with evidence and approval. Volunteer hours are recorded shift by shift and approved by staff. These answers supersede the open donation-source/hour-granularity questions below. The [revised ERD candidate](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd.md) incorporates them; normalization tabs and Daniel/team schema review are still required.

## Modeling consequence to test during normalization

Use one identity for a person, separate role/affiliation facts, and a distinct organization record. An affiliation can carry a position such as president and dates. A personal submission and an institutional submission must identify the acting person and, when applicable, the represented organization. The original 18:07 [ERD draft in PR #13](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/13) gave funder and partner profiles a single organization FK; the revised candidate replaces that with many person–organization affiliations. The workbook still needs to show the relevant dependencies before the design can be called normalized and approved.

## Proposed first teaching example

Begin with one raw inquiry that has submitter name/email, organization and position, multiple pillars, and multiple support interests. Show the repeating values in the original-data tab. In 1NF make values atomic and identify the natural row key. In 2NF remove attributes dependent on only part of a composite key. In 3NF remove transitive dependencies such as organization details and pillar/support labels. Add surrogate IDs only in the final separate tab, so synthetic IDs do not hide the partial-dependency reasoning. Then repeat the process for field observations, media/consent and the remaining launch data before revising the ERD.

## Confirmed transaction scope and next raw-record questions

Drew confirmed on December 1 that the database must hold **actual donations and volunteer hours**, in addition to inquiries. These are separate facts: an inquiry is interest, a donation is money actually received, and a volunteer-hour record is work actually performed. The earlier ERD draft in PR #13 omits the latter two and must be revised after normalization. Do not infer that the website itself processes card payments: PRD §3 recommends no direct card processing or real bank transfers in the student build. That is an assistant proposal (BOUND-01), not an original course/client prohibition; see the [December 1 source audit](../research/course-source-audit-2026-12-01.md). Record verified receipts/imports with an external reference if payment occurs elsewhere.

Proposed raw donation record for the original-data tab: legal giver person or organization, optional website account and acting representative; received date/time; amount; currency; external receipt/reference; campaign/source; restriction or designated purpose; status/verification; and any allocated projects. Distinguish a pledge from a received gift and a refund from a new negative gift. One person may make many gifts; one organization may give through several representatives.

Proposed raw volunteer-work record: person who worked; sponsoring organization if any; project/business and pillar; work date; hours or start/end times; work description; recorded/verified by; and approval status. One person can work many shifts; one shift can be associated with an institution without making every member of that institution a volunteer. Unpaid volunteer hours must not be mixed with paid employment hours.

**Historical questions, answered above:** (1) Donations may come from Zeffy or staff-verified offline gifts; the site does not need its own card/bank collection for this model. (2) Record each volunteer shift with staff approval.

## Proposed donation collection path — 2026-12-01T18:31:18Z

**Assistant recommendation, awaiting SR&C/team confirmation:** Place a Donate action on the SR&C site that opens an organization-owned, processor-hosted donation page. A hosted processor collects payment credentials; the app stores verified receipt metadata rather than card/bank details. An optional bank transfer/ACH route may suit institutional gifts after the organization confirms accounts and reconciliation, but a plain intake form or return-to-site page is not proof of received funds. Preserve separate inquiry, pledge and settled/received donation facts; record external transaction ID, amount, currency, date/status, acting person and optional organization, fee/refund where available, and evidence/source. Use provider events or a reconciled import; do not count a click or redirect as a completed gift.

This is a design proposal, not a selected provider, live payment setup, fee quote, or authorization to collect money. Sources: [Stripe hosted Checkout and post-payment events](https://docs.stripe.com/payments/existing-customers?platform=web&ui=stripe-hosted), [PayPal Donate SDK](https://developer.paypal.com/sdk/donate/), and [PCI SSC guidance on outsourced payment pages](https://www.pcisecuritystandards.org/faqs/1438/). PRD §3 proposes excluding direct card processing or bank transfers; it does not establish an instructor prohibition or authorize payment activation.

## Provider research update — 2026-12-01T18:41:34Z

**Confirmed by Drew:** SR&C is a US nonprofit with no payment account yet. **Assistant recommendation:** Zeffy is the first hosted donation route because its current published nonprofit price is $0, funded by optional donor contributions, and it offers card and US ACH payments. A direct-debit-style donor form still requires bank verification, processing, failure handling and reconciliation; these remain with the provider rather than SR&C's student app. ACH may remain processing for 5–10 business days, so a donation row cannot become `received` from form submission alone. The provider choice and real fundraising activation still need an authorized SR&C representative and campaign URL. See [payment handoff](../payments/zeffy.md). This updates the earlier open provider question; it does not finish the normalization workbook or revise PR #13.


## U.S. donor tax and volunteer expense extension - December 1, 2026

Daniel confirmed most donors are U.S.-based and requested tax-aware tracking with legal-status placeholders for later handoff. See [candidate records and dependencies](donation-tax-records.md) and [sourced tax research](../research/us-donor-international-tax-2026-12-01.md). Add legal recipient/eligibility history, donor-versus-representative identity, donor benefits, acknowledgment snapshots/corrections, noncash items and volunteer expenses/reimbursements to the raw-record discussion. Volunteer hours remain a separate non-deductible service measure. Preserve received gift, transfer, pledge, refund and platform tip distinctions. Do not equate an amount documented by the charity with the donor's final allowed deduction. These are normalization inputs/proposals, not a revised ERD or database migration; coordinate with Drew before applying schema changes.

## Daniel's normalization continuation - 2026-12-01T21:19:35Z

See the [review and requirement evaluation](normalization-review-2026-12-01.md): independent inquiry pillar/support selections; editable profiles and inquiries with version history; staff-reviewed corrections to approved hours and verified donations; and split/unallocated gifts handled by staff while keeping the donor flow short. These directions follow Daniel's December 1 answers. The note distinguishes confirmed behavior from proposed revision keys and allocation implementation. Earlier historical-data/edit-permission questions are answered; no workbook, SQL or new ERD is produced by this discussion.

## Multi-project volunteer entry - 2026-12-01T21:24:48Z

**Confirmed by Daniel:** allow a volunteer to split hours across multiple projects in one simple, self-explanatory form without repetitive entry. Several projects may be available to the volunteer. Working on one thing at a time is recommended, not an enforced single-project restriction; simultaneous project involvement is allowed.

**Assistant UX proposal:** enter volunteer/date and shared session details once; show one project/time row by default and an optional Add project action. Additional rows ask only for the project and its share of time, with a visible total. Project selection alone must not require repeating the whole form. Keep staff review for changes to approved hours as already confirmed. No production interface or acceptance test has been completed.

**Normalization consequence (proposal):** separate a volunteer work session from its project time allocations. Session-level facts depend on the session key; project-specific minutes depend on an allocation key. This supersedes the candidate ERD's exactly-one-target-per-shift simplification for the form/session, but does not modify Drew's branch or approve final table names. A child allocation can retain exactly one valid project/business target and applicable pillar. Decide whether repeated same-project segments need their own identity before choosing a composite candidate key. Derive displayed total from allocation minutes; avoid two independent editable totals.

**Next unresolved business rule:** when one elapsed hour benefits two projects simultaneously, recommend splitting that one hour between them so total volunteer time remains one hour, rather than counting two hours. Multiple project involvement does not itself settle whether overlapping time can be counted more than once. Ask Daniel before asserting this as confirmed. This determines reporting integrity and allocation validation, not an extra required donor/volunteer interaction.

No workbook tab, SQL, ERD revision, live database, app behavior, board completion or deployment is claimed.

## No double-counting volunteer time - 2026-12-01T21:27:42Z

**Confirmed by Daniel:** one actual hour that benefits two projects must be divided between those projects, not credited as a full hour to each. This resolves the preceding simultaneous-time question. Multiple projects remain supported in one simple form, with shared information entered once.

**Assistant implementation proposal:** capture actual worked duration once and allocate that duration across project rows; prefill the first row with the total and show allocated/remaining minutes as the user splits it. Do not require duplicate entry of the session details. At submission, allocation minutes must equal actual worked minutes; a one-hour session can be 30+30 or 40+20, never 60+60. Use one documented precision and reject nonpositive allocations. If start/end clock times are later supported, subtract breaks and distinguish elapsed time from actual worked time. Exact clock/break inputs are not yet confirmed.

**Normalization and reporting:** actual worked minutes is a session-level source fact; allocation minutes is a child-row fact. The displayed allocated total is derived from child rows, not another independently editable field. A stored actual duration is justified only as the separately captured source measurement, with reconciliation enforced; if the UI instead captures only child minutes, derive the session total. One session can have many allocations; project reports sum allocation minutes, and overall reports must not multiply session duration through a join. Staff review remains required for corrections to approved hours. Overlapping sessions for the same person need a duplicate/overlap review when sufficient time information exists; do not claim date-only records can prove absence of overlap.

**Unexecuted acceptance examples:** 60 actual minutes with 30+30 allocated passes; 60 with 60+60 fails; 60 with 40+10 prompts for the remaining 10 before submission; project totals reconcile to the approved session total. These are proposed checks, not completed tests or a normalized-workbook certification.

**Next unresolved question:** who may submit volunteer hours initially: volunteers themselves, staff on their behalf, or both? Recommendation: both, with worked-by and entered-by recorded separately and staff approval retained. This determines the identity relationships without adding repetitive form fields.

## Simple hour submissions by volunteers or staff - 2026-12-01T21:30:28Z

**Confirmed by Daniel:** both volunteers and staff may enter volunteer hours, with staff approval still required. Entry must remain simple for either person. Daniel compared self-service time recording to Workday clock-in/clock-out, while emphasizing very small, low-data, simple form submissions. This confirms the entry workflow; it does not explicitly require a live timer, payroll system or attendance monitoring.

**Assistant UX proposal:** start with a compact manual form. Default the volunteer to the signed-in person and the work date to today, both with clear correction paths as authorized. Authorized staff can choose another volunteer; public users cannot choose arbitrary people. Enter actual worked duration once and use project/time rows only when splitting is necessary. Show a clear total and one Submit action. Store the submitting account and submission timestamp automatically, never as redundant user-entered fields. Keep optional description shared unless project-specific notes are needed. Clock-in/clock-out is a possible later input method, not approved scope in this decision.

**Existing field-app requirements retained:** durable offline capture and later sync on low-cost devices; a stable client-generated submission identifier prevents a retry from creating a second session. Reuse the existing field workflow rather than introduce polling for a timer. A local save is not server receipt or staff approval: distinguish waiting-to-send, submitted/pending and approved. The public volunteer form's offline coverage remains an implementation choice to align with the course field-app requirements, not proof it already works.

**Normalization implications:** volunteer_person identifies who performed the work; recorded_by_account identifies who entered it; approved_by_account identifies the staff reviewer. These roles must not be collapsed because the actor can differ. One volunteer can have many sessions, one staff account can record many sessions for different volunteers, and session allocations retain the no-double-counting rule. Source date, actual worked duration and recorded/synced/reviewed timestamps have different meanings. Optional ACCOUNT for PERSON supports recording work for someone without a login; no new account requirement is introduced by staff-assisted entry. Surrogate-key staging and full candidate-key evaluation remain outstanding workbook work.

**Next question:** may a staff member approve hours they personally worked, or must another authorized staff member review them? Recommendation: another reviewer for one's own hours. This is an assistant proposal, not a course-mandated separation-of-duties rule. Do not infer the answer merely because the submitter has staff access.

No timer, offline workflow, permission enforcement, normalization workbook, ERD revision or SQL implementation was built by this documentation update.

## Verification of worked hours - 2026-12-01T21:33:03Z

**Confirmed Daniel requirement:** use an approval process with later verification to prevent false or inflated hour logs; trust alone is insufficient. Daniel also expressed concern about losing money through false logs. This does not by itself confirm paid-time or payroll scope: the current records describe unpaid volunteer work, and earlier design explicitly separates paid employment hours.

**Assistant proposal following the prior self-approval question:** another authorized staff member verifies a person's claimed work before approving it; a worker cannot approve their own worked time. Review actual work/date/project and the time split, identify duplicates or implausible totals, and record the reviewer, review time and outcome. A click alone is not evidence that the work occurred. The exact verification source (for example project supervisor confirmation or existing attendance record) remains to be agreed; do not impose photos, GPS surveillance or repeated attachments on the low-data submission form without a demonstrated need.

**Workflow proposal:** submitted records remain pending until verified; accept, reject or request correction, retaining the original submission and review history. Changes to already approved time require re-review and must not silently alter approved totals. Public/internal approved-hour totals include only approved versions. Approval reduces risk but is not proof that all fraud is prevented.

**Database consequence (proposal):** worked-by, entered-by and reviewed-by remain distinct facts. Preserve review events linked to the exact session revision and its allocations so later edits cannot inherit an old approval. Audit history is separate from an editable current-status summary; exact keys and constraints belong in the normalization workbook and revised ERD. Independent-review permissions must be enforced server-side when implemented.

**Next required scope question:** are these records exclusively unpaid volunteer hours, or must the system also track paid staff/contractor hours that affect payments? Do not add payroll, wage calculations, payment authorization or any monetary value for volunteer time without that answer. No hour verification, fraud test, payroll function or database implementation is claimed by this note.

## Paid employees and volunteers - 2026-12-01T21:35:43Z

**Confirmed by Daniel:** track both employees' paid work and unpaid volunteer work, with separate workflows/records. Daniel tentatively suggested completely separate database systems ("I think"); treat the physical separation as a proposed approach rather than a settled architecture requirement.

**Assistant recommendation:** one PostgreSQL database, with distinct employee/employment/paid-time records and volunteer session/allocation records, sharing canonical people and projects. Separate access-controlled schemas are an option; actual privileges and server authorization enforce access, not table names or separate screens. A schema boundary alone is not security. This recommendation preserves the existing one-database course architecture and avoids independently maintaining the same people/projects across databases. Separate databases may be justified by future isolation/operations requirements, but none has been established here. Sources: [PostgreSQL schemas](https://www.postgresql.org/docs/current/ddl-schemas.html), [row security and its bypass limitations](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Do not adopt a PostgreSQL major version merely because the current documentation describes it.

**Normalization inputs (proposed, not final tables):** Person remains the identity; an employment/engagement record describes the employment relationship, dates and approved terms; paid work entries link to that relationship, while volunteer work remains linked to its volunteer context. Separate the person who worked, account that recorded time and reviewer for each workflow. Shared login/access roles do not prove someone is a paid employee. Do not duplicate a person's identity simply because they participates in both workflows; whether simultaneous paid and volunteer participation is permitted remains a business question.

Paid time, pay terms, calculated amounts and actual payment are different facts. If compensation terms are stored, preserve effective dates so a rate change does not rewrite historical work. Do not put a current hourly rate directly on every person record or assume all paid workers are hourly. The prior no-double-counting and verification requirements apply to worked-time reporting; future paid/volunteer overlap validation needs an explicit policy.

**Scope supersession:** earlier unpaid-only assumptions and blanket deferral of paid-work tracking are superseded by Daniel's explicit inclusion of employees. This does not automatically include payroll calculation, tax withholding, benefits, bank transfers or a complete payroll product; those have not been requested/defined. Existing ERD and workbook need a paid-work coverage pass before being called complete. No database is being provisioned or implemented by this discussion.

**Next question:** will employees be paid hourly, a fixed salary, or both? This determines whether approved hours drive pay calculations or are primarily attendance/project-cost records. Recommendation: establish actual expected compensation types rather than inventing rates or unnecessary payroll features.

## Hourly and salaried employees in one database - 2026-12-01T21:39:25Z

**Confirmed by Daniel:** support both hourly and salaried employees; use one database as recommended; keep the user experience simple. This resolves the compensation-type and physical-database questions. Distinct employee and volunteer workflows/records and access controls remain required; no separate databases are planned.

**Assistant data proposal:** attach effective-dated compensation terms to an employment record, not to the person's identity or each worked-time allocation. A term records compensation type, amount, currency, pay basis and effective interval. An hourly rate has a per-hour basis; a salary must state its period (for example annual or monthly), not an ambiguous unlabeled amount. Preserve prior terms when a worker changes rate or compensation type. Exact salary periods, currency and effective-date rules need actual team/client input; do not invent values or infer wages from volunteer hours.

**Simple UX proposal:** authorized staff configure compensation terms once, using conditional fields for hourly versus salary; employees submit their work through the compact time form without re-entering pay details. Authorized staff review time separately from setting pay terms. Salary does not mean approved hours automatically multiply by an hourly rate. Employee pay details stay out of public/volunteer views.

**Normalization:** person facts depend on person identity; employment facts on the employment relationship; compensation facts on a particular effective-dated term; worked time and project allocations on their own records. Candidate keys, uniqueness and non-overlapping effective intervals must be evaluated in the workbook. Do not add artificial duplicates of salary/rate to every hour row or equate a proposed decomposition with a completed 3NF proof.

**Next scope question:** should actual payroll/paychecks remain outside this app, with this app supplying approved time records and recorded pay terms? Recommendation: yes for this build. Supporting hourly and salary records does not automatically authorize wage calculation, withholding, payroll filings or payment execution. No payroll integration, database, ERD change or workbook tab was created by this decision.

## Payroll scope recheck - 2026-12-01T21:43:11Z

**Confirmed current request:** Daniel questioned scope creep into payroll and asked to reverify the original assignment, considering an existing system instead of rebuilding payroll. This reopens the earlier employee/compensation expansion; do not treat the preceding hourly/salary answers as an unconditional launch commitment while this boundary is being corrected.

**Verified original source:** directly read the complete live [Fall 2026 brief](https://intex.schuetzler.net/projects/intex-f26) in the browser on December 1 at approximately 21:42 UTC, including client wishlist, draft fields and every class requirement. Web fetch failed but direct browser access succeeded. Also checked the repository PRD and dated source audit. No new private rubric, Slack clarification or client interview was inspected.

| Area | Actual source status |
| --- | --- |
| IS 402 | Requires appropriate data determined from brief/client/questions, normalization to 3NF with steps in Excel, a later surrogate-key tab, complete ERD, PostgreSQL create/populate SQL and app reads/updates. It does not require an employee/payroll subsystem or a large table count. |
| Client field results | Includes employees, hours and monthly revenue as business metrics, reviewed before public reporting. This does not specify individual employee timesheets, hourly rates, salaries, gross/net pay, withholding or paycheck execution. Metric meanings still require clarification. |
| Original application | Public site, inquiry CRM, staff roles/MFA, content history, consent, offline field data/review, impact reporting and the other stated client wishlist items. Keep original course requirements and documented client-scope tradeoffs intact. |
| Donations and volunteer shifts | Team additions confirmed by Drew/Daniel, not explicit original payroll requirements. Their useful records may remain as bounded additions, but do not describe them as mandatory instructor features. |
| Employment/compensation histories, timer, payroll | Recent conversation additions/proposals beyond the original brief. The same applies to broader forecasts/tax enhancements previously proposed; these need scope prioritization rather than automatic inclusion in the course core. |

**Assistant correction:** questioning continued from volunteer-hour normalization into employment compensation without rechecking whether that expansion was justified by the assignment. Daniel's confirmations were recorded accurately but should not have been treated as a reason to keep expanding the release design. Future normalization questions must identify the actual required workflow and its source before adding features.

**Recommended build boundary:** prioritize original core workflows and the required normalization/ERD/SQL/integration evidence. Keep donations and simple approved volunteer-hour tracking only as deliberately chosen, bounded team additions. Defer employment compensation tables, Workday-style timers and payroll processing from the current normalization target unless the team explicitly reprioritizes them after this scope review. Stop further payroll design in this conversation now. This is a recommendation responding to Daniel's concern, not a claim that all team additions have been formally removed or the ERD has already changed.

**Buy/integrate later:** a suitable existing payroll service can handle actual payroll if SR&C needs it; choose based on the employing country, actual staff arrangements, budget and client ownership. No vendor is selected or newly integrated, and even an export/API integration is optional future work rather than an assignment requirement. Do not assume a U.S. nonprofit's payroll provider supports Solomon Islands employees.

**Return to normalization:** define the original field metrics and raw records, then prove actual keys/dependencies. The unresolved meaning of people served (unique people versus service events) and hours (which activity/period/unit) directly affects the required data model. Finish those before reviving pay calculations. One database remains compatible with the narrowed scope. No workbook, SQL, schema or application change was made by this review.

## Payroll handoff research - 2026-12-01T21:51:25Z

**Daniel's conditional direction:** outsource payroll if the required information and a simple inexpensive integration are available. This does not reinstate payroll as an assignment requirement.

**Verified readiness limit:** the conceptual person/employee and approved-time decisions can support planning a handoff. They do not establish actual employee onboarding records, compensation agreements, employer registration, payroll-provider IDs, bank details, a production approval system or a working export. Volunteer hours must never be treated as payable employee hours. Hourly versus salaried is not sufficient to calculate payroll.

**Assistant proposal:** first identify SR&C's existing payroll provider or bookkeeper and worker jurisdictions. If paid time tracking is separately adopted, use a staff-reviewed CSV in that provider's documented format before considering an API. Candidate fields: provider employee ID, pay period, approved payable hours and provider earning code where required. Keep compensation, tax, deductions and payment credentials in the payroll system; never export raw pending or volunteer logs. Salaried payroll need not be calculated from logged hours. Re-export/correction handling must prevent duplicate payment instructions. No export format or integration has been implemented or tested.

**Pricing research, checked December 1:** [HeadOffice](https://headoffice.app/solomon-islands/pricing) advertises Solomon Islands Base at USD49/month including payroll processing. This is a research lead, not a selected or verified compatible provider: local statutory calculations, bank disbursement, headcount limits and CSV/API import capability remain unverified. [PaySauce's current information](https://www.paysauce.com/nz/llms-info) says SmoothPay is closed to new customers while existing Pacific customers can continue; old SmoothPay prices do not establish a purchasable option. No cheapest compatible provider can yet be established.

**Next question:** what does SR&C currently use to pay employees? Owner: Daniel/client. Keep the integration as a future option, outside required normalization deliverables unless deliberately scoped in.

## Confirmed simple payroll handoff - 2026-12-01T21:55:11Z

**Confirmed Daniel/team addition:** retain the information needed for an easy handoff to external payroll, using the simplest practical workflow. This supersedes the conditional handoff direction above. Payroll calculation/payment remains external and is not an original course requirement. This confirms design scope, not an implemented export or universal provider compatibility.

**Proposed user flow:** staff selects a date range, reviews eligible approved employee time and downloads a CSV. Shared log details are entered once; project allocations stay within that log and never multiply payable hours. Missing employee mappings or ambiguous time categories block the affected rows with a clear explanation. No provider account creation or API integration is required by this design.

**Minimum operational handoff contract (provider mapping pending):**
- Employee: stable internal employee ID, name for human reconciliation, provider employee ID scoped to the chosen payroll system, hourly/salaried classification.
- Approved time: stable log ID, employee ID, work date, approved duration in integer minutes, approval identity/time, and record revision. Project allocation minutes must sum to the log total.
- Export: stable batch ID, selected period, creation time/user and included approved record revisions. CSV maps IDs, dates, duration units and any required earning codes to the provider's actual template; avoid claiming a generic CSV imports everywhere.
- Payment category: staff/provider must resolve ordinary versus any special earning categories required by their process. Do not infer overtime or pay amounts from project hours. Salaried activity hours are not automatically additional payable hours.
- Corrections: retain the previously exported revision and a visible correction/replacement reference. Re-downloading the same batch is clearly labeled as the same export; a CSV alone cannot prevent a recipient from importing it twice. Staff reconciles acceptance and corrections with the provider.

**Information ownership:** our app holds employee identification/mapping and approved work records. The external provider holds verified employment/pay setup, rates or salary, applicable tax/deduction setup, bank/payment details and payroll execution. The overall process still needs that onboarding; saying our app has all payroll data would be inaccurate. Do not copy sensitive payroll setup into this project merely to enable a handoff.

**Normalization implications (proposal, not final ERD):** employee facts belong to Employee; each TimeEntry belongs to one employee; TimeEntryAllocation links one entry to each project with its allocated minutes; provider mapping is unique within provider; ExportBatch and ExportItem identify exactly which approved revisions were handed off. Do not repeat employee names, salary or project lists inside every stored time record. A flattened CSV is an output view and does not require denormalizing the source tables. Determine candidate keys and dependencies before claiming 2NF/3NF completion.

**Acceptance checks for eventual implementation:** pending/rejected/volunteer-only time excluded; multiple project allocations never double count; missing provider IDs flagged; consistent dates/units; prior exports and corrections traceable; provider verifies a synthetic sample import. No working export, provider onboarding or sample import is claimed today.

**Open dependency:** identify the actual payroll provider/bookkeeper and its required fields, supported import and jurisdictions. Until then this is a provider-neutral handoff design, not a guaranteed ready-to-import file.

## One monthly business report and historical annual reporting - 2026-12-01T22:03:15Z

**Confirmed by Daniel:** one official report per business per month; corrections update that report; keep the workflow simple. Retain monthly reports across years, retrieve the past year's information and compile yearly reports from monthly data. This concerns the assignment's business impact reporting, not payroll.

**Proposed normalization evaluation:** BusinessMonthlyReport has candidate key (business_id, report_month), with report_month identifying both year and month (for example a first-of-month date). If a surrogate report_id is added for the required surrogate-key stage, retain a unique constraint on (business_id, report_month). Monthly revenue, reported employee count and hours worked are facts of the whole business-month; business name and other stable business facts belong in Business. This establishes a candidate key and dependencies to evaluate, not proof that every field/table meets 2NF or 3NF.

**Corrections and history proposal:** preserve one current official record for the business-month while retaining correction revisions and who changed what/when. Revisions must not be counted as separate monthly reports. Apply existing approval/publication controls to corrections before revised figures reach public impact totals.

**Annual reporting proposal:** derive annual reports from current approved monthly reports. Sum revenue only in a consistent currency and accounting basis; sum consistently defined monthly hours. Do not sum employee headcounts across months. Employee-count definition and annual aggregation are the next unresolved business rule. Show which months are present and distinguish missing reports from zero activity; do not present a partial year as a complete year. Support choosing a calendar year and viewing the preceding 12 months. Prior-year data can be entered/imported when real source records exist; retention does not create missing historical data.

**Scope and status:** monthly history/annual views are a confirmed team reporting direction aligned with the assignment's business metrics. No payroll calculation, new database implementation, finished workbook, archival import or tested report UI is claimed. Next: define what the monthly employee count means before selecting annual headcount measures.

## Headcount definition and accounting alignment - 2026-12-01T22:06:09Z

**Confirmed Daniel decisions:** monthly employee count means the number of employees at the end of that month. Annual report uses the headcount at the end of the reporting year, not the sum of monthly counts. Retain monthly reports across years. If the final month's approved report is missing, show year-end headcount as unavailable rather than silently substituting an earlier month. The reporting/fiscal year boundary remains to be confirmed.

**Confirmed Daniel requirement:** financial documentation and associated reporting should follow applicable international accounting standards. Record this as a team quality requirement, not a verified compliance claim or evidence that the course requires a complete accounting system.

**Verified source distinctions:** [IFRS Foundation IAS 1 overview](https://www.ifrs.org/issued-standards/list-of-standards/ias-1-presentation-of-financial-statements.html/) addresses financial-statement presentation and compliance claims. [INPRF publication notice](https://www.inprf.org/news/inpas-is-published-pr/) confirms the International Non-Profit Accounting Standard (INPAS) was published October 20, 2025. INPAS is relevant to evaluate for a nonprofit; its existence does not establish adoption or legal applicability to SR&C or each supported business. Do not assume one framework applies to every reporting entity. The client's accountant must confirm applicable framework, reporting entity, accounting basis, currency and financial year before any compliance claim.

**Scope interpretation:** our monthly business revenue, hours and headcount records support operational/impact reporting and accountant handoff. They are not a general ledger or complete compliant financial statements. Headcount here is a defined operational metric, not a claim that international standards prescribe this specific metric. Keep current assignment focus on correct data, consistent definitions, provenance, approval, correction history and normalization; do not introduce payroll, statutory financial statements or an accounting engine.

**Next normalization question:** will all monthly business revenue be submitted in Solomon Islands dollars (SBD), or must another currency be supported? This concerns business revenue reports, not donor payment currencies. Assistant recommendation is one explicit reporting currency per report, with the client/accountant confirming the reporting currency and any conversion policy. Do not add unlike currencies or store comma-separated currency/amount pairs in a field. Exact currency dependencies and any extra rows depend on the answer. No FX conversion or revenue recognition policy is approved by this recommendation.

## Accounting standards applicability review - 2026-12-01T22:08:31Z

Daniel requested research into all applicable standards and compliant documentation. The [applicability and gap review](../research/accounting-standards-review-2026-12-01.md) records conditional frameworks, source evidence and implementation gaps. Legal entities/jurisdictions, ownership, accountant policies and donor terms remain unverified. No universal standards checklist or compliance claim is justified. Preserve monthly uniqueness, month-end/year-end headcount and simple data entry while adding explicit source/policy references, exact currency/period, protected revisions and issued-report versions. Correction clarification: the current monthly record can change after approval, but an already issued annual report must retain its version and inputs; a corrected issuance is explicit. Accounting/ledger and payroll execution stay external. Candidate schema additions require actual key/dependency evaluation; no workbook completion or implementation claimed.

## Compliance handoff and normalization continuation - 2026-12-01T22:27:15Z

Daniel directs the team to complete feasible compliance preparation, document remaining client responsibilities, update Trello and resume questions. [Client handoff](../handoffs/client-financial-reporting-compliance.md) now gives policy templates, owners, evidence and acceptance checks without claiming compliance or adding a full accounting system. Currency question remains unanswered: SBD-only monthly business revenue or another currency. [Daniel's 2NF card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab) description updated and moved to In progress; existing course criteria preserved and workbook explicitly incomplete.

## USD/SBD currencies and simple display toggle - 2026-12-01T22:31:28Z

**Confirmed Daniel direction:** support SBD and USD and a simple toggle for viewing converted values. **Daniel's working assumptions, not verified client policies:** local payments generally use SBD, most funding inflows use USD, and payments to U.S. workers use USD. This does not establish the currency of every business's monthly revenue, functional currency, payroll jurisdiction or actual payout currency.

**Design interpretation:** keep each original monetary amount and explicit currency unchanged. The toggle changes presentation only; it does not transfer money or execute payroll. Use convenient defaults by workflow with a visible currency label and authorized correction. Monthly business revenue currency is still to be confirmed rather than inferred from wage-payment currency. U.S./local employee payment execution stays with external payroll.

**Proposed conversion rules:** show the selected display currency and the rate's date/source. Keep historical approved reports reproducible using their approved rate/policy and original inputs; do not silently recompute them using today's rate. If a current indicative conversion is offered, label it separately from official historical reporting. Actual exchange receipts, bank spreads and fees are distinct from indicative conversions. No exchange-rate source, synchronization service, rate frequency or accounting policy is selected. When rate evidence is missing, show the original amount and an unavailable conversion rather than invent a rate.

**Normalization evaluation:** original amount and original currency depend on the transaction/report key. Multiple currencies must not be packed into one amount field. A reusable ExchangeRate record could contain from/to currency, effective date/time, source, rate type and decimal rate, with a stable rate ID; its actual candidate key depends on whether the same source issues multiple rates per time/type. Any saved converted snapshot references the precise rate/version and policy used. A conversion is not a second donation or second revenue record. Avoid global business-to-currency dependency unless the client confirms it and how changes are versioned.

**Status:** documented proposal for implementation, not live FX, accounting compliance or a completed normal-form evaluation. Next business-rule question: calendar year January–December versus another reporting/fiscal year.

## Provisional January–December reporting year - 2026-12-01T22:36:17Z

Daniel approves January 1–December 31 as the working reporting year, explicitly pending client confirmation. Keep calendar months as underlying report periods so an eventual fiscal-year change can regroup monthly data without rewriting source facts. For the provisional annual view, use December month-end headcount; missing December remains unavailable rather than silently taking an earlier month. This is not a verified accounting-policy election for SR&C or its businesses. Track client confirmation in the [handoff](../handoffs/client-financial-reporting-compliance.md).

Next normalization question: can one business be associated with several projects, or only one? This determines whether the business-project relationship needs separate association rows. An association must not duplicate the business's monthly revenue or headcount across project totals. No answer or final schema decision assumed.

## Business participation in multiple projects - 2026-12-01T22:39:04Z

**Confirmed Daniel decision:** one business may participate in multiple projects; keep the user experience simple and do not double count its revenue or employee counts.

**Proposed normalization:** keep business facts in Business, project facts in Project, and each participation link in BusinessProject. Prevent duplicate (business_id, project_id) links. BusinessMonthlyReport retains one authoritative business-month revenue/headcount record; do not copy these measures into every participation row or add them after a multiplying join. Aggregate each eligible business-month once, using distinct report identities or an existence filter, not SUM(DISTINCT amount), which would incorrectly collapse equal values from different businesses.

A project view may show associated business metrics with clear labels; participation alone does not attribute all business revenue or employees to that project. Overall totals must deduplicate the underlying business-report IDs. Summed headcounts across different businesses are positions unless unique people can be established. Project-specific financial allocation is not authorized or assumed by this association decision.

**Open reverse cardinality:** whether one project can include several businesses remains unanswered. Do not yet assert a fully confirmed many-to-many relationship. Next question asks that reverse direction; it determines whether project_id also needs a uniqueness restriction in the association table. The proposed pair key supports a 2NF evaluation but no workbook tab is declared complete.

## Many-to-many business/project participation confirmed - 2026-12-01T22:41:11Z

Daniel confirms that one project may include multiple businesses, while keeping the workflow simple and preventing duplicate counts. Combined with his prior answer allowing several projects per business, this confirms many-to-many maximum cardinality.

Proposed relational design: Business and Project each keep their own facts; BusinessProject stores one association per (business_id, project_id), with foreign keys and pair uniqueness. Do not impose uniqueness on either foreign key alone. Keep pair uniqueness if the assignment's later surrogate-key stage adds a link ID. Any attributes describing the participation must depend on the whole pair; business name and project title belong to their respective parent tables. These are dependency-evaluation notes, not a finished 2NF workbook.

Revenue/headcount remain in the single business-month report, not on the association. Overall filtered totals use each eligible business-month once even if several selected projects link to it. Do not treat associated business totals as allocated project revenue. Separate business headcounts still do not prove unique people across businesses.

Minimum cardinality remains unresolved: may projects and businesses exist before any association is made? Next question asks whether unlinked records are allowed during setup. No start/end dates, repeat participation periods or additional participation attributes have been approved.

## Optional business/project participation and batched questions - 2026-12-01T22:44:46Z

**Confirmed Daniel:** staff may create businesses and projects independently, then link them later. Both sides therefore have minimum cardinality zero and maximum many. Each actual BusinessProject association still references exactly one existing business and one existing project using required foreign keys; optional participation means zero association rows, not a row with missing foreign keys. Prevent duplicate business/project pairs under the current one-link-per-pair proposal. No changes to monthly report uniqueness or no-double-counting rules.

**Interaction preference:** ask multiple normalization questions together in the structured question interface, rather than requiring a new chat prompt for every question.

**Pending batch, not decisions:** (1) retain ended business/project connections with an end date; (2) allow multiple optional supporting documents per monthly report; (3) archive completed/closed records to preserve history versus permit deletion only for empty/unlinked records. Recommendations are not approvals. If repeated participation periods are needed, revisit the pair key and model history separately before finalizing it.

## Historical links, supporting documents and archiving confirmed - 2026-12-01T22:45:26Z

Daniel answered all three questions: keep ended business/project connections with an end date; allow multiple supporting documents for a monthly report without requiring uploads every time; archive closed businesses/ended projects and preserve history. These supersede the pending batch above.

Proposed evaluation: participation has an optional end date, with historical links retained rather than deleted; explicit start dates/episode keys will depend on whether rejoining is allowed. Report evidence belongs in child/link rows, not numbered receipt columns or a comma-separated list. Zero uploads is valid for saving/submission under this decision; it does not waive accountant/reviewer source-evidence requirements, which may be satisfied by an authorized external reference. Keep evidence access protected and retain revision provenance. Archiving hides inactive records from ordinary new-entry choices while keeping referenced past records available to authorized users; it must not cascade-delete reports or links.

Next two unresolved relationships: may a business rejoin the same project after leaving, and may one supporting document be linked to several monthly reports? Do not assume the answers. Rejoining may require a participation-episode key instead of treating the business/project pair as the only unique history row. Reusable evidence may require ReportDocument associations with a unique report/document pair.

## Rejoining and reusable report evidence - 2026-12-01T22:46:48Z

Daniel said “go ahead” in response to the two recommended options. Interpreted and announced as approval to (1) keep separate participation periods when a business leaves/rejoins a project and (2) upload a supporting document once and link it to multiple monthly reports. These are design decisions, not implementation.

**Participation normalization:** a business/project pair identifies the enduring relationship, not a unique participation episode. Revise the earlier single-pair-row history assumption: proposed BusinessProject retains unique (business_id, project_id), while ParticipationPeriod has a required relationship reference, start date and optional end date. Candidate natural key (relationship_id, start_date) assumes no more than one new period per relationship per date; validate that assumption and overlap rules before finalizing. A surrogate period ID does not replace needed business constraints. Do not force repeated periods into StartDate1/StartDate2 columns or overwrite the previous period. All episodes still point to the same underlying business/project facts. Overall business-month metrics count once, not once per episode.

**Evidence normalization:** Document holds stable file metadata/protected storage reference; ReportDocument links a report to a document with a unique report/document pair. Several reports can use one document without duplicate files. A link is supporting evidence, not an extra monetary transaction. Whether corrected document files require explicit versions is the next question; do not yet assume overwriting a shared file is acceptable. Access permissions still govern the document regardless of link count.

Next questions: prohibit overlapping active participation periods for the same business/project pair; preserve prior document versions when correcting a file already used as evidence. These recommendations remain unanswered.

## Non-overlapping participation and preserved document versions - 2026-12-01T22:49:00Z

**Confirmed Daniel:** prevent overlapping participation periods for the same business/project relationship and retain old document versions when correcting evidence. Keep the interface simple.

**Proposed participation constraints:** required start date, optional end date, and no overlapping periods within a relationship, including two open-ended active periods. Enforce in database transactions as well as the form so simultaneous submissions cannot bypass validation. Date boundary convention remains an implementation proposal: start inclusive/end exclusive supports consecutive periods; document this clearly or choose inclusive end dates with the corresponding validation. Do not infer the chosen convention is client-approved. Under non-overlap and nonempty daily periods, (relationship_id, start_date) is a candidate key to evaluate; retain a stable period ID at the surrogate-key stage. These constraints do not block the same business from participating in different projects simultaneously.

**Proposed document normalization:** Document identifies a logical document; DocumentVersion identifies immutable file content/metadata for each revision. A ReportEvidence link references the exact version used, so replacing a shared logical document does not silently change previously reviewed evidence. Version number depends on its parent document and is unique within that document. Keep source files protected, and use explicit revision selection/review for corrected evidence. Preserve historical report revisions' evidence links. The interface can show the latest version by default when adding new evidence, but existing links stay pinned unless explicitly changed. This refines the earlier generic ReportDocument proposal; final keys depend on whether more than one version of the same document may be attached to a single report revision.

These are recorded design rules, not completed 2NF/3NF workbook evidence, migrations or passing tests. Next batch returns to core business/monthly-report definitions: business-name uniqueness, separation of earned revenue from donations/grants, and separation of paid versus volunteer hours. No answers to that batch assumed.

## Business identity and separated monthly measures - 2026-12-01T22:51:41Z

**Confirmed Daniel:** accept all three recommended options: businesses use stable IDs and may share a display name; sales are separate from donations/grants; paid employee hours and volunteer hours are separate totals on one simple form.

**Identity evaluation:** BusinessID identifies the business. BusinessName is not a candidate key because duplicates are allowed. Keep names on Business, not repeated as authoritative facts in each report. Adding an ID does not prove 2NF/3NF; the assignment still needs candidate-key/dependency evaluation and its separate surrogate-key stage.

**Monthly measures:** retain sales versus funding as distinct categories. Do not add a transfer of previously recorded funding as another donation, or count a funding receipt again merely because it appears in a report. Whether donations and grants need distinct subcategories remains to be evaluated; this decision does not establish cash/accrual recognition, gross/net/tax policy or the reporting entity receiving each inflow. Those still require client/accountant confirmation. Show clearly named inputs, not an ambiguous combined “revenue” field.

Paid hours and volunteer hours are distinct measures belonging to the same business/month; this alone does not require separate tables. Fixed atomic measure columns can meet normal forms if they depend on the entire report key. If using report-measure rows, ensure one value per report/measure and consistent units. Use one canonical source for each measure: if totals are derived from approved individual logs, do not also add an independently entered monthly aggregate for the same activity. The app has not implemented these rules.

Proposed next batch: employee headcount excludes unpaid volunteers; reporting month is distinct from submission timestamp for late entries; unknown values remain distinct from true zero. Do not mark these unanswered proposals as confirmed.

## Paid headcount, late reports and incomplete drafts - 2026-12-01T22:54:01Z

Daniel approved all three recommendations: month-end employee headcount includes paid employees only, excluding unpaid volunteers; late reports are allowed with report month and submission date kept separately; incomplete drafts may contain unknown/missing figures, with necessary figures completed before approval. Preserve zero as actual zero, not a substitute for missing data.

The report key remains business_id + reporting month, not submission month. Proposed attributes distinguish reporting period, created/submitted timestamps and approval timestamp; revisions retain their own provenance. Draft-nullability and approval-completeness are lifecycle validation rules, not reasons to invent duplicate tables. Zero headcount/hours/sales can be valid. Do not automatically add a volunteer-headcount requirement: the confirmed rule defines employee headcount and separate volunteer hours; any additional volunteer count is a separate scope choice.

**Question delivery correction:** Daniel cannot see the structured-question UI and requests all next question batches directly in chat. This supersedes the earlier preference to rely on the question form. Present numbered questions with short recommendations and accept “all recommendations.”

Next candidate questions concern employee/volunteer role overlap, business ownership/control and the authoritative source of monthly hours. No answers assumed.

## Artifact and normalization checkpoint - 2026-12-01T23:24:41Z

Reviewed assignment artifacts are available in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) and the [exact artifact commit](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/9fe648079de23e3d6348457f3ec690434d78c340/docs/database/submission-2026-12-01). This is a review candidate, not a merged database, deployed application or submitted assignment.

Earlier notes saying no workbook/SQL exists are historical. The package now has Original, 1NF, 2NF, 3NF and Surrogate keys tabs plus dictionary, decisions and checks; concrete samples and complete pre-surrogate relation lineage; all-field ERD PDF/editable sources; tested SQL and synthetic data; submission checklist and separate required AI disclosure.

The review corrected redundant source-key components, payroll mapping dependencies, reviewed-child mutation paths, annual input history, public consent filtering and multi-year report grouping. Sample reconstruction and bounded SQL tests pass; this does not prove production security, legal compliance or frontend integration. Drew’s candidate remains preserved and all 52 tables are reconciled in the crosswalk. No further routine interview is required before team review; client-specific facts remain explicit handoff questions.

## 2026-12-01T23:44:24Z - Daniel - five-round database QA follow-up

**Verified result:** Daniel requested at least five further scrutiny rounds. Completed requirements, dependency, adversarial SQL, artifact-agreement and final regression rounds with separate scrutinizer, decision-making and ERD QA agents. The corrected candidate is in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16), commit `ceacc14d338d7878b7b60aa715ddec88ce20597c`; it is pushed, not merged or deployed. [QA report and package](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/ceacc14d338d7878b7b60aa715ddec88ce20597c/docs/database/submission-2026-12-01/deliverables/QA-REPORT.md).

Final candidate: **67 tables, 408 fields, 125 foreign keys, 112 synthetic rows and nine worked normalization families**. Local PostgreSQL 16.15 passed 20 baseline plus 34 added cases and two actual concurrent-session checks; seven independent rejection probes overlap some author tests. All 408 columns and 252 PK/UK/FK constraints matched the live local catalog. Workbook reconstruction, saved formulas, rendering and LibreOffice reopen passed; Microsoft Excel was not run. ERD and workbook field/key agreement passed. The temporary local server is stopped.

The earlier 66-table/407-field/120-FK and 20-case checkpoint is historical, superseded by this stronger review. Reproduced defects were fixed, including inquiry authentication dependencies, historical attribution edits, correction currency mixing, duplicate payroll exports, approval/provenance mutation and deletion of used target/pillar membership. Four native composite FKs now protect membership. This is a candidate implementation under confirmed rules, not new client requirements or a payroll engine.

**Remaining gates:** Daniel/team and Drew review/adopt; actual application permissions/integration/offline workflow; target RDS 18.3 compatibility and backup/restore; client/accountant legal, reporting/FX, retention and payroll-provider confirmation; actual team contributions/disclosure and submission receipts. No certification, production acceptance or course submission is claimed. Daniel's [Trello card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab) was updated and the saved description verified; remains In progress pending acceptance.

## 2026-12-02T00:02:58Z - Daniel - assignment grading and readiness

**Verified result:** Rechecked the live original INTEX article against the saved source; no substantive requirement drift. Independent automated grading of the actual Excel/PDF artifacts estimated 89/100 before targeted fixes and 94/100 afterward. These are explicitly illustrative advisor weights, not an instructor rubric, earned grade, AI-detector result or estimate for the entire INTEX project. [Criterion-level grading review](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/review/assignment-grader-review.md).

**Changes:** Replaced 35 generic supporting-table rationales with specific grain/key/dependency explanations; refined two other notes and six field meanings; clarified assumed source identifiers, tightened the F01 stage explanations and corrected the placement of the 2200-versus-3200 sales example. Regenerated workbook/ERD/disclosure and added [submission readiness](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/deliverables/SUBMISSION-READINESS.md). Physical model and SQL are unchanged (67 tables, 408 fields, 125 FKs); prior database execution remains evidence for the same SQL, not a new run.

**Confirmed by Daniel:** "Everything that AI has done has been reviewed by a human. always human in the loop". The separate disclosure records this attestation and documented business decisions; it does not invent reviewer identities, manual SQL execution, app integration, client approval or final acceptance.

**Checks actually performed:** Final saved workbook agreement (1013 structural checks), 12 sample reconstructions, formula/style/order checks, rendered changed explanations and LibreOffice reopen/recalculation passed. Numeric cells and six formulas unchanged. ERD's 36 pages render/text-match the previous checked diagram; refreshed file metadata/hash recorded. Updated one-page disclosure rendered and read. Package ZIP byte-checked across 98 files; published 30 PR changes verified by path and blob hash. Daniel's Trello card updated and save verified; remains In progress pending acceptance.

**Remaining course work:** Demonstrate the real submitted app reading and persisting permitted PostgreSQL updates; align the app's actual schema with the reviewed artifact; upload Excel/ERD/SQL/disclosure into the live correct slots and verify receipts. Human review is confirmed; specific integration is still not evidenced. Client legal/accounting/payroll policy gates are separate release matters, not additional normalization-tab requirements. No extra tables, payroll engine or compliance certification needed for these database files. No AWS access, deployment, course upload or merged schema claimed.

[PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) now contains artifact commit `1363ef08208d368ce34905d25e84ef0a5f0f2d0e`. This context-only main entry uses the authorized fast path; the original dirty local checkout is preserved.
