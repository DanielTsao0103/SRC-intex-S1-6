"""Build a documented, synthetic PostgreSQL teaching model from explicit table metadata."""
from pathlib import Path
import json

OUT = Path(__file__).resolve().parent
tables = []

def table(name, group, purpose, fields, *, key=None, unique=(), checks=(), natural=None, notes=''):
    """Register columns and relation-level rules; ? marks SQL NULL permission."""
    columns = []
    fks = []
    for item in fields.split(';'):
        bits = item.strip().split('|')
        if not bits[0]:
            continue
        spec = bits[0].split(':', 1)
        col, typ = spec
        nullable = col.endswith('?')
        col = col.rstrip('?')
        desc = bits[2] if len(bits) > 2 else col.replace('_', ' ').capitalize()
        columns.append({'name': col, 'type': typ, 'nullable': nullable, 'description': desc})
        if len(bits) > 1 and bits[1]:
            target, targetcol = bits[1].split('.')
            fks.append({'columns':[col], 'ref_table':target, 'ref_columns':[targetcol], 'on_delete':'RESTRICT'})
    pk = key or [name + '_id']
    uks = [list(x) for x in unique]
    candidates = [list(pk)] + [x for x in uks if all(not next(c for c in columns if c['name']==n)['nullable'] for n in x)]
    nonkey = [c['name'] for c in columns if c['name'] not in pk]
    tables.append({'name':name, 'group':group, 'purpose':purpose, 'source':'Course/client core' if group in ('Identity','CRM','Programs','Field','Publication','Operations') else 'Confirmed team extension', 'columns':columns, 'primary_key':pk, 'unique_keys':uks, 'foreign_keys':fks, 'checks':list(checks), 'candidate_keys':candidates, 'natural_key':natural or (pk if key else (uks[0] if uks else pk)), 'functional_dependencies':[{'determinant':pk, 'dependent':nonkey, 'reason':'One row records one '+purpose.lower().rstrip('.')+'.'}], 'normalization_notes':notes or 'Atomic attributes describe this relation’s key; referenced entity labels remain in parent tables. No asserted nonkey-to-nonkey dependency.'})

