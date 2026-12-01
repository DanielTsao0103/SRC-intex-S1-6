# Second QA loop — round 1: requirements and provenance

Date: December 1, 2026. Reviewer: independent scrutinizer agent. Previous PASS was a bounded checkpoint and is not treated as evidence that no further defects exist.

Rechecked the final package README, source brief field contract, recorded decisions and model coverage. The original Excel/ERD/PostgreSQL/app requirements remain accurately distinguished; file uploads, synthetic examples, AI disclosure, external payroll boundary and pending real application integration are correctly stated. The full core is represented rather than reduced to one reporting exercise.

New defect R1-1: field and work allocations store a target plus a pillar, but simple independent FKs allow a pillar the target does not belong to. Example: a project linked only to Education can receive a Job Creation field entry or work allocation. The earlier candidate explicitly requires membership. Required fix: enforce target/pillar membership, including deletion of an in-use membership, or formally narrow that rule with justified source attribution. This is data integrity within scope, not a new feature.

New defect R1-2 (coordinated with ERD reviewer): the original inquiry requires at least one pillar and support selection. Current initial-insert validation does not prevent deleting the last selection later, and the ERD states unconditional zero-many. Required fix: preserve minimum-one at committed submitted-revision state and show that semantic minimum or an explicit lifecycle condition. The diagram's FK-only optionality is not the whole business rule.

Release gates, not fabricated client facts: legal entity/ownership, financial framework/currency/year, actual provider integration, complete deployed app behavior and team review remain open. Do not invent facts to close those gates.

Checkpoint: requirements traceability is sound; R1-1 and R1-2 returned to the decision-maker for correction and executable regression evidence.

Closure: R1-2 now has frozen submitted choices, a deferred minimum-one validation and explicit ERD minimum-one relationships. An independent delete-all-pillars probe rejected. R1-1 needed a second correction: insertion checks alone allowed deleting the used `(project 1, JOB)` membership, leaving one invalid work allocation. That genuine rollback counterexample is in `loop2-pillar-before-fix.txt`. The final implementation locks the same parent for assignments and membership edits and rejects used membership deletion/reclassification. The final independent delete probe rejected with the intended message. Both findings are closed for the inspected controls.
