# AI use disclosure — database artifacts

Draft for team review, December 1, 2026.

The original INTEX course brief permits AI assistance and requires disclosure of how it was used and what the team did. This disclosure is separate from the technical artifacts.

## Assistance used

OpenAI Codex helped review the assignment and repository, organize the user's business rules, propose a relational model, generate the normalization workbook and ERD, write PostgreSQL scripts and synthetic sample data, and run local checks. Separate Codex agents reviewed requirements, challenged the design, resolved engineering gaps and checked the ERD. Those agents are automated reviewers, not independent human reviewers or client approval.

The workbook's sample records are synthetic reconstructions of documented forms and decisions. They are not real client records. Automated test results describe only the cases actually executed and the local environment recorded in the test evidence.

## Human decisions supported by the conversation

Daniel supplied the priorities and business rules: simple forms and minimal repeated entry; independent inquiry selections; profile and inquiry edits; staff-reviewed corrections to verified donations and approved hours; donation and time allocations without double counting; separate paid and volunteer time; bounded payroll handoff; monthly and annual reporting; retained history, archive behavior and versioned evidence. Daniel directed the agents to resolve routine design gaps and report decisions while keeping unknown client facts open.

The package also uses Drew's earlier candidate ERD and documented scope answers, identified by commit in the README. It does not claim Drew reviewed this new package.

## Complete before submission

Each team member should add only work they actually performed: workbook review or edits, schema changes, SQL execution, application integration, manual testing and final acceptance. Do not describe generated material as wholly handwritten or claim manual review, client sign-off or production testing that has not happened.

Team's additional human review and work: **not yet recorded in this draft**.
