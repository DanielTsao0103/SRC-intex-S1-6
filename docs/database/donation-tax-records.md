# Donation, volunteer and tax-record handoff

December 1, 2026. **Origin:** Daniel's requested U.S.-donor tax research and placeholder handoff, plus Drew's confirmed donation/hour scope. **Status:** assistant-proposed data and workflow specification; no approved ERD, migration or production service is implied. Read the [tax research](../research/us-donor-international-tax-2026-12-01.md) for authority and exceptions, and reconcile this with [normalization discussion](normalization-discussion.md).

## Intended outcome

Staff can record a gift, volunteer shift or expense, attach its evidence, review it and produce the appropriate factual record. Missing charity credentials remain visible setup tasks. Ordinary capture must not depend on an invented EIN; official tax acknowledgment readiness does depend on verified legal and transaction facts. Every sample must say it is a demonstration and unsuitable for tax filing.

Do not build a personal tax-return calculator. A charity can establish the gift and benefits it knows about; it cannot determine all donor income limits, other gifts, state treatment or final tax savings. Separate received money, contribution-date rules, acknowledgment eligibility, and the donor's final deduction.

## 1. Missing details: exact placeholders and handoff owners

Use database `NULL` plus a status/reason for missing facts. Display the bracketed labels below in setup screens/templates. Do not save bracketed text as a real EIN, legal name, URL or identifier.

| Configuration fact | Display placeholder / initial status | Who supplies it and evidence | Activation check |
| --- | --- | --- | --- |
| Receiving entity | `[VERIFY LEGAL RECIPIENT]`; `unverified` | SR&C board/finance: formation and account-owner evidence | Gift destination and issuing legal entity match |
| U.S. EIN | `[ADD VERIFIED EIN]`; null | Authorized representative, matched to IRS/legal documents | Valid format plus verified ownership; format alone is insufficient |
| IRS recognition / eligibility | `[UPLOAD RECOGNITION EVIDENCE]`; `unverified` | Finance/adviser: determination, TEOS/revocation evidence or documented applicable exception | Eligibility and classification support the gift date/type |
| Effective dates | `[CONFIRM EFFECTIVE DATES]`; null | Finance/adviser | Historical gift falls inside supported interval |
| Fiscal sponsor | `[CONFIRM WHETHER SPONSOR EXISTS]`; `unknown` | Board: signed agreement if applicable | Sponsor route and who controls/receipts funds confirmed; `none` requires confirmation |
| Receipt issuer/address/contact | `[ADD APPROVED ISSUER DETAILS]` | Finance owner | Identity and contact approved; one issuer per gift |
| Receipt wording | `[FINANCE REVIEW REQUIRED]`; draft | Finance/adviser | Version approved for gift type, jurisdiction and benefits |
| Donation provider/campaign | `[ADD ORGANIZATION-OWNED CAMPAIGN]` | Authorized account owner; current candidate Zeffy | Ownership, public form, recipient and receipt settings checked |
| Import source/mapping | `[SUPPLY REDACTED PROVIDER EXPORT]` | Finance + backend lead | Status/date/amount/tip/refund mapping verified with actual source columns |
| Volunteer expense policy | `[APPROVE EXPENSE AND REIMBURSEMENT RULES]` | Program/finance owners | Evidence, approval, reimbursement and travel review agreed |
| Solomon Islands registrations | `[CONFIRM LOCAL REGISTRATIONS]` | Local operations/adviser | Applicable obligations and evidence recorded |
| Retention / access policy | `[APPROVE RETENTION AND FINANCE PERMISSIONS]` | Finance + technical owners | Retention categories, legal hold and server permissions tested |

These are proposed functional owners, not claims that a particular SR&C staff member accepted an assignment. None of these placeholders requires sharing bank credentials, representative identity documents or donor data in GitHub.

Copy the [empty setup template](donation-tax-setup.example.json) into the eventual protected configuration workflow. It is documentation, not an active application setting; null values intentionally prevent unsupported eligibility claims.

## 2. Candidate records and keys

Reuse existing person, organization, affiliation, project, audit, evidence and outbox concepts. Do not create a second donor identity because a person also volunteers or represents a company. Account/login is optional for an imported donor: preserve an identified giver without inventing an account. A household is not automatically a single legal donor.

The following are logical entities to normalize, not a demand for one physical table per row or a completed 3NF proof.

