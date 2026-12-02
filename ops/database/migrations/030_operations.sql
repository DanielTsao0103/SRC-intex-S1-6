-- Versions protect staff from overwriting changes in another browser.
ALTER TABLE project ADD COLUMN row_version integer NOT NULL DEFAULT 1;
ALTER TABLE business ADD COLUMN row_version integer NOT NULL DEFAULT 1;
ALTER TABLE account ADD COLUMN staff_version integer NOT NULL DEFAULT 1;

-- A private provider-record excerpt can back a manually logged receipt.
-- document_version owns its identity, digest, type and author.
CREATE TABLE document_text_evidence (
  document_version_id bigint PRIMARY KEY REFERENCES document_version ON DELETE RESTRICT,
  excerpt text NOT NULL CHECK (length(excerpt) BETWEEN 1 AND 16000)
);
CREATE TRIGGER document_text_history BEFORE UPDATE OR DELETE ON document_text_evidence
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE INDEX work_review_queue ON work_revision(submitted_at DESC, work_revision_id DESC);
CREATE INDEX gift_review_queue ON donation_revision(created_at DESC, donation_revision_id DESC);
CREATE INDEX report_review_queue ON report_revision(created_at DESC, report_revision_id DESC);
