-- Dated program facts have different units from the field app's service counts.
CREATE TABLE public_program_history (
  metric text NOT NULL,
  period_month date NOT NULL CHECK (extract(day FROM period_month) = 1),
  amount integer NOT NULL CHECK (amount >= 0),
  lower_bound boolean NOT NULL,
  source_label text NOT NULL CHECK (btrim(source_label) <> ''),
  PRIMARY KEY (metric, period_month)
);

-- Preserve the published November baseline from the original program pages.
INSERT INTO public_program_history (metric, period_month, amount, lower_bound, source_label)
SELECT metric, date '2026-11-01', amount, lower_bound, 'SR&C program data'
FROM (VALUES ('school_fees',977,false), ('wash_stations',105,false),
  ('safe_water',450,true), ('local_employees',110,false),
  ('food_support',65,false), ('microloans',600,true)) AS facts(metric,amount,lower_bound);

-- Only the operator can opt into examples. Never put them in field reviews,
-- financial reports, staff accounts or the sources used by the AI assistant.
CREATE TABLE public_impact_example (
  example_id smallint PRIMARY KEY,
  pillar_code text NOT NULL REFERENCES pillar(pillar_code),
  province_code text NOT NULL CHECK (province_code IN
    ('SB-RB','SB-MK','SB-TE','SB-ML','SB-CT','SB-GU','SB-CE','SB-WE','SB-IS','SB-CH')),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 100),
  occurred_on date NOT NULL,
  service_count integer CHECK (service_count >= 0),
  employee_count integer CHECK (employee_count >= 0),
  CHECK (num_nonnulls(service_count,employee_count) = 1),
  CHECK (employee_count IS NULL OR pillar_code = 'JOB')
);

-- One row per public observation. The existing view handles supersession,
-- archival, release withdrawal and consent. Never select the recorder's GPS.
CREATE VIEW public_impact_report AS
SELECT c.release_ref::text AS id, c.public_title AS title, c.public_summary AS summary,
  c.province_code, c.pillar_code, c.occurred_on, c.released_at, c.media_asset_id,
  c.field_revision_id, e.entry_type,
  CASE WHEN e.entry_type='people_served' THEN r.people_served_count END AS service_count,
  NULL::integer AS example_employees, false AS sample
FROM current_field_releases c
JOIN field_entry e USING (field_entry_id)
JOIN field_revision r USING (field_revision_id)
WHERE e.entry_ref LIKE 'field-v2:%' AND c.province_code IS NOT NULL
UNION ALL
SELECT 'example-' || example_id, title, NULL, province_code, pillar_code, occurred_on,
  NULL, NULL, NULL, CASE WHEN service_count IS NULL THEN 'business_metrics' ELSE 'people_served' END,
  service_count, employee_count, true
FROM public_impact_example
-- Switch the whole site together, even on a filtered page. A withdrawal
-- must never cause the examples to reappear in place of public evidence.
WHERE NOT EXISTS (
  SELECT FROM field_public_release p JOIN field_revision r USING (field_revision_id)
  JOIN field_entry e USING (field_entry_id)
  WHERE e.entry_ref LIKE 'field-v2:%' AND p.province_code IS NOT NULL
);
