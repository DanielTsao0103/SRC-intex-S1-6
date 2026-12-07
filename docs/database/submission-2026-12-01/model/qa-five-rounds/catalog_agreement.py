"""Compare actual PostgreSQL columns and all key constraints to canonical JSON."""
import json
import os
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parents[1]
def query(sql: str):
    result=subprocess.run(['/opt/homebrew/bin/psql','-XAt','-v','ON_ERROR_STOP=1','-c',sql],capture_output=True,text=True,check=True,env=os.environ.copy())
    return json.loads(result.stdout)

model=json.loads((ROOT/'schema.json').read_text())
columns=query("""SELECT json_agg(x) FROM (SELECT c.relname AS tab,a.attname AS col,format_type(a.atttypid,a.atttypmod) AS typ,NOT a.attnotnull AS nullable FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='src_course' AND c.relkind='r' AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum)x""")
keys=query("""SELECT json_agg(x) FROM (SELECT c.relname AS tab,k.contype AS kind,r.relname AS ref,
 ARRAY(SELECT a.attname FROM unnest(k.conkey) WITH ORDINALITY z(attnum,ord) JOIN pg_attribute a ON a.attrelid=k.conrelid AND a.attnum=z.attnum ORDER BY ord) AS cols,
 ARRAY(SELECT a.attname FROM unnest(k.confkey) WITH ORDINALITY z(attnum,ord) JOIN pg_attribute a ON a.attrelid=k.confrelid AND a.attnum=z.attnum ORDER BY ord) AS refcols
 FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace LEFT JOIN pg_class r ON r.oid=k.confrelid WHERE n.nspname='src_course' AND k.contype IN ('p','u','f'))x""")
actual={(x['tab'],x['col']):(x['typ'],x['nullable']) for x in columns}
expected={(t['name'],c['name']):('timestamp with time zone' if c['type']=='timestamptz' else c['type'],c['nullable']) for t in model['tables'] for c in t['columns']}
assert actual==expected,'Column/type/nullability mismatch'
want=set()
for t in model['tables']:
 want.add((t['name'],'p',tuple(t['primary_key']),None,()))
 for u in t['unique_keys']:want.add((t['name'],'u',tuple(u),None,()))
 for f in t['foreign_keys']:want.add((t['name'],'f',tuple(f['columns']),f['ref_table'],tuple(f['ref_columns'])))
got={(x['tab'],x['kind'],tuple(x['cols']),x['ref'],tuple(x['refcols'])) for x in keys}
assert got==want, {'missing':list(want-got),'extra':list(got-want)}
result={'status':'PASS','column_type_nullability_matches':len(actual),'key_constraint_matches':len(got),'foreign_key_matches':sum(x[1]=='f' for x in got),'tables':len(model['tables'])}
(ROOT/'qa-five-rounds/catalog-agreement.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
