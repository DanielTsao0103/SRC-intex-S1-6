# Persona and use-case scrutiny of the SR&C database

Reviewed December 1, 2026 for Daniel. Assistant design assessment, not client research, approved scope, a replacement schema, or executed application testing.

## Conclusion

The previous 52-table target was premature. It counted potential table removals before adequately weighing the information and workflows lost. Withdraw that number as a recommended target. Neither 52 nor 67 is inherently correct. Preserve facts that would be difficult to reconstruct later; defer automation and modules without a concrete release use case. Removing a small, already-defined history table can create more implementation work than it saves.

Some complexity is justified by the combined original and confirmed team requirements. However, a table existing in the candidate does not establish that its UI, authorization, lifecycle, capture process or integration exists. Do not equate keeping a data design with promising every subsystem in the first demo. If a module is genuinely deferred, align the eventual submission model, SQL and running application rather than claim unbuilt behavior.

## Persona evidence

The current repository's [persona handoff](../../handoffs/2026-12-01-daniel-ten-round-persona-qa.md) records the actual team-created FigJam personas:

- **Jeff:** donor/business leader with limited research time; values leadership credibility, clear use of funding, lasting impact and a conversation before committing.
- **Samantha:** student with Solomon Islands mission/HXP experience, limited time/budget, interest in useful service and responsible follow-up.

These are planning personas, not verified research participants. This review uses their documented needs, not invented quotes or new biographical facts. The FigJam board was not reopened this turn. Field recorder, staff reviewer, content editor and bookkeeper are operational roles from the requirements, not additional interviewed/named personas. All scenarios below are design probes, not events that actually happened.

## Scenario-to-data evaluation

| Actor and scenario | Data worth retaining | Why it matters and what must not be inferred |
|---|---|---|
| Jeff first asks a question, later gives personally, then represents an organization | Stable person and organization IDs; optional verified account; dated affiliation; separate inquiries; legal giver, recipient and acting representative on each gift; source transaction ID | Profile changes must not reassign old gifts. Shared email addresses are not proof that two people are the same. A donor role does not grant staff permissions. Existing identity/affiliation/donation distinctions are valuable. |
| Jeff designates a gift for education and asks how it helped | Original amount/currency, fees, received status/evidence, restriction, allocations, refunds and linked approved results | Allocation means earmarking, not expenditure or proof of a causal outcome. Current schema records receipts/allocations and results, not a complete expense-to-delivery trail. Until that trail exists, answer with verified reports and honest limits. |
| Jeff receives a year-end report; staff correct March's data afterward | Report period, exact approved monthly revisions, included/missing months, issue date, issuer, document version and replacement reference | A fresh query answers what is known now; a frozen report answers what was shared then. Preserve both if the app issues reports. This supports retaining annual_issue and annual_issue_month instead of automatically cutting them. |
| Samantha expresses interest in mentoring without an account or an available placement | Contact, inquiry type, independent pillar/support interests, message, source, owner, status, contact permission and newsletter choice | Interest is not enrollment, a promised placement, or performed work. Initially record skills/availability in the inquiry narrative; add structured skill/availability relations only when a real matching/search/scheduling flow needs them. Do not infer a need to collect her detailed background. |
| Samantha works one hour split across two projects, then corrects it | Worker, recorder, date, actual duration/unit, paid/volunteer class, allocation minutes, submitted revision, reviewer/outcome/reason/time | 40+20 is one hour, not two. Retain original approved history during corrections. Do not assign a monetary value or payable status to volunteer time. Current date-only work records cannot establish absence of overlapping sessions. |
| Samantha opts out after previously consenting to newsletters | Current permission per purpose/channel, change time and source; original consent evidence kept separately | An immutable inquiry's newsletter_opt_in_at cannot alone represent a later unsubscribe. Add an explicit current preference/history model before actual newsletter sending; do not use a prior opt-in to override a later withdrawal. This is a proposed gap to resolve, not an implemented table. |
| Field staff lose connection, retry, then encounter another staff member's edit | Stable client operation UUID, entry ID, base version, occurred/captured/submitted/synced times as relevant, recording account, preserved revisions/conflict state | A retry must not create a second record; stale edits must not silently replace reviewed data. These fields are high-value foundations even with a very simple screen. Do not confuse the date something happened with the time it arrived at the server. |
| A reviewer requests correction, approves a new version, and later invalidates the approval | Exact revision reference; attributable review decisions/reasons/times; supersession/revocation semantics | Keeping review events accommodates real review history. A single field per revision is viable only with an explicitly enforced one-final-decision rule and defined invalidation behavior. Do not overwrite earlier approval or use a generic audit log as an automatic substitute for business review history. |
| A guardian withdraws photo permission after a story was published | Subject, consent giver, authority/relationship where applicable, scope, grant/withdrawal time, consent wording/version evidence, links from subject consent to assets/story to published revisions | File identity and permission are separate. A new page publication or restore cannot restore withdrawn permission. Current consent fields already retain much of this; exact policy/wording evidence needs an explicit capture contract. Minimize access and avoid extra child/beneficiary data collected just in case. |
| A staff editor replaces a receipt or governance document used by an old report | Stable logical document, immutable file versions/hash/object key, uploader/time, access class, correction note, exact report-evidence links | A shared file-storage service is sensible, but photos and official documents can retain different records/lifecycles. Fewer SQL tables are not necessarily simpler if document meaning, history and permissions become harder to enforce. |
| A bookkeeper prepares an external payroll handoff | Minimal employee classification, approved paid work, provider-scoped worker reference, export period and exact exported revisions, correction references | Retain the already-confirmed bounded handoff design if the team will demonstrate exports. If no export is delivered now, postpone provider-specific integration and additional payroll data. A downloadable CSV does not prove provider acceptance. Keep rates, tax and bank/payment setup in the payroll system. |
| Staff view USD support alongside SBD business reports | Original amount/currency; for a displayed/saved conversion, source/target currencies, rate direction/value, effective date, source and selected rate/policy reference | Keep lightweight exchange-rate provenance if the currency toggle remains. A rate table alone does not pin a saved output: the report/export must reference the precise rate if its converted value must be reproducible. Never overwrite source amounts with display conversions. |
| A business leaves a project, rejoins, and participates in two others | Stable business and project; association identity where used; non-overlapping dated episodes; one authoritative business-month report | Both the existing pair+period design and a carefully constrained episode-row design can work. There is little benefit in changing a tested structure solely to remove one table. Joining three project links must not triple revenue/headcount. |