table('person','Identity','Person independent of website login', 'person_id:bigint;person_ref:text;full_name:text;email?:text;phone?:text;country_code?:text;region?:text;is_minor?:boolean;created_at:timestamptz',unique=[['person_ref']],checks=["email IS NULL OR email = lower(email)"],notes='Names, email and phone are not universally unique; person_ref is a pre-existing source reference in the synthetic source. Shared email is allowed. Do not merge identities on email alone. Unknown age is NULL, not assumed adult.')
table('account','Identity','Verified login identity', 'account_id:bigint;person_id:bigint|person.person_id;auth_subject:text;login_email:text;created_at:timestamptz;disabled_at?:timestamptz', natural=['auth_subject'],unique=[['person_id'],['auth_subject'],['login_email']],checks=["login_email = lower(login_email)"])
table('session','Identity','Server session reference without plaintext credentials','session_id:bigint;session_hash:text;account_id:bigint|account.account_id;created_at:timestamptz;expires_at:timestamptz;revoked_at?:timestamptz', unique=[['session_hash']],checks=['expires_at > created_at'])
table('access_role','Identity','Staff authorization role','role_code:text;label:text',key=['role_code'],unique=[['label']])
table('account_access_role','Identity','Role granted to an account','account_id:bigint|account.account_id;role_code:text|access_role.role_code;granted_at:timestamptz',key=['account_id','role_code'])
table('person_role','Identity','Overlapping public or work role','person_id:bigint|person.person_id;role_code:text;since_on:date',key=['person_id','role_code'],checks=["role_code IN ('donor','funder','partner','employee','volunteer','mentor')"],notes='Role code is a controlled atomic category, not a mutually exclusive person subtype. Delegated proposal permits employee and volunteer roles for one person; each work log is classified once.')
table('organization','Identity','Organization independent of representatives','organization_id:bigint;organization_ref:text;name:text;country_code?:text;website?:text;archived_at?:timestamptz',unique=[['organization_ref']])
table('affiliation','Identity','Dated person and organization position','affiliation_id:bigint;person_id:bigint|person.person_id;organization_id:bigint|organization.organization_id;position_title:text;started_on:date;ended_on?:date;verification_state:text',unique=[['person_id','organization_id','position_title','started_on']],checks=["verification_state IN ('unverified','verified','revoked')",'ended_on IS NULL OR ended_on >= started_on'])
table('currency','Reporting','Supported currency code','currency_code:text;label:text;decimal_places:integer',key=['currency_code'],checks=['decimal_places BETWEEN 0 AND 4'])
table('exchange_rate','Reporting','Dated sourced display conversion','exchange_rate_id:bigint;from_currency:text|currency.currency_code;to_currency:text|currency.currency_code;effective_at:timestamptz;source:text;rate_type:text;rate:numeric(20,10)',unique=[['from_currency','to_currency','effective_at','source','rate_type']],checks=['from_currency <> to_currency','rate > 0'],notes='Rate is target units per one source unit. Historical displays reference a fixed row. Display conversion is not payment execution or an accounting-policy election.')
table('pillar','Programs','Program pillar','pillar_code:text;label:text',key=['pillar_code'],unique=[['label']])
table('support_type','CRM','Kind of support offered','support_code:text;label:text',key=['support_code'],unique=[['label']])
table('inquiry_type','CRM','Inquiry classification','inquiry_type_code:text;label:text',key=['inquiry_type_code'],unique=[['label']])
table('inquiry','CRM','Distinct submitted inquiry','inquiry_id:bigint;inquiry_ref:text;submitter_person_id:bigint|person.person_id;acting_organization_id?:bigint|organization.organization_id;owner_account_id?:bigint|account.account_id;created_at:timestamptz;archived_at?:timestamptz',unique=[['inquiry_ref']],notes='Guest submission allowed. Identity must be verified before linking an account. Owner assignment is current workflow state; original submitted organization/name snapshots live in revisions.')
table('inquiry_authentication','CRM','Verified account used for one inquiry submission','inquiry_id:bigint|inquiry.inquiry_id;account_id:bigint|account.account_id',key=['inquiry_id'],notes='Authentication provenance exists only for signed-in submissions; guests have no row. Account determines its person in account, while inquiry records the actual submitter. Cross-table identity consistency is enforced without storing both determinants in the same relation.')
table('inquiry_revision','CRM','Immutable submitted inquiry version','inquiry_revision_id:bigint;inquiry_id:bigint|inquiry.inquiry_id;version_no:integer;inquiry_type_code:text|inquiry_type.inquiry_type_code;submitted_name:text;submitted_email:text;submitted_phone?:text;submitted_organization?:text;submitted_position?:text;country_code:text;region:text;giving_range?:text;university_name?:text;university_program?:text;message:text;source_page:text;contact_consent_at:timestamptz;newsletter_opt_in_at?:timestamptz;created_at:timestamptz',unique=[['inquiry_id','version_no']],checks=['version_no > 0',"inquiry_type_code NOT IN ('donor','funder') OR giving_range IS NOT NULL", "inquiry_type_code <> 'university' OR (university_name IS NOT NULL AND university_program IS NOT NULL)"],notes='Submitted values are historical facts of the revision, not duplicate mutable current person/organization fields. Contact consent and newsletter opt-in are independent facts.')
table('inquiry_pillar','CRM','Independent inquiry pillar choice','inquiry_revision_id:bigint|inquiry_revision.inquiry_revision_id;pillar_code:text|pillar.pillar_code',key=['inquiry_revision_id','pillar_code'],notes='Independent multivalued list; no artificial pairing with support choices.')
table('inquiry_support','CRM','Independent inquiry support choice','inquiry_revision_id:bigint|inquiry_revision.inquiry_revision_id;support_code:text|support_type.support_code',key=['inquiry_revision_id','support_code'])
table('inquiry_contact','CRM','Additional contact on an inquiry','inquiry_id:bigint|inquiry.inquiry_id;person_id:bigint|person.person_id;contact_role:text',key=['inquiry_id','person_id'])
table('inquiry_note','CRM','Staff inquiry note','inquiry_note_id:bigint;inquiry_id:bigint|inquiry.inquiry_id;note_no:integer;author_account_id:bigint|account.account_id;body:text;created_at:timestamptz',unique=[['inquiry_id','note_no']],checks=['note_no > 0'])
table('inquiry_status_event','CRM','Append-only inquiry status transition','inquiry_status_event_id:bigint;inquiry_id:bigint|inquiry.inquiry_id;event_no:integer;to_status:text;actor_account_id:bigint|account.account_id;changed_at:timestamptz;staff_response:boolean',unique=[['inquiry_id','event_no']],checks=["to_status IN ('new','contacted','in_conversation','partner_donor','closed')",'event_no > 0'],notes='Current status is derived from latest event_no; no independently editable current_status duplicate. Auto acknowledgment is not a staff response.')
table('project','Programs','Project master record','project_id:bigint;project_ref:text;name:text;description:text;public_location?:text;status:text;archived_at?:timestamptz',unique=[['project_ref']],checks=["status IN ('planned','active','completed','paused')"])
table('business','Programs','Business master record','business_id:bigint;business_ref:text;name:text;activity:text;started_on?:date;public_location?:text;self_sustaining_note?:text;ownership_state:text;archived_at?:timestamptz',unique=[['business_ref']],checks=["ownership_state IN ('unknown','src_owned','independent','other')"],notes='Business display names may repeat. Ownership remains unknown unless the client confirms it; supported-business sales are not automatically SR&C consolidated revenue.')
table('project_pillar','Programs','Project membership in a pillar','project_id:bigint|project.project_id;pillar_code:text|pillar.pillar_code',key=['project_id','pillar_code'])
table('business_pillar','Programs','Business membership in a pillar','business_id:bigint|business.business_id;pillar_code:text|pillar.pillar_code',key=['business_id','pillar_code'])
table('business_project','Programs','Enduring business and project association','business_project_id:bigint;business_id:bigint|business.business_id;project_id:bigint|project.project_id',unique=[['business_id','project_id']],notes='Each parent may have zero or many links. Each link requires exactly one of each parent. Revenue/headcount are not attributes of the association.')
table('participation_period','Programs','One participation episode','participation_period_id:bigint;business_project_id:bigint|business_project.business_project_id;started_on:date;ended_on?:date',unique=[['business_project_id','started_on']],checks=['ended_on IS NULL OR ended_on > started_on'],notes='Delegated convention: [start,end), end exclusive. Database exclusion prevents overlapping periods within a relationship; rejoining adds a new episode.')
table('field_entry','Field','Stable offline field submission','field_entry_id:bigint;client_uuid:uuid;entry_ref:text;entry_type:text;project_id?:bigint|project.project_id;business_id?:bigint|business.business_id;pillar_code:text|pillar.pillar_code;recorded_by:bigint|account.account_id;captured_at:timestamptz;synced_at:timestamptz',unique=[['client_uuid'],['entry_ref']],checks=["entry_type IN ('visit','people_served','business_metrics','story')",'(project_id IS NOT NULL)::integer + (business_id IS NOT NULL)::integer = 1'])
table('field_revision','Field','Immutable field observation revision','field_revision_id:bigint;field_entry_id:bigint|field_entry.field_entry_id;version_no:integer;base_revision_id?:bigint|field_revision.field_revision_id;client_operation_uuid:uuid;occurred_on:date;latitude?:numeric(10,7);longitude?:numeric(10,7);location_status:text;people_served_count?:integer;story_text?:text;note?:text;created_by:bigint|account.account_id;created_at:timestamptz',unique=[['field_entry_id','version_no'],['client_operation_uuid']],checks=['version_no > 0','people_served_count IS NULL OR people_served_count >= 0',"location_status IN ('captured','denied','unavailable','needs_review')",'(latitude IS NULL) = (longitude IS NULL)','latitude IS NULL OR latitude BETWEEN -90 AND 90','longitude IS NULL OR longitude BETWEEN -180 AND 180',"location_status <> 'captured' OR latitude IS NOT NULL"],notes='base_revision_id preserves competing edits; parent-entry match enforced by trigger. Pending revisions do not replace previously approved observations. Count is service instances unless identity-based deduplication is proved.')
table('field_review','Field','Decision on a field revision','field_review_id:bigint;field_revision_id:bigint|field_revision.field_revision_id;decision:text;reviewed_by:bigint|account.account_id;reviewed_at:timestamptz;reason?:text',unique=[['field_revision_id']],checks=["decision IN ('approved','rejected')"],notes='A revision without a review is pending; decision is stored once, not duplicated on parent. Re-review requires a corrected revision.')
table('media_asset','Field','Protected photo asset metadata','media_asset_id:bigint;media_ref:text;object_key:text;sha256:text;mime_type:text;byte_size:bigint;alt_text:text;uploaded_by:bigint|account.account_id;uploaded_at:timestamptz;withdrawn_at?:timestamptz',unique=[['media_ref'],['object_key']],checks=['byte_size > 0','length(sha256) = 64'])
table('consent','Field','Consent grant for a depicted person','consent_id:bigint;consent_ref:text;subject_person_id:bigint|person.person_id;given_by_person_id:bigint|person.person_id;subject_was_minor:boolean;guardian_relationship?:text;scope:text;granted_at:timestamptz;withdrawn_at?:timestamptz',unique=[['consent_ref']],checks=['NOT subject_was_minor OR guardian_relationship IS NOT NULL','withdrawn_at IS NULL OR withdrawn_at >= granted_at'])
table('media_consent','Field','Subject consent attached to an asset','media_asset_id:bigint|media_asset.media_asset_id;consent_id:bigint|consent.consent_id',key=['media_asset_id','consent_id'])
table('field_media','Field','Photo evidence for a field revision','field_revision_id:bigint|field_revision.field_revision_id;media_asset_id:bigint|media_asset.media_asset_id;caption?:text',key=['field_revision_id','media_asset_id'])
table('field_consent','Field','Person consent supporting a story revision','field_revision_id:bigint|field_revision.field_revision_id;consent_id:bigint|consent.consent_id',key=['field_revision_id','consent_id'],notes='Consent applies to story subjects even when no photo exists. Linking every depicted/named subject remains a capture and review obligation.')
table('document','Reporting','Logical supporting document','document_id:bigint;document_ref:text;title:text;access_class:text;archived_at?:timestamptz',unique=[['document_ref']],checks=["access_class IN ('private','staff','approved_public')"])
table('document_version','Reporting','Immutable supporting file version','document_version_id:bigint;document_id:bigint|document.document_id;version_no:integer;object_key:text;sha256:text;mime_type:text;uploaded_by:bigint|account.account_id;uploaded_at:timestamptz;correction_note?:text',unique=[['document_id','version_no'],['object_key']],checks=['version_no > 0','length(sha256) = 64'])
table('business_report','Reporting','One official business and month','business_report_id:bigint;business_id:bigint|business.business_id;report_month:date;created_at:timestamptz',unique=[['business_id','report_month']],checks=["report_month = date_trunc('month',report_month)::date"],notes='Key is business+report month, independent of when submitted. January–December is a provisional annual grouping, pending client confirmation.')
table('report_revision','Reporting','Business-month metrics as submitted','report_revision_id:bigint;business_report_id:bigint|business_report.business_report_id;version_no:integer;field_revision_id?:bigint|field_revision.field_revision_id;currency_code:text|currency.currency_code;sales_amount?:numeric(14,2);donation_amount?:numeric(14,2);grant_amount?:numeric(14,2);paid_minutes?:integer;volunteer_minutes?:integer;employee_headcount?:integer;hours_source:text;source_reference?:text;revenue_basis:text;submitted_by:bigint|account.account_id;submitted_at?:timestamptz;created_at:timestamptz',unique=[['business_report_id','version_no'],['field_revision_id']],checks=['version_no > 0',"hours_source IN ('manual','approved_logs')", "revenue_basis IN ('unconfirmed','cash_collections','recognized_sales')",'sales_amount IS NULL OR sales_amount >= 0','donation_amount IS NULL OR donation_amount >= 0','grant_amount IS NULL OR grant_amount >= 0','paid_minutes IS NULL OR paid_minutes >= 0','volunteer_minutes IS NULL OR volunteer_minutes >= 0','employee_headcount IS NULL OR employee_headcount >= 0'],notes='Fixed separate measures depend on business-month revision, not partial keys; separate tables are not needed just because there are several metrics. NULL is unknown draft data; zero is true zero. Approved-log mode is a reconciled snapshot, not a second source added to logs. Headcount means paid employees at month end.')
table('report_review','Reporting','Decision on a monthly report revision','report_review_id:bigint;report_revision_id:bigint|report_revision.report_revision_id;decision:text;reviewed_by:bigint|account.account_id;reviewed_at:timestamptz;reason?:text',unique=[['report_revision_id']],checks=["decision IN ('approved','rejected')"])
table('report_evidence','Reporting','Exact document version supporting a report revision','report_revision_id:bigint|report_revision.report_revision_id;document_version_id:bigint|document_version.document_version_id',key=['report_revision_id','document_version_id'],notes='Shared files are not duplicated. Existing report revisions point to exact evidence versions. Multiple versions may be linked only deliberately as distinct evidence; UI normally selects one.')
table('annual_issue','Reporting','Issued annual report version','annual_issue_id:bigint;business_id:bigint|business.business_id;period_start:date;period_end:date;issue_no:integer;issued_at:timestamptz;issued_by:bigint|account.account_id;supersedes_id?:bigint|annual_issue.annual_issue_id;document_version_id:bigint|document_version.document_version_id',unique=[['business_id','period_start','period_end','issue_no']],checks=['period_end > period_start','issue_no > 0'],notes='Period end is exclusive. Issued documents retain exact input revisions; live annual views are derived separately. Publication is not accounting-compliance certification.')
table('annual_issue_month','Reporting','Approved monthly input pinned to an annual issuance','annual_issue_id:bigint|annual_issue.annual_issue_id;report_revision_id:bigint|report_revision.report_revision_id',key=['annual_issue_id','report_revision_id'])
table('donation','Contributions','Received-gift identity from an external source','donation_id:bigint;donation_ref:text;provider:text;provider_account_ref:text;external_transaction_ref:text;recipient_organization_id:bigint|organization.organization_id;donor_person_id?:bigint|person.person_id;donor_organization_id?:bigint|organization.organization_id;acting_person_id?:bigint|person.person_id;created_at:timestamptz',unique=[['donation_ref'],['provider','provider_account_ref','external_transaction_ref']],checks=['(donor_person_id IS NOT NULL)::integer + (donor_organization_id IS NOT NULL)::integer = 1'],notes='Guest giver has a person/organization identity but no required login. Legal giver differs from acting representative and recipient. Recipient identity reference does not assert tax eligibility. Provider+receiving-account+transaction scopes import uniqueness. No card/bank credentials stored.')
table('donation_revision','Contributions','Evidence-backed gift facts and correction','donation_revision_id:bigint;donation_id:bigint|donation.donation_id;version_no:integer;received_on:date;currency_code:text|currency.currency_code;gross_amount:numeric(14,2);fee_amount:numeric(14,2);restriction_text?:text;evidence_version_id:bigint|document_version.document_version_id;recorded_by:bigint|account.account_id;created_at:timestamptz',unique=[['donation_id','version_no']],checks=['version_no > 0','gross_amount > 0','fee_amount >= 0 AND fee_amount <= gross_amount'],notes='Amount is original currency; fees are not another gift. Unallocated does not mean unrestricted. Recipient eligibility and tax issuance are separate proposed extension work, not a tax-deduction claim.')
table('donation_review','Contributions','Staff gift verification decision','donation_review_id:bigint;donation_revision_id:bigint|donation_revision.donation_revision_id;decision:text;reviewed_by:bigint|account.account_id;reviewed_at:timestamptz;reason?:text',unique=[['donation_revision_id']],checks=["decision IN ('approved','rejected')"])
table('donation_allocation','Contributions','Part of one gift assigned to one destination','donation_allocation_id:bigint;donation_revision_id:bigint|donation_revision.donation_revision_id;allocation_no:integer;project_id?:bigint|project.project_id;business_id?:bigint|business.business_id;pillar_code?:text|pillar.pillar_code;amount:numeric(14,2)',unique=[['donation_revision_id','allocation_no']],checks=['allocation_no > 0','amount > 0','(project_id IS NOT NULL)::integer + (business_id IS NOT NULL)::integer + (pillar_code IS NOT NULL)::integer = 1'],notes='Exactly one project/business/pillar destination. Allocation currency is inherited from parent. Approval validation caps allocations at net gift. Zero allocations is valid; restrictions require finance review.')
table('donation_event','Contributions','Append-only refund or dispute adjustment','donation_event_id:bigint;donation_id:bigint|donation.donation_id;external_event_ref:text;event_type:text;amount:numeric(14,2);currency_code:text|currency.currency_code;effective_on:date;evidence_version_id:bigint|document_version.document_version_id;recorded_by:bigint|account.account_id',unique=[['donation_id','external_event_ref']],checks=["event_type IN ('refund','dispute','refund_reversal')",'amount > 0'],notes='Original receipt is never overwritten by a refund. Event currency must match verified gift; reports subtract verified adjustment evidence. Refund approval workflow remains a release gate outside sample payment execution.')
table('work_log','Contributions','One actual work session','work_log_id:bigint;work_ref:text;worker_person_id:bigint|person.person_id;sponsoring_organization_id?:bigint|organization.organization_id;created_at:timestamptz',unique=[['work_ref']])
table('work_revision','Contributions','Immutable work-session facts','work_revision_id:bigint;work_log_id:bigint|work_log.work_log_id;version_no:integer;client_operation_uuid:uuid;work_date:date;work_class:text;actual_minutes:integer;description:text;recorded_by:bigint|account.account_id;submitted_at:timestamptz',unique=[['work_log_id','version_no'],['client_operation_uuid']],checks=['version_no > 0',"work_class IN ('paid','volunteer')",'actual_minutes > 0 AND actual_minutes <= 1440'],notes='One person may have both roles but one session is classified once. Date-only records cannot prove non-overlap of all work sessions. No wages or tax value inferred from volunteer hours.')
table('work_review','Contributions','Staff work verification decision','work_review_id:bigint;work_revision_id:bigint|work_revision.work_revision_id;decision:text;reviewed_by:bigint|account.account_id;reviewed_at:timestamptz;reason?:text',unique=[['work_revision_id']],checks=["decision IN ('approved','rejected')"])
table('work_allocation','Contributions','Part of a session assigned to one target','work_allocation_id:bigint;work_revision_id:bigint|work_revision.work_revision_id;allocation_no:integer;project_id?:bigint|project.project_id;business_id?:bigint|business.business_id;pillar_code:text|pillar.pillar_code;minutes:integer',unique=[['work_revision_id','allocation_no']],checks=['allocation_no > 0','(project_id IS NOT NULL)::integer + (business_id IS NOT NULL)::integer = 1','minutes > 0'],notes='One target per allocation; totals must equal actual session minutes at approval. Partial unique indexes prevent duplicate same-target/pillar rows. No assignment of full duration to every project.')
table('employee_profile','Contributions','Employee classification without pay calculation','employee_profile_id:bigint;person_id:bigint|person.person_id;employee_ref:text;pay_basis:text;active_from:date;inactive_on?:date',unique=[['person_id'],['employee_ref']],checks=["pay_basis IN ('hourly','salaried')",'inactive_on IS NULL OR inactive_on >= active_from'],notes='One current employee profile per person is a scoped assumption; contracts and compensation history stay in external HR. Historic work rows retain paid classification.')
table('payroll_provider','Contributions','External payroll destination','payroll_provider_id:bigint;provider_ref:text;name:text;template_version?:text;mapping_verified_at?:timestamptz',unique=[['provider_ref']],notes='No provider chosen; sample name is synthetic. Mapping verification is separate from planning an export.')
table('payroll_mapping','Contributions','Employee identity in an external payroll system','payroll_mapping_id:bigint;employee_profile_id:bigint|employee_profile.employee_profile_id;payroll_provider_id:bigint|payroll_provider.payroll_provider_id;external_employee_ref:text',unique=[['employee_profile_id','payroll_provider_id'],['payroll_provider_id','external_employee_ref']])
table('payroll_export_batch','Contributions','Traceable staff-reviewed hours handoff','payroll_export_batch_id:bigint;batch_ref:text;payroll_provider_id:bigint|payroll_provider.payroll_provider_id;period_start:date;period_end:date;created_by:bigint|account.account_id;created_at:timestamptz;status:text;replaces_batch_id?:bigint|payroll_export_batch.payroll_export_batch_id',unique=[['batch_ref']],checks=['period_end > period_start',"status IN ('draft','handed_off','accepted','superseded')"],notes='End-exclusive period. Downloading a batch again is not a new export. CSV alone cannot prevent double import; staff reconciles receiving-system acceptance.')
table('payroll_export_item','Contributions','Exact approved paid-work revision handed off','payroll_export_batch_id:bigint|payroll_export_batch.payroll_export_batch_id;work_revision_id:bigint|work_revision.work_revision_id;external_employee_ref:text;earning_code?:text',key=['payroll_export_batch_id','work_revision_id'],notes='Exported external employee reference is an immutable historical instruction snapshot, validated against current provider mapping at insertion. Paid classification and approval checked at insertion. No bank details, wage rates, deductions or payroll execution.')
table('content_page','Publication','Public content identity','content_page_id:bigint;slug:text;page_kind:text;created_at:timestamptz;archived_at?:timestamptz',unique=[['slug']],checks=["page_kind IN ('page','story','business_profile','pillar_page','policy')"])
table('content_revision','Publication','Immutable page draft version','content_revision_id:bigint;content_page_id:bigint|content_page.content_page_id;version_no:integer;title:text;body:text;author_account_id:bigint|account.account_id;created_at:timestamptz',unique=[['content_page_id','version_no']],checks=['version_no > 0'])
table('publication','Publication','Publication or withdrawal event','publication_id:bigint;content_revision_id:bigint|content_revision.content_revision_id;event_no:integer;action:text;actor_account_id:bigint|account.account_id;occurred_at:timestamptz',unique=[['content_revision_id','event_no']],checks=["action IN ('publish','withdraw')",'event_no > 0'],notes='Restore is a new event, never erasure of old revisions. Public media still requires consent checks. Content bodies are atomic authored documents, not containers for relational business facts.')
table('content_media','Publication','Media explicitly used by a content revision','content_revision_id:bigint|content_revision.content_revision_id;media_asset_id:bigint|media_asset.media_asset_id',key=['content_revision_id','media_asset_id'])
table('content_source','Publication','Approved field revision supporting public content','content_revision_id:bigint|content_revision.content_revision_id;field_revision_id:bigint|field_revision.field_revision_id',key=['content_revision_id','field_revision_id'])
table('ai_run','Operations','AI draft or triage generation with provenance','ai_run_id:bigint;run_ref:text;inquiry_revision_id?:bigint|inquiry_revision.inquiry_revision_id;purpose:text;provider:text;model:text;prompt_version:text;input_field_allowlist:text;output_text:text;status:text;created_at:timestamptz;reviewed_by?:bigint|account.account_id;reviewed_at?:timestamptz',unique=[['run_ref']],checks=["purpose IN ('triage','reply_draft','donor_update')", "status IN ('draft','approved','rejected','failed')", "status <> 'approved' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)"],notes='The allowlist is a serialized policy document, not arbitrary beneficiary data. No automated external sending; approval is separate from generation.')
table('ai_source','Operations','Approved field revision supporting AI output','ai_run_id:bigint|ai_run.ai_run_id;field_revision_id:bigint|field_revision.field_revision_id',key=['ai_run_id','field_revision_id'])
table('ai_override','Operations','Human override of one AI suggestion','ai_override_id:bigint;ai_run_id:bigint|ai_run.ai_run_id;override_no:integer;field_name:text;old_value?:text;new_value:text;reason:text;actor_account_id:bigint|account.account_id;created_at:timestamptz',unique=[['ai_run_id','override_no']],checks=['override_no > 0'])
table('email_outbox','Operations','Retry-safe email queued for delivery','email_outbox_id:bigint;idempotency_key:text;inquiry_id?:bigint|inquiry.inquiry_id;ai_run_id?:bigint|ai_run.ai_run_id;kind:text;recipient_email:text;subject:text;body_snapshot:text;status:text;attempt_count:integer;created_at:timestamptz;sent_at?:timestamptz',unique=[['idempotency_key']],checks=["kind IN ('acknowledgment','staff_notification','approved_reply','donor_update')", "status IN ('queued','sent','failed')",'attempt_count >= 0'],notes='Recipient/body capture the intended delivery snapshot. Unique idempotency key avoids duplicate acknowledgments on retry. AI-linked messages require approved output in the trigger; protection of sent text and authenticated final-text approval remain application release gates.')
table('audit_event','Operations','Append-only technical action record','audit_event_id:bigint;event_ref:text;actor_account_id?:bigint|account.account_id;action:text;object_type:text;object_ref:text;occurred_at:timestamptz;summary:text',unique=[['event_ref']],notes='Polymorphic object reference is diagnostic metadata only, never a replacement for domain FKs. Keep sensitive field values out of summary.')


