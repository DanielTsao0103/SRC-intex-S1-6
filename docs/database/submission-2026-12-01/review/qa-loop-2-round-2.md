# Second QA loop — round 2: candidate keys and dependencies

Date: December 1, 2026. Reviewer: independent scrutinizer agent. This round follows the requirements checkpoint and probes dependencies beyond table/field counts.

Rechecked the corrected source catalog, natural-key substitutions, representative decompositions and intentional snapshot semantics. Previous repairs to shared annual-business keys, base-version entry keys and exported employee-reference snapshots remain justified. Currency/role/type codes are actual retained keys, and surrogate IDs are not described as normalization proof.

New defect R2-1: `inquiry` includes both `submitter_account_id` and `submitter_person_id`. The enforced matching rule makes the account determine the person for authenticated submissions, while an account can submit many inquiries. This is a conditional non-key transitive dependency. Nullability for guest submissions does not explain away the redundant authenticated branch. Required resolution: normalize authentication context separately or use an explicit nonredundant submission-authentication fact while preserving guest submissions and the actual human submitter. The decision-maker was asked to resolve it and update lineage rather than silently claim all columns depend only on the inquiry key.

Historical submitted names/organization text, exported payroll references and approved evidence remain intentionally different facts from current master data. Their historical meaning must stay explicit; removing them merely because strings repeat would lose information.

Checkpoint: the first-loop catalog repairs remain valid; conditional identity dependency R2-1 is open for a concrete resolution. No new business feature is requested.

Resolution reinspection: the model now has `inquiry_authentication(inquiry_id, account_id)` with inquiry as its key; `inquiry` retains the actual person and no longer repeats the authenticated account determinant. Guests have no authentication row. Each relation now has its own stated dependency, while cross-table matching remains an integrity rule. This closes R2-1 in the canonical model; round 4 must confirm that all derived artifacts reflect the 67-table model.
