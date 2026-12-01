# Client handoff: financial reporting and compliance readiness

Prepared December 1, 2026 for SR&C. Maintained by Daniel during the INTEX handoff.
Status: documentation prepared; client policies, production controls and compliance remain unverified.

This guide explains what is ready and what the client and delivery team still need to do. Read the [accounting research and sources](../research/accounting-standards-review-2026-12-01.md) for the framework distinctions and limitations. This guide is not a declaration that financial statements comply with a particular standard.

## What has been decided

- One official monthly report for each business, with correction history.
- Keep prior years; prepare annual summaries from approved monthly records.
- Record month-end employee count and use reporting-year-end headcount annually. Never add monthly headcounts.
- Do not double count hours split across projects.
- Keep monetary currency and reporting period explicit.
- Staff reviews protected financial/time corrections before publication.
- Accounting and payroll execution stay with external systems.
- Client entry should remain a short form; staff/accountant configuration and review handle the detailed policies.

These are documented design decisions, not a list of implemented or tested features. The current frontend is a demo; live financial records should remain in the client's established accounting process until the actual system is verified.

## Remaining work and evidence

Client roles below are suggested responsibilities, not appointments or approvals already obtained. The client should name an accountable person for each role.

| Step | Responsible role | What to do | Evidence needed before closing |
| --- | --- | --- | --- |
| 1. Identify each reporting entity | Client director | List legal names, countries, legal forms, registrations, and whether SR&C owns/controls each business or only supports it. | Registration records and an approved entity/ownership list, held privately. |
| 2. Select applicable requirements | Client accountant, with local legal advice where needed | Confirm framework and edition, statutory reporting/tax/audit duties and donor-specific terms for each entity. Do not combine INPAS, IFRS, U.S. GAAP and IPSAS as a single mandatory checklist. | Dated applicability register naming the rule, entity, period, source and policy approver. |
| 3. Define reporting policies | Client accountant and director | Confirm financial-year dates, revenue meaning/basis, currency and conversion policy, restricted-gift treatment, correction/closing policy and retention. | Approved policy sheet using the template below. |
| 4. Confirm existing systems | Client finance lead | Identify accounting/payroll systems, authoritative source records, supported export/import formats and reconciliation owner. | Documented field mapping and synthetic sample accepted by the receiving system. |
| 5. Complete database design | Delivery/database team | Finish actual normalization workbook, ERD and SQL with keys, unique business-month constraint, revisions, approvals, source references and exact money representation. | Reviewed workbook/ERD/SQL that agree; not just a diagram. |
| 6. Implement controls | Delivery/app team | Enforce authorization, approval, duplicate prevention, period/currency validation, source access, history and issued-report versions on the server/database. | Test results tied to a deployed version and migration. |
| 7. Prove reconciliation and retention | Client finance lead and delivery team | Reconcile monthly data to the source ledger; test annual totals, evidence retrieval, backup restoration and retention/access requirements. | Signed reconciliation, restore evidence and approved retention schedule. |
| 8. Review release and claims | Client director/accountant and delivery lead | Review unresolved issues and permitted uses. Full statutory statements and filings remain the accountant's work. | Dated acceptance with exceptions, owners and deadlines; no unsupported compliance badge. |

No step above is marked completed by this handoff. Research and requirements documentation are complete enough to support the next decisions; their implementation and professional review are separate work.

## Policy sheet to complete privately

For each legal/reporting entity, record:

- Legal entity and registration jurisdiction; ownership/control relationship.
- Framework/edition and reason it applies; accountant's name/role and approval date.
- Accounting basis and definition of monthly revenue, including gross/net and tax treatment.
- Financial-year start/end and monthly reporting cutoff.
- Functional/reporting currency; source currency and any conversion policy.
- Donation restrictions/conditions and the authoritative record of donor terms.
- Source accounting system and responsible reconciliation reviewer.
- Monthly approval and year-close authority; correction and reissue rules.
- Retention period, starting event, legal/donor basis, storage/access location, backup and deletion rules.
- Open exceptions with owner and target date.

Keep sensitive supporting records in authorized client storage, not GitHub or Trello. The project may store protected references to them.

## Simple operating procedure after implementation and acceptance

1. Staff submits business, month, revenue, hours and month-end headcount. Default established business settings to reduce repeat entry; show the currency and period clearly.
2. An authorized reviewer checks the source record and approves or returns the report for correction.
3. Monthly/annual views use the current approved revision. Show missing months rather than treating them as zero.
4. Before issuing an annual report, reconcile its figures and record the exact monthly revisions used. Use the final month of the client's reporting year for headcount.
5. For a later correction, retain the old revision and reason. Reissue a previously published report explicitly; do not silently replace its history.
6. Export only the records needed by the external system and record what was handed off. Staff reconciles acceptance and prevents duplicate processing.

This is a proposed operating procedure, not evidence that the app currently performs it.

## Minimum acceptance checks

Use synthetic data first, then an authorized client sample in the client's controlled environment.

| Check | Expected result |
| --- | --- |
| Submit the same business-month twice, including offline retry | One official report; deliberate correction creates history, not duplicate totals. |
| Split 60 minutes between two projects | Allocations total 60 minutes; report never shows 120 minutes. |
| Add twelve monthly headcounts of 10 | Annual year-end count is 10, not 120. Missing final month is flagged. |
| Mix SBD and another currency | No unconverted combined monetary total; approved mapping/policy required. |
| Missing month versus a zero-revenue month | Distinct states; partial year clearly labeled. |
| Edit an approved report | Old version retained; authorization/review enforced; public figures follow approval rules. |
| Correct a month included in an issued annual report | Prior issuance remains reproducible; revised issuance identifies changes. |
| View supporting financial evidence without permission | Access denied server-side; evidence is not exposed publicly. |
| Reconcile to accounting export | Period, basis, currency and totals agree; differences have explanations. |
| Restore archived records and evidence | Authorized staff can retrieve records and reproduce the selected report. |

Record tester, date, application version, expected/actual result and evidence for each check. Any failure remains open; a written test case is not a passed test.

## Scope and next steps

Keep the assignment focused on normalized records, field submissions, review and reporting. Do not build a general ledger or payroll engine to close this checklist. External providers and the client's accountant own full accounts, statutory statements and payment execution.

The next normalization decision is whether monthly business revenue is submitted only in SBD or can use another currency. Legal registration, accounting framework and other client policies may remain explicitly pending while the team completes independent database work.

Project tracking: [Daniel's 2NF card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab). Documented progress is not Product Owner acceptance or client sign-off.

## Working reporting-year assumption - 2026-12-01T22:36:17Z

Daniel approves January–December for the current design only. Client director/accountant must confirm whether this matches each reporting entity's financial year before official reporting. Store underlying month/period dates independently so a changed year grouping does not rewrite source records. For this provisional annual view, headcount comes from the approved December snapshot; missing December is flagged. This clarification updates the open fiscal-year item without marking client confirmation complete.
