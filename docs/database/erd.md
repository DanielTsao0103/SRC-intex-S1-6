# SR&C logical ERD — core app, donations and volunteer hours

**Owner:** Drew. **Design decision date:** December 1, 2026. **Status:** revised ERD candidate for Daniel/team review and IS 402 normalization proof. This is a logical PostgreSQL design, not a migrated database, a completed 3NF workbook, or a claim that the session-only frontend writes SQL.

**Readable submission view:** [eight-page PDF with a cover and seven subject diagrams](erd-readable.pdf). It keeps every table's full fields on one owning page, repeats cross-page targets as key-only stubs, and shows each of the 100 relationships once. Use the PDF viewer's zoom and bookmarks; the complete connected Mermaid diagram remains below.

## Confirmed design inputs

- Public site users have logins and distinct donor, funder and partner profiles. One person can hold several profiles and also represent several organizations; staff profiles are distinct.
- A project and a business can each belong to multiple pillars.
- Actual donations and volunteer hours are stored separately from inquiries and field metrics.
- Drew confirmed December 1: the ERD covers the full core app, including CRM, field review, consent/media, CMS, donations and volunteer hours. Optional university scoring and financial forecasts are later extensions.
- Zeffy donors can give without a website account. A verified gift may be linked to an account only after identity is confirmed. Staff may also enter received cash/check/bank gifts outside Zeffy with evidence and approval.
- Volunteer time is entered per shift and approved by staff.
- Daniel's U.S.-donor [tax handoff](donation-tax-records.md) adds legal-recipient evidence, benefits, noncash items, volunteer expenses/reimbursements and acknowledgment history as **proposed design detail**. SR&C's actual legal/tax facts remain unknown.

## Reading the diagram

Every field below has a PostgreSQL type. PK, FK and UK mark primary, foreign and unique keys. A field ending in `_nullable` permits NULL; all other fields are required unless a later SQL script deliberately documents a narrower rule. `numeric` money columns use `numeric(14,2)`; latitude/longitude use `numeric(10,7)`; `currency_code` fields are `text` constrained to a valid three-letter code. `citext` requires PostgreSQL's citext extension (or an equivalent case-folded unique index). Timestamps use `timestamptz`. A relationship ending in `o{` allows zero or many, `|{` requires one or many, `o|` allows zero or one, and `||` requires exactly one. Conditional XOR relationships and cross-table checks are listed below.

