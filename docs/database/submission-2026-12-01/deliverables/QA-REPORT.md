# Five-round database QA report

December 1, 2026. This second review challenged the first package rather than assuming its earlier passing checks were sufficient. The reviewed candidate now has **67 tables, 408 fields, 125 foreign keys and nine worked normalization families**.

| Round | What was challenged | Resolution and evidence |
|---|---|---|
| 1. Requirements and field rules | Required inquiry choices, target/pillar membership, original versus added scope | Required-child minimums are explicit. Target membership is protected by native composite foreign keys. No new payroll or tax engine was added. See `../review/qa-loop-2-round-1.md`. |
| 2. Normalization | Conditional account-to-person dependency, guest inquiries, source keys and intentional snapshots | Authentication context is a separate relation. The new F09 example shows the dependency and preserves guest rows through a left join. Supporting field/key lineage covers the complete model. See round 2. |
| 3. Adversarial SQL | Edits that could rewrite approved business, worker, gift, consent, media or AI facts; currency mixing; duplicate exports | Reproduced failures with synthetic rollback-only probes, corrected the guards and independently verified intended rejection reasons. See round 3 and `../model/qa-five-rounds/`. |
| 4. Artifact agreement | Workbook, ERD, dictionary and real PostgreSQL catalog disagreement | All physical columns agree in name, type and nullability. Required-child minimums, composite links and partial uniqueness rules are documented. New artifacts replace the stale first versions. See round 4. |
| 5. Final regression and handoff | Fixes causing regressions, concurrent edits, missing reproduction steps and overstated completion | Final regression passed; a remaining membership-deletion defect was caught and replaced with native FKs, then retested. Current files and remaining release gates were reconciled. See round 5. |

## Executed evidence

- **20 baseline and 34 additional database cases passed** on local PostgreSQL 16.15.
- **Two actual concurrent-session checks passed:** approval waited for an allocation edit and rejected an invalid total; a child edit waited for approval and was then rejected.
- **Seven independently executed rejection probes passed** against the final native-FK version. These overlap some author tests and are not added to the 54-case total.
- All **408 physical columns** and **252 primary/unique/foreign-key constraints** matched the live local database catalog.
- **Twelve sample reconstruction comparisons** passed across nine worked families, including authenticated and guest inquiry rows. These examples support, but do not replace, the documented dependency reasoning.
- The workbook passed **1,013 structural register assertions**, saved-file formatting/formula checks and LibreOffice reopen/recalculation. These are artifact checks, not 1,013 business scenarios or a Microsoft Excel run.
- The ERD was rendered and inspected, including changed pages, all 125 relationships, required-child minimums and conditional uniqueness. The combined create/populate SQL and Python read/update demonstration executed successfully.

The temporary local PostgreSQL server was stopped. No AWS resources, cloud database or production records were changed.

## Main design corrections

Approved history now retains its original business/month, worker, donor/recipient, target and export-period attribution. Current display names and archive flags can still change without rewriting past totals. Corrected gifts cannot mix adjustment currencies or fall below recorded refunds. Payroll batches preserve explicit replacement ancestry and cannot silently include one session twice through different revisions.

Submitted inquiry choices and captured evidence links are fixed after their capture transaction. Correcting them creates a new revision. Approved AI payloads and sources, consent grant identity and media object/hash identity cannot silently change under an old approval. Withdrawals still affect public visibility. Business-metric field approval requires complete linked measures; manually sourced reports do not automatically become public AI impact sources.

The SQL README explains the transaction protocol these teaching guards require. This is a reviewed assignment implementation candidate, not a production security certification.

## Later assignment-focused review

A subsequent assignment review improved the workbook explanations without changing the SQL model or adding features. Daniel confirmed that all AI-produced work has been reviewed by a human; the separate disclosure now records that confirmation. See `SUBMISSION-READINESS.md` and `../review/assignment-grader-review.md` for the current submission assessment. The executed database results above remain the earlier, unchanged SQL evidence.

## ERD presentation correction

Daniel rejected the multi-page ERD reference packet. The current `src-erd.pdf` is one complete vector canvas, with matching SVG and 10,000-pixel PNG. Independent coverage/cardinality and visual checks are in `../review/erd-poster-review.md`; all 67 tables, 408 fields and 125 connectors remain. Earlier checks referring to 36 pages describe the superseded layout, not the current PDF.

## Still open before release or final submission

- Daniel and the team must review and adopt the schema, including Drew's ERD reconciliation.
- Integrate actual frontend reads/updates, authenticated permissions, human approvals, delivery, offline sync/conflict handling and consent withdrawal beyond the database view.
- Test the actual deployment target. Local execution was PostgreSQL 16.15; the shared brain separately reports RDS 18.3. Target extension permissions, compatibility, TLS and backup/restore are not established by this local run.
- Confirm client legal ownership, accounting framework/year/currency, recognition and FX policies, restrictions, retention/privacy and payroll-provider acceptance.
- Check the final disclosure against actual team work, upload the assignment files and verify receipts.

The five rounds closed the defects found within this scope. They do not prove that no possible defect remains or replace the open client and deployment checks.
