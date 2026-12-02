-- Separating staff and field capabilities is enforced again at approval. Direct
-- SQL and concurrent updates must preserve the same gate as the HTTP routes.
CREATE FUNCTION check_field_reviewer() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM account WHERE account_id=NEW.reviewed_by AND disabled_at IS NULL
      AND NOT field_only FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Field review requires active reviewing staff' USING ERRCODE='23514'; END IF;
  IF NEW.decision='approved' AND EXISTS(
    SELECT 1 FROM field_revision r JOIN field_entry e USING(field_entry_id)
      WHERE r.field_revision_id=NEW.field_revision_id AND e.entry_type='story'
        AND NOT EXISTS(SELECT 1 FROM field_consent c WHERE c.field_revision_id=r.field_revision_id)
  ) THEN RAISE EXCEPTION 'Story review requires a recorded consent grant' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER field_reviewer_scope BEFORE INSERT ON field_review FOR EACH ROW EXECUTE FUNCTION check_field_reviewer();