```mermaid
erDiagram
  PERSON {
    uuid person_id PK
    text full_name
    citext contact_email_nullable
    text phone_nullable
    text country_state_nullable
    boolean is_minor_nullable
    timestamptz created_at
  }
  ACCOUNT {
    uuid account_id PK
    uuid person_id FK,UK
    citext login_email UK
    text auth_subject UK
    timestamptz created_at
    timestamptz disabled_at_nullable
  }
  SESSION {
    uuid session_id PK
    uuid account_id FK
    text session_hash UK
    timestamptz created_at
    timestamptz expires_at
    timestamptz revoked_at_nullable
  }
  ACCESS_ROLE {
    text role_code PK
    text label
  }
  ACCOUNT_ACCESS_ROLE {
    uuid account_id PK,FK
    text role_code PK,FK
    timestamptz granted_at
  }
  DONOR_PROFILE {
    uuid account_id PK,FK
    timestamptz created_at
  }
  FUNDER_PROFILE {
    uuid account_id PK,FK
    timestamptz created_at
  }
  PARTNER_PROFILE {
    uuid account_id PK,FK
    timestamptz created_at
  }
  US_STAFF_PROFILE {
    uuid account_id PK,FK
    timestamptz created_at
  }
  FIELD_STAFF_PROFILE {
    uuid account_id PK,FK
    timestamptz created_at
  }
  ORGANIZATION {
    uuid organization_id PK
    text name
    text website_nullable
    text country_code_nullable
    timestamptz created_at
  }
  PERSON_ORG_AFFILIATION {
    uuid affiliation_id PK
    uuid person_id FK
    uuid organization_id FK
    text position_title_nullable
    date started_on_nullable
    date ended_on_nullable
    text verification_state
  }
  PILLAR {
    uuid pillar_id PK
    text name UK
  }
  PROJECT {
    uuid project_id PK
    text name
    text status
    text public_location_nullable
  }
  BUSINESS {
    uuid business_id PK
    text name
    date started_on_nullable
    text status
    text public_location_nullable
  }
  PROJECT_PILLAR {
    uuid project_id PK,FK
    uuid pillar_id PK,FK
  }
  BUSINESS_PILLAR {
    uuid business_id PK,FK
    uuid pillar_id PK,FK
  }
  SUPPORT_TYPE {
    text support_code PK
    text label
  }
  INQUIRY {
    uuid inquiry_id PK
    uuid submitter_account_id FK
    uuid acting_organization_id_nullable FK
    uuid owner_account_id_nullable FK
    text inquiry_type
    text current_status
    text message
    text source_page
    text country_state
    text giving_range_nullable
    text university_program_nullable
    timestamptz contact_consent_at
    timestamptz newsletter_opt_in_at_nullable
    timestamptz created_at
  }
  INQUIRY_CONTACT {
    uuid inquiry_id PK,FK
    uuid person_id PK,FK
    text contact_role
  }
  INQUIRY_PILLAR {
    uuid inquiry_id PK,FK
    uuid pillar_id PK,FK
  }
  INQUIRY_SUPPORT {
    uuid inquiry_id PK,FK
    text support_code PK,FK
  }
  INQUIRY_NOTE {
    uuid note_id PK
    uuid inquiry_id FK
    uuid author_account_id FK
    text body
    timestamptz created_at
  }
  INQUIRY_STATUS_EVENT {
    uuid status_event_id PK
    uuid inquiry_id FK
    uuid actor_account_id FK
    text from_status_nullable
    text to_status
    timestamptz changed_at
  }
  FIELD_ENTRY {
    uuid entry_id PK
    uuid client_uuid UK
    uuid project_id_nullable FK
    uuid business_id_nullable FK
    uuid pillar_id FK
    uuid recorder_account_id FK
    text entry_type
    date occurred_on
    numeric latitude_nullable
    numeric longitude_nullable
    text location_status
    timestamptz captured_at
    timestamptz synced_at_nullable
  }
  FIELD_REVISION {
    uuid revision_id PK
    uuid entry_id FK
    integer version_no
    integer base_version_no_nullable
    text review_status
    text story_text_nullable
    text note_nullable
    uuid reviewer_account_id_nullable FK
    timestamptz reviewed_at_nullable
    timestamptz created_at
  }
  METRIC_DEFINITION {
    text metric_code PK
    text label
    text unit_code
  }
  METRIC_OBSERVATION {
    uuid observation_id PK
    uuid revision_id FK
    text metric_code FK
    numeric value
    text currency_code_nullable
    date period_start
    date period_end
  }
  MEDIA_ASSET {
    uuid media_id PK
    text object_key UK
    text mime_type
    bigint byte_size
    text publication_status
    uuid uploaded_by_account_id FK
    timestamptz created_at
  }
  FIELD_REVISION_MEDIA {
    uuid revision_id PK,FK
    uuid media_id PK,FK
  }
  CONSENT {
    uuid consent_id PK
    uuid subject_person_id FK
    uuid guardian_person_id_nullable FK
    uuid recorded_by_account_id FK
    uuid evidence_id_nullable FK
    text scope
    timestamptz granted_at
    timestamptz withdrawn_at_nullable
  }
  MEDIA_CONSENT {
    uuid media_id PK,FK
    uuid consent_id PK,FK
  }
  STORY_CONSENT {
    uuid revision_id PK,FK
    uuid consent_id PK,FK
  }
  CONTENT_PAGE {
    uuid page_id PK
    text slug UK
    uuid published_revision_id_nullable FK
    timestamptz created_at
  }
  CONTENT_REVISION {
    uuid content_revision_id PK
    uuid page_id FK
    integer version_no
    uuid author_account_id FK
    text review_status
    timestamptz created_at
  }
  CONTENT_BLOCK {
    uuid block_id PK
    uuid content_revision_id FK
    integer sort_order
    text block_type
    text body_text_nullable
    uuid media_id_nullable FK
    text link_url_nullable
  }
  EVIDENCE {
    uuid evidence_id PK
    text private_object_key UK
    text sha256 UK
    text mime_type
    uuid uploaded_by_account_id FK
    timestamptz uploaded_at
  }
  LEGAL_RECIPIENT {
    uuid recipient_id PK
    uuid organization_id FK,UK
    text legal_name_nullable
    text ein_nullable
    text legal_address_nullable
    text verification_state
  }
  RECIPIENT_ELIGIBILITY {
    uuid eligibility_id PK
    uuid recipient_id FK
    uuid evidence_id_nullable FK
    text jurisdiction
    text classification
    date valid_from_nullable
    date valid_to_nullable
    uuid verified_by_account_id_nullable FK
    timestamptz verified_at_nullable
  }
  IMPORT_BATCH {
    uuid import_batch_id PK
    text source_system
    text source_hash UK
    uuid imported_by_account_id FK
    timestamptz imported_at
    text review_state
  }
  DONATION {
    uuid donation_id PK
    uuid donor_person_id_nullable FK
    uuid donor_organization_id_nullable FK
    uuid acting_person_id_nullable FK
    uuid recipient_id FK
    uuid import_batch_id_nullable FK
    uuid evidence_id_nullable FK
    uuid reviewed_by_account_id_nullable FK
    text source_system
    text external_payment_id_nullable
    text gift_type
    text channel
    text current_status
    numeric amount
    text currency_code
    timestamptz contributed_at
    timestamptz received_at_nullable
    timestamptz settled_at_nullable
    timestamptz reviewed_at_nullable
  }
  DONATION_EVENT {
    uuid donation_event_id PK
    uuid donation_id FK
    uuid evidence_id_nullable FK
    text source_system
    text external_event_id_nullable
    text event_type
    numeric amount_nullable
    text currency_code_nullable
    timestamptz effective_at
    timestamptz recorded_at
  }
  DONOR_BENEFIT {
    uuid benefit_id PK
    uuid donation_id FK
    uuid evidence_id_nullable FK
    text description
    numeric fair_value_nullable
    text currency_code_nullable
    text review_state
  }
  NONCASH_ITEM {
    uuid item_id PK
    uuid donation_id FK
    uuid evidence_id_nullable FK
    text description
    numeric quantity_nullable
    text unit_nullable
    numeric donor_estimated_value_nullable
    text currency_code_nullable
  }
  DONATION_ALLOCATION {
    uuid allocation_id PK
    uuid donation_id FK
    uuid project_id_nullable FK
    uuid business_id_nullable FK
    uuid pillar_id_nullable FK
    numeric amount
    text currency_code
    uuid approved_by_account_id_nullable FK
  }
  VOLUNTEER_SHIFT {
    uuid shift_id PK
    uuid volunteer_person_id FK
    uuid sponsor_organization_id_nullable FK
    uuid project_id_nullable FK
    uuid business_id_nullable FK
    uuid pillar_id FK
    uuid recorded_by_account_id FK
    uuid approved_by_account_id_nullable FK
    date work_date
    timestamptz started_at_nullable
    timestamptz ended_at_nullable
    integer minutes
    text description
    text approval_state
    timestamptz approved_at_nullable
  }
  VOLUNTEER_EXPENSE {
    uuid expense_id PK
    uuid volunteer_person_id FK
    uuid shift_id_nullable FK
    uuid evidence_id_nullable FK
    uuid reviewed_by_account_id_nullable FK
    date incurred_on
    text expense_type
    text purpose
    numeric amount
    text currency_code
    text review_state
  }
  EXPENSE_REIMBURSEMENT {
    uuid reimbursement_id PK
    uuid expense_id FK
    uuid payer_organization_id_nullable FK
    uuid evidence_id_nullable FK
    numeric amount
    text currency_code
    text status
    date paid_on_nullable
    text external_reference_nullable
  }
  ACKNOWLEDGMENT {
    uuid acknowledgment_id PK
    uuid recipient_id FK
    uuid donor_person_id_nullable FK
    uuid donor_organization_id_nullable FK
    uuid approved_by_account_id_nullable FK
    uuid supersedes_id_nullable FK
    text document_number UK
    text kind
    text status
    text snapshot_object_key_nullable
    timestamptz issued_at_nullable
  }
  ACKNOWLEDGMENT_DONATION {
    uuid acknowledgment_id PK,FK
    uuid donation_id PK,FK
  }
  EMAIL_OUTBOX {
    uuid email_id PK
    uuid inquiry_id_nullable FK
    uuid acknowledgment_id_nullable FK
    text recipient_email
    text kind
    text idempotency_key UK
    text delivery_status
    timestamptz queued_at
    timestamptz sent_at_nullable
  }
  AUDIT_EVENT {
    uuid audit_id PK
    uuid actor_account_id_nullable FK
    text object_type
    uuid object_id
    text action
    timestamptz happened_at
  }

  PERSON ||--o| ACCOUNT : may_login
  ACCOUNT ||--o{ SESSION : sessions
  ACCOUNT ||--o{ ACCOUNT_ACCESS_ROLE : grants
  ACCESS_ROLE ||--o{ ACCOUNT_ACCESS_ROLE : assigned
  ACCOUNT ||--o| DONOR_PROFILE : donor
  ACCOUNT ||--o| FUNDER_PROFILE : funder
  ACCOUNT ||--o| PARTNER_PROFILE : partner
  ACCOUNT ||--o| US_STAFF_PROFILE : US_staff
  ACCOUNT ||--o| FIELD_STAFF_PROFILE : field_staff
  PERSON ||--o{ PERSON_ORG_AFFILIATION : belongs_to
  ORGANIZATION ||--o{ PERSON_ORG_AFFILIATION : has_people
  PROJECT ||--o{ PROJECT_PILLAR : tagged
  BUSINESS ||--o{ BUSINESS_PILLAR : tagged
  PILLAR ||--o{ PROJECT_PILLAR : projects
  PILLAR ||--o{ BUSINESS_PILLAR : businesses
  ACCOUNT ||--o{ INQUIRY : submits
  ACCOUNT |o--o{ INQUIRY : owns
  ORGANIZATION |o--o{ INQUIRY : represented
  INQUIRY ||--o{ INQUIRY_CONTACT : names
  PERSON ||--o{ INQUIRY_CONTACT : contact_for
  INQUIRY ||--o{ INQUIRY_PILLAR : interests
  PILLAR ||--o{ INQUIRY_PILLAR : selected
  INQUIRY ||--o{ INQUIRY_SUPPORT : requests
  SUPPORT_TYPE ||--o{ INQUIRY_SUPPORT : selected
  INQUIRY ||--o{ INQUIRY_NOTE : notes
  ACCOUNT ||--o{ INQUIRY_NOTE : writes
  INQUIRY ||--o{ INQUIRY_STATUS_EVENT : history
  ACCOUNT ||--o{ INQUIRY_STATUS_EVENT : changes
  PROJECT |o--o{ FIELD_ENTRY : targets
  BUSINESS |o--o{ FIELD_ENTRY : targets
  PILLAR ||--o{ FIELD_ENTRY : reports_under
  ACCOUNT ||--o{ FIELD_ENTRY : records
  FIELD_ENTRY ||--|{ FIELD_REVISION : versions
  ACCOUNT |o--o{ FIELD_REVISION : reviews
  FIELD_REVISION ||--o{ METRIC_OBSERVATION : measures
  METRIC_DEFINITION ||--o{ METRIC_OBSERVATION : defines
  FIELD_REVISION ||--o{ FIELD_REVISION_MEDIA : includes
  MEDIA_ASSET ||--o{ FIELD_REVISION_MEDIA : attached
  ACCOUNT ||--o{ MEDIA_ASSET : uploads
  PERSON ||--o{ CONSENT : subject
  PERSON |o--o{ CONSENT : guardian
  ACCOUNT ||--o{ CONSENT : records
  EVIDENCE |o--o{ CONSENT : supports
  MEDIA_ASSET ||--o{ MEDIA_CONSENT : covered
  CONSENT ||--o{ MEDIA_CONSENT : permits_media
  FIELD_REVISION ||--o{ STORY_CONSENT : covered
  CONSENT ||--o{ STORY_CONSENT : permits_story
  CONTENT_PAGE ||--o{ CONTENT_REVISION : versions
  CONTENT_REVISION |o--o| CONTENT_PAGE : published_as
  ACCOUNT ||--o{ CONTENT_REVISION : authors
  CONTENT_REVISION ||--o{ CONTENT_BLOCK : contains
  MEDIA_ASSET |o--o{ CONTENT_BLOCK : illustrates
  ORGANIZATION ||--o| LEGAL_RECIPIENT : may_receive
  LEGAL_RECIPIENT ||--o{ RECIPIENT_ELIGIBILITY : evidence_history
  EVIDENCE |o--o{ RECIPIENT_ELIGIBILITY : supports
  ACCOUNT |o--o{ RECIPIENT_ELIGIBILITY : verifies
  ACCOUNT ||--o{ EVIDENCE : uploads
  ACCOUNT ||--o{ IMPORT_BATCH : imports
  PERSON |o--o{ DONATION : personal_donor
  ORGANIZATION |o--o{ DONATION : institutional_donor
  PERSON |o--o{ DONATION : acting_contact
  LEGAL_RECIPIENT ||--o{ DONATION : receives
  IMPORT_BATCH |o--o{ DONATION : contains
  EVIDENCE |o--o{ DONATION : supports
  ACCOUNT |o--o{ DONATION : reviews
  DONATION ||--o{ DONATION_EVENT : events
  EVIDENCE |o--o{ DONATION_EVENT : supports
  DONATION ||--o{ DONOR_BENEFIT : benefits
  EVIDENCE |o--o{ DONOR_BENEFIT : supports
  DONATION ||--o{ NONCASH_ITEM : items
  EVIDENCE |o--o{ NONCASH_ITEM : supports
  DONATION ||--o{ DONATION_ALLOCATION : allocated
  PROJECT |o--o{ DONATION_ALLOCATION : project
  BUSINESS |o--o{ DONATION_ALLOCATION : business
  PILLAR |o--o{ DONATION_ALLOCATION : pillar
  ACCOUNT |o--o{ DONATION_ALLOCATION : approves
  PERSON ||--o{ VOLUNTEER_SHIFT : works
  ORGANIZATION |o--o{ VOLUNTEER_SHIFT : sponsors
  PROJECT |o--o{ VOLUNTEER_SHIFT : project
  BUSINESS |o--o{ VOLUNTEER_SHIFT : business
  PILLAR ||--o{ VOLUNTEER_SHIFT : pillar
  ACCOUNT ||--o{ VOLUNTEER_SHIFT : records
  ACCOUNT |o--o{ VOLUNTEER_SHIFT : approves
  PERSON ||--o{ VOLUNTEER_EXPENSE : incurs
  VOLUNTEER_SHIFT |o--o{ VOLUNTEER_EXPENSE : related
  EVIDENCE |o--o{ VOLUNTEER_EXPENSE : supports
  ACCOUNT |o--o{ VOLUNTEER_EXPENSE : reviews
  VOLUNTEER_EXPENSE ||--o{ EXPENSE_REIMBURSEMENT : repaid_by
  ORGANIZATION |o--o{ EXPENSE_REIMBURSEMENT : payer
  EVIDENCE |o--o{ EXPENSE_REIMBURSEMENT : supports
  LEGAL_RECIPIENT ||--o{ ACKNOWLEDGMENT : issues
  PERSON |o--o{ ACKNOWLEDGMENT : personal_recipient
  ORGANIZATION |o--o{ ACKNOWLEDGMENT : institutional_recipient
  ACCOUNT |o--o{ ACKNOWLEDGMENT : approves
  ACKNOWLEDGMENT |o--o{ ACKNOWLEDGMENT : supersedes
  ACKNOWLEDGMENT ||--o{ ACKNOWLEDGMENT_DONATION : lists
  DONATION ||--o{ ACKNOWLEDGMENT_DONATION : acknowledged
  INQUIRY |o--o{ EMAIL_OUTBOX : acknowledgment
  ACKNOWLEDGMENT |o--o{ EMAIL_OUTBOX : delivery
  ACCOUNT |o--o{ AUDIT_EVENT : actor
```

