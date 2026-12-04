// A dedicated CMS fixture keeps fictional map reports out of operational records.
const slug = '@policy/impact-map-sample-v1';

/** Persist the approved demonstration once; later starts preserve database edits. */
export async function initializeImpactSamples(database) {
  await database.transaction(async query => {
    const { rows: [page] } = await query(`INSERT INTO src_course.content_page(slug,page_kind,created_at)
      VALUES ($1,'policy',now()) ON CONFLICT (slug) DO NOTHING RETURNING content_page_id`, [slug]);
    if (!page) return;
    const { rows: [author] } = await query(`WITH person AS (
      INSERT INTO src_course.person(person_ref,full_name,created_at)
      VALUES ('system:impact-map-sample','Impact map sample import',now()) RETURNING person_id
    ) INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at,disabled_at)
      SELECT person_id,'system:impact-map-sample','impact-map-sample@system.invalid',now(),now() FROM person
      RETURNING account_id`);
    await query(`WITH revision AS (
      INSERT INTO src_course.content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
      SELECT $1,1,'Fictional impact map demonstration',jsonb_build_object('reports',
        (SELECT jsonb_agg(jsonb_build_object('id','map-sample-'||id,'pillar',pillar,'province',province,
          'title',title,'date','2026-11-30','services',services,'employees',employees) ORDER BY id)
        FROM (VALUES
          (1,'EDU','SB-CT','Sample school fee support',180,NULL),
          (2,'BASIC','SB-CT','Sample water access',240,NULL),
          (3,'JOB','SB-CT','Sample cafe staff',NULL,12),
          (4,'EDU','SB-WE','Sample books and uniforms',110,NULL),
          (5,'BASIC','SB-WE','Sample rainwater tanks',150,NULL),
          (6,'JOB','SB-WE','Sample garden staff',NULL,8),
          (7,'EDU','SB-ML','Sample secondary school support',85,NULL),
          (8,'BASIC','SB-ML','Sample home repairs',65,NULL),
          (9,'JOB','SB-GU','Sample skills workshop',75,NULL),
          (10,'BASIC','SB-CE','Sample sanitation support',55,NULL),
          (11,'EDU','SB-IS','Sample classroom supplies',40,NULL),
          (12,'BASIC','SB-MK','Sample safe water access',35,NULL),
          (13,'BASIC','SB-CH','Sample water stations',25,NULL),
          (14,'BASIC','SB-RB','Sample housing repairs',15,NULL),
          (15,'BASIC','SB-TE','Sample food support',10,NULL)
        ) AS examples(id,pillar,province,title,services,employees)))::text,$2,now()
      RETURNING content_revision_id
    ) INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
      SELECT content_revision_id,1,'publish',$2,clock_timestamp() FROM revision`, [page.content_page_id,author.account_id]);
  });
}

/** Add samples only for the map, before the first ever public province release.
 * Check release history before filtering so withdrawal or an empty filter cannot revive samples. */
export function withImpactSamples(source) {
  return `(SELECT * FROM ${source}
    UNION ALL
    SELECT s.id, s.title, 'Fictional demonstration only. Not a verified SR&C outcome.'::text,
      s.province, s.pillar, s.date, NULL::timestamptz, NULL::bigint, NULL::bigint,
      CASE WHEN s.services IS NULL THEN 'business_metrics' ELSE 'people_served' END,
      s.services, s.employees, true
    FROM src_course.content_page p
    JOIN src_course.safe_public_content r USING(content_page_id)
    CROSS JOIN LATERAL jsonb_to_recordset(r.body::jsonb->'reports')
      AS s(id text,title text,province text,pillar text,date date,services integer,employees integer)
    WHERE p.slug='${slug}' AND p.editor_key IS NULL AND p.page_kind='policy' AND p.archived_at IS NULL
      AND NOT EXISTS (SELECT FROM ${source})
      AND NOT EXISTS (
        SELECT FROM src_course.field_public_release release
        JOIN src_course.field_revision revision USING(field_revision_id)
        JOIN src_course.field_entry entry USING(field_entry_id)
        WHERE entry.entry_ref LIKE 'field-v2:%' AND release.province_code IS NOT NULL
      )) AS map_reports`;
}
