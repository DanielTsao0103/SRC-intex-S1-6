"""Compare the saved workbook's physical field dictionary to the ERD model."""
from pathlib import Path
from zipfile import ZipFile
import hashlib
import json
from lxml import etree

root = Path(__file__).resolve().parents[1]
schema_path = root / 'model/schema.json'
workbook_path = root / 'deliverables/src-normalization.xlsx'
model = json.loads(schema_path.read_text())
tables = {table['name']: table for table in model['tables']}
expected = {}
for table in model['tables']:
    for column in table['columns']:
        references = ['PK'] if column['name'] in table['primary_key'] else []
        references += [f"{'+'.join(fk['columns'])} → {fk['ref_table']}({'+'.join(fk['ref_columns'])})" for fk in table['foreign_keys'] if column['name'] in fk['columns']]
        expected[table['name'], column['name']] = (column['type'], 'Optional' if column['nullable'] else 'Required', '; '.join(references))
ns = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
observed = {}
with ZipFile(workbook_path) as archive:
    strings = [''.join(item.itertext()) for item in etree.fromstring(archive.read('xl/sharedStrings.xml'))]
    workbook = etree.fromstring(archive.read('xl/workbook.xml'))
    sheets = workbook.findall('s:sheets/s:sheet', ns)
    index = next(i for i, sheet in enumerate(sheets, 1) if sheet.get('name') == 'Field dictionary')
    rows = etree.fromstring(archive.read(f'xl/worksheets/sheet{index}.xml')).findall('.//s:row', ns)
    current = None
    for row in rows:
        cells = {}
        for cell in row:
            value = cell.find('s:v', ns)
            cells[''.join(c for c in cell.get('r') if c.isalpha())] = strings[int(value.text)] if cell.get('t') == 's' and value is not None else ''.join(cell.itertext())
        name = cells.get('B', '')
        if ' · ' in name and name.split(' · ')[0] in tables:
            current = name.split(' · ')[0]
        elif current and (current, name) in expected:
            assert (current, name) not in observed, ('Duplicate field', current, name)
            observed[current, name] = (cells.get('C'), cells.get('D'), cells.get('E', ''))
assert observed == expected, {'missing': sorted(set(expected) - set(observed)), 'mismatch': [key for key in observed if observed[key] != expected[key]]}
coverage = json.loads((root / 'review/erd-coverage.json').read_text())
assert coverage['schema_sha256'] == hashlib.sha256(schema_path.read_bytes()).hexdigest()
result = {'status': 'PASS', 'tables': len(tables), 'fields': len(observed), 'schema_sha256': coverage['schema_sha256'], 'workbook_sha256': hashlib.sha256(workbook_path.read_bytes()).hexdigest(), 'erd_pdf_sha256': hashlib.sha256((root / 'deliverables/src-erd.pdf').read_bytes()).hexdigest(), 'check': 'Every saved workbook field-dictionary column/type/required-or-optional value and PK/FK annotation, including composite FK tuples, agrees with the exact canonical schema used to render the ERD.'}
(root / 'review/erd-workbook-consistency.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result))
