# Complete database diagram

The main ERD is now one connected canvas. This replaces the earlier 36-page reference packet at Daniel's request.

- `src-erd.pdf`: one vector page for the ERD upload; zoom without pixelation.
- `src-erd.png`: 10,000-pixel-wide picture of the entire database.
- `src-erd.svg`: vector image with table/relationship identifiers and hover descriptions of complete FK pairs.
- `src-erd.dot`: editable diagram source with the chosen positions.
- `src-erd.dbml` and `src-erd.mmd`: alternate editable schema formats.

All 67 tables appear exactly once, with 408 fields and their PostgreSQL types. All 125 foreign keys have connectors. Color groups distinguish Identity, CRM, Contributions, Reporting, Operations, Publication, Field and Programs; they do not imply separate databases.

PK marks primary-key fields, FK foreign-key fields, U a member of a declared unique key, and ? a nullable column. U does not mean every marked field is individually unique. Crow's-foot endpoints show many, a bar shows one, and a circle shows optional participation. Required child collections use one-to-many rather than zero-to-many where the model specifies a lifecycle requirement.

Composite foreign-key components share a bracketed relationship ID with their connector. The connector attaches at the first component; it represents the complete key pair, not separate independent relationships. Exact component pairs are also listed in `src-erd-relationships.csv`. Nullable XOR targets, partial unique indexes, revision approvals, aggregate checks and transaction rules still require the accompanying SQL; a connector cannot express every constraint.

This is a large-format diagram: the whole structure is visible in one image, while field-level reading requires zooming. Do not shrink it to a Letter-sized printed page and expect every field to remain readable. The SVG and PDF preserve vector text and connectors.

## Rebuild

Use the supplied Node runtime with `@viz-js/viz` and `sharp` to run `build/build_erd_poster.mjs`, then Python with `svglib`, `reportlab` and `pypdf` to run `build/finish_erd_poster.py`. The latter creates the one-page PDF and verifies table/relationship counts. Run `build/raster_erd_poster.mjs` last to rasterize the finished SVG at 10,000 pixels for the PNG. The older `build_erd.py` only creates alternate source formats and an optional reference packet under review; it no longer overwrites the submission PDF.

The layout uses Graphviz/Viz.js for relationship routing and SVG for domain panels. Reference: https://graphviz.org/doc/info/arrows.html and https://viz-js.com/api/.
