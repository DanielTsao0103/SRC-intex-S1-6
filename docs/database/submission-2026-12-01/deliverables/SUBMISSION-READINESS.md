# What remains before submission

Reviewed December 1, 2026 against the live [INTEX assignment](https://intex.schuetzler.net/projects/intex-f26). This checklist covers the database files and their directly related evidence; it does not grade the entire team's INTEX project.

The independent artifact estimate improved from **89/100 to 94/100** after targeted explanation fixes and the recorded human-review confirmation. These are illustrative reviewer scores, not official instructor weights or a guaranteed grade; the complete IS 402 requirement still needs actual app integration evidence.

## Required files

| Upload | File | What the reviewer should see |
|---|---|---|
| Normalization | `src-normalization.xlsx` | Original, 1NF, 2NF, 3NF and a separate later surrogate-key tab; keys, dependencies, worked changes and complete supporting field lineage. |
| ERD | `src-erd.pdf` | Every field and PostgreSQL type, relationships, cardinality and optionality; all 67 tables and 125 connectors share one canvas. |
| SQL | `src-create-populate.sql` | Creates and populates PostgreSQL; see `SQL-README.md` for the disposable database and extension prerequisites. |
| AI disclosure | `src-ai-disclosure.pdf` | Actual AI assistance and the team's own work. Daniel has confirmed human review of all AI-produced work; no unverified manual testing or integration is claimed. |

The December 1 submission-form audit in the shared PRD records separate Excel, SQL and ERD file uploads. Use the live form's accepted formats at submission; a GitHub URL or this review ZIP is not a substitute for a required file upload. Keep the exact filenames when replacing an existing upload. No files have been submitted by this review.

## Finish these items

1. **Show the real app reading and updating PostgreSQL.** Use a synthetic record in the team's intended application. Open it, change an allowed field, save, reload or start a fresh session, and show the saved value. Record the app route, commit, environment and actual result. The existing Python read/update/rollback demonstration proves SQL access, but not integration of the team's public/admin/field app. Do not claim browser storage or a static mock proves database persistence.
2. **Review the design as a team.** Reconcile this candidate with Drew's work and the schema the app will actually use. A team member should be able to explain one 1NF list split, one partial dependency removed in 2NF, one transitive dependency removed in 3NF, and why a surrogate ID does not remove those dependencies by itself. No additional tables are needed merely to make the submission look more detailed.
3. **Check the final disclosure.** Daniel has confirmed that all AI-produced work has been reviewed by a human; this and his documented business decisions are credited. Add named edits, SQL execution, integration or manual tests only if actually performed. Leave unperformed work unclaimed. The assignment encourages AI; generic prose is improved by accurate explanations, not by hiding assistance.
4. **Upload and verify.** Open the final saved files, place each in its required slot, and verify the filenames and submission state. Keep the confirmation evidence. Check the live deadline and the rest of the team's separate course deliverables.

## What does not need to delay these database files

Do not wait for a payroll engine, international-accounting certification, every possible legal policy, or more speculative model extensions. Those are not requirements of the normalization workbook. Preserve the stated assumptions and client handoff questions. Actual application, security, deployment and offline requirements still matter for the complete project and must be checked in their own deliverables.

The independent grader's criterion-level assessment and limitations are in `../review/assignment-grader-review.md`. Its estimated score is not an instructor grade; no official weighted rubric was available. Automated review does not replace the team's responsibility to understand the submitted design.
