# Independent requirements and design scrutiny

Reviewed December 1, 2026. This is a requirements/design audit, not proof of application integration, accounting compliance, instructor acceptance or client sign-off. Final artifact QA is recorded separately after the files exist.

## Source authority and baseline

The original course brief is preserved in `../source-main/docs/sources/2026-12-01/brief.txt`, captured from the public course article at 18:30 UTC on December 1. The complete brief was read for this audit. A later web-fetch attempt could not access the live page; no unseen rubric or private instructor clarification is assumed. The much larger repository PRD was also read in sections; it mixes original requirements with team decisions and implementation proposals, so its source labels matter.

The inspected main snapshot is `11db0983`; Drew's inspected PR #13 candidate is `235f3d8cf88a661fc74dc3ba77cb1cab3fb20468`. Its complete `docs/database/erd.md` contains 52 entities and documents 100 relationships. It explicitly calls itself a candidate, not an implemented database or completed normalization proof. It includes actual donation and volunteer-shift entities; describing this revised candidate as omitting donations would confuse it with the earlier draft.

## Required IS 402 evidence

Original brief lines 194–195 require: determine the appropriate stored data; show normalization through 3NF with each step on its own Excel tab; add surrogate keys afterward on a separate tab; produce an ERD containing every field, type, relationship, cardinality and optionality; create and populate PostgreSQL using SQL; and make the application read and update the database as necessary. The workbook's original/unstructured tab supports the team's established classroom sequence. Synthetic examples must be labeled a reconstruction of the documented forms and decisions, not a client-provided dataset.

The final package needs separate evidence for:

1. Original/unstructured records, 1NF, 2NF, 3NF, and the later surrogate-key stage.
2. Candidate keys, functional dependencies, decompositions, and concrete anomaly examples. Adding an ID is not a proof of normalization.
3. Full-schema coverage and table lineage, including supporting tables already in 3NF. A monthly-report example alone does not cover the full application.
4. A complete all-field ERD, readable at ordinary zoom in subject pages, with exact PostgreSQL types and optional/required FK meanings.
5. Executable PostgreSQL create/populate SQL and synthetic seed data, tested against PostgreSQL rather than only parsed as text.
6. Real app read/update evidence. Artifact completion cannot satisfy that final requirement by itself.

The original brief lines 270–272 explicitly permits AI and requires disclosure of its use and the team's own work. Keep that disclosure separate and truthful; technical artifacts need no artificial watermark, but removing the required disclosure would be incorrect.

Submission-format correction: fresh main `docs/prd-readable.md` lines 1601–1602 records direct December 1 verification that SQL and ERD are **file uploads**, superseding older URL-slot notes. Prepare the Excel, SQL and ERD files for those uploads; do not rely only on links. This audit uses that dated source-audit evidence rather than claiming a new personal visit to the submission form.

## Scope the final schema must preserve

| Area | Required or confirmed stored facts | Critical verification |
|---|---|---|
| Identity and access | People, optional accounts, independent public roles, many organizations/affiliations, three staff authorization roles | Donor/partner identity must not grant staff permissions; account email matching must not automatically verify donor identity. |
| Inquiry/CRM | All inquiry fields, independent pillar/support selections, contact and newsletter consent, owner, notes/additional contacts, status history, editable submissions | Snapshot values describe submission history; current person/organization facts have a different meaning. Required/conditional inputs cannot disappear during decomposition. |
| Programs | Projects, businesses, independent pillar tags, optional many-to-many participation and repeat participation periods | No overlapping periods for one pair, including two open periods. Same business can participate in different projects simultaneously. |
| Field results | Project OR business, pillar, entry type/date/GPS status, recorder, metrics/story/media, revisions/conflicts and staff review | Client idempotency key prevents duplicate sync. A pending correction must not inherit an earlier approval or overwrite public evidence. |
| Monthly reports | One business/month, revisions, month-end paid headcount, separate sales/donation/grant measures and paid/volunteer time, late submissions, incomplete drafts | Missing differs from zero. Approved revision must be complete. Business names may repeat. |
| Annual reporting | Monthly history, explicit included months, December headcount under provisional calendar-year policy, issued versions pinned to source revisions | Never sum monthly headcounts; missing December is unavailable. Do not silently rewrite an issued annual report. |
| Evidence | Optional multiple documents, reuse across reports, immutable document versions, links to exact report revisions | Replacing a document must not change historical reviewed evidence. |
| Donations | Received gifts distinct from inquiries/pledges/refunds, giver person XOR organization, acting representative, source/receipt/evidence, review and corrections, optional split/unallocated amounts | Original amount/currency preserved; received/settled evidence matters; a redirect or a donation click proves nothing. |
| Work | Paid and unpaid records distinct, worked-by/entered-by/reviewed-by distinct, simple session and project splits, staff review and corrections | 60 minutes split 30/30 is 60 overall; 60/60 is invalid. Date-only entries cannot prove that overlapping time never occurred. |
| Payroll handoff | Minimal employee/provider identifiers, hourly/salaried classification, approved time revision, export batches/items and correction references | Explicitly confirmed in discussion lines 162–179. No rate calculation, tax, bank data or payroll engine; no claim a generic CSV imports into an unknown provider. |
| Content/consent | Draft/version/published content, media references, consent per depicted person, guardian support, withdrawals | Withdrawing consent must suppress affected publication; SQL storage alone is not an implemented privacy workflow. |
| AI/email/audit | Triage recommendation and override provenance, donor-draft source entries, human review, retry-safe outbox, audit actors/actions | Original AI workflows cannot silently disappear because PR13 deferred AI prediction history. No beneficiary information or unconsented photos sent externally. |

