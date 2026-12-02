-- The original tables hold observations, versions, consent and decisions. These
-- additions track private transfer bytes and the duration of a recorded visit.
CREATE TABLE field_visit_duration (
  field_revision_id bigint PRIMARY KEY REFERENCES field_revision,
  minutes integer NOT NULL CHECK (minutes BETWEEN 0 AND 1440)
);
CREATE TRIGGER field_visit_capture BEFORE INSERT OR UPDATE OR DELETE ON field_visit_duration
FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('field_revision','field_revision_id');

CREATE TABLE field_photo_transfer (
  media_asset_id bigint PRIMARY KEY REFERENCES media_asset,
  next_offset integer NOT NULL DEFAULT 0 CHECK (next_offset >= 0),
  complete boolean NOT NULL DEFAULT false
);
CREATE TABLE field_photo_chunk (
  media_asset_id bigint NOT NULL REFERENCES field_photo_transfer,
  start_offset integer NOT NULL CHECK (start_offset >= 0),
  bytes bytea NOT NULL CHECK (octet_length(bytes) BETWEEN 1 AND 32768),
  PRIMARY KEY(media_asset_id, start_offset)
);

CREATE FUNCTION require_field_photos() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.decision='approved' AND EXISTS (
    SELECT 1 FROM field_media JOIN field_photo_transfer USING(media_asset_id)
    WHERE field_revision_id=NEW.field_revision_id AND NOT complete
  ) THEN RAISE EXCEPTION 'Complete each photo upload before approval' USING ERRCODE='23514'; END IF;
  IF NEW.decision='approved' AND EXISTS (
    SELECT 1 FROM field_consent JOIN consent USING(consent_id)
    WHERE field_revision_id=NEW.field_revision_id AND withdrawn_at IS NOT NULL
  ) THEN RAISE EXCEPTION 'Withdrawn consent blocks approval' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER field_photo_gate BEFORE INSERT ON field_review
FOR EACH ROW EXECUTE FUNCTION require_field_photos();

-- Pick the latest APPROVED version independently of newer private edits. Counts
-- are service instances rather than unique beneficiaries. Reviewers confirm that
-- the source covers a distinct activity before a count can enter the projection.
CREATE VIEW current_field_service_counts AS
SELECT DISTINCT ON (e.field_entry_id) e.field_entry_id, e.pillar_code,
       r.occurred_on, r.people_served_count, c.metric_definition_id, q.reviewed_at
  FROM field_entry e JOIN field_revision r USING(field_entry_id)
  JOIN field_review q USING(field_revision_id)
  JOIN field_count_context c USING(field_revision_id)
 WHERE q.decision='approved' AND e.entry_type='people_served'
 ORDER BY e.field_entry_id, r.version_no DESC;
CREATE INDEX field_actor_records ON field_entry(recorded_by,field_entry_id DESC);
