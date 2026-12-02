-- Provider messages and the private local mailbox share a fixed footer, separate
-- from the exact approved text/figures checked by mail_policy.
CREATE TABLE reviewed_mail_link (
  email_outbox_id bigint PRIMARY KEY REFERENCES email_outbox,
  preference_token text NOT NULL UNIQUE CHECK (preference_token ~ '^[a-f0-9]{64}$'),
  app_origin text NOT NULL CHECK (
    app_origin ~ '^https://[a-zA-Z0-9.-]+(:[0-9]+)?$' OR
    app_origin ~ '^http://(localhost|127[.]0[.]0[.]1|\[::1\])(:[0-9]+)?$')
);
CREATE FUNCTION check_reviewed_mail_link() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM email_outbox o JOIN mail_preference_link p ON p.recipient_email=o.recipient_email
    WHERE o.email_outbox_id=NEW.email_outbox_id AND o.kind IN ('approved_reply','donor_update')
    AND p.token_hash=encode(sha256(convert_to(NEW.preference_token,'UTF8')),'hex')
  ) THEN
    RAISE EXCEPTION 'Preference link must belong to the reviewed message recipient' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reviewed_link_recipient BEFORE INSERT ON reviewed_mail_link
  FOR EACH ROW EXECUTE FUNCTION check_reviewed_mail_link();
CREATE TRIGGER immutable_reviewed_link BEFORE UPDATE OR DELETE ON reviewed_mail_link
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE VIEW reviewed_mail_content AS
SELECT o.email_outbox_id, o.body_snapshot ||
  COALESCE((SELECT chr(10)||chr(10)||'Source evidence:'||chr(10)||
      string_agg(l.app_origin||'/#/impact?source='||s.release_ref::text,chr(10) ORDER BY s.field_revision_id)
    FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id HAVING count(*)>0),'') ||
  chr(10)||chr(10)||'Email preferences: '||l.app_origin||'/#/email-preferences?token='||l.preference_token AS message_body
FROM email_outbox o JOIN reviewed_mail_link l USING(email_outbox_id);
