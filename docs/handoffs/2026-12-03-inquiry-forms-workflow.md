# Staff inquiry workflow

December 3, 2026 Mountain time. [Staff inbox card](https://trello.com/c/ZZreFJ2y) · [Inquiry replies card](https://trello.com/c/W1tKrfkz) · [Course FigJam](https://www.figma.com/board/fo97q2szO85yE9ZJ4fC0yj/2026F-INTEX-Figma-template)

## Confirmed refinement

The original client workflow calls for inquiry notes, assignment, status and an overdue indicator. Seth confirmed an expanded **Original submission** first in the detail and **Replied** in the inbox with the answer and first recorded date. An open detail refreshes automatically when a reply is recorded. The first recorded reply moves New to Contacted. Adding a note to an unassigned open inquiry assigns it to the author and moves New to Contacted. Opening or reading an inquiry leaves the workflow untouched. Seth clarified that Editors retain access to their own assignments as well as the unassigned queue.

## Implementation for review

- Both an accepted, staff-approved in-app reply and a manually recorded outside reply count. The first reply clears the overdue flag. An internal note, automatic acknowledgment, draft approval and queued email leave the reply deadline active.
- Claim, status change and note save use one transaction with the inquiry row locked. Later workflow statuses stay in place. Editor scope applies to list and counts, direct reads and writes, related inquiries, inquiry AI and reviewed email.
- The existing gift-report review remains separate from the donation ledger. An inquiry cannot establish that a payment settled or that any acknowledgment was issued. See [donor receipt intake](2026-12-03-donor-receipt-intake.md).
- The implementation uses existing application-role grants and requires no owner migration. No outbound email was sent during verification.

## Verification and release status

Codex verified 25 PostgreSQL tests across CRUD, mail and AI intake with disposable data, TypeScript, the website build, the staff DOM and request suites, and a hosted-mode DOM simulation of reply refresh and both inbox layouts. The Windows sandbox prevented the broader frontend verification from resolving its esbuild inputs. The GitHub workflow provides the clean-runner check. PR review and deployment remain separate. Seth and the team own review and hosted acceptance.

[Decision](../decisions.md#december-3--staff-inquiry-workflow) · [Work log](../ai-work-log.md#2026-12-04t035926z-seth-inquiry-forms-workflow) · [API contract](../backend/api-contract.md)