| Record | Key fields / relationships | Invariant or purpose |
| --- | --- | --- |
| `LegalRecipient` | ID, legal/display names, formation country/state, EIN, address, status, evidence ID | Separate SR&C's brand, U.S. recipient, sponsor and local grantee |
| `RecipientEligibility` | ID, recipient FK, jurisdiction, eligibility/classification, valid-from/to, verification date/by, evidence FK, review reason | Versioned evidence; later edits never rewrite historical eligibility |
| `FiscalSponsorship` | ID, sponsor/operating-entity FKs, agreement/evidence, dates, control terms, fees, receipt issuer | Optional relationship; unknown is different from no sponsor |
| `Donation` | ID, legal donor person **or** organization FK, acting-contact FK, recipient FK, gift type/channel, original amount/currency, contribution/received/settled dates, date basis, source reference, status | A real gift is separate from inquiry, pledge and payment attempt; corporate representative is not the corporate donor |
| `DonationEvent` | ID, donation FK, event type, amount/currency, effective date, recorded-at/by, provider event ID, evidence | Append receipts, returns, refunds, disputes and corrections without erasing history |
| `DonationAllocation` | donation/project-or-fund FKs, amount/currency, restriction reference, approval | Many-to-many allocations; must not exceed available same-currency gift balance |
| `DonorBenefit` | ID, donation FK, description, FMV/currency, valuation method/evidence, waived/provided state, review | Missing benefit value is unknown, not zero; controls acknowledgment wording |
| `NoncashItem` | ID, donation FK, description, quantity/unit, received date, donor-estimated value/source, appraisal/form references, use/disposition | No inferred donation value from sale proceeds; donor and accounting valuations distinct |
| `VolunteerShift` | ID, person FK, optional sponsor affiliation, project FK, work date/timezone, minutes, description, approval/by/at | Actual work separate from promised service and paid employment; time has no tax-deductible monetary value |
| `VolunteerExpense` | ID, volunteer FK, service/shift/trip FK, vendor, incurred/paid dates, amount/currency, charitable purpose, receipts, expense type, review state | Spending is not another shift; no automatic approval from approved hours |
| `ExpenseReimbursement` | ID, expense FK, payer, amount/currency, status, paid date, external reference | Multiple/partial repayments; reimbursed amounts excluded from potential unreimbursed support |
| `MileageEntry` | ID, expense/volunteer FK, trip date, purpose, distance/unit, method, rate-policy FK, parking/tolls | Convert km explicitly; do not combine mileage and actual gas/oil for the same driving |
| `Acknowledgment` | ID/unique number, issuer FK, kind, status, approved template/policy version, issue/delivery times, immutable rendered snapshot/hash, supersedes FK | Factual, noncash, expense and thank-you documents are different kinds; preserve corrected originals |
| `AcknowledgmentGift` / `AcknowledgmentExpense` | document FK and source-record FK, snapshot reference | Annual statements can cover many gifts; one record can appear in a correction without creating a second gift |
| `RecognitionCredit` | donation FK, credited person/org FK, reason such as DAF adviser or employee | Relationship credit never creates another donor deduction or cash receipt |
| `ForeignGrant` and `GrantReport` | grantee FK, country/region, purpose, agreement, approved budget, review, reports due/received, cash/noncash | Evidence of organizational control and actual use, not just transfer destination |
| `FundTransfer` | source/destination entity/account references, sent/received amounts/currencies, dates, actual FX direction/rate/source, separate fees, grant FK | Internal movement is not another contribution; preserve both currency legs |
| `TaxPolicyVersion` | jurisdiction, tax year, effective dates, source URLs, reviewed-at/by, approved status, supported gift types | Keep 2025 and 2026 rules distinguishable; review rather than silently update old documents |
| `Evidence` / `AuditEvent` / `ImportBatch` | protected object key/hash, source, actor/time, linked record/version, provider/batch IDs | Reuse existing infrastructure; no secret URLs, full bank details or receipts in public logs |

For UUID-keyed relational implementation, use explicit FKs with controlled deletion. Person-vs-organization donor identity needs an XOR constraint or a properly designed Party model; do not use a loose text field plus polymorphic ID that loses referential integrity. Store money as exact decimals or currency-aware minor units, never floating-point. Store currency codes and explicit distance/time units. Use UTC audit timestamps and preserve original timezone/local tax dates. Keep missing amounts null, not zero.

## 3. Required workflows to implement and test

### Record and reconcile a gift

