# SR&C database assignment package

Prepared for team review on December 1, 2026. All sample records are synthetic.

Start with [SUBMISSION-READINESS.md](SUBMISSION-READINESS.md) for the remaining submission steps and the distinction between file readiness and actual application integration.

## What to turn in

- `src-normalization.xlsx`: original records, 1NF, 2NF, 3NF, and a separate surrogate-key stage; supporting dictionary and decision notes.
- `src-erd.pdf`: one-page complete ERD with every table and connector, PostgreSQL types, keys and crow's-foot cardinality/optionality. `src-erd.png` is the 10,000-pixel image; `src-erd.svg` is the zoomable vector image. See `ERD-GUIDE.md`; editable sources also include DOT, Mermaid and DBML.
- `src-create-populate.sql`: one upload-friendly PostgreSQL create/populate file. The separate numbered scripts, report queries and rejection tests are also included; follow `SQL-README.md` for execution.
- `src-ai-disclosure.pdf`: separate disclosure required by the original course brief, with editable `ai-disclosure.md`. Daniel has confirmed human review of AI-produced work; add further specific edits or integration work only if actually performed.

The repository's December 1 assignment-source audit records file uploads for Excel, SQL and ERD. A repository link alone is not a replacement for those files. Check the live submission page when submitting; this package has not been submitted.

## Verification completed

The workbook passed saved-file checks and a separate LibreOffice reopen/recalculation. All nine worked families reconstruct their source examples, including a left join that preserves guest inquiries. The single-page connected ERD covers 67 tables, 408 fields and 125 foreign-key relationships, with structural and visual review. PostgreSQL created and populated the model with 112 synthetic rows; 20 baseline and 34 additional integrity/reporting cases passed, plus two actual concurrent-session checks. A small Python demonstration read, updated and reread a record in actual PostgreSQL, then rolled back its test edit.

Independent automated review found and corrected actual key, history, reporting and SQL integrity problems. Detailed evidence and remaining limits are included under `../review/`. These results do not imply production load/security testing or completion of the team's application.

The second five-round review is summarized in [QA-REPORT.md](QA-REPORT.md), with the individual round records under `../review/`. The later [assignment grading review](../review/assignment-grader-review.md) checks the actual course requirements and explains the targeted prose improvements; its score is an advisor estimate, not an instructor grade. Use the current package in place of earlier copies.

## Read the evidence in this order

1. Start at **Read me** in the workbook. Follow each worked family across Original, 1NF, 2NF and 3NF before reading Surrogate keys.
2. Compare the final table and field names to the ERD and SQL. The same canonical model generates all three.
3. Read the independent review and actual local test results. A planned test is not a passing test.
4. Review the scope and decision notes. Original assignment requirements, confirmed team choices, delegated engineering decisions and client confirmations have different authority.

## What is still needed for the complete assignment

- Team review and acceptance of the candidate schema, including coordination with Drew's existing ERD work.
- Connect the real team application to PostgreSQL and demonstrate the required reads and updates. A small local database demonstration is useful evidence but does not replace application integration.
- Complete the separate application requirements and their evidence: role permissions, approval flows, offline sync/conflicts, consent withdrawal, public results, accessibility, security, deployment and backup/restore.
- Check the disclosure against the final submitted version, add any further actual team contributions, upload the required files and verify submission receipts.

## Scope and handoff limits

The package models the core application and the user's confirmed reporting, donations, time and history decisions. It does not calculate payroll, process payments or certify compliance with accounting standards. Payroll handoff stores approved time and provider references; the client must select a provider and validate its accepted format.

January–December is a provisional reporting year. Legal entity details, ownership/control, reporting basis/framework/currency, funding restrictions and retention/privacy rules still need client or qualified professional confirmation. Do not invent these answers to make the workbook look complete.

The wider tax, noncash donation, benefit valuation, volunteer expense and legal acknowledgment proposals remain a future extension unless explicitly accepted. Optional university application scoring and milestone funding remain deferred under the team's documented release tradeoff.

## Provenance

- Original course brief: `docs/sources/2026-12-01/brief.txt`, especially lines 194–195 and 270–272.
- Confirmed decisions: `docs/database/normalization-discussion.md`.
- Main source snapshot: `11db0983280ebcf0a8f0efdcaa64013cd998d425`.
- Drew's PR13 candidate: `235f3d8cf88a661fc74dc3ba77cb1cab3fb20468`.
- Review source: `review/requirements-and-scrutiny.md` in the working artifact folder.

The complete PR13 table mapping is in `../model/pr13-crosswalk.md`; canonical model and worked source records are in `../model/`. The existing client compliance handoff remains at [the shared repository](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/main/docs/handoffs/client-financial-reporting-compliance.md).

Earlier discussion notes saying no workbook or SQL existed describe earlier checkpoints. Artifact creation does not retroactively imply that those earlier plans were implemented or approved.
