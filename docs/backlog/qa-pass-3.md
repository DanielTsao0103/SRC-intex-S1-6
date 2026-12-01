# Independent backlog QA — pass 3 of 4

Reviewer: independent Codex agent `backlog_qa_3`, November 30, 2026 (America/Denver). Source fixed at `7b929e4`; checked the PRD/readable requirements, 402-ID inventory, second-brain distinctions, previous two QA reports, and actual PR #3 rundown. No remote refresh, browser mutation or application test was performed.

## Blind spots corrected

- **University form did not have a real application submission service.** Added PBI-173 for approved opportunity projection, validated/idempotent application intake, CRM linkage and private applicant access. PBI-074 now depends on it. An inquiry receipt alone cannot count as a university application.
- **Mission video had planning and embedding but no creation task.** Added conditional PBI-172 for one approved short edit, human factual/consent review, accessible outputs and editable-source/export evidence. PBI-018 embeds only that reviewed output. No assets or tool access means blocked, not fabricated media.
- **Financial import plus four transaction mutations was too broad for one 90-minute task.** PBI-165 now covers protected transaction mutations; PBI-174 separately covers one import format's preview, row validation, replay-safe commit and audit.
- **Scenario input persistence and UI were bundled.** PBI-169 now delivers versioned staff assumption APIs; PBI-175 separately supplies bounded forms, stale-edit and validation states, recalculation and actual-versus-projected clarity.
- **Donor-update generation did not expose staff review controls.** PBI-176 adds the reporting-period/source-linked draft UI and exact human approval state. No generated draft can implicitly send.
- **Optional CloudFormation bundled authoring and live proof.** PBI-093 now authors/static-validates the network template; PBI-177 separately recreates/compares the approved foundation and records cost/teardown and real evidence.
- **Mentorship subtype was only described in a frontend task.** PBI-178 separately validates/stores the subtype under the unchanged six original inquiry types, with toggle-off and replay checks. PBI-101 depends on it.
- **Some estimate reasons referred to the wrong kind of work.** Corrected logo, offline acceptance, performance measurement and IaC reasons. Role-login and Beanstalk tasks now depend explicitly on the app scaffold. Inquiry triage acceptance explicitly requires staff inspect/apply/override controls.

## Result and limits

- **178 final items**; stable IDs preserved and categories contiguous. All final sizes are 1, 2, 3 or 5 with 15/30/60/90-minute mappings.
- Full inventory estimate: **Ivy 48.75 h, Seth 48.75 h, Daniel 48.50 h, Drew 49.25 h**; spread 0.75 h. These are whole-inventory estimates including conditional additions and are not a commitment to finish all work this week. Capacity/review reserve must be considered when the team selects sprints.
- All 402 unique inventory IDs remain mapped; new cards link to existing source IDs, not invented requirement IDs. No missing dependency references or dependency cycles after changes.
- Planning assumes maintained provider/protocol adapters and reusable scaffolding. Custom auth/upload implementations, unfamiliar tooling, additional import formats and failed-test fixes require further small estimates before sprint selection.
- Conditional program/editor/finance/video scope remains conditional. No payment execution, payroll, automated hiring or unsupported real impact claims were added.
- Root must regenerate descriptions (currently deliberately marked `PENDING REGENERATION BY ROOT`) from structured fields before import. QA4 must verify actual Trello descriptions, exactly one member, stored Scrum Poker estimates, grouping, links and all-list burndown. No product feature is marked complete by this review.
