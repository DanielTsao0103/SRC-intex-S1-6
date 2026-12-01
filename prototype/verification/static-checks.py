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

# Read the actual shared palette so a future token edit cannot leave stale contrast tests.
token_css = (PROTOTYPE / "src/styles/tokens.css").read_text()
colors = dict(re.findall(r"--color-([\w-]+): #([0-9a-f]{6});", token_css))
backgrounds = ("paper", "surface", "mist", "sun")
contrast_rows = []
for foreground in ("ink", "muted", "primary", "primary-strong", "border", "error"):
    ratios = []
    for background in backgrounds:
        dark, light = sorted((luminance(colors[foreground]), luminance(colors[background])))
        ratio = (light + 0.05) / (dark + 0.05)
        threshold = 3 if foreground == "border" else 4.5
        assert ratio >= threshold, (foreground, background, ratio)
        ratios.append(f"{ratio:.2f}:1")
    contrast_rows.append(f"| {foreground} `#{colors[foreground]}` | " + " | ".join(ratios) + " |")
print("PASS: all 24 palette checks (text >=4.5; control borders >=3).")

# Check each authored sync/review treatment, including inverse approved/rejected text.
styles = (PROTOTYPE / "src/app/styles.css").read_text()
base_badge = re.search(r"\.status-badge \{([^}]+)\}", styles).group(1)
signatures = set()
for state in ("queued", "syncing", "synced", "failed", "approved", "rejected", "pending"):
    override = re.search(r'\.status-badge\[data-state="' + state + r'"\] \{([^}]+)\}', styles).group(1)
    declarations = dict(re.findall(r"([\w-]+): ([^;]+);", base_badge + override))
    def token(property_name: str) -> str:
        """Resolve the existing color token from a declaration."""
        return re.search(r"var\(--color-([\w-]+)\)", declarations[property_name]).group(1)
    foreground, background = token("color"), token("background")
    boundary = token("border-color") if "border-color" in declarations else token("border")
    def ratio(first: str, second: str) -> float:
        dark, light = sorted((luminance(colors[first]), luminance(colors[second])))
        return (light + 0.05) / (dark + 0.05)
    assert ratio(foreground, background) >= 4.5, state
    assert all(ratio(boundary, surface) >= 3 for surface in backgrounds), state
    signatures.add((foreground, background, boundary, declarations.get("border-style", "solid")))
assert len(signatures) == 7
field_css = (PROTOTYPE / "src/routes/field/field.css").read_text()
assert ".field-app .field-primary {" in field_css
assert "padding: var(--space-3) var(--space-5)" in field_css
assert '.field-simulation-content[data-open="false"] { display: none; }' in field_css
print("PASS: F4 specific padded CTA; F5 seven unique token treatments, text >=4.5 and boundaries >=3; F6 narrow disclosure CSS.")

contrast_table = "| Foreground / purpose | paper #f8f6ef | surface #fffdf8 | mist #e6ede7 | sun #f2dfac |\n| --- | ---: | ---: | ---: | ---: |\n" + "\n".join(contrast_rows) + "\n"
(PROTOTYPE / "verification/design-contrast.md").write_text(
    "# Design contrast evidence\n\nCalculated from src/styles/tokens.css using WCAG sRGB relative luminance; ratios are symmetric. "
    "This is a conservative cross-product of all authored text/control colors and all solid surfaces, including unused combinations.\n\n"
    + contrast_table
    + "\nPrimary buttons and hero links: surface on primary **9.22:1**, hover/active surface on primary-strong **11.89:1**. "
    "Focus: primary against every light surface **7.11:1 or higher**, with 3px outline and 4px offset. "
    "Error text/borders: error on paper/surface **7.39:1 / 7.86:1**. "
    "Caption text has an opaque surface: muted on surface **6.47:1**. "
    "Checkbox accent uses primary; native checkmarks and unchecked outlines remain browser-rendered and require QA.\n\n"
    "The low-contrast rule token is used only for decorative separators/texture, never text, control boundaries or status. "
    "Transparent colors inherit their listed solid surface. Forced-colors mode uses the user's system palette. "
    "Browser computed styles, native controls, focus visibility and full WCAG conformance are not established by this table.\n"
)

sizes = []
for path in sorted((PROTOTYPE / "dist").rglob("*")):
    if path.is_file():
        content = path.read_bytes()
        sizes.append({"asset": str(path.relative_to(PROTOTYPE / "dist")), "raw_bytes": len(content), "gzip_bytes": len(gzip.compress(content, mtime=0))})
assert sum(asset["raw_bytes"] for asset in sizes) < 1_000_000
(PROTOTYPE / "verification/asset-sizes.json").write_text(json.dumps(sizes, indent=2) + "\n")
print(f'PASS: raw total {sum(asset["raw_bytes"] for asset in sizes)} bytes; gzip total {sum(asset["gzip_bytes"] for asset in sizes)} bytes (Python gzip level 9).')
print("LIMIT: static colors/bytes do not establish rendered accessibility, transfer timing or device performance.")
