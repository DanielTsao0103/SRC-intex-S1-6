# Workbook verification

Reviewed December 1, 2026.

The workbook contains Read me, Original, 1NF, 2NF, 3NF, Surrogate keys, Field dictionary, Decisions and Checks, in that order. Nine worked families include concrete rows, candidate keys, dependencies, anomaly explanations and decompositions. The accompanying register covers all 67 physical relations using pre-surrogate attributes and keys, including supporting relations that need no artificial split.

## Checks performed

- Reconstructed all nine worked families from their 3NF tables: twelve sample comparisons, retaining association tables, explicit role aliases and guest rows through an optional left join. All sample rows and keys reconciled. This is sample evidence, not a universal proof based only on data.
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


Second-loop update: the workbook now includes the conditional authenticated-inquiry dependency and its decomposition, all 408 physical fields, three required-child minimums, five partial uniqueness rules and row-level checks. The saved register comparison passed 1,013 structural assertions; the independent ERD comparison matched every physical field. These mechanical checks support artifact consistency and do not replace the documented dependency analysis.
