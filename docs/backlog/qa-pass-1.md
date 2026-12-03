# Independent backlog QA — pass 1 of 4

Reviewer: independent Codex subagent `backlog_qa`, November 30, 2026 (America/Denver). Planning source snapshot is fixed at main `7b929e41f81ff5eb4bf592a7f8cce1edae113e3f`; the user explicitly asked not to keep watching repository changes. This is a documentation/content review, not application verification or completed Trello synchronization.

## Inputs checked

- Original course/client brief supplied in the parent session; full PRD/readable rendition, original HTML structure and source references.
- All 402 IDs in `docs/prototype/requirements-inventory.md`, including multiline criteria, and relevant second-brain additions.
- Current repository instructions/status/decisions/work log and prototype-stage boundaries.
- PR #3's actual product-rundown file from the locally cloned remote branch. Its note still says D012 for SR&C naming; that collides with main's paper-prototype D012 and should not be merged over main unchanged.
- User's latest ownership, sizing, grouping, manual sprint selection and four-pass QA instructions. Historical sizing PDF was unavailable; no invented historical comparisons were made.

## Findings corrected

1. **Broad bundles were pretending to be small items.** Split 3NF vs surrogate keys vs ERD; approved reply sending vs source-backed newsletter; AWS evidence vs architecture diagram; infrastructure PDF vs operational runbook; component catalog scope vs four bounded renderer increments; monthly actual/forecast vs runway vs affordable-role calculations; matrix/OKR vs personas vs MoSCoW; journey/cause analysis vs paper-wireframe collection. Original IDs remain stable; appended IDs PBI-140 onward preserve traceability.
2. **Missing executable coverage.** Added published content/collection serving, production runtime/database scaffold, staff identity/role lifecycle API and UI, project/business catalog API and UI, CRM archival/retention, privacy-policy publication, Solomon Islands context page, verified social links, and actual SR&C staff sign-off. CRUD inventory alone no longer passes as implemented CRUD.
3. **Exact form detail was compressed.** Inquiry card now enumerates the six inquiry options, all five support choices, input types, conditional fields, separate newsletter/contact consent and undefined giving ranges. Field card restores dropdown/date/number/image/long-note types, consent names/checkboxes and unresolved GPS behavior.
4. **Dependencies omitted real prerequisites.** Corrected schema/ERD dependencies, runtime scaffold before inquiry persistence, protected staff metric dependencies, review before public aggregates, domain email before outbox completion, and public collection APIs before pillar/business Done. The graph has no missing PBI references or cycles.
5. **Unclear scope and provenance.** Added per-card user story, underlying problem, exact inventory IDs and origin labels. Conditional additions and university scope decisions stay conditional; source background and old proposals are retained rather than turned into implementation promises.
6. **Ownership was uneven.** Moved supporting evidence, guides, context checks and optional media work to other teammates while keeping Ivy's primary frontend/SM lane. Backend/database/offline work stays primarily Drew/Daniel and runtime/deployment primarily Seth. Named helpers/reviewers remain useful when selecting work.
7. **Recurring process estimates understated whole-week effort.** Product acceptance, burndown maintenance and Scrum facilitation now explicitly estimate one occurrence; additional dated occurrences need their own small cards when selected. These are not a full-week capacity promise.
8. **No actual client sign-off gate.** Added an actual SR&C staff unaided publish/approve/export card. A proxy usability session remains preparation and cannot satisfy final client sign-off.

## Result

- **164 planned backlog items**, each final size 1, 2, 3 or 5; none above 5 or an unsplit 8.
- Baseline implementation/documentation estimates: Ivy **44.75 h**, Seth **44.25 h**, Daniel **44.00 h**, Drew **44.75 h**. Spread is **0.75 h** without changing estimates to force equality.
- These totals cover the full planned/conditional inventory, not a sprint commitment. Capacity and optional-feature decisions remain for the team; repetitions/review reserve can increase workload.
- `traceability.csv` maps **402 unique inventory IDs** to PBIs or explicit background/process/prototype/conditional dispositions. Planned coverage is not proof of implementation.
- Checked JSON structure, allowed size mapping, owner/reviewer distinction, inventory coverage and dependency graph. No application tests were added or run.

## Remaining limits for later passes

- Estimates assume chosen maintained auth/resumable-upload/provider adapters and linked scaffolding; a custom implementation needs further decomposition. The team must re-estimate uncertainty before selecting a sprint.
- Functional estimates do not certify that unfamiliar infrastructure or data design can always be completed in 90 minutes. Unfinished work must stay visible and split rather than inflating a hidden task.
- Trello descriptions, assignments, true Scrum Poker estimate fields and chart data still need independent verification after import. The title estimate must not be assumed equivalent to power-up data until the chart is checked.
- Actual burndown history must never be fabricated; future actuals stay blank and scope changes are logged.
- This pass did not merge PR #3, publish code, deploy AWS, configure permissions or send messages.
