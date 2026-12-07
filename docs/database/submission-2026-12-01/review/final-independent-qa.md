# Independent artifact QA

This file records the first QA loop. The later requested five-round review found and fixed additional issues; its final controlling outcome is `qa-loop-2-round-5.md` with 67 tables, 408 columns and 125 relationships. Counts and hashes below describe the earlier checkpoint and are retained as history.

Status: PASS for the inspected assignment artifact package, with the application/client limitations stated below. Entries record checks actually performed, not planned results. This is automated independent-agent QA, not instructor, client or human team acceptance.

## Requirements and scope

PASS for source traceability and bounded scope. The complete original brief, full PRD reading copy and latest decision record were inspected. `requirements-and-scrutiny.md` records exact deliverables, file-upload correction, baseline differences and unresolved client facts. Core normalization evidence is distinct from live app integration and accounting compliance.

## Corrected model

The 66-table draft structurally fixes the first review's missing story consent, content/media/source references, pillar/business donation allocations, work operation UUID and bounded payroll handoff. Per-parent note/override/allocation sequences replace invented surrogate-only pre-normalization keys. These checks do not yet establish that every lifecycle constraint is executable.

The subsequent all-table source-stage catalog review found that mechanically expanding composite references can reintroduce partial dependencies or nonminimal keys: payroll export mapping components depend on different subsets of the item key; annual monthly inputs repeat the constrained business component; base field-revision references repeat their same-entry component. These require explicit minimal keys and shared-component handling before the register is described as fully normalized.

Reinspection of the corrected catalog resolves those findings: the base version shares its own entry key; annual issue-month uses a single business/period/issue/month key with pinned version as a dependent fact; payroll items store a historical exported employee reference rather than duplicate live mapping-key components. Code lookup keys are retained and account uses its authentication subject in the source-key catalog. The identified logical defects are closed; the rebuilt workbook must reflect this version.

## ERD

PASS for the final inspected 66-table / 407-column / 120-FK version. Independently recomputed all 120 relationship minimum/maximum cardinalities from required/nullable FK columns and unique keys; zero disagreements with the exported relationship register. The coverage manifest's schema hash matched `f3d2be72830417a48862f035f54c5e878265c9a91d9c8c738a3009c70d894d8c`. Visually inspected full pages 24 and 30, including the final changed page 30: complete readable field/type/key lists, reference stubs, uniqueness and cardinality statements with no observed clipping. The separate ERD author review covers the full page inventory.

## Workbook

The initial saved file was read with the bundled typed openpyxl reader without modification. All nine intended tabs were present. All six formula cells had correct saved results: 60 / Matches, 120 / Reject, 100 / Matches. No error-type cells were found. This is saved-file evidence, not a claim of native Excel recalculation.

Visually inspected 1NF top, 3NF middle, Decisions top and Checks top. Main worked examples were readable; the Checks preview clipped merged B:I notes because its render range ended at H. The author corrected the render boundary to J. The author also widened decision detail presentation. Final corrected previews and catalog rebuild remain to be reinspected.

Final workbook reinspection: PASS for the inspected content/layout scope. Corrected Checks and Decisions previews are clear, and the rebuilt saved file contains the corrected payroll snapshot catalog rather than the rejected mapping-key expansion. All nine tabs and six correctly cached formulas remain; no error cells were found. The author records full-sheet rendering/style/formula/worksheet-order checks separately. Native Excel behavior is not claimed.

Reviewed the saved checker outputs: style checks cover nine sheets and 8,118 cells, formula checks pass, and worksheet-order/error-cache checks pass. The recorded LibreOffice headless reopen/recalculation retained all nine tabs, produced no error cells and reproduced all three reconciliation results. This strengthens compatibility evidence but is not a Microsoft Excel run.

Reviewed the sample-reconstruction check: it checks key uniqueness and reconnects all relevant 3NF sample relations using shared attributes, retaining the association tables. Its reported scope correctly limits results to supplied synthetic rows. This does not replace functional-dependency proof for all possible records.

## SQL

Draft SQL review found concrete lifecycle defects and sent them directly to the author: a child UPDATE could move out of a reviewed parent because only the new parent was checked; child/review checks lacked a common locking discipline; annual inputs could be appended after issuance; payroll items could be changed after handoff; the public-content view could expose multiple published versions of one page and allow a story with no consent rows. The author must correct these and run targeted rejection cases before these controls receive a pass.

The revised SQL was re-read: both old and new child parents are checked under locks, review takes the same parent lock, annual inputs are limited to their issuing transaction, and the public view checks the latest page publication and requires story consent. The transaction-scoped annual-input design must be documented and exercised. Gift gross-receipt facts also need to be clearly distinguished from net totals after refunds/disputes. Executed test evidence remains pending at this checkpoint.

The first actual PostgreSQL transcript now shows successful creation/seeding and 19 passing checks. Read both the transcript and test statements. Tests include uniqueness, interval overlap, reviewed child mutation, required approval data, identity matching, offline operation uniqueness, payroll rejection, refund currency/cap, correct split totals and consent withdrawal. `gift_available_balance` now explicitly adjusts gross/fees for refund/dispute events and identifies needed reallocation. These are bounded local tests, not concurrent stress tests or a production permission audit.

Two narrow issues were returned for correction before final SQL acceptance: the reporting query must group by year and recognition basis rather than merge all retained years; the frozen-annual-input test should assert the intended rejection reason, since its attempted source revision is also otherwise invalid. The root also requested an explicit rejection of a new unreviewed 60+60 split against a 60-minute log.

Final SQL reinspection: PASS for the bounded local test scope. The query now separates year, currency and recognition basis. The frozen-input test checks the specific immutable-input error message. The final transcript records **20 PASS** results, including rejection of 60+60 allocation minutes against a new 60-minute log, followed by successful approval after correction to 40+20. All identified blocking findings in this review have been addressed. No parallel-session concurrency stress test, exhaustive privilege test or real payment-provider reconciliation was executed by this review.

## README and disclosure

PASS for reviewed prose: synthetic records are disclosed; original requirements versus confirmed additions versus provisional policies are distinguished; real application integration and team review remain open; automated reviewers are not described as humans; required AI disclosure is separate and truthful. Final script names and executed evidence must be synchronized once generated.

## Separate completion boundaries

No claim is made that the team application connects to this schema, client facts have been verified, payroll imports have been accepted, accounting compliance is certified, files have been submitted, or the Product Owner/instructor has accepted them.
