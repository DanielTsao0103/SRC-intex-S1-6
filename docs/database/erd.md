# SR&C launch ERD — review draft

**Source:** [PRD §7](../prd-readable.md#7-database-and-api-planning), [IS 402 requirement](../prd-readable.md#2-course-constraints-and-evidence), and Drew's December 1 clarification: public users log in, have separate profile tables, and projects and businesses may each belong to multiple pillars. This is a proposed logical PostgreSQL schema for review, not an implemented database or a claim of 3NF proof.

The diagram includes every proposed column and PostgreSQL type. `PK`, `FK`, and `UK` denote primary, foreign, and unique keys. A nullable foreign key is marked `(nullable)` in the field name. `1`/`0..1`/`0..N` relationship ends express cardinality and optionality. Join tables turn each many-to-many relationship into two one-to-many relationships. Application/database constraints below add rules that the diagram cannot display.

```mermaid
erDiagram
  ACCOUNT {
    uuid account_id PK
    citext email UK
    text auth_subject UK
    timestamptz created_at
    timestamptz disabled_at_nullable
  }
  ROLE {
    text role_code PK
    text label
  }
  ACCOUNT_ROLE {
    uuid account_id PK,FK
    text role_code PK,FK
  }
  DONOR_PROFILE {
    uuid account_id PK,FK
    text display_name
    text phone_nullable
  }
  FUNDER_PROFILE {
    uuid account_id PK,FK
    uuid organization_id FK
    text job_title_nullable
  }
  PARTNER_PROFILE {
    uuid account_id PK,FK
    uuid organization_id FK
    text job_title_nullable
  }
  US_STAFF_PROFILE {
    uuid account_id PK,FK
    text display_name
  }
  FIELD_STAFF_PROFILE {
    uuid account_id PK,FK
    text display_name
  }
  ORGANIZATION {
    uuid organization_id PK
    text name
    text kind
    text website_nullable
  }
  CONTACT {
    uuid contact_id PK
    uuid account_id_nullable FK,UK
    text display_name
    citext email UK
    text phone_nullable
  }
  PILLAR {
    uuid pillar_id PK
    text name UK
  }
  SUPPORT_TYPE {
    text support_code PK
    text label
  }
  INQUIRY {
    uuid inquiry_id PK
    uuid submitter_account_id FK
    uuid organization_id_nullable FK
    uuid owner_staff_account_id_nullable FK
    text inquiry_type
    text status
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
    uuid contact_id PK,FK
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
    timestamptz synced_at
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
    text unit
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
    uuid revision_id FK
    text object_key UK
    text mime_type
    integer byte_size
    text publication_status
    timestamptz created_at
  }
  PERSON {
    uuid person_id PK
    text private_name
    boolean is_minor
  }
  CONSENT {
    uuid consent_id PK
    uuid person_id FK
    uuid guardian_person_id_nullable FK
    uuid recorded_by_account_id FK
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
  }
  CONTENT_REVISION {
    uuid content_revision_id PK
    uuid page_id FK
    integer version_no
    uuid author_account_id FK
    jsonb body
    text review_status
    timestamptz created_at
  }
  EMAIL_OUTBOX {
    uuid email_id PK
    uuid inquiry_id FK
    text kind
    text idempotency_key UK
    text delivery_status
    timestamptz queued_at
    timestamptz sent_at_nullable
  }
  AUDIT_EVENT {
    uuid audit_id PK
    uuid actor_account_id FK
    text object_type
    uuid object_id
    text action
    timestamptz happened_at
  }

  ACCOUNT ||--o{ ACCOUNT_ROLE : has
  ROLE ||--o{ ACCOUNT_ROLE : grants
  ACCOUNT ||--o| DONOR_PROFILE : donor
  ACCOUNT ||--o| FUNDER_PROFILE : funder
  ACCOUNT ||--o| PARTNER_PROFILE : partner
  ACCOUNT ||--o| US_STAFF_PROFILE : US_staff
  ACCOUNT ||--o| FIELD_STAFF_PROFILE : field_staff
  ORGANIZATION ||--o{ FUNDER_PROFILE : employs
  ORGANIZATION ||--o{ PARTNER_PROFILE : represents
  ACCOUNT ||--o| CONTACT : matches
  ACCOUNT ||--o{ INQUIRY : submits
  ORGANIZATION |o--o{ INQUIRY : mentioned_in
  US_STAFF_PROFILE |o--o{ INQUIRY : owns
  INQUIRY ||--o{ INQUIRY_CONTACT : lists
  CONTACT ||--o{ INQUIRY_CONTACT : included_in
  INQUIRY ||--o{ INQUIRY_PILLAR : concerns
  PILLAR ||--o{ INQUIRY_PILLAR : selected_for
  INQUIRY ||--o{ INQUIRY_SUPPORT : requests
  SUPPORT_TYPE ||--o{ INQUIRY_SUPPORT : selected_for
  INQUIRY ||--o{ INQUIRY_NOTE : notes
  ACCOUNT ||--o{ INQUIRY_NOTE : authors
  INQUIRY ||--o{ INQUIRY_STATUS_EVENT : history
  ACCOUNT ||--o{ INQUIRY_STATUS_EVENT : changes
  PROJECT ||--o{ PROJECT_PILLAR : spans
  BUSINESS ||--o{ BUSINESS_PILLAR : spans
  PILLAR ||--o{ PROJECT_PILLAR : groups_projects
  PILLAR ||--o{ BUSINESS_PILLAR : groups_businesses
  PROJECT |o--o{ FIELD_ENTRY : target
  BUSINESS |o--o{ FIELD_ENTRY : target
  PILLAR ||--o{ FIELD_ENTRY : selected_for
  FIELD_STAFF_PROFILE ||--o{ FIELD_ENTRY : records
  FIELD_ENTRY ||--|{ FIELD_REVISION : versions
  US_STAFF_PROFILE |o--o{ FIELD_REVISION : reviews
  FIELD_REVISION ||--o{ METRIC_OBSERVATION : measures
  METRIC_DEFINITION ||--o{ METRIC_OBSERVATION : defines
  FIELD_REVISION ||--o{ MEDIA_ASSET : contains
  PERSON ||--o{ CONSENT : subject
  PERSON |o--o{ CONSENT : guardian
  ACCOUNT ||--o{ CONSENT : records
  MEDIA_ASSET ||--o{ MEDIA_CONSENT : covered_by
  CONSENT ||--o{ MEDIA_CONSENT : permits_media
  FIELD_REVISION ||--o{ STORY_CONSENT : covered_by
  CONSENT ||--o{ STORY_CONSENT : permits_story
  CONTENT_PAGE ||--o{ CONTENT_REVISION : versions
  CONTENT_REVISION |o--o| CONTENT_PAGE : published_as
  ACCOUNT ||--o{ CONTENT_REVISION : authors
  INQUIRY ||--o{ EMAIL_OUTBOX : creates
  ACCOUNT ||--o{ AUDIT_EVENT : performs
```

## Rules needed when implementing this diagram

- `ACCOUNT` is shared login identity. The five profile tables are separate, optional one-to-one extensions. `ACCOUNT_ROLE` allows overlapping roles; membership and matching profile rows must agree. Public users can be donors, funders or partners and can have more than one profile. Only authorized staff accounts may own/review/record according to their profile and permissions. `auth_subject` is an identity-provider reference; no password or secret is stored in these tables.
- A funder or partner profile belongs to exactly one organization **in this launch draft**. Multiple representatives may share an organization. If one person represents several organizations, replace that FK with an account–organization membership table before implementation.
- One inquiry has exactly one logged-in submitter. It may name zero or one organization and zero or one assigned US staff owner. Additional people go through `CONTACT` and `INQUIRY_CONTACT`. Each inquiry may select several pillars and support types. Validate required selections, conditional giving range and university program in the API and database constraints. Current inquiry status is kept for fast reads; each transition also appends a protected `INQUIRY_STATUS_EVENT` in the same transaction.
- A project/business may have many pillars, and each pillar may contain many projects/businesses. Each `FIELD_ENTRY` must reference **exactly one** project or business (`CHECK (num_nonnulls(project_id,business_id)=1)`) and select a pillar actually linked to that target. Its recorder must be field staff. GPS may be null only with an explicit unresolved/denied location status; never invent coordinates.
- `FIELD_ENTRY.client_uuid` makes retries safe. Each entry has one or more numbered revisions, unique `(entry_id,version_no)`. New edits are pending; only an approved revision contributes to public results. Approval/rejection has reviewer and timestamp. A conflicting base version is retained for review rather than overwritten.
- `METRIC_OBSERVATION` stores one numeric fact per revision, with definition, period and optional currency. Currency is mandatory for revenue and absent for counts/hours. Before publishing, the team must settle whether “people served” means visits/events or unique people, and how business-month duplicate reports are handled. Until then, label it as an aggregate service count; do not claim unique people. Employee snapshots are latest approved value for the period, never summed across dates.
- Store image bytes in private object storage; `MEDIA_ASSET.object_key` is its reference. Each depicted person needs active consent, with guardian consent for minors, before publication. Story text needs consent links too. Withdrawal blocks public access to affected story/media and should be audited. `PERSON.private_name`, consent evidence and private GPS are staff-only.
- `CONTENT_REVISION.body` is controlled page layout/text data; page publication selects one approved revision that belongs to the same page. Impact totals are computed from approved field observations rather than editable page JSON. `EMAIL_OUTBOX` preserves durable, idempotent acknowledgment/notification jobs. Audit events record actions without copying sensitive values.

## Scope and next IS 402 artifacts

This launch ERD covers identity, inquiries/CRM, pillar programs, offline field result persistence on the server, review, consented media/stories, basic page publishing, and essential operations. Public content uses approved data only. The browser's local IndexedDB queue is a separate client-side store, not a PostgreSQL table.

The university application/rubric/milestone funding workflow, finance ledger/forecasts, AI recommendations and advanced visual editor remain open product scope in the PRD; they are **not silently marked complete** by this ERD. Add them as reviewed extensions if selected for the Thursday launch. No client payment execution is modeled.

**Still required for IS 402:** Excel tabs showing original/unstructured data → 1NF → 2NF → 3NF → surrogate IDs; a PostgreSQL create-and-populate script; and an actual app connection that reads/writes PostgreSQL. This ERD is the starting design, not proof those artifacts or integration exist.
