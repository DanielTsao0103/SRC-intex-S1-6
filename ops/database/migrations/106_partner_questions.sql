-- Reuse the affiliation on the original inquiry without showing it on an email link.
ALTER TABLE inquiry_partnership ADD COLUMN use_original_organization boolean NOT NULL DEFAULT false;
ALTER TABLE inquiry_partnership DROP CONSTRAINT inquiry_partnership_check;
ALTER TABLE inquiry_partnership ADD CONSTRAINT partnership_affiliation CHECK (
  CASE WHEN participant_type='person' THEN NOT use_original_organization AND organization_name IS NULL AND contact_role IS NULL
       WHEN use_original_organization THEN organization_name IS NULL AND contact_role IS NULL
       ELSE organization_name IS NOT NULL AND contact_role IS NOT NULL END
);

CREATE TABLE inquiry_partnership_answer (
  inquiry_id bigint NOT NULL REFERENCES inquiry_partnership(inquiry_id) ON DELETE RESTRICT,
  question_code text NOT NULL CHECK (question_code ~ '^[a-zA-Z]{1,40}$'),
  question_label text NOT NULL CHECK (length(btrim(question_label)) BETWEEN 1 AND 160),
  answer text NOT NULL CHECK (length(btrim(answer)) BETWEEN 1 AND 300),
  PRIMARY KEY (inquiry_id,question_code)
);
CREATE TRIGGER partnership_answer_history BEFORE UPDATE OR DELETE ON inquiry_partnership_answer
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
