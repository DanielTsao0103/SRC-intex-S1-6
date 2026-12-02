-- Preserve the exact reviewed monthly inputs and the independent edition of the report.
ALTER TABLE annual_issue
  ADD COLUMN issue_note text,
  ADD COLUMN snapshot_sha256 text CHECK(snapshot_sha256 ~ '^[0-9a-f]{64}$'),
  ADD COLUMN lock_anchor boolean NOT NULL DEFAULT true CHECK(lock_anchor);
CREATE INDEX annual_issue_period ON annual_issue(business_id,period_start,issue_no DESC);
CREATE INDEX monthly_evidence_document ON report_evidence(document_version_id);
