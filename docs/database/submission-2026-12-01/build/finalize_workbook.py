"""Apply documented workbook defaults and verify the saved Excel package."""
from __future__ import annotations

import json
import subprocess
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parents[1]
WORKSPACE = BASE.parents[1]
BOOK = WORKSPACE / 'outputs/01a2336f-8001-7073-a252-889c6d3b1bd1/src-normalization.xlsx'
TOOLS = Path('/Users/danieltsao/.codex/plugins/cache/openai-primary-runtime/spreadsheets/26.1130.10127/skills/spreadsheets/container_tools')
SHEETS = list(json.loads((BASE / 'review/workbook-layout.json').read_text())['ends'])
NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

command = [sys.executable, str(TOOLS / 'set_default_font.py'), str(BOOK), '--middle']
for name in SHEETS:
    command.extend(['--print-output', name])
subprocess.run(command, check=True)

# A3 landscape keeps the wide teaching examples readable when printed.
# This changes print metadata only; artifact-tool authored all cell content.
with zipfile.ZipFile(BOOK) as source:
    parts = {name: source.read(name) for name in source.namelist()}
for name, raw in list(parts.items()):
    if name.startswith('xl/worksheets/sheet') and name.endswith('.xml'):
        root = ET.fromstring(raw)
        setup = root.find('s:pageSetup', NS)
        if setup is not None:
            setup.set('paperSize', '8')
        parts[name] = ET.tostring(root, encoding='utf-8', xml_declaration=True)
with zipfile.ZipFile(BOOK, 'w', zipfile.ZIP_DEFLATED) as target:
    for name, raw in parts.items():
        target.writestr(name, raw)

checks: list[dict] = []
style = [sys.executable, str(TOOLS / 'check_style.py'), str(BOOK), '--middle']
for name in SHEETS:
    style.extend(['--title', name + '!B2:I2', '--gutter', name + '!A', '--print-output', name])
for command in [style, [sys.executable, str(TOOLS / 'check_formulas.py'), str(BOOK)],
                [sys.executable, str(TOOLS / 'check_worksheet_order.py'), str(BOOK)]]:
    result = subprocess.run(command, capture_output=True, text=True)
    checks.append({'check': Path(command[1]).name, 'exit_code': result.returncode,
                   'output': result.stdout + result.stderr})
report = BASE / 'review/workbook-tool-checks.json'
report.write_text(json.dumps(checks, indent=2) + '\n')
print(json.dumps(checks, indent=2))
assert all(c['exit_code'] == 0 for c in checks), 'Inspect the checker output before packaging.'
(BASE / 'deliverables/src-normalization.xlsx').write_bytes(BOOK.read_bytes())
