# Normalization review checkpoint - December 1, 2026

## 2026-12-01T21:14:42Z - editable records and preserved inquiry history

**Confirmed by Daniel:** yes to preserving the details recorded on earlier inquiries, with the explicit qualification that users must be able to edit records after submission. This answers the preceding historical-data question; preserving history must not make the current inquiry permanently uneditable.

**Assistant design proposal:** separate current profile facts from inquiry versions. An authorized edit creates a new version of the same inquiry, keeps the prior version and records the editor/time. Show the latest version by default. Updating a profile alone does not silently rewrite old submissions; deliberately correcting an inquiry does update its displayed current version. Public submitter permissions and staff-only fields remain separate; no broader finance or approval permission is granted by this clarification.

**Normalization implications to evaluate:**
- Inquiry has a stable identity across edits; InquiryRevision has a candidate key (inquiry reference, revision number). Version-specific submitted contact/organization/position fields describe what was asserted in that revision, not the current person or organization master record.
- If pillar/support choices can change, their history must also be versioned: InquiryRevisionPillar(inquiry reference, revision number, pillar code) and InquiryRevisionSupport(inquiry reference, revision number, support code). The earlier inquiry-level join example is a static teaching slice, not a sufficient history model for editable selections.
- Current person details depend on the person key; historical submitted details depend on the inquiry revision key. Document these distinct meanings before assessing 3NF, rather than treating all similarly named fields as the same fact.
- Keep labels in their lookup relations unless historical label wording is a separately justified snapshot fact. Preserve natural/composite uniqueness after adding surrogate revision IDs.
- Check edits for lost updates and ensure dashboards count inquiries, not revisions. These are proposed implementation checks; none has been executed.

**Still open:** whether "their records" includes only inquiries/profile details or also submitted volunteer hours and donation details. Recommended distinction: users edit their own inquiry/profile data; changes to approved hours or verified gift facts follow a correction/review process. Do not silently weaken Drew's existing staff approval and verified-receipt rules. The exact permissions need Daniel's answer.

**State:** design discussion saved locally; no workbook, ERD, application or database changed. Remote normalization discussion was refreshed and remains unchanged; prior GitHub HTTP 403 publication blocker remains. Workbook location is still unknown.


