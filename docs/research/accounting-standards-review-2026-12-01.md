# Accounting standards applicability and reporting gap review

Checked December 1, 2026. Owner: Daniel. Status: research and documented design requirements, not an accounting opinion, implementation certificate or completed standards audit.

## Conclusion and scope

We cannot yet establish the complete set of mandatory standards for SR&C. Legal registration, reporting entities, business ownership/control, donor agreements and existing accounting policies are unverified. “Follow all international standards” is not a usable policy: frameworks have different scopes and are not a cumulative checklist.

Keep the assignment app as a source of approved operational records and an accountant handoff. The original database deliverables remain original data through 1NF/2NF/3NF, a surrogate-key tab, ERD, SQL create/populate and application read/update. A full accounting ledger, payroll engine, statutory statements and tax filing are not added by this review.

## Applicability register

| Framework or obligation | Applicability and evidence | Current disposition |
| --- | --- | --- |
| Solomon Islands company records | Companies Act 2009, official reprint as at February 5, 2024, sections 113–114 and 124–125: covered companies must retain records, protect their integrity and support financial reporting. Financial-statement duties vary by company category. | Confirm each entity's registration and subsequent rules/amendments. Do not apply company provisions automatically to a charitable trust. |
| INPAS | International nonprofit framework covering grants, donations, restricted funds, expenses and narrative reporting. Its publisher says it is available for immediate use. | Candidate for the nonprofit if accepted under its legal/donor requirements; not proof of local adoption or mandatory use. |
| Full IFRS Accounting Standards | Framework for financial statements, with transaction-specific standards and disclosures. | Applicable only if required or properly elected for an entity; do not label the impact dashboard IFRS-compliant. |
| IFRS for SMEs | Separate simplified framework; jurisdiction and entity eligibility must be established. The third edition takes effect for periods beginning January 1, 2027; early application is permitted. | Candidate for eligible businesses. Record edition and effective period; do not silently switch all 2026 reports to the new edition. |
| U.S. nonprofit requirements | If there is a U.S. reporting entity, assess U.S. GAAP including ASC 958 and applicable IRS/state obligations. FASB's nonprofit update distinguishes net assets with/without donor restrictions. | Conditional; a U.S. donor or founder alone does not establish a U.S. reporting entity or GAAP mandate. |
| IPSAS | Public-sector accounting framework. | No evidence SR&C is a public-sector entity; do not adopt solely because it serves the public. |
| Donor/grant agreements | May impose reporting basis, restricted use, evidence, retention and audit requirements beyond statutory minima. | Actual agreements not supplied; compliance untested. |

