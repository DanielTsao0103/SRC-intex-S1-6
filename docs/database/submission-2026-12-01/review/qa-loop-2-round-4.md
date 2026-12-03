# Second QA loop — round 4: artifact agreement

Date: December 1, 2026. This checkpoint follows the six successful independent round-3 rejection retests.

The corrected canonical model contains 67 tables, 408 columns and 121 foreign keys. All 67 relations have source-stage catalog entries and family lineage. The `inquiry_authentication` decomposition is present in both canonical and pre-surrogate forms.

Independently queried every live PostgreSQL base-table column in `qa_after` and compared table name, column name, exact type (normalizing PostgreSQL's timestamp spelling) and nullability to the canonical JSON: **408 compared, zero differences**. See `loop2-live-column-comparison.json`. Live table and FK counts also match 67 and 121.

The ERD coverage hash is `cf15c53ba1bb76ab1be4592086409c576e13fd3811c5c44d2dbf76fc6d2c5d8d`. All 121 relationship cardinalities/optionalities match the canonical constraints, including required minimum-one inquiry pillar, support and issued annual-input edges. Independently inspected pages 10 and 18: semantic minima and lifecycle notes are legible. The ERD author separately checked all pages and partial unique indexes.

Stale-output defect R4-1: at the first round-4 check, the deliverable workbook was still the 66-table version; `inquiry_authentication` was absent in Original/1NF/2NF/3NF/Surrogate keys/Field dictionary. The root is rebuilding. This checkpoint does not accept a fresh schema alongside a stale workbook. Counts and older evidence/README claims also need final synchronization.

Checkpoint: SQL/model/catalog/ERD agreement passes the inspected checks; final workbook and packaged prose synchronization remain pending before round 4 closes.

Closure: rebuilt workbook SHA-256 `70be1e2a1d879d1dced3e1cff087ccfcf1daad96c3bb0d3daff8f95856f32cd9` contains the authentication relation in all five normalization stages and the dictionary. Independently read all 67 dictionary sections and compared all 408 field names, exact types and required/optional flags to the model: zero mismatches. SQL/model/catalog/ERD/workbook agreement now **PASS**. Final count/evidence prose synchronization is carried into the handoff round rather than silently accepting stale release notes.

Final regression synchronization: the four declarative target/pillar FKs raised the final relationship count to 125 without changing the 67 tables/408 fields. Rechecked all 125 ERD cardinalities and optionalities, including PostgreSQL MATCH SIMPLE behavior: zero differences. Final schema hash is `d2e6b29b2f853ceb9ddd14b6d9f4a35281683c219bd07325e0417171c0f2ece4`; final workbook hash is `0a2dc89e08ea6e94325d5ead91898e0787f32744a1dd3ccc3ab8c05c0cb250ea`. The saved workbook dictionary explicitly includes both composite membership references on field and work target columns. The earlier hash/count above identifies the actual preceding checkpoint, not the final file.
