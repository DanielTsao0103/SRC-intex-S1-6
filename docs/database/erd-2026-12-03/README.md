# Updated live RDS ERD

Verified result for Daniel Tsao. Captured from `intex-db`, database `intex`, PostgreSQL 18.3 in `us-west-1` on **December 3, 2026 at 10:57 PM Mountain** (`2026-12-04T05:57:13.414287Z`).

## Open the diagram

- [Searchable complete ERD](deliverables/index.html): select a table to zoom to it and isolate its relationships.
- [Complete vector PDF](deliverables/src-erd-full.pdf): every live table, column and foreign key on one zoomable canvas.
- [Readable PDF reference](deliverables/src-erd-reference.pdf): 70 pages, full fields, referenced key stubs, exact composite keys and relationship cardinalities.
- [Core overview PDF](deliverables/src-erd-overview.pdf) and [PNG](deliverables/src-erd-overview.png): a labeled subset of 26 tables and 34 relationships.
- [Editable DBML](deliverables/src-erd.dbml), [Mermaid](deliverables/src-erd.mmd), [SVG](deliverables/src-erd.svg) and [relationship register](deliverables/src-erd-relationships.csv).

## Live coverage

| Schema | Tables | Columns | Foreign keys |
| --- | ---: | ---: | ---: |
| src_course | 127 | 776 | 232 |
| staff_auth | 4 | 26 | 3 |
| public | 1 | 3 | 0 |
| Total | 132 | 805 | 235 |

The migration ledger is included as a table. Views are listed in the schema metadata and are not counted as tables. Compared with the earlier local 75-table application design, the application schema has 52 additional tables and retains all 75 earlier table names. This comparison is to the saved earlier design, not a claim about its historical installation.

The live application column names, types, positions and nullability match the pinned main catalog through migration 107, excluding the two tables in optional migration 108. Main source reference: `a989ab26506d22f4381e681662e024ea44f933fd`. The diagram itself uses the fresh RDS catalog rather than assuming that source is deployed.

## Verification

The SQL connection used the existing application login, hostname-verified TLS, a repeatable-read transaction and PostgreSQL read-only mode. Only catalog metadata was queried. No business records were exported, and no DDL, grants, employee actions, migration or deployment was performed. AWS role refresh and a second terminal did not resolve CloudShell's credential-provider error. The working route used the existing managed app credential in a protected password prompt; no credential value was placed in these files. The original CloudShell home was not reset or deleted. Creation of a separate shell was denied, so no new environment was created.

The transported metadata archive was verified as 7,084 compressed bytes, SHA-256 `4d51c209bda5f36cee9f8dca3e0771e7389490c4bcf93f2c5bc1400e7d82c0a4`. [Live verification](review/live-verification.json), [schema metadata](live-schema.json) and [normalized diagram model](model/schema.json) are retained locally.

Every one of the 132 table nodes and 235 FK edges is present in the SVG. The reference generator checked all 805 fields and all 235 relationships, matching FK types and referenced unique keys, and page bounds. The full PDF contains every table name. Table bounding boxes do not overlap. Selected PDF pages and the rendered overview were inspected. Crow-foot cardinality derives from live nullability and unconditional unique keys; conditional checks, triggers, approval rules and business meaning need the owning SQL and application policies. Partial unique indexes are documented without treating them as unconditional one-to-one relationships. Mermaid replaces schema separators with `__`; DBML and SVG preserve the physical schema names.

## Staff controls migration 004 - separate requested check

[PR 129](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/129) proposes `staff_auth.staff_account_archive` and `staff_auth.staff_account_event`. Neither table existed in this live capture, so both are excluded from this ERD. The reviewed migration SHA-256 matched `e21a494f80992317617d0883cbd90567ec90faabd69bee3ce375bc4653bd3eeb`; reading its source did not apply it.

Daniel subsequently confirmed that this task is to produce an accurate diagram of the existing database and keep production permissions unchanged. The proposed owner migration is stopped in this task. No migration credential was retrieved, no owner session was established, no recovery snapshot was created, and no DDL, grant or IAM change was made. The staff-tools PR remains draft; its owner migration and Cognito policy are outside this read-only ERD task.

## Access recovery note

Automatic approval review rejected copying a full CloudShell home archive into tool output because it could contain private files or credentials. That archive was not transferred. The task succeeded through the safer managed-credential connection. No reset was needed.

## Backlog

[Daniel’s completed live-ERD follow-up](https://trello.com/c/tKwvE2Ai/84-update-the-erd-from-the-live-rds-database) was saved, reloaded and verified in Done with Daniel as owner. Drew’s earlier accepted ERD card was inspected but not changed. Course upload and Product Owner acceptance are not claimed.

## Right-angle connector cleanup

Daniel requested straight line segments with sharp 90-degree bends. All 235 full-diagram connectors now follow orthogonal routes around the existing table boxes. The overview and readable reference use right-angle connectors too. The table positions, schema snapshot, 132 tables, 805 columns and 235 FK relationships are unchanged. Each complete-diagram line still meets the relevant key field; the viewer and CSV retain the exact composite-key mapping. Crow-foot symbols retain their normal cardinality marks.

The routing check verifies every connector spine is horizontal or vertical and that no spine crosses a table interior. The [routing receipt](review/orthogonal-routing.json) retains the vertices for every relationship. Rendered PDF and browser views were inspected. This is a diagram presentation change; no RDS connection, SQL, application deployment or production permission change was needed.


## Second QA and line cleanup - December 3, 2026

Confirmed Daniel request: another QA pass and cleaner relationship lines. The complete diagram now aligns tables in eight subject areas, uses horizontal/vertical routes around table boxes, labels exact relationships with R IDs, and uses white breaks to distinguish crossings. Crossings are not junctions. The searchable offline viewer can trace one relationship at a time, including its exact composite columns and cardinality.

Verified against the same read-only catalog capture: 132 tables, 805 unchanged visible fields and 235 exact foreign-key column pairs. Geometry checks found zero table overlaps, diagonal connector segments, connector/table-interior intersections or relationship-label/table intersections. Browser checks passed at desktop and 390/320-pixel mobile widths, including search, keyboard tracing, composite-key detail, zoom and reset. The complete PDF is one vector page and contains every table name. The high-resolution PNG and SVG show the same full canvas.

This supersedes the previous full-canvas table positions and connector layout, while preserving its database snapshot and coverage. The overview and 70-page reference remain supporting exports from the earlier layout. DBML, Mermaid and DOT remain semantic/earlier-layout source; the new routed-layout JSON is the exact geometry for this cleanup. Build and QA scripts are retained alongside the layout and receipts. No fresh database connection, database change, production permission change or application deployment occurred in this cleanup.