# Relation-specific normalization rationale; these explanations do not change DDL.
normalization_rationale = {'account': 'One verified login per person. auth_subject, person_id and normalized login_email are '
            'separately enforced candidate keys; each determines the login creation/disable facts. '
            'Person names and contact details remain in person. The one-to-one mapping makes the '
            'identity references keys rather than a nonkey-to-nonkey chain. auth_subject is an '
            'external authentication identifier, not an intrinsic personal identifier.',
 'session': 'One issued session token reference. session_hash determines its account, creation, '
            'expiry and revocation times; one account may have many sessions, so account alone '
            'does not determine these times. No account email, name or role label is copied here. '
            'The hash is an operational identifier, not a natural fact about a person; plaintext '
            'tokens are not stored.',
 'access_role': 'One authorization category. role_code determines label; the current model also '
                'enforces label uniqueness. Role labels are held once rather than repeated on '
                'every account-role grant. Both values are atomic; no separate nonkey descriptive '
                'determinant remains.',
 'account_access_role': 'One grant of one role to one account. The full (account_id, role_code) '
                        'pair determines granted_at; neither account nor role alone identifies '
                        'when this particular grant occurred. Account details and role label stay '
                        'in their parents. This model records the current grant, not repeated '
                        'revoke/regrant episodes.',
 'organization': 'One organization master record. The assumed capture reference organization_ref '
                 'determines current name, country, website and archive state. Names and websites '
                 'are not asserted unique, and country does not determine the organization. This '
                 'source-contract identifier permits organizations to exist before any '
                 'representative or inquiry; generated organization_id is introduced later for '
                 'references.',
 'affiliation': 'One person holding one named position in one organization from a start date. The '
                'full (person_id, organization_id, position_title, started_on) key determines '
                'ended_on and verification_state. A person or organization alone cannot determine '
                'the other membership facts; multiple positions and episodes are allowed. Their '
                'descriptive attributes stay in person/organization.',
 'currency': 'One supported currency code. currency_code determines the display label and '
             'decimal_places for this catalog. Transaction amounts and exchange rates do not '
             'belong to this relation; many currencies can share the same decimal precision, so '
             'precision is not a determinant of the code or label.',
 'pillar': 'One program category. pillar_code determines its unique label. Project/business '
           'membership is many-to-many and therefore stored in separate bridge tables, not as '
           'repeating project columns or a list inside this lookup.',
 'support_type': 'One offered-support category. support_code determines its unique label. Inquiry '
                 'choices are stored separately because many inquiries can choose the same '
                 'category and each inquiry can choose several categories; no inquiry-dependent '
                 'fact belongs in this lookup.',
 'inquiry_type': 'One inquiry classification. inquiry_type_code determines its unique label. The '
                 'classification does not determine a particular submitter, message or owner, so '
                 'those facts remain on inquiries/revisions rather than this lookup.',
 'inquiry_support': 'One support choice on one exact inquiry revision. The complete '
                    '(inquiry_revision_id, support_code) pair is the key and there are no nonkey '
                    'attributes. Support labels stay in support_type; submitted inquiry facts stay '
                    'in inquiry_revision. This independent set has no invented pairing with '
                    'inquiry_pillar.',
 'inquiry_contact': 'One additional person associated with one inquiry. The (inquiry_id, '
                    'person_id) pair determines contact_role for that association; a person can '
                    'have different roles on different inquiries. Person name/email remain in '
                    'person. Multiple concurrent roles for the same pair would require a revised '
                    'key and are not assumed in this model.',
 'inquiry_note': 'One sequenced staff note within an inquiry. (inquiry_id, note_no) determines '
                 'author, note body and creation time; note_no alone repeats across inquiries. '
                 'Author identity is referenced without duplicating current author details. The '
                 'body is one authored note, not a serialized collection of contacts or business '
                 'facts.',
 'project': 'One project master record. The assumed capture identifier project_ref determines '
            'current name, description, public location, status and archive time. Project name is '
            'not a candidate key. Pillars, participating businesses and dated participation '
            'episodes are separate relations because each is independently multivalued.',
 'project_pillar': 'One project-to-pillar membership. The complete (project_id, pillar_code) pair '
                   'is the key; there are no nonkey fields and thus no partial or transitive '
                   'descriptive dependency inside this bridge. Project and pillar labels remain in '
                   'their parents. Composite references preserve memberships already used by '
                   'field/work records.',
 'business_pillar': 'One business-to-pillar membership. The complete (business_id, pillar_code) '
                    'pair is the key and has no nonkey fields. Business metrics and names do not '
                    'repeat on each pillar link; they stay at business or business-month grain. A '
                    'business may exist before memberships are added.',
 'field_entry': 'One stable offline submission identity. client_uuid and the assumed capture '
                'entry_ref are alternative unique identifiers determining entry type, target, '
                'pillar, recorder and capture/sync times. Neither target nor pillar alone '
                'determines an entry. Version-specific observations stay in field_revision; '
                'project/business descriptions stay in their parents.',
 'media_asset': 'One stored media object. Assumed media_ref and unique object_key are candidate '
                'references for the object metadata, uploader/time, alt text and withdrawal state. '
                'The digest records content evidence, not a claimed unique person/asset identity. '
                'People/consent and use by stories/pages are separate multivalued links rather '
                'than names packed into metadata.',
 'consent': 'One consent grant event identified by assumed consent_ref. It determines subject, '
            'giver, scope, grant time, withdrawal and the minor/guardian facts recorded for that '
            'grant. subject_was_minor is a grant-time fact, not duplicate current person age. A '
            'subject can have many differently scoped grants; person names and mutable profile '
            'facts stay in person.',
 'media_consent': 'One consent grant linked to one media asset. (media_asset_id, consent_id) is '
                  'the full key; this bridge has no nonkey fields. Multiple depicted people/grants '
                  'require multiple rows. Giver, subject, scope and dates remain in consent, '
                  'avoiding their repetition on each media use.',
 'field_media': 'One media asset used as evidence for one exact field revision. The full '
                '(field_revision_id, media_asset_id) pair determines caption; a reused asset can '
                'have a different caption in another revision. File metadata stays in media_asset '
                'and the revision observation stays in field_revision.',
 'document': 'One logical supporting document. Assumed document_ref determines title, access_class '
             'and archive state. Physical file attributes belong to document_version because '
             'corrections create different files for the same logical document. Report '
             'associations are independent multivalued links and are not stored as a list here.',
 'document_version': 'One immutable version of a logical document. (document_id, version_no), or '
                     'unique object_key, determines file digest/type, uploader/time and correction '
                     'note. version_no alone is not unique across documents. Logical title/access '
                     'belong to document; exact file versions remain reproducible when a later '
                     'version is uploaded.',
 'report_review': 'One decision on one exact monthly-report revision. Unique report_revision_id '
                  'determines decision, reviewer, review time and reason. A reviewer can decide '
                  'many reports and a report business can have many revisions, so neither '
                  'determines this decision. Metrics remain in report_revision; changing a '
                  'decision requires the documented new-revision workflow.',
 'annual_issue_month': 'One exact monthly revision included in one annual issuance. The physical '
                       'pair (annual_issue_id, report_revision_id) has no nonkey fields. The '
                       'logical source map uses (business_ref, period_start, period_end, issue_no, '
                       'report_month) to determine the pinned version, because only one revision '
                       'per month may enter an issue. Shared business components are represented '
                       'once, and amounts remain in the monthly revision.',
 'donation_review': 'One verification decision on one exact gift revision. Unique '
                    'donation_revision_id determines reviewer, decision, time and reason. Donor '
                    'identity and money amounts stay on donation/donation_revision, so no donor or '
                    'currency description repeats with every review. Later corrected gift facts '
                    'require their own revision and decision.',
 'work_log': 'One actual work-session identity. Assumed work_ref determines worker, optional '
             'sponsoring organization and creation time. A worker can have many sessions, so '
             'worker identity is not a session key. Date, classification and minutes are revision '
             'facts; project splits are allocation rows rather than repeating fields on this '
             'header.',
 'work_review': 'One staff decision on one exact work revision. Unique work_revision_id determines '
                'decision, reviewer, time and reason. Worker identity, session duration and '
                'allocations are referenced through the reviewed revision, not duplicated in the '
                'decision. The approval-time sum rule is an integrity condition across rows, not a '
                'reason to store a second total here.',
 'payroll_mapping': 'One employee identity in one external provider. (employee_profile_id, '
                    'payroll_provider_id) determines external_employee_ref; (payroll_provider_id, '
                    'external_employee_ref) is an alternative key. An external reference alone can '
                    'repeat between providers. Employee/profile and provider descriptions stay in '
                    'their parents; an export stores its historical external reference separately.',
 'content_page': 'One public page identity. Unique slug determines page_kind, creation time and '
                 'archive state in this scoped model. Titles and bodies vary by revision and '
                 'therefore do not sit on the page header. The slug is an assigned routing key, '
                 'not an intrinsic natural identifier.',
 'content_revision': 'One authored version of one page. (content_page_id, version_no) determines '
                     'title, body, author and creation time. Neither page alone nor a revision '
                     'number alone determines those version-specific facts. Body is an atomic '
                     'authored document; media/source references and publication events are '
                     'separate relations with explicit keys.',
 'content_media': 'One media asset referenced by one exact content revision. The complete '
                  '(content_revision_id, media_asset_id) pair is the key and there are no nonkey '
                  'attributes. Asset identity/consent and page prose are not repeated in this '
                  'bridge. Multiple uses are a set of references, not a text list embedded as the '
                  'only provenance.',
 'content_source': 'One field revision cited by one exact content revision. The pair '
                   '(content_revision_id, field_revision_id) has no nonkey attributes. Source '
                   'measurements and review decisions remain in the field/report relations. An '
                   'approved citation is not a duplicated stored public total.',
 'ai_source': 'One field revision cited by one AI run. (ai_run_id, field_revision_id) is the full '
              'key and no nonkey attributes are stored. Field measurements and financial report '
              'facts stay at their own grain; the link pins provenance without repeating the data '
              'or implying every run shares the same source set.',
 'ai_override': 'One sequenced human override within one AI run. (ai_run_id, override_no) '
                'determines field_name, old/new values, reason, actor and time. Values are '
                'historical before/after facts of the override event, not mutable copies of '
                'current inquiry/profile facts. Different runs reuse sequence numbers; actor '
                'details remain in account/person.'}
