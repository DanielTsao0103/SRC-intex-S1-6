# Assignment artifact readability review

**Presentation superseded:** Daniel subsequently rejected the multi-page ERD. The current deliverable is the one-page connected diagram reviewed in `erd-poster-review.md`; this earlier assessment does not establish acceptance of the old layout.

Reviewed December 1, 2026. This review concerns the saved workbook and PDFs, not an official instructor grade. Baseline files and rendered workbook regions are preserved in `pre-readability/` before targeted edits.

## Excel: demonstrated work and remaining clarity

The nine worked families show actual transformations, not merely table names labeled with normal forms. F02 carries the same business months through document expansion, separation of report totals, and removal of the currency-label dependency. F01 keeps independent interest lists separate; F09 explicitly handles guest rows and conditional account identity. Supporting relations that are already assumed atomic are labeled as such. The assignment does not require an artificial split at every stage.

Concrete baseline findings:

- **Original B28:** its statement that wide sales sum to 3200 is misplaced. The adjacent Original records total 2200; 3200 applies to the expanded document rows on 1NF. Correct the sentence to name that stage.
- **1NF B6, 2NF B6, 3NF B6:** the long account-provenance appendix repeats at every F01 stage even though F09 demonstrates that dependency. Replace it with each stage's specific operation, with short F09 references where helpful.
- **Original B7 and Read me B18:** early identifiers are constructed modeling assumptions. Say so directly rather than implying existing client capture forms supplied them. The workbook's complete register is self-contained; its introduction should not require opening `stage_catalog.json`.
- **3NF supporting register, e.g. pillar B397 and support-type B406 in the baseline:** repeated generic rationale asserts that no non-key dependency exists but does not identify the table's actual determinant. Table-specific rationale is warranted. This is a weakness in explanatory evidence, not evidence that all those tables violate 3NF.
- The complete registers repeat across four stage tabs. This is transparent and useful for field coverage, but their length should not be mistaken for four separate demonstrated decompositions of every supporting table. Retain that limitation honestly.

Rendered baseline regions on Original, 1NF, 2NF, 3NF and Field dictionary are legible, with wrapped text and no observed clipping. Selected field meanings merely restate field names (for example employee headcount and actual minutes); richer definitions would improve developer handoff, but the actual month-end and no-double-counting rules are documented elsewhere in the workbook.

## ERD PDF: requirement coverage and usability

The actual 36-page ERD contains every canonical field and type, local relationship arrows, target-page links, and an exact cardinality/optionality register. Composite membership relationships, optional XOR targets, and the three required child collections are explained. It meets the literal assignment ERD requirement; the brief does not require crow's-foot notation or a single connected poster.

The navigable local diagrams are clearer than one illegible 67-table poster. A small connected domain overview would still improve orientation, and A3 pages should be read at actual size or zoom rather than reduced to Letter. Those are modest usability improvements, not missing relationship evidence. No substantive PDF omission or clipping was found in this pass. The baseline disclosure was readable and retained an unrecorded-human-review limitation. Daniel subsequently confirmed human review; the final disclosure now records that confirmation without inventing named reviewers or manual integration tests.

## Assessment boundary

The main deductions concern repeated, weakly specific rationale and the misplaced F02 arithmetic explanation. They do not justify calling the workbook an empty generated catalog. Natural, specific prose and traceable transformations improve the work; no AI detector outcome or concealment claim is made. The required AI disclosure stays intact. Actual team application read/update integration and final human review remain separate completion requirements.

## Targeted changes and saved-file verification

Completed: concise stage-specific F01 explanations, corrected Original B28 arithmetic context, explicit source-reference assumptions, 37 table-specific rationale/precision edits and six clarified field meanings. Nine worksheet tabs, numerical cells and six formulas remain unchanged. All 1,013 model/register checks, 12 sample reconstruction cases, saved style/formula/order checks and LibreOffice reopen/recalculation passed.

Inspected fresh rendered F01 stages, Original source assumptions and corrected F02, lookup rationales, longest account/organization/affiliation/session rationales and expanded report field meanings. No clipping was found. The regenerated 36-page ERD has identical extracted text and identical rendered pixels on every page compared with the previously visually reviewed version. The updated one-page human-review disclosure was rendered and fully inspected. Final hashes are in `readability-final-checks.json`. Baseline evidence remains preserved; these changes do not establish actual application integration.
