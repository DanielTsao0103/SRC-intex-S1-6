# Local database assignment model

This is a tested coursework sandbox and detailed logical design, not the deployed team application. All 112 seed rows are synthetic. The 67 tables cover the required CRM/field/content system and confirmed bounded reporting, donations and time extensions. No payroll calculations, tax-eligibility certification or accounting-compliance certification are provided.

## Files and reproduction

1. `../model/schema.json` is the canonical physical model; `../model/data-dictionary.csv` lists all 408 fields. Natural/source candidate keys and dependencies are explicit. Source references are assumed capture-contract identifiers, not newly generated SQL IDs disguised as normalization evidence.
2. `../model/source_families.json` contains 9 worked synthetic source decompositions; `../model/stage_catalog.json` maps all 67 tables before surrogate IDs. Supporting relations already in 3NF remain unchanged; the worked families show actual partial/transitive dependencies.
3. In a new disposable PostgreSQL 16 database run `psql -v ON_ERROR_STOP=1 -f 01_create.sql -f 02_seed.sql -f 03_queries.sql -f 04_tests.sql -f ../model/qa-five-rounds/additional-counterexamples.sql`. The script creates `src_course` and fails if it exists. It never drops another schema. The local account needs permission to install the bundled `btree_gist` extension.
4. Set `PGHOST`, `PGPORT`, `PGDATABASE` for that database, then run `python3 read_update_demo.py`. This actual application-to-database read/update/reread rolls back its sample change. `../model/application-demo.txt` captures the successful run.
5. `../model/postgres-run.txt` records 20 baseline plus 34 added integrity/reporting checks on PostgreSQL 16.15. `../model/catalog-evidence.json` confirms 67 tables, 408 columns and 125 foreign keys against the canonical model. These are local tests, not deployment or concurrent-load evidence.
6. `../model/pr13-crosswalk.md` reconciles all 52 tables of Drew's candidate, including explicitly deferred proposed tax extensions.

## Design and release boundaries

Historical snapshots describe what was submitted or exported at that moment; they are not duplicate current person/company facts. Export items store the exact external employee reference handed off. Later provider mapping edits must not rewrite that instruction. Business names and shared email addresses do not identify entities.

Annual issuance header and all pinned monthly inputs must be inserted in ONE transaction. The PostgreSQL-specific xmin guard then freezes input membership. This is a teaching implementation; production should use an explicit validated issuance service/state transition. Missing months remain missing. Annual example groups by business, year, currency and revenue basis; December headcount is not summed and is NULL when absent.

Approval locks serialize allocation edits with review, and reviewed revision links cannot change. Two additional real-session serialization checks passed; they do not constitute concurrency stress testing. Approved corrections create new versions; selecting the latest approved version leaves pending corrections out of totals. The sample work test rejects 60+60 minutes for one 60-minute session and accepts 40+20.

`current_verified_gifts` exposes original approved receipt amounts. `gift_available_balance` applies same-currency refund/dispute/reversal adjustments and flags allocations requiring staff reconciliation after a refund. Disputes are conservatively deducted. Refund approval, provider webhook authenticity and actual settlement reconciliation remain application release gates; no payments are executed.

`safe_public_content` excludes withdrawn linked consent/media and unapproved sources, selects the latest publication per page, and requires linked consent for story entries. Application capture must identify every depicted/named person and link an appropriate consent; a database cannot infer identity from image bytes or prose. Purpose/scope suitability, guardian authority, valid policy wording and withdrawal propagation to cached/external content require client review and implementation. Staff role checks in example triggers do not replace authenticated request authorization.

Before production: implement database privileges/RLS or service authorization, authenticated self-edit ownership, field revision conflict resolution UI, publication validation and human approvals, secure object storage, backups/restore, retention/privacy policy, account verification, offline sync retry UI, external-provider mappings and acceptance reconciliation. The local demo does not complete the team frontend read/write integration or AWS deployment requirements.

Do not infer a full accounting or tax system from reporting support. The client's jurisdiction, reporting framework, functional currency, exchange-rate policy, fiscal year, ownership/consolidation, nonprofit registration and donor acknowledgment obligations require documented professional/client confirmation.

`src-create-populate.sql` is the single-file upload containing the exact create and seed scripts. It was also executed successfully in a fresh database; see `../model/combined-run.txt`. The temporary local PostgreSQL test server was stopped after verification.

## Five-round review additions

The final schema is 67 tables, 408 columns and 125 foreign keys, with 112 synthetic seed rows and nine worked normalization families. Inquiry authentication is separate from actual submitter identity; authenticated inquiries must match the account person. This removes the conditional account-to-person dependency from the inquiry relation. Three required-child relationships are explicit: submitted inquiry pillar/support lists and an issued annual snapshot's monthly inputs. Five partial uniqueness rules prevent duplicate allocation targets.

Historical attribution fields cannot silently change business/month, worker, donor/recipient, field target or export period after capture. Current display names and archive flags remain editable; archival does not delete approved historical totals. Gift currency corrections cannot mix previous adjustment currency, and corrected totals cannot fall below recorded refunds. Payroll replacements follow explicit same-provider, same-period batch ancestry; one session cannot appear twice in one batch even through different revisions.

Revision capture links (inquiry choices, field media/consent, media consent, and content source/media) must be assembled in the same transaction as their parent and are then immutable. A correction creates a new revision. Consent grant identity and media object/hash identity cannot be replaced; withdrawals remain visible to the public read gate. Approved AI run payloads/source links are fixed; a new draft uses a new run. These PostgreSQL xmin-based teaching guards require the documented transaction protocol, and production services should implement and test explicit capture/finalization APIs.

People-served entries require a count before approval; story entries require nonblank text; business-metric entries require complete linked report measures. A linked monthly report cannot be approved before its field source. Financial AI sources must cite that exact approved field/report pair. Manually sourced monthly reports remain internal reporting/accountant inputs, not automatic public donor-draft sources. The outbox snapshot still needs authenticated human approval and delivery-service validation; storage alone cannot prove every sent word was reviewed.

Evidence: `../model/qa-five-rounds/before-counterexamples.txt` reproduces four original defects with rolled-back synthetic edits. `../model/qa-five-rounds/final-regression.txt` records 20 baseline and 34 new cases. `../model/qa-five-rounds/concurrency-results.txt` records two real-session lock-order scenarios. Earlier evidence is preserved under `../model/qa-five-rounds/prior-*`. No load, throughput or full deadlock testing is claimed.

Target deployment is reported separately as RDS PostgreSQL 18.3; this package was executed only on local PostgreSQL 16.15. Target-version compatibility, extension availability/privileges, TLS, deployment authorization and application integration remain release checks. No AWS or cloud database changes were made.

Four composite foreign keys keep project/business pillar membership valid for stored field and work rows, including later membership edits/deletions. Native PostgreSQL referential integrity supplies concurrency enforcement. The final catalog comparison matched all 408 column types/nullability and all 252 primary, unique and foreign-key constraints.