for t in tables:
    if t["name"] in normalization_rationale:
        t["normalization_notes"] = normalization_rationale[t["name"]]

field_definitions = {
    ('report_revision','employee_headcount'): 'Paid employee headcount at the end of this reporting month; not volunteers, hires during the month, or a yearly sum.',
    ('report_revision','paid_minutes'): 'Paid employee work minutes for this business-month from the declared hours source; never added again to the same underlying logs.',
    ('report_revision','volunteer_minutes'): 'Unpaid volunteer minutes for this business-month, kept separate from paid work.',
    ('work_revision','actual_minutes'): 'Actual duration of this one work session before splitting its minutes among project/business allocations.',
    ('business_report','report_month'): 'First day of the month being reported, independent of the date staff submitted the report.',
    ('report_revision','currency_code'): 'Original currency shared by this revision’s sales, donation and grant amounts; not a display conversion.',
}
for t in tables:
    for c in t['columns']:
        if (t['name'],c['name']) in field_definitions:
            c['description'] = field_definitions[(t['name'],c['name'])]

for t in tables:
    if t['name'] in ('field_entry','work_allocation'):
        for target in ('project','business'):
            t['foreign_keys'].append({'columns':[target+'_id','pillar_code'],'ref_table':target+'_pillar','ref_columns':[target+'_id','pillar_code'],'on_delete':'RESTRICT'})
    if t['name'] in ('work_allocation','donation_allocation'):
        prefix='work' if t['name']=='work_allocation' else 'donation'
        targets=['project_id','business_id']+(['pillar_code'] if prefix=='donation' else [])
        t['partial_unique_indexes']=[{'columns':[prefix+'_revision_id',target]+(['pillar_code'] if prefix=='work' else []),'where':target+' IS NOT NULL'} for target in targets]
    if t['name'] in ('inquiry_pillar','inquiry_support','annual_issue_month'):
        t['foreign_keys'][0]['parent_child_min']=1

