-- Optional owner import. Re-running preserves the first randomized counts.
-- Each employment example represents one different fictional business.
BEGIN;
SET LOCAL ROLE intex_migration_owner;
INSERT INTO src_course.public_impact_example
  (example_id, pillar_code, province_code, title, occurred_on, service_count, employee_count)
SELECT id, pillar, province, title, date '2026-11-30' - (12-id),
  CASE WHEN NOT business THEN 5 + floor(random()*76)::integer END,
  CASE WHEN business THEN 2 + floor(random()*14)::integer END
FROM (VALUES
  (1,'EDU','SB-CT','School fee support',false),
  (2,'EDU','SB-WE','Books and uniforms',false),
  (3,'EDU','SB-ML','Secondary school support',false),
  (4,'EDU','SB-IS','Classroom supplies',false),
  (5,'BASIC','SB-CE','Rainwater collection',false),
  (6,'BASIC','SB-MK','Safe water access',false),
  (7,'BASIC','SB-RB','Home repairs',false),
  (8,'BASIC','SB-TE','Food deliveries',false),
  (9,'BASIC','SB-CH','Sanitation support',false),
  (10,'JOB','SB-GU','Job skills workshop',false),
  (11,'JOB','SB-CT','Sample café staff',true),
  (12,'JOB','SB-WE','Sample garden staff',true)
) AS examples(id,pillar,province,title,business)
ON CONFLICT (example_id) DO NOTHING;
COMMIT;
