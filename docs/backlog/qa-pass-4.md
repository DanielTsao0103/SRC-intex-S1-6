# Independent QA — pass 4 of 4: existing Trello card ownership

Reviewer: independent Codex agent `backlog_qa_3`, November 30, 2026 (America/Denver).

The user narrowed the active task to **assigning owners to the existing Trello cards only**. This pass therefore audits that subset. It does not create more cards, change product requirements, or claim the earlier full-backlog import and burndown work is complete.

## Evidence and method

- Independently read `items.json` and the saved `assignment-state.json` evidence record. Compared all 65 recorded titles, owners, point sizes and minute estimates with the backlog, and checked each owner-to-Trello-account mapping. No mismatch was found.
- The set is PBI-001 through PBI-054 inclusive, plus PBI-154, PBI-155, PBI-156, PBI-172, PBI-163, PBI-140, PBI-141, PBI-157, PBI-161, PBI-159 and PBI-160: **65 IDs and 65 unique IDs**. Each ID resolves to one backlog item.
- Root reports opening every existing card, assigning its expected actual Trello member, and verifying the saved member. The actual account mapping is Drew → `drewferg`, Daniel → Daniel Tsao, Ivy → Ivy Sanford, Seth → Seth Sherman.
- Root additionally reports reopening PBI-007 and PBI-054 to confirm member persistence. Board badges beyond the first visible cards were omitted by Trello's lazy rendering, so missing badges in a board snapshot are not counted as missing membership.
- This independent pass did **not** operate the browser. Browser persistence observations above are attributed to root; they are not represented as an additional independent live check. The saved assignment record is a root-authored observation record, not a separate raw Trello export; this distinction limits the independent live-verification claim.

## Ownership and estimated subset workload

| Owner | Existing cards | Points | Estimated hours |
|---|---:|---:|---:|
| Ivy | 19 | 71 | 22.50 |
| Seth | 11 | 38 | 11.50 |
| Daniel | 13 | 47 | 14.50 |
| Drew | 22 | 90 | 27.50 |
| **Total** | **65** | **246** | **76.00** |

Hours use each item's explicit 15/30/60/90-minute mapping; nonlinear point totals were not converted to hours. The counts match the saved assignment-state record and root's reported saved-member counts exactly. All 65 records have the expected single member identity and an assignment observation.

Role fit is coherent: Ivy owns public/staff/field frontend screens; Drew owns database, contracts, local persistence and synchronization; Daniel owns backend CRM, review, role lifecycle and product decisions; Seth owns authentication/session/deployment-related integration and bounded content/security support work. Daniel remains Product Owner and final acceptance authority; assigning a card does not accept it. Ivy remains Scrum Master.

## Findings and limits

- **Pass for ownership mapping and subset uniqueness:** no missing ID, duplicate ID or discrepancy between expected-owner counts and root's reported saved-owner counts was found.
- **Workload is not equal in this narrowed subset:** the difference is 16 estimated hours between Drew and Seth. The full 178-item inventory had a different balance; those totals must not be used to claim these 65 existing cards are equally balanced. The narrowed instruction was to assign current cards, so this pass did not manufacture extra work or move technical ownership merely to equalize hours.
- **No broader completion claim:** this audit does not establish that all 178 planned cards exist in Trello, descriptions and estimates match, a chart covers them, GitHub writeback has landed, or any product feature is Done/Accepted. Those are outside the narrowed assignment pass and require separate evidence if resumed.
- Existing estimates and conditional statuses are planning records, not tracked time or implementation results. No task was marked Done or accepted by this review.
