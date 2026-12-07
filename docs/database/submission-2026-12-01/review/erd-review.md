# ERD review

Owner: ERD artifact reviewer. Date: 1 December 2026.

## Source and scope

The packet is derived from `model/schema.json`, rather than a separate manually edited schema. The original course brief requires every field, data type, relationship, cardinality and optionality. Drew's PR #13 ERD was inspected as a prior design; this packet follows the revised canonical model prepared during this review, not a claim that PR #13 has been merged or the database connected to the app.

The PDF includes a full table index and relationship overview, followed by grouped full-field diagrams. Referenced-key stubs are explicitly labeled references and link to the table's owning page. Relationship statements provide minimum and maximum participation at both ends. Conditional business rules are separate from structural cardinality.

## Checks performed

- Generated one owning field entry for every canonical field and one edge/register entry for every foreign key.
- Derived child optionality from FK nullability and one-to-one maximum participation from primary/unique keys.
- Checked page bounds, extracted saved PDF text, all table names, and navigation-link counts.
- Inspected rendered contact sheets covering every page, plus dense and changed pages at full image width. No clipped fields, overlaps, broken glyphs, or arrows through field text were observed.
- Inspected the revised overview page at full width after adding the relationship matrix.
- Checked editable source files for invisible Unicode format characters; none found.

Exact counts, schema fingerprint and page boundaries are in `erd-coverage.json`. Rendered review evidence is in `erd-pages/`. The generator resets visual-review status whenever it is run; after a schema change, rerender and review before claiming final validation.

## Reading and editing

Use A3 landscape at actual size for printing. The document has generous margins and 8-9 point field/relationship text; shrinking the entire page to Letter reduces readability. For screen reading, use PDF zoom and click a referenced-key stub to reach its full table.

`deliverables/src-erd.mmd` is editable Mermaid with crow's-foot relationships; exact SQL types are preserved in attribute comments. `deliverables/src-erd.dbml` preserves SQL types, primary/unique keys and foreign keys. `deliverables/src-erd-relationships.csv` provides the complete relationship register. The PDF is the rendered review artifact; external Mermaid/DBML editor parsing has not been tested.

DBML types, composite references and one-to-one endpoint direction were checked against the [official DBML syntax reference](https://dbml.dbdiagram.io/docs/). A one-to-one short-form reference places the foreign-key column second; the generator follows that order.

## Limits

This is structural ERD QA, not proof of application authorization, deployment, accounting compliance, or every SQL business-rule enforcement. SQL execution and independent schema scrutiny have separate evidence.

## First-loop frozen-model check (superseded by second-loop review)

The decision-maker confirmed the final schema freeze. The regenerated packet contains 66 tables, 407 fields, 120 foreign keys and 36 PDF pages. The payroll export item stores the historical external employee reference and no longer repeats the derivable payroll mapping foreign key. The overview and changed page 30 were inspected at full width, with fresh contact-sheet inspection of pages 25-36. All pages were rerendered; the earlier complete visual review remains recorded above.

The independent scrutinizer matched all 120 relationship-register cardinalities to the frozen schema and visually checked page 30 without finding a defect. The saved PDF has 120 checked navigation links. Final schema and output fingerprints are recorded in `erd-coverage.json`.

The subsequent five-round QA loop replaced this checkpoint with the 67-table model and explicit required-child minima. See `erd-loop2-review.md` and the current `erd-coverage.json` for the latest result; the counts above describe only the preserved first-loop checkpoint.
