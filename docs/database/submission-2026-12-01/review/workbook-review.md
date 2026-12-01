# Workbook verification

Reviewed December 1, 2026.

The workbook contains Read me, Original, 1NF, 2NF, 3NF, Surrogate keys, Field dictionary, Decisions and Checks, in that order. Eight worked families include concrete rows, candidate keys, dependencies, anomaly explanations and decompositions. The accompanying register covers all 66 physical relations using pre-surrogate attributes and keys, including supporting relations that need no artificial split.

## Checks performed

- Reconstructed all nine wide 1NF sample relations from their relevant 3NF tables, retaining association tables and explicit role aliases. All sample rows and keys reconciled. This is sample evidence, not a universal proof based only on data.
- Rendered all nine worksheets and additional middle sections of the longer worksheets. Reviewed the rendered regions for wrapped text, clipping and key readability. Fixed a clipped Checks preview range and widened the decision descriptions.
- Saved-file style checker passed for typography, title borders, gutters, alignment and print setup. Formula and worksheet-order/error-cache checkers passed.
- Independent reviewer inspected the saved workbook and corrected previews. All six cached formula cells had the intended results, with no error cells.
- LibreOffice opened and recalculated a separate copy of the final workbook. All nine sheets remained present, no error cells appeared, and the three reconciliation results remained 60/Matches, 120/Reject and 100/Matches. Microsoft Excel itself was not used for this check.

Print settings use A3 landscape, one page wide with unrestricted height. The workbook is primarily an editable Excel deliverable; the long complete-field appendices should not be shrunk to one page. The PDF ERD is the separately prepared printable diagram.

## Review corrections

The review caught redundant key components in annual report inputs and base field-revision references. These now share their constrained parent key components rather than repeat them. Payroll export items preserve the actual exported employee reference as a historical instruction snapshot, rather than carrying a derivable current mapping reference and its partial dependencies. The full model documents the distinction between historical snapshots and mutable current profile data.

## Evidence

- `sample-reconstruction.json`
- `workbook-tool-checks.json`
- `workbook-reopen.json`
- `workbook-layout.json`
- `final-independent-qa.md`

The workbook is a reviewed assignment candidate. Team acceptance, actual application integration, client accounting facts and course submission remain separate.
