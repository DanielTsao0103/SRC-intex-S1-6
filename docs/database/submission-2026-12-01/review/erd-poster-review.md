# Independent single-canvas ERD review

Reviewed the replacement artifacts on December 1, 2026. This review applies to the complete connected database picture in `src-erd.svg`, the one-page `src-erd.pdf`, and the 10,000 × 5,213 PNG. The earlier multi-page packet is superseded and is not the recommended deliverable.

## Result

PASS for canonical coverage, key semantics, node placement and exported whole-diagram layout. All 67 tables appear once on one connected canvas, with 408 fields and 125 actual SVG connector groups. The PDF contains exactly one page. No table bounding boxes overlap.

The independent checker compares the canonical model against the layout object, actual saved SVG groups and PDF, rather than trusting the poster manifest's totals. It verifies every field's type, nullable marker and PK/FK membership. Every connector's parent/child endpoint fields, minimum/maximum cardinality and corresponding crow-foot/one/optional symbol agree with the canonical foreign key. The three required child collections retain a minimum of one. The four composite membership relationships R038, R039, R099 and R100 have matching relation labels on both participating child fields and their connectors; their exact parent/child tuples agree with the schema.

## Visual inspection

Inspected the whole SVG preview and rendered one-page PDF, then readable full-export PNG crops of field_entry, work_allocation and the long inquiry_revision table. Field names, types, nullable indicators and composite labels are legible when zoomed; no cropped table content or overlapping nodes were observed. Domain groupings make the complete layout easier to scan. All actual tables remain in the same picture with cross-domain connectors.

This is a large diagram: fit-to-window is an overview, and field details require zoom. Several long cross-domain lines converge near account and shared program entities, so not every relationship is effortless to trace from a reduced preview. The vector PDF/SVG and exact relationship register support close inspection. No missing relationship or incorrect cardinality was found; this limitation does not justify reverting to disconnected pages.

Conditional checks and full alternate-key tuples remain in SQL and the relationship register, as the diagram legend states. The `U` marker means a member of a unique key, not necessarily a unique column by itself.

## Evidence

`erd-poster-independent-checks.json` records exact hashes and counts. `build/check_poster_independent.py` contains the independent checks. Saved crop images are `erd-poster-field_entry-crop.png`, `erd-poster-work_allocation-crop.png` and `erd-poster-inquiry_revision-crop.png`.

- SVG SHA-256: a5fe7b9f4d07cca66d19a124385b8630ca66af3e2a625b1ab5ac479f14da6a21
- PDF SHA-256: 4351d4343bc4e2990bafd813044e8241cfba12f4aaf60ffac5c39d6e661a32fb
- PNG SHA-256: 07eb87c74f1cf75cf80e0f6e9e9e1b19eebdd40dfab5e366aa74568ac8d6f369