model = {'title':'SR&C database design and normalization working model','version':'2026-12-01.2','schema_name':'src_course','status':'Synthetic assignment artifact candidate; not deployed and not accounting-compliance certification','tables':tables,'decisions':[
 {'id':'D01','status':'confirmed','text':'Independent inquiry pillar and support selections.'},
 {'id':'D02','status':'confirmed','text':'One official business-month, history retained; paid-only month-end headcount and provisional Jan–Dec year.'},
 {'id':'D03','status':'confirmed','text':'Many-to-many business/project participation, optional on both sides; episodes cannot overlap.'},
 {'id':'D04','status':'confirmed','text':'Separate original currency facts, sales/donations/grants, and paid/volunteer hours.'},
 {'id':'D05','status':'confirmed','text':'Reusable immutable document versions and archived history.'},
 {'id':'D06','status':'delegated proposal','text':'One person can be employee and volunteer; each session classified once.'},
 {'id':'D07','status':'delegated proposal','text':'Monthly hours use complete approved logs when available, otherwise explicitly manual; never add both.'},
 {'id':'D08','status':'client confirmation','text':'Ownership, financial-year, revenue recognition and FX policy remain unverified. Drew reports US nonprofit status; registration/EIN/eligibility evidence remains missing.'},
 {'id':'D09','status':'delegated proposal','text':'Participation date ranges use inclusive start and exclusive end.'},
 {'id':'D10','status':'deferred extension','text':'Tax acknowledgment/legal-recipient/benefit/noncash/expense tables are proposed in concurrent tax handoff, not core finalized schema. See scope reconciliation.'}
 ]}
OUT.mkdir(parents=True, exist_ok=True)
(OUT/'schema.json').write_text(json.dumps(model, indent=2)+'\n')
print(f'Wrote {len(tables)} tables to {OUT / "schema.json"}')
