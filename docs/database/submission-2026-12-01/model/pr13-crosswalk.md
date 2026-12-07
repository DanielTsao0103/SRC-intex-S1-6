# Drew PR13 crosswalk

PR13 remains a reviewed candidate, not a merged or deployed database. This artifact reconciles every one of its 52 tables. Original facts and user decisions are preserved; table shapes may change. Tax additions were proposed, not client-approved.

| PR13 table | Decision | Current location / rationale |
|---|---|---|
| PERSON | Preserved/extended | person |
| ACCOUNT | Preserved/extended | account |
| SESSION | Preserved/extended | session |
| ACCESS_ROLE | Preserved/extended | access_role |
| ACCOUNT_ACCESS_ROLE | Preserved/extended | account_access_role |
| DONOR_PROFILE | Replaced/consolidated | person_role |
| FUNDER_PROFILE | Replaced/consolidated | person_role |
| PARTNER_PROFILE | Replaced/consolidated | person_role |
| US_STAFF_PROFILE | Replaced/consolidated | account_access_role |
| FIELD_STAFF_PROFILE | Replaced/consolidated | account_access_role |
| ORGANIZATION | Preserved/extended | organization |
| PERSON_ORG_AFFILIATION | Replaced/consolidated | affiliation |
| PILLAR | Preserved/extended | pillar |
| PROJECT | Preserved/extended | project |
| BUSINESS | Preserved/extended | business |
| PROJECT_PILLAR | Preserved/extended | project_pillar |
| BUSINESS_PILLAR | Preserved/extended | business_pillar |
| SUPPORT_TYPE | Preserved/extended | support_type |
| INQUIRY | Preserved/extended | inquiry |
| INQUIRY_CONTACT | Preserved/extended | inquiry_contact |
| INQUIRY_PILLAR | Preserved/extended | inquiry_pillar |
| INQUIRY_SUPPORT | Preserved/extended | inquiry_support |
| INQUIRY_NOTE | Preserved/extended | inquiry_note |
| INQUIRY_STATUS_EVENT | Preserved/extended | inquiry_status_event |
| FIELD_ENTRY | Preserved/extended | field_entry |
| FIELD_REVISION | Preserved/extended | field_revision |
| METRIC_DEFINITION | Replaced/consolidated | fixed report_revision measure columns with units in dictionary |
| METRIC_OBSERVATION | Replaced/consolidated | report_revision and field_revision |
| MEDIA_ASSET | Preserved/extended | media_asset |
| FIELD_REVISION_MEDIA | Replaced/consolidated | field_media |
| CONSENT | Preserved/extended | consent |
| MEDIA_CONSENT | Preserved/extended | media_consent |
| STORY_CONSENT | Replaced/consolidated | field_consent |
| CONTENT_PAGE | Preserved/extended | content_page |
| CONTENT_REVISION | Preserved/extended | content_revision |
| CONTENT_BLOCK | Replaced/consolidated | content_revision body + content_media + content_source |
| EVIDENCE | Replaced/consolidated | document + document_version |
| LEGAL_RECIPIENT | Replaced/consolidated | organization + donation.recipient_organization_id |
| RECIPIENT_ELIGIBILITY | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| IMPORT_BATCH | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| DONATION | Preserved/extended | donation |
| DONATION_EVENT | Preserved/extended | donation_event |
| DONOR_BENEFIT | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| NONCASH_ITEM | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| DONATION_ALLOCATION | Preserved/extended | donation_allocation |
| VOLUNTEER_SHIFT | Replaced/consolidated | work_log + work_revision + work_allocation + work_review |
| VOLUNTEER_EXPENSE | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| EXPENSE_REIMBURSEMENT | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| ACKNOWLEDGMENT | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| ACKNOWLEDGMENT_DONATION | Deferred | Proposed tax/import extension: retain backlog; client evidence, policy and acceptance needed before implementation. |
| EMAIL_OUTBOX | Preserved/extended | email_outbox |
| AUDIT_EVENT | Preserved/extended | audit_event |

Profiles are role membership for the current scope; subtype-specific fields must be added if a real requirement needs them. Metric definitions become named typed fields for required measures, avoiding a speculative generic metric engine. A separate relational content-block layout model is deferred here; this does not delete or defer an existing frontend editor. Stored body versions and media/source provenance remain. Import batches are deferred; transaction idempotency is retained. Recipient references do not prove legal status or eligibility.

Optional university scoring, financial forecasts and full payroll calculations remain deferred. No candidate proposal is silently treated as a confirmed client fact.
