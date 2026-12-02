# Assignment-first ERD recommendation

Daniel requested a quick reassessment of whether the 67-table candidate is practical to build now. This is an assistant recommendation for review, not approval to remove features or a tested replacement schema.

## Assessment

Yes, parts of the design are overbuilt for the immediate assignment. The previous response concentrated too much on cleaner lines and only a five-table payroll deferral. That did not sufficiently address implementation scope. The diagram is difficult because it combines core workflows, later additions and elaborate historical/export machinery on one canvas, not because 90 pages have not been built. Forms, actions and reports define stored facts; many pages can reuse the same tables. We can design from the documented inquiry/field forms now, then verify the first working end-to-end flows.

The original IS 402 requirement is appropriate data, documented normalization through 3NF, a matching complete ERD/SQL, and app reads/updates. A high table count is not an objective. Original client wishlist workflows and subsequent team decisions have different authority; scope reductions below must be recorded explicitly, not silently described as preserving every previous decision.

## Concrete proposed changes

| Change | Current tables affected | Net reduction | Condition or tradeoff |
|---|---|---:|---|
| Defer payroll handoff | employee_profile, payroll_provider, payroll_mapping, payroll_export_batch, payroll_export_item | 5 | Postpone the previously confirmed employee classification/export module. Keep paid/volunteer work distinctions and monthly business employee/hour metrics. No pay calculations or payment execution. |
| Generate annual summaries from approved monthly reports | annual_issue, annual_issue_month | 2 | Retain monthly records and correct headcount aggregation. Explicitly defer frozen issued-report membership/correction tracking; ordinary live annual summaries are not immutable historical issuances. Existing accountability documents can still be uploaded. |
| Store one review outcome on each submitted revision | field_review, report_review, donation_review, work_review | 4 | Move decision, reviewed_by, reviewed_at and reason onto the respective revision. Once decided, lock the outcome; resubmission/correction requires a new revision. Preserve exact-version approval and audit. This intentionally replaces multiple review events per revision with a simpler lifecycle. Validate real dependencies and authorization/immutability in revised SQL. |
| Use a shared immutable file-asset model for photos and documents | document, document_version consolidated into existing media_asset | 2 | Add needed title, file-kind and access metadata. A correction creates a new asset; report_evidence still pins the exact asset. Consent remains required for applicable photos/stories. Explicitly defer a separate logical-document/version browsing subsystem; never overwrite referenced file bytes. Update every incoming document-version FK and relevant checks. |
| Store one business-project participation episode per association row | participation_period consolidated into business_project | 1 | business_project carries start/end dates; repeated pairs use distinct episode IDs. Replace pair-only uniqueness with appropriate episode uniqueness and enforce non-overlap. Preserve leave/rejoin history and deduplicate business-month reports when joining episodes. Confirm no feature needs an enduring relationship independent of episodes. |
| Defer currency conversion; display original currencies | exchange_rate | 1 | Preserve currency on every amount and separate currencies in totals. Explicitly postpone Daniel's display-toggle addition; do not invent rates or mix totals. |

These six proposals account for 15 fewer tables: a **52-table candidate**, not a verified minimum or an implemented migration. The count is an inventory calculation only. This narrower, behavior-driven proposal supersedes the previous assistant recommendation to preserve all 67 tables as the preferred implementation direction; the current tested artifact remains intact until the replacement is built and checked. Removing only payroll would not sufficiently address the broader concern.

## Keep even if the diagram remains moderately large

- People, optional accounts, organizations and affiliations; staff permissions remain distinct from donor/public roles.
- Inquiry data, staff notes/status/ownership, additional contacts and independent pillar/support selections.
- Projects, businesses, pillars and their genuine many-to-many associations.
- Offline retry IDs, conflict/version handling, exact-version approvals, per-person consent and withdrawal.
- Content revisions/publication, approved source links, and authenticated server permissions.
- Actual gifts and work records, correction versions and split allocations for the confirmed addition; refund adjustments must still affect reported gift balances.
- Monthly business reports with period/currency, missing-versus-zero distinctions and no multiplied revenue/headcounts.
- Reliable email processing, audit and the AI history needed by whichever AI workflows are actually retained.

## Build sequence

First connect inquiry submission -> stored inquiry -> staff follow-up; field entry -> sync/review -> approved public metric; and content edit -> draft -> publish. Then integrate the consciously retained donation/work/monthly-report flows. Test one complete path early. No need to finish every page before agreeing the database, and no need to speculate about extra future pages. Link each remaining table to a named stored fact and concrete create/read/update/report operation. Small lookup and association tables are usually cheap; transactional lifecycle rules are the larger source of implementation burden.

Before adopting a reduced ERD, update the canonical model, workbook normalization/dependencies, SQL/seeds, API contracts and meaningful regression cases together. The 12-table reading overview is not a substitute for this work. No actual schema or app change is made by this recommendation.

## Sources and status

- Current shared main at 89b34e332f896a97c224e72d7e37cb444ff85f8e, confirmed unchanged at this review; current context and full PRD were read earlier in this chat.
- Saved original course brief IS 402 lines 194-195, re-read this turn; PRD sections 5/7 and the confirmed normalization discussion.
- Actual 67-table canonical schema and previous complexity review re-read this turn. No database tests rerun; no frontend-to-database integration or client acceptance claimed.
- This records recommendations, not Daniel's acceptance of these six scope/lifecycle tradeoffs.
- Trello remains unsynced due to the previous automatic approval-review block on private-card access. No retry or card change was attempted.

## Superseding persona review - 2026-12-02T01:36:37Z

The assistant withdraws the 52-table target and blanket cut recommendation after examining persona and operational use cases. See [persona/data scrutiny](persona-data-review.md) for the current conditional recommendations. This earlier proposal is retained as history; no reduced schema was implemented or accepted.
