"""Check inventory preservation, forbidden APIs, hidden markers, contrast and asset sizes."""
from pathlib import Path
import csv
import gzip
import json
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[2]
PROTOTYPE = ROOT / "prototype"

def luminance(color: str) -> float:
    """Convert an sRGB hex color to WCAG relative luminance."""
    channels = [int(color[index:index + 2], 16) / 255 for index in (0, 2, 4)]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
    return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))

expected = re.findall(r"^- ([^|\n]+) \|", (ROOT / "docs/prototype/requirements-inventory.md").read_text(), re.M)
with (PROTOTYPE / "TRACEABILITY.csv").open() as stream:
    rows = list(csv.DictReader(stream))
assert [item.strip() for item in expected] == [row["ID"] for row in rows]
assert len({row["ID"] for row in rows}) == 402
assert all(all(row.values()) for row in rows)
with (ROOT / "templates/requirement-traceability.csv").open() as stream:
    assert list(rows[0]) == next(csv.reader(stream))
readme = (PROTOTYPE / "README.md").read_text()
for row in rows:
    assert f'| {row["ID"]} |' in readme
print("PASS: exact 402 unique inventory IDs, exact columns, no blank cells, README has every ID.")

for path in PROTOTYPE.rglob("*"):
    if not path.is_file() or any(part in path.parts for part in ("node_modules", "dist")):
        continue
    if path.suffix in (".md", ".tsx", ".ts", ".css", ".html", ".csv"):
        assert not any(unicodedata.category(character) == "Cf" for character in path.read_text()), path
print("PASS: no hidden Unicode format characters in authored source/prose.")

pattern = r"\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|<form[^>]*action\s*="
for path in [*PROTOTYPE.joinpath("src").rglob("*"), PROTOTYPE / "index.html", *PROTOTYPE.joinpath("dist/assets").glob("*.js")]:
    if path.is_file():
        assert not re.search(pattern, path.read_text(), re.I), path
print("PASS: no network/storage/form-action APIs in app source or built JS.")

pairs = [("242424", "faf9f6"), ("242424", "e7e7e2"), ("242424", "efefeb"), ("16534c", "faf9f6"), ("16534c", "efefeb"), ("ffffff", "16534c")]
for foreground, background in pairs:
    dark, light = sorted((luminance(foreground), luminance(background)))
    ratio = (light + 0.05) / (dark + 0.05)
    assert ratio >= 4.5
    print(f"PASS: contrast #{foreground} on #{background}: {ratio:.2f}:1")

sizes = []
for path in sorted((PROTOTYPE / "dist").rglob("*")):
    if path.is_file():
        content = path.read_bytes()
        sizes.append({"asset": str(path.relative_to(PROTOTYPE / "dist")), "raw_bytes": len(content), "gzip_bytes": len(gzip.compress(content, mtime=0))})
assert sum(asset["raw_bytes"] for asset in sizes) < 1_000_000
(PROTOTYPE / "verification/asset-sizes.json").write_text(json.dumps(sizes, indent=2) + "\n")
print(f'PASS: raw total {sum(asset["raw_bytes"] for asset in sizes)} bytes; gzip total {sum(asset["gzip_bytes"] for asset in sizes)} bytes (Python gzip level 9).')
print("LIMIT: static colors/bytes do not establish rendered accessibility, transfer timing or device performance.")
