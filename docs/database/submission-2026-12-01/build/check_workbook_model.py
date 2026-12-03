"""Read the saved workbook and compare its complete registers to the final model."""
from __future__ import annotations
import hashlib
import json
from pathlib import Path
import openpyxl

BASE = Path(__file__).resolve().parents[1]
MODEL = json.loads((BASE / 'model/schema.json').read_text())
CATALOG = json.loads((BASE / 'model/stage_catalog.json').read_text())['relations']
BOOK = BASE / 'deliverables/src-normalization.xlsx'
workbook = openpyxl.load_workbook(BOOK, data_only=True)
checks: list[dict] = []

def check(label: str, condition: bool) -> None:
    """Record each independent structural assertion, stopping on disagreement."""
    checks.append({'check': label, 'pass': condition})
    assert condition, label

dictionary = workbook['Field dictionary']
rows = list(dictionary.values)
for table in MODEL['tables']:
    heading = f"{table['name']} · {table['group']}"
    starts = [i for i, row in enumerate(rows) if len(row) > 1 and row[1] == heading]
    check(f"dictionary has one section: {table['name']}", len(starts) == 1)
    start = starts[0]
    next_start = next((i for i in range(start + 1, len(rows))
                       if rows[i][1] in {f"{t['name']} · {t['group']}" for t in MODEL['tables']}), len(rows))
    region = rows[start:next_start]
    for column in table['columns']:
        matches = [r for r in region if r[1] == column['name']]
        check(f"column/type/nullability: {table['name']}.{column['name']}",
              len(matches) == 1 and matches[0][2] == column['type']
              and matches[0][3] == ('Optional' if column['nullable'] else 'Required'))

for stage in ['Original', '1NF', '2NF', '3NF']:
    rows = list(workbook[stage].values)
    for relation in CATALOG:
        heading = f"{relation['physical_table']} · {relation['family']}"
        positions = [i for i, r in enumerate(rows) if len(r) > 1 and r[1] == heading]
        check(f"{stage} full lineage: {relation['physical_table']}", len(positions) == 1)
        start = positions[0]
        next_start = next((i for i in range(start + 1, len(rows))
                           if rows[i][1] in {f"{c['physical_table']} · {c['family']}" for c in CATALOG}), len(rows))
        actual = [r[1] for r in rows[start:next_start] if r[1] in relation['columns']]
        check(f"{stage} attributes complete: {relation['physical_table']}", actual == relation['columns'])

errors = [(s.title, c.coordinate, c.value) for s in workbook for row in s for c in row if c.data_type == 'e']
check('no saved error cells', not errors)
check('all row heights fit Excel limit', all((d.height or 0) <= 409 for s in workbook for d in s.row_dimensions.values()))
report = {'scope': 'Saved workbook field/type/nullability and pre-surrogate attribute registers; not a claim of full dependency proof.',
          'schema_sha256': hashlib.sha256((BASE / 'model/schema.json').read_bytes()).hexdigest(),
          'workbook_sha256': hashlib.sha256(BOOK.read_bytes()).hexdigest(),
          'checks_passed': len(checks), 'checks': checks}
(BASE / 'review/workbook-model-agreement.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'checks_passed': len(checks), 'schema_sha256': report['schema_sha256']}))
