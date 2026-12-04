-- Effective application privileges at migration 107. Run as the migration owner.
BEGIN;
SET LOCAL search_path=pg_catalog;
DO $guard$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='intex_app' AND rolcanlogin
      AND NOT (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls))
    OR EXISTS (SELECT FROM pg_auth_members WHERE member='intex_app'::regrole)
    OR has_schema_privilege('intex_app','src_course','CREATE')
    OR has_schema_privilege('intex_app','public','CREATE')
    OR has_database_privilege('intex_app',current_database(),'CREATE')
    OR EXISTS (SELECT FROM pg_class WHERE relowner='intex_app'::regrole AND
       (relnamespace='src_course'::regnamespace OR oid='public.src_migration'::regclass))
    OR EXISTS (SELECT FROM pg_proc WHERE proowner='intex_app'::regrole AND pronamespace='src_course'::regnamespace)
  THEN RAISE EXCEPTION 'Expected a dedicated, unprivileged intex_app login'; END IF;
END $guard$;
grant execute on function src_course.register_oidc_public(text,text,text,text) to intex_app;
grant usage on schema src_course to intex_app;
revoke all privileges on all tables in schema src_course from intex_app;
grant select on all tables in schema src_course to intex_app;
grant insert, update(included,changed_by,changed_at) on src_course.public_ticker_gift to intex_app;
grant insert on src_course.public_ticker_inquiry_month to intex_app;
revoke select on src_course.media_archive_namespace,src_course.media_archive_source,src_course.media_archive_bytes,src_course.media_archive_manifest from intex_app;
grant select on public.src_migration to intex_app;
grant insert, delete, update(approved_session) on src_course.android_pairing to intex_app;
grant usage on all sequences in schema src_course to intex_app;
grant insert on src_course.mail_attempt,src_course.mail_dispatch_event,src_course.mail_suppression to intex_app;
grant update(provider_message_id) on src_course.mail_attempt to intex_app;
grant update(status,attempt_count,sent_at,dispatch_version,current_attempt,receipt_at) on src_course.email_outbox to intex_app;
grant insert on src_course.affiliation,src_course.inquiry_affiliation_context to intex_app;
grant update(verification_state,organization_id,reviewed_by,reviewed_at,verification_source,row_version) on src_course.affiliation to intex_app;
grant insert,update(claimed_at,revoked_at,revoked_by) on src_course.gift_account_claim to intex_app;
grant insert on src_course.reviewed_mail_link to intex_app;
grant insert on src_course.annual_issue,src_course.annual_issue_month,src_course.report_evidence to intex_app;
grant update(lock_anchor) on src_course.annual_issue to intex_app;
grant insert on src_course.content_field_release to intex_app;
grant insert on src_course.field_consent_submission,src_course.field_consent_decision,src_course.consent_evidence to intex_app;
grant insert on src_course.exchange_rate,src_course.exchange_rate_display_event,src_course.report_conversion to intex_app;
grant execute on function src_course.reporting_display_money(jsonb,text,text,date) to intex_app;
grant insert on src_course.gift_receipt_reconciliation to intex_app;
GRANT insert ON
  src_course.expenditure_proposal,
  src_course.expenditure_decision,
  src_course.expenditure_record,
  src_course.accountability_material,
  src_course.accountability_revision,
  src_course.accountability_decision,
  src_course.accountability_file,
  src_course.account,
  src_course.account_access_role,
  src_course.ai_override,
  src_course.ai_public_source,
  src_course.ai_run,
  src_course.ai_source,
  src_course.audit_event,
  src_course.business,
  src_course.business_pillar,
  src_course.business_project,
  src_course.business_report,
  src_course.communication_preference_event,
  src_course.consent,
  src_course.content_media,
  src_course.content_page,
  src_course.content_revision,
  src_course.content_source,
  src_course.document,
  src_course.document_text_evidence,
  src_course.document_version,
  src_course.donation,
  src_course.donation_allocation,
  src_course.donation_event,
  src_course.donation_review,
  src_course.donation_revision,
  src_course.editor_address,
  src_course.email_outbox,
  src_course.employee_profile,
  src_course.field_consent,
  src_course.field_count_context,
  src_course.field_entry,
  src_course.field_media,
  src_course.field_photo_chunk,
  src_course.field_photo_transfer,
  src_course.field_public_release,
  src_course.field_review,
  src_course.field_revision,
  src_course.field_visit_duration,
  src_course.inquiry,
  src_course.inquiry_authentication,
  src_course.inquiry_contact,
  src_course.inquiry_note,
  src_course.inquiry_partnership,
  src_course.inquiry_partnership_answer,
  src_course.inquiry_pillar,
  src_course.inquiry_revision,
  src_course.inquiry_routing,
  src_course.inquiry_status_event,
  src_course.inquiry_support,
  src_course.intake_window,
  src_course.local_credential,
  src_course.local_mail_delivery,
  src_course.local_mfa,
  src_course.local_mfa_recovery,
  src_course.local_signup,
  src_course.mail_preference_link,
  src_course.media_asset,
  src_course.media_consent,
  src_course.mentorship_interest,
  src_course.oidc_attempt,
  src_course.organization,
  src_course.participation_period,
  src_course.payroll_export_batch,
  src_course.payroll_export_item,
  src_course.payroll_mapping,
  src_course.payroll_provider,
  src_course.person,
  src_course.person_role,
  src_course.project,
  src_course.project_pillar,
  src_course.publication,
  src_course.report_headcount_context,
  src_course.report_review,
  src_course.report_revision,
  src_course.request_receipt,
  src_course.session,
  src_course.work_allocation,
  src_course.work_log,
  src_course.work_review,
  src_course.work_revision TO intex_app;
GRANT update ON
  src_course.account,
  src_course.ai_run,
  src_course.business,
  src_course.business_project,
  src_course.business_report,
  src_course.consent,
  src_course.content_page,
  src_course.editor_address,
  src_course.employee_profile,
  src_course.field_photo_transfer,
  src_course.inquiry,
  src_course.inquiry_calendar,
  src_course.inquiry_contact,
  src_course.inquiry_routing,
  src_course.intake_window,
  src_course.local_mfa,
  src_course.mentorship_setting,
  src_course.organization,
  src_course.participation_period,
  src_course.payroll_export_batch,
  src_course.payroll_mapping,
  src_course.payroll_provider,
  src_course.person,
  src_course.project,
  src_course.session TO intex_app;
GRANT delete ON
  src_course.account_access_role,
  src_course.business_pillar,
  src_course.editor_address,
  src_course.local_mfa,
  src_course.local_mfa_recovery,
  src_course.local_signup,
  src_course.oidc_attempt,
  src_course.person_role,
  src_course.project_pillar TO intex_app;
GRANT update(lock_anchor) ON
  src_course.provider_identity,
  src_course.local_credential,
  src_course.field_entry,
  src_course.field_revision,
  src_course.report_revision,
  src_course.donation,
  src_course.donation_revision,
  src_course.work_log,
  src_course.work_revision,
  src_course.project_pillar,
  src_course.business_pillar TO intex_app;
GRANT SELECT,INSERT,UPDATE ON src_course.field_mfa_enrollment,src_course.field_mfa_proof TO intex_app;
GRANT SELECT,INSERT,DELETE ON src_course.field_mfa_recovery TO intex_app;
GRANT EXECUTE ON FUNCTION src_course.field_media_permitted(bigint,timestamptz) TO intex_app;
COMMIT;