1. Staff import a verified provider/ledger record or enter evidence-backed offline receipt. Capture the legal donor, acting person, legal recipient, channel, amount/currency, source and original dates.
2. Uniqueness on provider + receiving account + external transaction/event ID prevents repeat imports. Imported data first enters staging; unmatched donors, duplicate IDs, missing currencies and ambiguous amounts go to review.
3. Keep attempted, pending, received/settled, failed, refunded and disputed states distinct. Website clicks, successful-looking redirects and pledges do not count as received funds.
4. Separate the charitable amount from tips to the provider, processing fees, sponsor fees, benefits and net payout. Reconcile payout batches to their gifts/refunds/fees without creating a second gift.
5. Verify restrictions and approved allocation. For pooled gifts, use documented allocation rules; do not invent one-dollar-to-one-beneficiary tracing.
6. Review acknowledgment eligibility against recipient evidence applicable on the contribution date. Unknown status produces a factual receipt/readiness task, not a tax claim.

**Zeffy dependency:** use the actual available export or documented API/event interface only after verification. Do not assume a webhook exists because another provider supports one. Current published code only configures a hosted link. Drew now reports a created account/campaign, with client ownership and verification pending; imports and backend remain separate work. See [existing activation handoff](../payments/zeffy.md) and the [current local tracking-demo status](../handoffs/2026-12-01-daniel-contribution-demo.md).

### Record volunteer service and expenses

1. Enter dated work, actual minutes and program; review duplicates/overlaps. Show approved and pending hours separately.
2. Enter out-of-pocket expenses separately; attach payment evidence, charitable purpose and assignment. For travel, capture service itinerary and personal portions for review.
3. Reconcile pending, partial and completed reimbursement; flag uncertain employer/third-party reimbursement too. Do not mark an expense unreimbursed merely because SR&C itself did not pay it.
4. Export an hours statement without a tax value. Produce a services acknowledgment separately from the volunteer's expense evidence and any eventual tax claim.

### Produce and correct acknowledgments

1. Generate a **draft preview** from verified transactions and the exact approved template. Missing legal details yield a visible preview label: `DRAFT - TAX ELIGIBILITY UNVERIFIED - NOT FOR TAX FILING`.
2. Determine document kind: monetary acknowledgment, noncash acknowledgment, volunteer service/expense support, or DAF/matching thank-you. Do not convert a thank-you into a second deduction.
3. Before official issuance, require approved issuer/legal details, eligibility evidence for that gift date, gift verification, completed benefit review and correct document kind. Exceptional gifts remain in a manual review queue.
4. Save immutable contents, source versions, template version, approval and issue date; queue delivery with an idempotent document ID. A mail failure retries delivery of the same document, not issuance of a new receipt.
5. On refund/correction, retain original, append adjustment and issue a linked corrected document where appropriate. Prevent contradictory active acknowledgments. Clearly mark an annual summary that repeats earlier gifts so donors do not count both twice.

Ordinary payment acknowledgment is still possible while tax status is unknown. Proposed neutral wording: “We recorded [amount and currency] received on [date] for [purpose]. The receiving entity's U.S. tax eligibility is awaiting verification; this record does not establish deductibility.” Do not use this as a substitute for required tax substantiation once eligible gifts are formally acknowledged.

Approved-template skeleton, **for handoff only**: `[Verified legal issuer/address/EIN] acknowledges [donor] contributed [cash amount and currency OR noncash description] on [date]. [Approved goods/services statement and estimate when applicable]. Reference [number], issued [actual date].` Never fill the no-benefits statement by default if benefits are unknown. The tax research explains which elements are legally required versus useful operating details.

## 4. Proposed permissions and integrity

- Keep existing Admin/Editor/Viewer roles; add specific finance capabilities after team approval, rather than treating all editors as tax-document signers. Separate record entry, financial review, issuer configuration, acknowledgment issuance and export.
- Server checks govern access; the current prototype role selector cannot enforce production authorization. Donors see only their own authorized records; representing an organization needs verified affiliation.
- Payment/provider secrets, SSNs, bank credentials and full card data are out of scope for these tables. Collect minimal contact data. Necessary completed tax forms that contain identifiers need restricted storage and retention, not CRM notes.
- Keep original payment/evidence facts immutable; correct through audited revisions/events. Protect exports, redact private documents and apply CSV formula-injection defenses.
- Define retention per category with legal holds; test backups and restoration of linked evidence as well as rows. Consent withdrawal from marketing does not automatically authorize deleting required finance records; record the applicable retention basis.
- Do not use volunteer replacement value as tax value, financial cash received, revenue or paid local employment. If later needed for management/accounting, give that estimate a separate metric, method and approval.