## Integrity and optionality that the picture alone cannot enforce

1. **Identity:** PERSON is the shared individual record. ACCOUNT is optional because a Zeffy donor or a person in a consent record may have no site login. Every site inquiry has one account; provider/offline gifts need no account. Link an imported donor PERSON to an ACCOUNT only after verification, never by equal email alone. Public subtype profiles may overlap. ACCOUNT_ACCESS_ROLE is only for staff authorization (Admin, Editor, Viewer); a public profile alone grants no staff rights.
2. **Institutional action:** PERSON_ORG_AFFILIATION supports many people per organization and many organizations per person. An inquiry can name one acting organization. A donation's donor is **exactly one** PERSON or ORGANIZATION; acting_person_id identifies a representative, not a second donor. A volunteer shift's sponsor organization is optional and does not change who did the work.
3. **Program targets:** PROJECT_PILLAR and BUSINESS_PILLAR are composite-key joins. FIELD_ENTRY and VOLUNTEER_SHIFT each reference **exactly one** PROJECT or BUSINESS and one pillar linked to that target. Implement XOR plus conditional composite FKs to the appropriate join table. A DONATION_ALLOCATION names exactly one project, business or pillar; allocations are optional and must not exceed the available gift balance in the same currency.
4. **Inquiry:** INQUIRY_PILLAR and INQUIRY_SUPPORT are repeating selections, not comma-separated columns. Separate INQUIRY records remain distinct even when the same person, account or email returns. Contact consent and newsletter opt-in are separate. Conditional giving/university fields follow the original inquiry contract.
5. **Field review:** client_uuid is unique for offline retry safety. (entry_id, version_no) is unique; new revisions are pending and an approved revision remains public until a replacement is approved. Reviewer and review time must be present together when approved/rejected. Only approved observations contribute to public metrics. Business employee count is a snapshot; revenue has a period/currency; volunteer shifts are not silently summed into the field metric named hours.
6. **Privacy:** MEDIA_ASSET stores a private object key, not image bytes. Every identifiable person in a published image/story needs active, scope-matching consent; minors need a guardian. A withdrawal blocks affected public content and is audited. CONTENT_PAGE points only to an approved CONTENT_REVISION belonging to that page; blocks belong to one revision. Published totals derive from approved observations, not editable blocks.
7. **Money:** amount and currency are required for each gift. Zeffy source/payment IDs are unique within their source and receiving account; event IDs are also idempotent. Pending ACH, failed attempts, refunds and disputes never count as received donations. DONATION_EVENT preserves reversals/corrections; do not insert a negative new gift to represent a refund. Offline gifts require evidence and a staff reviewer before received status. A website click or return page is not payment evidence. No card/bank numbers are stored.
8. **Tax-aware facts:** LEGAL_RECIPIENT and RECIPIENT_ELIGIBILITY carry unknown/null details until the authorized SR&C finance owner verifies them. Recipient status is evaluated for the contribution date, not inferred from an EIN. DONOR_BENEFIT and NONCASH_ITEM preserve unknown values as NULL, not zero; an acknowledgment is an approved immutable snapshot, with corrections linked through supersedes_id. Acknowledgment gifts must share the document's donor and recipient. These tables do not calculate a donor's tax deduction.
9. **Hours and expenses:** Each VOLUNTEER_SHIFT records actual minutes and one work date, with a separate staff approval. If start/end times are present, end must follow start and the work date must match the chosen local timezone. Optional times allow stronger overlap checks. Paid employment hours and pledged volunteer time are different records. An expense linked to a shift must belong to the same person; partial reimbursements must use the expense currency and may not exceed its amount. Expenses and reimbursements are separate money facts; hours have no charitable dollar value.
10. **Operations:** External imports stage and review before acceptance. EMAIL_OUTBOX is linked to exactly one inquiry or acknowledgment and has a unique idempotency key. AUDIT_EVENT references an object type and ID for immutable history; it must not copy sensitive payloads. Evidence and account session tokens remain protected; only hashes/managed references appear in SQL.

## Normalization and build boundary

The [normalization discussion](normalization-discussion.md) identifies the raw repeating groups and dependencies to prove in the required workbook. The workbook must show original/unstructured data, 1NF, 2NF, 3NF, then surrogate IDs on separate tabs; this ERD is the target design to test against those steps, **not proof that those steps have been submitted**. PostgreSQL CREATE/seed SQL and an app that reads/updates the database are separate IS 402 deliverables. The current frontend is a session-only demo; Daniel's contribution tracking source is local and not database-backed.

Optional university application/scoring/milestone funding, AI prediction history, payroll, forecasts and comprehensive international tax/grant accounting are **deferred extensions**. Inquiry type `university` and university_program remain in the core intake, but no application or funding release is implied.
