# Local database assignment model

This is a tested coursework sandbox and detailed logical design, not the deployed team application. All 111 seed rows are synthetic. The 66 tables cover the required CRM/field/content system and confirmed bounded reporting, donations and time extensions. No payroll calculations, tax-eligibility certification or accounting-compliance certification are provided.

## Files and reproduction

1. `../model/schema.json` is the canonical physical model; `../model/data-dictionary.csv` lists all 407 fields. Natural/source candidate keys and dependencies are explicit. Source references are assumed capture-contract identifiers, not newly generated SQL IDs disguised as normalization evidence.
2. `../model/source_families.json` contains 8 worked synthetic source decompositions; `../model/stage_catalog.json` maps all 66 tables before surrogate IDs. Supporting relations already in 3NF remain unchanged; the worked families show actual partial/transitive dependencies.
3. In a new disposable PostgreSQL 16 database run `psql -v ON_ERROR_STOP=1 -f 01_create.sql -f 02_seed.sql -f 03_queries.sql -f 04_tests.sql`. The script creates `src_course` and fails if it exists. It never drops another schema. The local account needs permission to install the bundled `btree_gist` extension.
4. Set `PGHOST`, `PGPORT`, `PGDATABASE` for that database, then run `python3 read_update_demo.py`. This actual application-to-database read/update/reread rolls back its sample change. `../model/application-demo.txt` captures the successful run.
5. `../model/postgres-run.txt` records 20 passed integrity/reporting checks on PostgreSQL 16.15. `../model/catalog-evidence.json` confirms 66 tables, 407 columns and 120 foreign keys against the canonical model. These are local tests, not deployment or concurrent-load evidence.
6. `../model/pr13-crosswalk.md` reconciles all 52 tables of Drew's candidate, including explicitly deferred proposed tax extensions.

## Design and release boundaries

Historical snapshots describe what was submitted or exported at that moment; they are not duplicate current person/company facts. Export items store the exact external employee reference handed off. Later provider mapping edits must not rewrite that instruction. Business names and shared email addresses do not identify entities.

Annual issuance header and all pinned monthly inputs must be inserted in ONE transaction. The PostgreSQL-specific xmin guard then freezes input membership. This is a teaching implementation; production should use an explicit validated issuance service/state transition. Missing months remain missing. Annual example groups by business, year, currency and revenue basis; December headcount is not summed and is NULL when absent.

Approval locks serialize allocation edits with review, and reviewed revision links cannot change. The 20 checks do not claim concurrency stress testing. Approved corrections create new versions; selecting the latest approved version leaves pending corrections out of totals. The sample work test rejects 60+60 minutes for one 60-minute session and accepts 40+20.

`current_verified_gifts` exposes original approved receipt amounts. `gift_available_balance` applies same-currency refund/dispute/reversal adjustments and flags allocations requiring staff reconciliation after a refund. Disputes are conservatively deducted. Refund approval, provider webhook authenticity and actual settlement reconciliation remain application release gates; no payments are executed.

`safe_public_content` excludes withdrawn linked consent/media and unapproved sources, selects the latest publication per page, and requires linked consent for story entries. Application capture must identify every depicted/named person and link an appropriate consent; a database cannot infer identity from image bytes or prose. Purpose/scope suitability, guardian authority, valid policy wording and withdrawal propagation to cached/external content require client review and implementation. Staff role checks in example triggers do not replace authenticated request authorization.

Before production: implement database privileges/RLS or service authorization, authenticated self-edit ownership, inquiry-choice immutability and submission transaction boundaries, source-media/consent link freezing, field revision conflict resolution, publication validation and human approvals, secure object storage, backups/restore, retention/privacy policy, account verification, offline sync retry UI, external-provider mappings and acceptance reconciliation. The local demo does not complete the team frontend read/write integration or AWS deployment requirements.

Do not infer a full accounting or tax system from reporting support. The client's jurisdiction, reporting framework, functional currency, exchange-rate policy, fiscal year, ownership/consolidation, nonprofit registration and donor acknowledgment obligations require documented professional/client confirmation.

`src-create-populate.sql` is the single-file upload containing the exact create and seed scripts. It was also executed successfully in a fresh database; see `../model/combined-run.txt`. The temporary local PostgreSQL test server was stopped after verification.
