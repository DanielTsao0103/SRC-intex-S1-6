ALTER TABLE ai_run ADD COLUMN row_version integer NOT NULL DEFAULT 1;
ALTER TABLE ai_run ADD COLUMN period_month date;
ALTER TABLE ai_run ADD COLUMN created_by bigint REFERENCES account;
CREATE TABLE ai_public_source (
  ai_run_id bigint NOT NULL,
  field_revision_id bigint NOT NULL,
  release_ref uuid NOT NULL REFERENCES field_public_release(release_ref),
  figure text NOT NULL,
  PRIMARY KEY(ai_run_id,field_revision_id),
  FOREIGN KEY(ai_run_id,field_revision_id) REFERENCES ai_source(ai_run_id,field_revision_id)
);
CREATE TRIGGER ai_public_source_history BEFORE UPDATE OR DELETE ON ai_public_source
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
-- This shared projection is checked at drafting, approval, queueing and local capture.
CREATE VIEW donor_update_figures AS
 SELECT c.field_revision_id,c.release_ref,coalesce(m.report_month,c.occurred_on) AS figure_date,
   CASE WHEN counts.field_entry_id IS NOT NULL THEN
     concat(to_char(c.occurred_on,'YYYY-MM-DD'),' · ',p.label,' · ',counts.people_served_count,' service instances')
     ELSE concat(to_char(m.report_month,'YYYY-MM'),' · ',p.label,' · ',m.currency_code,' ',m.sales_amount,' sales (',m.revenue_basis,'); ',m.employee_headcount,' paid jobs at month end')
   END AS figure
 FROM current_field_releases c JOIN pillar p USING(pillar_code)
 LEFT JOIN current_field_service_counts counts USING(field_entry_id)
 LEFT JOIN current_business_metrics m ON m.report_revision_id=c.report_revision_id AND m.field_revision_id=c.field_revision_id
 WHERE counts.field_entry_id IS NOT NULL OR m.report_revision_id IS NOT NULL;

CREATE VIEW currently_reviewed_mail AS
 SELECT o.* FROM deliverable_email_outbox o
 WHERE o.kind<>'donor_update' OR (
  EXISTS (SELECT 1 FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id) AND
  NOT EXISTS (SELECT 1 FROM ai_public_source s WHERE s.ai_run_id=o.ai_run_id AND NOT EXISTS
   (SELECT 1 FROM donor_update_figures f WHERE f.release_ref=s.release_ref AND f.figure=s.figure))
 );