## Reassessment of the six proposed cuts

| Previous suggestion | Revised recommendation | Boundary |
|---|---|---|
| Remove all five payroll handoff tables | **Conditional; defer integration first** | Prior handoff requirement remains confirmed unless explicitly changed. If actual export is in the chosen release, retain traceable mappings/batches/items. If not, preserve approved work/person identity and postpone the module coherently. Employee classification can be retained independently if an actual employee workflow needs it. |
| Remove annual issuance tables | **Keep for issued/shared reports; omit only for a live dashboard** | Jeff's need to understand previously shared evidence justifies pinned report history. Annual aggregation stays derived; stored issue membership is provenance, not a second editable annual total. |
| Merge all four review tables into revisions | **Do not apply as a blanket simplification** | Keep event history where corrections, rejection, independent reviewers or invalidation occur. Consider inline single-decision fields only after the actual lifecycle and failure cases are settled; do not invent multi-stage approvals either. |
| Merge document and document_version into media_asset | **Share storage code, retain document/version meaning** | Common storage/hash/MIME handling need not imply one database relation. Avoid a disruptive migration merely to save two boxes; retain exact-version evidence and access boundaries. |
| Merge participation_period into business_project | **Low-priority option, not a release prerequisite** | Keep current pair+episode history unless implementing a simpler episode model clearly reduces actual application work. Either design must preserve repeat periods and no double counting. |
| Remove exchange_rate and conversion | **Keep minimal rate provenance if the requested USD/SBD display is retained** | Defer automatic rate ingestion, scheduled refresh and advanced FX functionality. Missing rate data should produce unavailable conversion, not fabricated data. |

The conclusion is not that every current table must be implemented immediately. It is that several proposed cuts trade away useful evidence, while the larger delivery savings come from avoiding provider integrations, automation and unnecessarily elaborate staff interfaces. Use ordinary forms, one review queue per relevant record type, reusable file services and database-backed reporting views.

## High-value data foundations

