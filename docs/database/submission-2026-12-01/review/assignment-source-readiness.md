# Assignment-source and submission-readiness audit

The three database artifacts are prepared and have substantial local validation, but the complete IS 402 requirement is not yet evidenced because the team application has not demonstrated real database reads and updates. A local Python/psql demonstration proves a real database interaction; it does not prove integration into the submitted SR&C web application. This distinction remains the main course-readiness gap.

## Sources and authority

Read the complete live public assignment article from the parent-fetched `assignment-live.html`, preserving its text and outgoing links in `assignment-live-article.txt`. The complete article matches the earlier official brief snapshot token-for-token after ignoring whitespace and table separator formatting; see `assignment-source-comparison.json`. No substantive course-requirement drift was found. Source: [official Fall 2026 INTEX brief](https://intex.schuetzler.net/projects/intex-f26).

Read the complete 2,467-line `qa-loop2-sources/docs/prd-readable.md`, project AGENTS/README/start instructions, relevant second-brain database/editor/reporting/current-implementation sections, recorded normalization decisions, and latest database/AWS work-log checkpoints. The PRD explicitly labels itself planning guidance derived from authoritative HTML; its proposed architecture, priorities and team additions are not additional instructor rules. The preserved second brain is historical planning context, superseded where dated decisions explicitly say so.

The authenticated submission-page audit at `source-main/docs/research/course-source-audit-2026-12-01.md` was read as historical evidence from December 1, approximately 18:33 UTC. It confirms the actual upload slot names and explains their earlier URL/file correction. This audit did not sign in to the current submission page, inspect private rubric updates or verify new submission receipts. No AWS account access occurred.

## Exact database deliverables and evidence

| Official IS 402 requirement | Evidence available | Remaining grading risk |
|---|---|---|
| Determine stored data from description, client information and questions | Recorded decisions, requirement crosswalk, preserved Drew PR13 crosswalk and scoped assumptions | Team should review/adopt the candidate and be able to explain decisions; client policy unknowns must stay labeled |
| Normalize to 3NF, documenting every step in Excel, one step per tab | Separate Original/1NF/2NF/3NF/Surrogate stages, nine worked families and complete table mapping | Table-specific dependency explanations and student walkthrough remain important; table count alone is not normalization proof |
| Add appropriate surrogate keys on a separate tab after normalization | Separate surrogate map retains source/candidate uniqueness | Source references are constructed capture-contract identifiers, not naturally occurring identifiers or supplied client data |
| ERD with every field/type, relationships, cardinality and optionality | Editable/source diagram plus PDF; 67 tables, 408 fields, 125 FKs; cross-artifact checking | Verify final published file versions match after prose corrections; one readable PDF is easier to grade than raw diagram source alone |
| SQL creates and populates PostgreSQL | Single upload `src-create-populate.sql`, 112 synthetic rows, execution logs, 20 baseline plus 34 added checks, two bounded concurrency cases | Local PostgreSQL 16.15 execution does not prove RDS PostgreSQL 18.3 compatibility or installed schema |
| App reads and updates database as necessary | Actual local Python/psql read/update/reread demonstration with rollback | **Open:** real submitted web-app route/action, persisted SQL data, refresh/reread and deployed proof using the agreed schema |

The historical authenticated audit identifies three distinct **file upload** slots: **IS 402 Normalization Excel File**, **IS 402 SQL Script**, and **IS 402 ERD**, due Thursday December 3 at 11:59 PM MST. Do not submit only a GitHub link where a file is required. The finished-website item is a separate URL slot. Historical upload replacement instruction says use the same filename. These mechanics should be rechecked on the current signed-in form before submission.

## Weights and grade interpretation

The live public brief supplies requirements, not point weights for the workbook, ERD, SQL or integration. The historical authenticated rubric page said no rubrics had been shared. The only numeric extra-credit weight stated in the public brief is one point for functioning foundational VPC CloudFormation. An internal 30-point normalization or 100-point readiness rubric would therefore be an advisor-created assessment, not an instructor rubric or predicted course grade. Do not present a percentage as an earned or guaranteed grade without a published grading source.

## Current integration evidence, without AWS access

The fresh shared-brain checkpoint records Seth's user-operated admin connection to database `intex` as `intex_admin` with `pg_stat_ssl=true`. A later entry at December 1 23:47:40 UTC records entering an app-role password twice and returning to the prompt; it explicitly leaves fresh app login/SSL, effective privileges, schema grants and Beanstalk integration open. Admin SQL access, a password-setting step and network reachability are different evidence from the web application executing queries.

The current README still calls the frontend session-only and the HTTP adapters prepared but unconnected. The earlier source snapshot independently supports that description: `prototype/src/data/http.ts` calls itself future API transport, and `contentApi.ts` says it is not selected by the demo. This is corroborating earlier code evidence, not a claim that every current remote source file was inspected. No current live end-to-end web-app database evidence was found in the reviewed fresh status/work-log material.

The smallest convincing integration proof is an authorized app action that reads existing data, saves a valid change through the real backend, reloads/reopens and reads the persisted change, with matching SQL evidence and the exact app/schema version recorded. Exercise at least one invalid write and unauthorized route as part of the real implementation. A static GitHub Pages demo does not establish the required Beanstalk/RDS integration.

## Database package versus whole INTEX

The database package does not itself complete IS 401 daily FigJam PNGs/matrix/Trello time and burndown evidence; IS 403 real staff login, meaningful metric, cookies and external API; or IS 404 Beanstalk, custom DNS/HTTPS, non-overlapping VPC, multi-AZ-capable configuration, RDS/Aurora, Secrets Manager, merged feature PR and infrastructure PDF. These are separate fixed course requirements, not grounds to reject a normalization model merely because unrelated artifacts are still being built.

The original client wishlist also includes offline photo sync, ten airplane-mode entries, review-driven public results, role/MFA behavior, consent withdrawal, human-reviewed AI and at least 30 realistic inquiry evaluations, authenticated email, backup/restore and unaided staff handoff. The brief permits reasoned changes to client solutions, so explicit scoped alternatives can be defended; hidden omissions cannot. Payroll calculation, full accounting replacement, guaranteed tax compliance and a full visual-layout platform are not original IS 402 requirements. The bounded payroll handoff and donations/time additions should stay labeled as team-confirmed extensions.

## Before claiming ready to turn in

1. Finish the targeted explanatory prose improvements and rebuild the final workbook/ERD package consistently; do not silently substitute old artifacts.
2. Have Daniel/team explain the worked dependencies, source-key assumptions, guest-account split, many-to-many reporting grain, original-currency handling and revision/approval rules.
3. Preserve the separate AI disclosure. Daniel now confirms that all AI-produced work received human review; record that attestation without inventing who performed a particular test or claiming web-app integration. The assignment explicitly requires disclosure and encourages AI use.
4. Treat real web-app database integration as open until the actual app evidence exists, and verify target PostgreSQL compatibility through the authorized deployment owner.
5. Upload the three files into the current correct slots, inspect them after upload and retain receipts. An open PR and local ZIP are not proof of submission or team acceptance.

No new schema, cloud change, course upload, human approval or compliance certification is claimed by this audit.
