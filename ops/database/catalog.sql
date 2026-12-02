-- Read-only catalog export used by both the diagrams and post-install verification.
WITH fields AS (
 SELECT t.relname AS table_name, a.attname AS column_name, a.attnum AS position,
        format_type(a.atttypid,a.atttypmod) AS data_type, NOT a.attnotnull AS nullable,
        a.attidentity AS identity_kind, pg_get_expr(d.adbin,d.adrelid) AS default_value
 FROM pg_class t JOIN pg_attribute a ON a.attrelid=t.oid
 LEFT JOIN pg_attrdef d ON d.adrelid=t.oid AND d.adnum=a.attnum
 WHERE t.relnamespace='src_course'::regnamespace AND t.relkind IN ('r','p') AND a.attnum>0 AND NOT a.attisdropped
), keys AS (
 SELECT c.conname AS constraint_name, c.contype AS kind, c.conrelid::regclass::text AS table_name,
   ARRAY(SELECT attname FROM unnest(c.conkey) WITH ORDINALITY k(n,i) JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum=k.n ORDER BY i) AS columns,
   CASE WHEN c.contype='f' THEN c.confrelid::regclass::text END AS target_table,
   CASE WHEN c.contype='f' THEN ARRAY(SELECT attname FROM unnest(c.confkey) WITH ORDINALITY k(n,i) JOIN pg_attribute a ON a.attrelid=c.confrelid AND a.attnum=k.n ORDER BY i) END AS target_columns,
   pg_get_constraintdef(c.oid) AS definition
 FROM pg_constraint c WHERE c.connamespace='src_course'::regnamespace AND c.contype IN ('p','u','f','x','c')
) SELECT json_build_object('fields',(SELECT json_agg(fields ORDER BY table_name,position) FROM fields),
 'constraints',(SELECT json_agg(keys ORDER BY table_name,constraint_name) FROM keys),
 'views',(SELECT json_agg(viewname ORDER BY viewname) FROM pg_views WHERE schemaname='src_course'));
