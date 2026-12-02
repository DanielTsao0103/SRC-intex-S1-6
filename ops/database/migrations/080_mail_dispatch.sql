ALTER TABLE email_outbox DROP CONSTRAINT email_outbox_status_check;
ALTER TABLE email_outbox ADD CHECK(status IN ('queued','dispatching','accepted','unknown','failed','suppressed','delivered','captured','sent'));
ALTER TABLE email_outbox ADD COLUMN dispatch_version integer NOT NULL DEFAULT 1;
ALTER TABLE email_outbox ADD COLUMN current_attempt uuid;
ALTER TABLE email_outbox ADD COLUMN receipt_at timestamptz;
CREATE TABLE mail_attempt (
 attempt_ref uuid PRIMARY KEY, email_outbox_id bigint NOT NULL REFERENCES email_outbox, number integer NOT NULL CHECK(number>0),
 approved_by bigint REFERENCES account, lease_until timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), provider_message_id text UNIQUE,
 UNIQUE(email_outbox_id,number), UNIQUE(email_outbox_id,attempt_ref)
);
ALTER TABLE email_outbox ADD FOREIGN KEY(email_outbox_id,current_attempt) REFERENCES mail_attempt(email_outbox_id,attempt_ref);
CREATE TABLE mail_dispatch_event (
 event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email_outbox_id bigint NOT NULL REFERENCES email_outbox, attempt_ref uuid,
 state text NOT NULL, reason text NOT NULL, actor_account_id bigint REFERENCES account, occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 FOREIGN KEY(email_outbox_id,attempt_ref) REFERENCES mail_attempt(email_outbox_id,attempt_ref)
);
CREATE INDEX mail_dispatch_history_idx ON mail_dispatch_event(email_outbox_id,event_id DESC);
CREATE INDEX mail_pending_receipt_idx ON email_outbox(email_outbox_id) WHERE status IN ('dispatching','unknown','accepted','failed');
CREATE TRIGGER mail_dispatch_event_immutable BEFORE UPDATE OR DELETE ON mail_dispatch_event FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE TABLE mail_suppression (
 recipient_email text PRIMARY KEY CHECK(recipient_email=lower(btrim(recipient_email))), reason text NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
-- Snapshot approval is checked on queueing. Later receipt accounting must also work after permission withdrawal.
DROP TRIGGER email_ai_gate ON email_outbox;
CREATE TRIGGER email_ai_gate BEFORE INSERT OR UPDATE OF ai_run_id,kind,subject,body_snapshot,recipient_email ON email_outbox
  FOR EACH ROW EXECUTE FUNCTION validate_ai_email();
-- Preserve old local captures as test-only terminal records across deployment or restoration.
UPDATE email_outbox o SET status='captured' FROM local_mail_delivery d WHERE d.email_outbox_id=o.email_outbox_id AND o.status='queued';

-- All transport paths use the same independent policy, including the last check immediately before a handoff.
CREATE VIEW mail_policy AS
SELECT o.* FROM email_outbox o
WHERE NOT EXISTS(SELECT 1 FROM mail_suppression s WHERE s.recipient_email=lower(btrim(o.recipient_email)))
AND (
 (o.kind IN ('acknowledgment','staff_notification') AND o.inquiry_id IS NOT NULL AND o.ai_run_id IS NULL
   AND (o.kind='staff_notification' OR EXISTS(SELECT 1 FROM inquiry_revision r WHERE r.inquiry_id=o.inquiry_id
     AND r.version_no=1 AND lower(btrim(r.submitted_email))=lower(btrim(o.recipient_email)))))
 OR (
   EXISTS(SELECT 1 FROM current_communication_permission p WHERE p.recipient_email=lower(btrim(o.recipient_email))
     AND p.action='grant' AND p.purpose=CASE o.kind WHEN 'donor_update' THEN 'newsletter' ELSE 'inquiry_followup' END)
   AND EXISTS(SELECT 1 FROM ai_run a WHERE a.ai_run_id=o.ai_run_id AND a.status='approved' AND a.reviewed_by IS NOT NULL
     AND ((o.kind='approved_reply' AND a.purpose='reply_draft' AND a.output_text=o.body_snapshot
       AND EXISTS(SELECT 1 FROM inquiry_revision r JOIN inquiry i USING(inquiry_id) WHERE i.archived_at IS NULL
         AND r.inquiry_revision_id=a.inquiry_revision_id AND r.inquiry_id=o.inquiry_id
         AND NOT EXISTS(SELECT 1 FROM inquiry_revision newer WHERE newer.inquiry_id=i.inquiry_id AND newer.version_no>r.version_no)
         AND lower(btrim(r.submitted_email))=lower(btrim(o.recipient_email))))
       OR (o.kind='donor_update' AND a.purpose='donor_update' AND o.inquiry_id IS NULL
       AND o.body_snapshot=a.output_text || chr(10) || (SELECT string_agg(s.figure || ' [source ' || s.release_ref::text || ']',chr(10) ORDER BY s.field_revision_id) FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id)
       AND EXISTS(SELECT 1 FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id)
       AND NOT EXISTS(SELECT 1 FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id AND NOT EXISTS(
         SELECT 1 FROM donor_update_figures f WHERE f.release_ref=s.release_ref AND f.figure=s.figure)))))));
CREATE OR REPLACE VIEW currently_reviewed_mail AS SELECT p.* FROM mail_policy p WHERE p.status='queued';
CREATE TRIGGER immutable_email_envelope BEFORE UPDATE ON email_outbox FOR EACH ROW EXECUTE FUNCTION preserve_identity(
 'idempotency_key','inquiry_id','ai_run_id','kind','recipient_email','subject','body_snapshot','created_at');