University application scoring/milestone funding is a wishlist feature that the team explicitly deferred in favor of university inquiry intake. Record the tradeoff; do not imply it is implemented. Comprehensive tax/benefit/noncash/volunteer-expense and legal acknowledgment proposals need an explicit extension crosswalk rather than automatic expansion of the core. The confirmed bounded payroll handoff is distinct from the deferred payroll engine.

## Findings against Drew's candidate

The candidate is useful and covers identity, independent inquiries, programs, field review, consent/media, CMS, external gifts, volunteer work, email and audit. It does not yet meet the later Daniel decisions: volunteer shifts have one target and no allocation/revision history; monthly reports/annual snapshots, business participation episodes and versioned reusable report evidence are absent; inquiry edits are not revisioned; paid work/export handoff is absent. Donation events retain some history but do not by themselves pin approved allocations to immutable revisions. The final model should explain these replacements rather than present unrelated diagrams as though they match.

The candidate also includes proposed tax-related tables while calling comprehensive tax extensions deferred. The new package should list preserved/deferred/replaced entities explicitly. Tax-record proposals are not instructor requirements or verified legal eligibility. The statement that SR&C is a U.S. nonprofit is attributed to Drew in the discussion; legal entity registrations, EIN/determination records, ownership/control and jurisdiction evidence were not provided in the inspected sources.

## Integrity and normalization challenges for the decision-maker

- State every relation's actual row meaning. Keep historical submitted snapshots separate from mutable identity facts; deliberate snapshots are not automatically unexplained transitive dependencies.
- Pre-surrogate keys must have an explicit source and uniqueness assumption. Generated worksheet labels disguised as natural identifiers cannot make partial dependencies disappear. Business names are explicitly not keys.
- Independent pillar and support selections must become separate links, not an artificial Cartesian product that implies relationships between each pair.
- Versioned evidence, allocations, approvals, and annual inputs must reference the exact version. A nullable reviewer field on a mutable row is insufficient history.
- Parent/child aggregates require transaction-safe enforcement or an openly documented application contract. CHECK constraints cannot validate arbitrary child-row sums. Concurrent writes and correction deletes matter.
- Use base report/session/gift identities to avoid multiplied joins. `SUM(DISTINCT amount)` incorrectly collapses equal-valued separate records and is not a fix.
- Retain natural UNIQUE constraints after surrogate IDs. Required FKs mean every child has exactly one parent, even when a parent may have zero children. Conditional XOR targets must be documented as conditional optionality.
- A source-system receipt reference usually needs provider account/recipient context; test duplicate-event handling, not merely uniqueness of a bare external string.
- Archive referenced records; don't cascade-delete retained reporting/history. Define participation end-date semantics as a design choice, not a previously confirmed client fact.
- Keep currency conversions explicit, rate/date/source pinned, and unknown conversion unavailable. Never sum unlike currencies or make a live display toggle rewrite original records.
- Use one canonical source per monthly measure. Complete approved logs may be a source; a manual aggregate of the same activity is an alternative, not another additive source.
- A person may be both employee and volunteer under a documented routine design decision; separate activity classifications do not settle legal employment policy or prove a claimed hour is payable.

## Client facts that agents cannot decide

The artifacts may proceed with clearly marked assumptions. Client/accountant confirmation remains necessary for legal entities and control/ownership, financial reporting framework/basis/currency/year, restricted funding terms, retention/privacy policy, actual payroll provider/format and import acceptance, real verification evidence and appropriate access permissions. January–December is a provisional working year. No artifact can certify international accounting compliance, real-world payroll readiness or absence of fraud.

## Final artifact QA gate

Before a pass is recorded, inspect the generated workbook/ERD/SQL for schema agreement, missing tables/attributes, actual stage reasoning, readable layout, formula/error cells, all FK cardinalities, reproducible seed execution and meaningful rejection cases. Record visual inspection separately from structural checks. Record app integration, client sign-off, publication and submission separately; do not upgrade any of them from a successful SQL script.

## First independent model review

Inspected initial `model/schema.json`, 58 tables. Status: changes requested, not a final-artifact failure. The decision-maker was directly notified of:

- Missing story-only consent links and content/media/source links needed to trace withdrawal through published content.
- Donation allocation limited to projects, dropping the accepted pillar-level option.
- Missing stable offline retry key for work entries/revisions.
- Missing minimal payroll mapping/export batch/items, already acknowledged by the author.
- Pre-surrogate metadata incorrectly using newly assigned note, allocation and override IDs as natural keys; parent IDs also need substitution with their source-stage candidate keys.
- Annual issuance must prevent duplicate source months, mismatched business, out-of-period and unapproved inputs.
- Inquiry institutional submission constraints and related-person/account consistency need enforcement or a clearly documented application responsibility.

Most original/core data areas are represented in this draft. Resolving these issues requires explicit artifact changes and reinspection, not just an explanation that the future application could enforce them.