| Foundation | Existing support / proposed refinement | Future benefit |
|---|---|---|
| Durable identities | Existing PKs, source references, optional accounts, person/organization separation; provider IDs scoped by provider/account | Names, emails and providers can change without losing history or introducing duplicate receipts. |
| Fact time and record time | Existing dates/timestamps across families; explicitly document each meaning and applicable timezone/precision | Late/offline entries remain assigned to the correct period. Do not add redundant timestamps to every lookup table. |
| Source and exact version | Existing revision/evidence/source links, actor attribution, external transaction IDs and file hashes | Staff can explain or correct a figure instead of trusting an unexplained total. Preserve only the source data necessary for that purpose. |
| Units and metric meaning | Existing currency, integer minutes, reporting month, revenue basis and hours_source; define/version calculation meanings where published results depend on them | Separate paid/volunteer time, missing/zero, positions/unique people and service events/unique beneficiaries. A people_served_count field alone does not prove deduplicated people. |
| Consent and current communication choice | Existing per-person grants and withdrawals; propose exact wording/version evidence and current newsletter/contact permission updates | A past form submission can be retained as evidence while current access/sending respects withdrawal. |
| Correction and lifecycle history | Existing reviewed revisions, status events, donation adjustments, publication events and archived_at fields | Corrections do not erase what staff or donors previously relied on. Archiving is not a policy to retain all personal data forever. |
| Flexible real relationships | Existing independent pillar/support choices, affiliations, split allocations and dated participation | One person/business can fill more than one role without rewriting all records later. Avoid untyped object_id references for primary business relationships. |

## Real gaps to resolve before promises are made

1. **Communication permissions:** determine the authoritative current consent/preference record and suppression behavior before sending newsletters. Existing immutable inquiry choices are historical inputs, not sufficient unsubscribe handling.
2. **Consent evidence:** identify which consent wording/policy was accepted and retain the appropriate evidence reference. A scope string alone cannot demonstrate every detail of the original grant. Client policy/guardian validation remains separate.
3. **Funding-use claims:** current donations/allocations cannot support a full where-every-dollar-went claim. If that is a launch feature, add a deliberately bounded expense/disbursement-and-evidence workflow with project/period/currency and approved links; transfers are not new donations, and payments are not automatically outcomes. Otherwise show approved external reports and do not claim receipt-to-beneficiary traceability.
4. **Saved converted outputs:** define exact-rate selection/reference and rounding before saving converted reports. Existing original-currency reports do not require retroactive conversion.
5. **Metric interpretation:** define whether service counts mean visits/events or unique people and what employee snapshots measure. Do not collect beneficiary identities solely to make a unique-person claim possible without an actual need and consent/access plan.

These are focused data/workflow questions, not permission to add a general ledger, payroll engine, beneficiary case-management system, complete volunteer scheduler or generic workflow engine.

## Implementation recommendation

Retain the current canonical candidate while resolving these use cases; do not execute the earlier 15-table reduction. Mark original/core, retained team addition and deferred module separately. Prefer storing known, hard-to-reconstruct facts at the time they occur over adding speculative fields for every possible future feature. Derive dashboards from approved source records; preserve explicit snapshots only when there is a need to reproduce an issued result. Never collect private data just because a future use is imaginable.

First prove inquiry -> staff follow-up, field capture -> review -> public result, and draft -> publication. Then prove retained gift/time/reporting flows with corrections and source links. Before changing any physical relation, check all incoming FKs, normalization evidence, SQL/views/triggers, API usage and tests. The final table count should follow that work, not lead it.

## Review method, evidence and status

- Read current GitHub persona handoff, normalization discussion, AGENTS, status/decisions/work log at main 613d186de26ba67f535a8819542d210b25ba0499; relevant current PRD was read earlier in this chat. New main changes inspected were deployment-context updates, not approval of a reduced schema.
- Inspected actual canonical schema columns for identity, consent, inquiry, work, donation, reports, documents, exchange rates, review, participation and payroll export; no unseen field or workflow is presented as implemented.
- Applied 13 hypothetical persona/role scenarios and reconsidered all six suggested cuts. No human usability research, database execution, browser app test or formal compliance assessment occurred.
- This supersedes the assistant's 52-table target and blanket cut recommendation. It does not reverse a user-approved schema change; none occurred.
- Schema/SQL/workbook/application unchanged. Context-only writeback; Trello remains unsynced due to the earlier automatic approval-review block on private-card access, with pending notes saved locally and no retry attempted.