Sources: [Companies Act](https://attorneygenerals.gov.sb/wp-content/uploads/dlm_uploads/2024/09/Companies-Act-2009v3_as-at-050224.pdf), [ISIA legislation](https://www.isia.org.sb/legislation), [INPAS overview](https://www.inprf.org/exploring-inpas/), [IFRS for SMEs](https://www.ifrs.org/issued-standards/ifrs-for-smes/), [FASB nonprofit update](https://storage.fasb.org/ASU_2016-14.pdf), [IRS recordkeeping](https://www.irs.gov/charities-non-profits/eo-operational-requirements-recordkeeping-requirements-for-exempt-organizations), [IPSASB scope](https://www.ipsasb.org/about-ipsasb).

## Relevant standards topics, if the selected framework is full IFRS

These references identify matters for the accountant; they do not require implementing an accounting package in INTEX.

- Presentation and policies: IAS 1 and IAS 8; IFRS 18 replaces IAS 1 for annual periods beginning January 1, 2027, with early application possible. Select the edition actually applied by the entity.
- Revenue: IFRS 15 addresses customer contracts. Do not automatically treat every donation or grant as customer revenue, or cash receipt as revenue earned.
- Currency: IAS 21 distinguishes functional/presentation currency and transaction translation. Capture original currency, reporting currency and the source/date/direction of a conversion when used. A convenient SBD display choice does not establish functional currency.
- Corrections: IAS 8 distinguishes errors, policy changes and estimate changes. A new field-app revision does not itself accomplish a required financial-statement restatement.
- Reporting entity: IFRS 10 bases consolidation on control. Supporting an independent business does not make all of its sales SR&C revenue.
- Interim reporting: IAS 34 does not itself require every entity to publish interim reports. A monthly operational submission is not automatically an IAS 34 financial report.

Sources: [IAS 1](https://www.ifrs.org/issued-standards/list-of-standards/ias-1-presentation-of-financial-statements.html/), [IFRS 18](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-18-presentation-and-disclosure-in-financial-statements/), [IAS 8](https://www.ifrs.org/issued-standards/list-of-standards/ias-8-basis-of-preparation-of-financial-statements/), [IFRS 15](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/), [IAS 21](https://www.ifrs.org/issued-standards/list-of-standards/ias-21-the-effects-of-changes-in-foreign-exchange-rates/), [IFRS 10](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-10-consolidated-financial-statements/), [IAS 34](https://www.ifrs.org/issued-standards/list-of-standards/ias-34-interim-financial-reporting/).

Other accounting areas require an entity-specific transaction inventory: cash flows, inventory, property/equipment, leases, employee benefits, taxes, provisions, financial instruments, related parties and events after the reporting date. This research does not assess those balances or certify completeness. The accountant must apply the selected framework's relevant requirements and interpretations rather than mix convenient sections from different frameworks.

## Required documentation corrections and implementation gaps

The following are scoped design requirements derived from the research and Daniel's direction. None is asserted to be enforced in the current session-only demo.

| Area | Current position | Required follow-through |
| --- | --- | --- |
| Monthly report key | Confirmed one business/month | Unique business ID + year/month; business facts separate from monthly measures. Keep uniqueness after adding report ID. |
| Financial period | Month retained; year boundary unresolved | Record period dates and fiscal-year policy. Do not assume December is every entity's year end. Distinguish year-to-date from complete year. |
| Revenue meaning | Field called monthly revenue | Define cash collections versus recognized revenue and gross/net/tax treatment with accountant. Record source ledger/report reference and applied policy version. Do not invent a recognition rule. |
| Currency | Explicit currency already in PRD; actual policy unanswered | Exact monetary representation, explicit currency and approved conversion evidence when needed; never add unlike currencies. FX accounting stays in the accounting system. |
| Source evidence | Approval and provenance planned | Link summaries to protected, retrievable source records or external ledger exports. Reconcile totals to that source; monthly totals alone are not complete accounting records. |
| Restricted gifts | Allocation supported | Preserve donor terms separately from internal allocation. Unallocated is not unrestricted; distinguish pledged, received, refunded and accounting-recognized amounts. |
| Corrections | Simple edits with retained revisions planned | Preserve original values, reason, author and approval. Keep issued annual report versions and their included monthly revisions; reissue with a version/change note rather than silently rewriting an already issued report. |
| Retention | Multi-year retention confirmed | For covered Solomon Islands companies, account for current plus seven completed accounting periods, not a rolling one-year limit. Confirm entity-specific tax/donor requirements and lawful record access/location. Archive evidence and test restoration; no purge policy enabled. |
| Headcount | Month-end and reporting-year-end snapshot confirmed | Operational metric, not a financial-statement compliance rule. Missing final month is unavailable, not zero. Across businesses, label summed positions accurately; do not claim unique people without deduplication. |
| Annual totals | Derived from monthly reports | Sum compatible revenue/hours only, flag missing months, select final-month headcount. Cross-business impact totals are not automatically consolidated SR&C accounts. |
| External systems | Payroll handoff designed | Accounting system/accountant owns ledger, recognition, closing, financial statements and filings; payroll provider owns pay calculations and payment execution. Maintain stable references and reconciliation. |

The retention/source-record observations above derive from Companies Act sections 113–114 and 124, not a universal IFRS seven-year rule. The official text inspected is dated 2024; this review has not proved that no later legal changes exist.

## Normalization consequences

Proposed entities remain subject to team review: Business, BusinessMonthlyReport, ReportRevision, SourceReference and an issued-report/version link to included monthly revisions. Accounting policy metadata should have a stable identifier and effective dates if it changes. Keep business names, legal registrations and policy descriptions out of repeated monthly rows. Use separate rows for multiple supporting records or allocations, not comma-separated lists. Derived annual views do not require redundant editable annual totals.

No new table is declared normalized merely because it has an ID. Establish candidate keys and functional dependencies in the workbook. Historical snapshots must intentionally reference the policy/revision used, not pull today's settings into past reports.

## Verification gates and ownership

- Daniel/client: supply legal entity names/jurisdictions, business ownership, current accountant/accounting provider, financial year and applicable donor agreements.
- Client accountant: confirm framework/edition, basis, revenue definition, currency/FX, consolidation boundary, retention and any audit/filing requirements.
- Database team: reflect approved definitions in workbook, ERD and SQL; test uniqueness, revisions, protected evidence and exact amounts.
- App team: test duplicate/offline resubmission, missing months, currency mismatch, approval gates, year-end selection, issued-report corrections, backup restoration and reconciliation to a synthetic ledger export.
- Release owner: retain actual test evidence. A documented acceptance test is not a passing test.

## Evidence and limitations

Reviewed the existing PRD's field-entry contract and metric rules, backend readiness/API documentation and current normalization decisions. These already call for explicit currency/period, approved-source reporting and provenance. The full PRD read exceeded tool output capacity; targeted reporting sections were reread, so this is not a claim to have reread every PRD line in this pass.

Official standards summaries and the cited Companies Act provisions were inspected. INPAS's full download requires a personal-information form; it was not submitted, and no full clause-by-clause INPAS review is claimed. No actual books, source financial documents, legal registration or production accounting controls were available. No framework adoption, tax status, statutory compliance, audit completion or deployed enforcement is established.

This review supplements the preserved authoritative PRD and supersedes any interpretation that monthly metrics alone create compliant financial statements or that issued annual reports can be silently overwritten. It does not change the original assignment requirements.