**Requester/owner:** Daniel Tsao. **Verified repository baseline:** main `e847e9247f8bb3e4635adfa12d6325ad5e2d72b6`; open, unmerged [ERD PR #13](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/13), head `235f3d8cf88a661fc74dc3ba77cb1cab3fb20468`. This is an investigation checkpoint and proposed teaching sequence, not schema approval.

## Database design and ERD
The revised [logical ERD](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd.md) contains 52 entities and 100 relationships, plus a readable PDF. PR verification reports Mermaid parsing and PDF checks; this review inspected the source, not the rendered PDF. Earlier notes saying the ERD omits donations/hours or supports only one organization per profile are superseded by this candidate.

Confirmed scope is full core app plus donations and volunteer shifts. Guests may donate through Zeffy without a website account; account linking requires identity verification. Staff-approved offline gifts and individual staff-approved shifts are included. Optional university scoring/forecasts remain deferred. The tax-record extension contains proposed detail and unknown legal facts, not confirmed tax eligibility.

## Normal-form evaluations
Complete recursive file listings for main and the ERD head contain no Excel workbook or SQL file. Existing discussion and PR explicitly say the normalization workbook and create/seed SQL are unfinished. This does not establish whether a teammate has an uncommitted/external workbook.

| Required stage | Evidence found | Remaining evaluation |
| --- | --- | --- |
| Original/unstructured data | Proposed inquiry, donation, shift and expense records | Agree synthetic source rows, business rules and record identifiers |
| 1NF | Repeating selections identified in discussion and ERD join tables | Show atomic values, row grain and candidate keys in the workbook |
| 2NF | Suggested partial-dependency teaching sequence | Show dependence on the whole of every composite candidate key; document actual decompositions |
| 3NF | Candidate entities and dependency notes | Evaluate non-key determinants and transitive dependencies, with reasons and preserved relationships |
| 3NF with surrogate IDs | ERD already proposes UUIDs | Add the separate final tab while retaining natural uniqueness and foreign keys |
| ERD / SQL / app agreement | Unmerged logical ERD; frontend demo only | Reconcile proven tables, create/populate SQL and actual database reads/updates |

A surrogate primary key does not remove dependencies among other attributes or prove 2NF/3NF. Repeated inquiry selections must not be expanded into invented pillar/support pairings.

## First questions asked of Daniel
1. Is a workbook already started outside GitHub, and where/which tabs?
2. Start with partnership inquiries (recommended), donations/allocations, or volunteer shifts?
3. Are an inquiry's selected pillars and support types independent lists, or meaningful pillar-support pairs?

No answers or new business decisions have been recorded yet. Next questions should establish stable source identifiers, repeated inquiries, current organization/contact data versus historical submission snapshots, and which attributes depend on each candidate key. Use synthetic examples; do not copy donor or beneficiary records into this public repository.

## Coordination and limits
Drew's latest work-log entry describes Drew building the workbook, while Daniel's local backlog record assigns the 2NF card to Daniel. Coordinate the shared workbook rather than create competing versions; no ownership reassignment is made here.

[Existing 2NF card](https://trello.com/c/LsbeLDtH): no board mutation or live status verification in this inspection. Pending progress text for the next authorized board update: "Reviewed current main and Drew's revised ERD PR #13. No normalization workbook was found in either tree. Confirm any external workbook, then complete raw rows and 1NF keys before the 2NF evaluation. Donations and approved volunteer shifts are in scope. No 2NF tab completed yet." Keep completion unchanged until evidence exists.

Sources: [normalization discussion](normalization-discussion.md), [donation/expense dependency handoff](donation-tax-records.md), [course source audit](../research/course-source-audit-2026-12-01.md), latest main work log and PR #13. No application tests, database execution, deployment, course submission or schema merge performed.


## December 1 follow-up: inquiry selections and Drew's conversation

**Confirmed Daniel direction:** choose the most appropriate inquiry-selection structure based on the complete assignment requirements. **Selected design under that authorization:** independent pillar and support-type lists for each inquiry. This is an implementation interpretation of the draft form contract, not a claim that the instructor explicitly prohibited paired selections.

**Evidence:** the current repository PRD's exact inquiry-field list specifies separate required multi-selects for pillars and support types. CRM filtering uses pillar independently. Drew's revised ERD already has separate INQUIRY_PILLAR and INQUIRY_SUPPORT relations. No reviewed source requires linking a particular support choice to a particular pillar. Preserve both lists; do not imply that every support option was offered for every selected pillar. Specific intentions can remain in the inquiry message until a structured pairing requirement is confirmed.

**Shared conversation read:** Daniel supplied [Drew's conversation](https://chatgpt.com/s/cx_6b0f36a4bd848191b3895d2ea3e994ca). Browser access succeeded after web fetch failed. Read the visible conversation through Drew's final request to publish his work and provide a handoff prompt. It confirms overlapping public roles, multi-pillar programs, actual gifts and hours, and explicit yes-to-all approval of full core scope, guest donations, staff-approved shifts and verified offline gifts. No completed normalization workbook is shown. The earlier AI statement that the assignment prohibits payment processing is superseded by the repository's dated source correction; do not repeat that attribution.

### Assignment alignment for this bounded choice

| Requirement | Evaluation and design implication |
| --- | --- |
| Required pillar and support multi-select fields | One inquiry can have several rows in each independent child relation; require at least one valid choice in each at submission. Child FKs alone cannot enforce a minimum child count. |
| CRM pillar filtering, repeated contacts and distinct inquiries | Filter using inquiry-to-pillar membership; keep inquiries distinct even for the same account/email. Use EXISTS or distinct inquiry counting so joins do not multiply dashboard totals. |
| Conditional inquiry fields and consent | Preserve inquiry type, organization/role when institutional, giving range for donor/funder, university/program when university, contact consent separately from optional newsletter consent, message and source page. This relationship choice removes none of those fields. |
| Identity and organizational roles | One person may have multiple profiles and affiliations. A selected support type is an expressed interest, not a staff permission or automatic new account role. |
| Donation and hour scope | Inquiry interests are not actual donation allocations, gifts received or hours performed. Those facts retain their own records and approvals. |
| IS 402 workbook and ERD | Show atomic selection rows, candidate keys and functional dependencies at each stage; retain all fields, types, cardinality and optionality in the final ERD, then align SQL and app behavior. This note is not a completed workbook or a whole-schema 3NF certification. |

### Worked normalization slice (synthetic, provisional source keys)

Use `inquiry_ref` as a placeholder for an agreed stable source record reference, not an assertion that name/email/date uniquely identifies an inquiry. The workbook must disclose how references originate; do not invent a natural key simply to postpone surrogate IDs.

- Original example: inquiry Q-A selects pillars Education and Job Creation, and support Funding and Mentoring. These are two independent sets, not four asserted offers.
- 1NF teaching relations: InquiryPillarStage(inquiry_ref, submitted_at, message, pillar_code, pillar_label), key (inquiry_ref, pillar_code); InquirySupportStage(inquiry_ref, submitted_at, message, support_code, support_label), key (inquiry_ref, support_code). Each cell is atomic; duplicate inquiry facts here are deliberate intermediate teaching evidence. Carry all other required inquiry fields in the full workbook.
- Partial dependencies: inquiry_ref determines submitted_at/message and other submission facts; pillar_code determines pillar_label; support_code determines support_label. None depends on the entire composite selection key. Demonstrate removing these during 2NF, not falsely delaying label removal to 3NF.
- 2NF result for this slice: Inquiry(inquiry_ref, submission facts), Pillar(pillar_code, label), SupportType(support_code, label), InquiryPillar(inquiry_ref, pillar_code), InquirySupport(inquiry_ref, support_code). Composite keys prevent duplicate selections and FKs preserve links. Evaluate all candidate keys, not merely the chosen primary key.
- 3NF: the two pure junctions and the code/label lookups have no remaining non-key dependency under the stated assumptions. Do not force an unnecessary new split just to make this tab different. The Inquiry relation still requires a separate evaluation of person/organization facts versus historical submission snapshots before claiming 3NF for it.
- Final surrogate-key tab: add entity IDs where appropriate while preserving source/candidate uniqueness. Pure junctions can keep their composite PKs; they do not each require an arbitrary row ID.

### Next question

When a contact later changes organization, position or contact details, should an earlier inquiry preserve what was submitted at the time? Recommended: retain the original submission as historical evidence and keep the current person/organization profile separately editable. This determines the meaning and functional dependencies of the stored fields; no answer has been assumed. Workbook location remains unanswered.

**Publication:** this follow-up is local until remote publication is verified; earlier integration HTTP 403 remains a known limitation. No ERD branch, app, database, Trello status or course submission changed.




## Current decisions and access recovery - 2026-12-01T21:19:35Z

**Confirmed by Daniel:** users can edit their own profiles and inquiries; changes to approved volunteer hours or verified donations require staff review. Preserve previous inquiry versions and record correction requests without overwriting verified facts before approval. This supersedes the earlier open edit-permission question; it is a design decision, not implemented authorization.

**Confirmed direction:** support split and unallocated gifts while keeping giving simple with as few necessary clicks as possible. **Assistant implementation interpretation:** allocation is a staff workflow, not a mandatory donor step. Show the amount and the payment provider's necessary inputs; do not require website signup or project/percentage selection. Optional donor-designated purpose, if supplied, must be preserved and honored. Unallocated means staff have not assigned a destination, not that the gift is legally unrestricted. Do not skip required provider verification, disclosures or consent to reduce clicks. Final checkout behavior remains to be implemented and tested.

**Normalization consequence:** one Donation can have zero to many DonationAllocation rows, each pointing to exactly one permitted project, business or pillar. Keep the gift amount once on Donation and each allocation amount on its own row; derive unallocated balance rather than maintaining a contradictory duplicate total. Reconcile allocations in the gift currency against available funds and donor restrictions, accounting for approved refunds. Exact correction/refund mechanics remain proposed design detail. This changes neither the donor payment count nor the number of gifts received.

**Access diagnosis and recovery:** the GitHub connector rejected both Git-tree and Contents writes with HTTP 403, even though repository metadata reports owner permissions. Its installation inventory exposed only the Trinsic organization installation, not a personal installation covering this repository; the exact connector token scope is not exposed. The existing gh CLI login works with network/keychain access and has repo scope plus push permission. The restricted-environment invalid-token message was misleading; no reauthentication or permission change was required. Publish through the existing authorized CLI. The connector itself remains unchanged.

Earlier local-only/unsynced notes describe their inspection times. The commit containing this section publishes the accumulated documentation to main; no ERD branch merge, app, database, AWS, Pages or course submission is included. Trello remains unchanged. The original local checkout and its unrelated commits are preserved.
