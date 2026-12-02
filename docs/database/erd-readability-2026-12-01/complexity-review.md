# SR&C ERD complexity review

Reviewed December 1, 2026 for Daniel. This is a design assessment, not a database migration or a change to approved scope.

## Is all this complexity necessary?

**No fixed requirement calls for 67 tables.** The course requires appropriate stored data, documented 3NF, a complete ERD, matching PostgreSQL SQL and actual app reads/updates. Sixty-seven is the current candidate's implementation choice, not a minimum or proof of quality. The original image also has a separate presentation problem: 125 relationships are drawn across eight areas, including 25 references to `account` and 11 to `person`.

Most of the underlying concepts are justified by the current combined requirements. However, the complete model includes team additions and detailed history/export mechanisms beyond the original core. It is too much to present as a simple website database. We should simplify the picture immediately and make deliberate release-scope decisions before reducing the physical schema.

## What to keep

| Area | Reason it exists | Recommendation |
|---|---|---|
| People, accounts, organizations, affiliations and permissions | A person can act personally or for several organizations; donors need not have accounts; public roles do not grant staff access. | Keep these distinctions. Do not combine all identities into one user type. |
| Inquiry details, notes, contacts, status and selections | The original client form has several independent pillar/support choices and staff follow-up. Editable historical submissions are a confirmed addition. | Keep separate inquiry and contact facts; preserve independent multi-select links. |
| Projects, businesses, pillars and participation | Multi-pillar projects/businesses and many-to-many business/project participation are confirmed, including leave/rejoin history. | Keep association rows. Do not pack IDs into lists or repeat business metrics for each project. |
| Field records, revisions, review, media and consent | Offline conflicts, reviewed corrections, consent per person and withdrawal are requested behaviors. | Keep. Removing these makes a smaller picture but loses important behavior. |
| Donations and work sessions, revisions and allocations | Actual gifts and shift-level hours are confirmed; split allocation and correction history were subsequently confirmed. | Keep totals separate from allocations so one hour or gift is not counted twice. |
| Business reports and reusable versioned evidence | Monthly reporting is original scope; immutable issued reports, revisions and reused documents reflect later confirmed history decisions. | Keep for the currently agreed behavior. A yearly screen can be a query, but a reproducible issued snapshot needs its pinned inputs. |
| Content revisions, publishing, AI provenance, email outbox and audit | Requested publishing/history, reviewed AI output, retry-safe acknowledgments and attribution. | Keep safeguards; decide explicitly which AI wishlist features are delivered. |

A revision is not just a duplicate of the current row: it records what was submitted and approved at a particular time. A join table records a real many-to-many fact. Those are valid reasons for tables even when the public form is simple. Conversely, normalization does not require a separate table for every status or screen.

## Concrete opportunities to reduce scope

| Candidate change | Count impact | What must be true first |
|---|---:|---|
| Defer the payroll handoff module: `employee_profile`, `payroll_provider`, `payroll_mapping`, `payroll_export_batch`, `payroll_export_item` | 67 to 62 | Daniel/team accepts postponing the previously confirmed external payroll handoff and employee classification. Retain paid-versus-volunteer work classification and business employee/hour measures. Update SQL triggers/views/queries, seeds, workbook and tests together; five table deletions alone are insufficient. |
| Use an external session store instead of the application `session` table | One fewer application table | An actual replacement provides shared sessions, expiry/revocation and required login/cookie behavior. Authentication complexity moves; it does not disappear. No replacement has been adopted. |
| Remove or defer the standalone `exchange_rate` catalog | One fewer table | The requested currency-display feature and historical rate/source evidence are explicitly deferred or supplied by a defined replacement. The table has no incoming FK in this candidate; that does not by itself make its display purpose unnecessary. Preserve original currencies. |
| Merge review/event tables into generic JSON or `object_type + object_id` rows | Not recommended solely for fewer boxes | This weakens direct foreign keys and makes approval/history rules harder to teach and enforce. Review-event history cannot safely become one mutable approval checkbox. |

**Recommendation:** keep the matched 67-table artifact intact for review today; use the clean diagram and reading overview. For a smaller initial release, the strongest specific scope reduction is the five-table payroll handoff, subject to a documented change to that earlier decision. Do not promise a 12-table replacement: the overview is deliberately incomplete and does not preserve all approved behavior.

## What was changed in the diagram

- One complete canvas still contains all 67 tables, 408 fields/types and 125 foreign keys, with crow-foot endpoints.
- Replaced sweeping curved links with horizontal/vertical routes and retained eight colored subject areas.
- Each connector has an R-number. Lines attach to table boundaries, not field rows; use the matching relationship register or viewer for exact child/parent columns, including composite keys.
- Added a self-contained viewer: click a table or choose it from the list to emphasize its relationships and read their exact keys and cardinality; reset shows all links.
- Added a 12-table, 13-relationship reading overview showing selected keys/relationships only. It is not the all-field course deliverable and is not a smaller implemented schema.

At full-page scale, 408 fields will still require zoom. The full graph still has crossings and dense shared-identity routes; no zero-crossing claim is made. Reducing 125 real relationships to a few visible lines without explaining omissions would be misleading.

## Evidence and limits

- Original course: saved `source-main/docs/sources/2026-12-01/brief.txt`, IS 402 section, lines 194-195; original client contracts in current PRD sections 5 and 7.
- Fresh GitHub main: `AGENTS.md`, status/decision/work-log records, PRD and normalization discussion inspected through the connected GitHub tool.
- [Confirmed scope and dated decisions](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/main/docs/database/normalization-discussion.md): core plus gifts/hours; 21:43 scope correction; 21:55 confirmed limited payroll handoff; later reporting/participation/evidence history decisions.
- [Current candidate PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16), inspected head `42d1628dbf144c29ec4b6a217695759c096605ab`, open and unmerged at inspection. Canonical schema was fetched at that commit and compared with the local model.
- No SQL, workbook or application behavior changed; previous SQL tests are historical evidence for unchanged files, not rerun tests. No database deployment, app integration or course submission occurred.
- GitHub shared-context publication and Trello status are recorded separately. Automatic approval review blocked reading the private Trello card as outside this request; its pending update is saved locally.