## 5. Synthetic acceptance scenarios

These are proposed test cases, not executed application tests or real donor records.

| ID | Input | Expected result |
| --- | --- | --- |
| TAX-01 | $500 received; legal recipient/EIN unknown | Gift can be recorded; official tax issuance blocked; missing evidence/owner visible |
| TAX-02 | Credentials entered without verification/effective dates | Still pending; typing an EIN does not activate eligibility |
| TAX-03 | 10 approved hours at an illustrative $100 market rate | 10 hours shown; no $1,000 tax deduction or cash donation created |
| TAX-04 | $80 service expense; $30 reimbursed | $50 unreimbursed balance before eligibility review; original $80 and reimbursement retained |
| TAX-05 | Eligible 100-mile trip | Mileage-method candidate is $14, plus separately supported parking/tolls; not a final allowed deduction |
| TAX-06 | $100 event payment; benefit FMV $40 | $60 potential contribution component; over-$75 disclosure flag uses $100 payment |
| TAX-07 | Twelve separate $25 gifts | $300 factual annual total; retain twelve dates; no fabricated single $300 transaction |
| TAX-08 | One exactly $250 gift | Written-acknowledgment requirement flagged; verify all required contents/timing |
| TAX-09 | Same source transaction imported twice | One donation; duplicate recognized and logged without inflating totals |
| TAX-10 | $500 gift, later $200 refund | Original and refund retained; $300 net funding; acknowledgment correction review |
| TAX-11 | DAF sponsor pays $1,000 on a person's recommendation | Sponsor as grantor, adviser credit separately; no second personal deductible-gift receipt |
| TAX-12 | Contribution December 31, settlement January 2, import January 4 | Separate dates retained; reviewed contribution-date rule selects year, not import date |
| TAX-13 | Donated equipment with donor-estimated $6,000 value | Description-only acknowledgment; appraisal/Form 8283 review; no charity-certified tax valuation |
| TAX-14 | U.S. receipt transferred to local account in SBD | One gift, two transfer legs/FX/fees; no second fundraising receipt |
| TAX-15 | Pledge or ACH payment still pending | Not included in settled-cash totals; contribution date/eligibility await appropriate evidence |
| TAX-16 | Provider voluntary tip plus charity gift | Separate recipients/amounts; only verified charity amount mapped to SR&C gift |
| TAX-17 | Approved issuer later revoked or sponsor relationship ends | Preserve prior evidence; review affected dates; no silent historical rewrite |
| TAX-18 | Viewer directly calls issue/export API; mail retry occurs | Server rejects unauthorized action; authorized retry delivers one immutable document |
| TAX-19 | Unknown benefits or partial personal vacation | Manual review; unknown is not silently zero/purely charitable |
| TAX-20 | QCD, employer match, non-U.S. donor or new tax year | Separate classification/manual policy review; no generic U.S. cash-deduction promise |

## 6. Normalization and implementation sequence

1. **Source records first:** obtain redacted real export headings and agreed raw donation/shift/expense examples. Add synthetic examples to the UNF tab with repeating allocations, benefits, reimbursement rows and acknowledgment histories.
2. **1NF/2NF/3NF:** identify natural keys and actual dependencies. External transaction ID depends on provider/account scope; recipient legal details belong to recipient/version, not each mutable donation row; affiliation position belongs to the person-organization relationship. Separate repeated allocations, items and reimbursements. Add surrogate IDs in the course's final separate tab.
3. **Coordinate:** database lead reconciles entity names, FKs, optionality and types with the existing identity/project schema and draft ERD. Receipt snapshots are intentional historical document evidence, not an excuse to duplicate all editable master data.
4. **First useful slice:** legal-recipient setup/readiness → recorded gift with evidence → benefit review → draft acknowledgment → controlled official issue → correction. Add shift/expense capture next, sharing evidence and review infrastructure.
5. **Integrate:** implement authenticated API/database, provider reconciliation and evidence storage; verify negative access, duplicate import, refund and year-end cases. Only then label the workflow database-backed.
6. **Handoff:** finance fills verified details; technical owner validates provider mapping/templates in a test environment; review sources and activate only supported gift types. Record actual deployment/version and remaining gaps.

No AWS provisioning, real payment, tax filing or official receipt issuance is authorized by this design document. Current missing facts remain explicit and ordinary planning/demo work can continue.
