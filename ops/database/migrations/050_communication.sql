-- This disabled, roleless actor records the version of a form accepted by a guest.
WITH service AS (
  INSERT INTO person(person_ref,full_name,created_at)
  VALUES ('service-form-recorder','Inquiry form recorder',now()) RETURNING person_id
)
INSERT INTO account(person_id,auth_subject,login_email,created_at,disabled_at)
SELECT person_id,'system:form-recorder','form-recorder@system.invalid',now(),now() FROM service;

CREATE INDEX email_outbox_pending_idx ON email_outbox(email_outbox_id) WHERE status='queued';
CREATE INDEX inquiry_ai_history_idx ON ai_run(inquiry_revision_id,created_at DESC);

-- Bearer links permit only opt-out for the exact originating address.
CREATE TABLE mail_preference_link (
  token_hash text PRIMARY KEY CHECK(length(token_hash)=64),
  recipient_email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
