# Independent backlog QA — pass 2 of 4

Reviewer: independent Codex agent `backlog_qa_2`, November 30, 2026 (America/Denver). Fixed source snapshot `7b929e4`; no remote polling, prototype building, Trello editing or application test was performed in this pass.

## Findings and corrections

1. **Financial persistence was being mistaken for a usable staff workflow.** PBI-104/105 are now explicitly bounded migration/constraint artifacts. Added PBI-165 protected financial-record/import APIs, PBI-166 receipt/transfer staff forms, PBI-167 allocation/expense/evidence forms, PBI-168 admin unit-cost approval UI, and PBI-169 dated forecast/workforce input maintenance. These preserve existing requested record/import/approval capability; they do not add bank/payment execution. Conditional status remains explicit.
2. **University cards still bundled schema and workflow.** Added separately estimated PBI-170 university application/rubric schema and PBI-171 milestone/report/release schema. PBI-075/076 now depend on those artifacts and cover mutations/review behavior. Integrity/concurrency/audit prerequisites are explicit.
3. **Forecasts had results but no maintained inputs.** PBI-169 captures dated scenarios, wages/FTE, commitments, currency, restrictions and source evidence through a shared staff form/API; PBI-109/149/150 depend on it. Actual receipts remain separate from projections.
4. **Mentorship intake could silently change the original inquiry enum.** PBI-101 now requires an explicit mentorship subtype/extension that preserves the six original inquiry types and conditional fields.
5. **Estimate explanations merely repeated titles and durations.** Replaced them with scope/component/prerequisite/uncertainty explanations: one bounded page or form increment, data artifact, service mutation, provider/configuration step, or test/evidence session. Provider reuse and shared scaffolding are assumptions, not assertions of existing implementation. No estimate was altered to manufacture workload equality.
6. **Privacy and conditional provenance were retained.** Financial stories now identify authorized finance staff rather than implying a donor can maintain the private ledger. All added finance/editor/university scope remains conditional or decision-based. Traceability records planned coverage, not completion.

## Verification and current result

- **171 backlog items**, all final size **1, 2, 3 or 5**, with the exact **15, 30, 60 or 90 minute** mapping. No final 8 or >8 item.
- Estimated hours: **Ivy 46.75**, **Seth 46.75**, **Daniel 46.50**, **Drew 46.75**. Difference **0.25 hour**. Support documentation, review and bounded configuration work was redistributed while primary frontend/SM, AWS and database/backend lanes remain visible.
- Dependency references resolve and the graph has no cycles across all 171 IDs.
- All **402 distinct inventory IDs** remain mapped; new PBIs were added to relevant D2I, DASH, FUNDM and UNI rows. Owners match current assignments.
- Source comparison includes the preserved full PRD/readable requirements, original brief context, second-brain financial/editor distinctions, the 402-item inventory and actual PR #3 discussion note. Nothing claims hidden rubric access or historical sizing-PDF comparison.

## Follow-up for root and remaining QA passes

Structured JSON fields are canonical after this pass. The `description` field intentionally says `PENDING REGENERATION BY ROOT` so stale descriptions cannot be accidentally imported. Root must regenerate descriptions while preserving `story`, `underlying_problem`, `origin` and `requirement_ids`, then verify Trello parity.

The complete inventory is approximately **186.75 estimated hours**, including conditional additions and one occurrence of recurring process work. It is not a four-person weekly capacity commitment; review/integration reserve and missing access can increase effort. If a chosen adapter/scaffold does not exist or a card cannot fit 90 minutes, split/re-estimate before sprint selection. This pass does not certify unfamiliar implementation can always fit the estimate.

The user requested no lost detail and manual sprint selection. Keep categories contiguous, keep optional status visible on the board, and do not convert backlog creation into Done/Accepted product work. Later QA must inspect actual Trello descriptions, one actual assignee, Scrum Poker numeric fields, and chart scope/history after import.
