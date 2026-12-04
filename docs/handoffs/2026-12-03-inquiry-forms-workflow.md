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

## December 4 UTC — Verified AWS release

**Confirmed authorization.** Seth asked Codex to merge [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113), follow AWS deployment and verify the live inquiry changes. The four PR checks passed in [run 47264018799](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47264018799). GitHub merged `ed26d6b` into main at 04:18:59 UTC.

**Verified release.** [Run 47265663551](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265663551) skipped its superseded package before touching AWS. The next commit, `f5b3139` from [PR #114](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114), changed only public Startups styling and retained the inquiry patch. [Run 47265869378](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265869378) passed all five jobs and deployed `gh-f5b3139b5fb2bf5e1afaf49ca86d1aaf82d9337a-47265869378-1` to Elastic Beanstalk `intex-web` in `us-west-1`. The deployment ran without a production database migration. After transient Red health during rotation and recovery, Beanstalk was Green with database and staff setup ready on consecutive checks at 04:29:49 and 04:30:01 UTC. See the [deploy job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265869378/job/144816976927).

**Live evidence.** Three independent HTTPS requests matched the ZIP’s homepage bytes, including its embedded app script, at SHA-256 `9862465311f74408a9d7fb1512a0b3ad7e3dd749641f05823abecbc8d75f59fd`. Database readiness returned ready and signed-out inquiry requests returned HTTP 401. In the signed-in Admin browser, the inbox displayed both Replied states. The saved reply date matched First staff response in the detail. Original submission opened expanded as the first section on an unreplied synthetic inquiry and a replied inquiry. The synthetic inquiry also showed the outside reply control and the note-claim guidance for moving New to Contacted.

**Limits and recovery.** Live verification used read-only checks. Automatic reply recording, note claims and Editor ownership boundaries passed the GitHub fixture tests. No live reply, note, assignment or status change was submitted. The workflow recorded `gh-24d595ad4308c5e0c37867752418627a021cfc12-47261487689-1` as the previous Beanstalk version. If rollback is needed, use the current production recovery procedure and preserve RDS records and migration history. [Work log](../ai-work-log.md#2026-12-04t043059z-seth-inquiry-forms-production-release).

## December 4 UTC — Live Editor and reply test

**Verified result.** At Seth’s request, Codex submitted one synthetic inquiry to the production site and used a separate temporary Editor account. Seth completed the account’s password and MFA setup privately. The automatic confirmation was accepted by the email provider. The inquiry began New, Unassigned and Replied No.

The Editor opened the unassigned inquiry and saved one synthetic note. The note assigned the inquiry to that Editor and moved it to Contacted. The Editor retained inbox and detail access, and Replied stayed No. Codex saved and approved explicitly test-only copy, verified the recipient in the preview and sent one reply through the site. The provider accepted it. First staff response updated on the open detail without a manual reload at 05:50:48 UTC. The inbox showed Yes and the same underlying timestamp. Contacted remained in place.

An Admin then assigned the synthetic inquiry to another owner. A fresh Editor search excluded it and the direct detail link was denied. All mutations targeted the synthetic inquiry. The recipient’s mailbox was outside the verification. The dummy remains in the staff inbox under the Admin and the test Editor account remains enabled. The browser approval check required separate authorization to archive the live record. Cleanup is pending. [Work log](../ai-work-log.md#2026-12-04t055255z-seth-live-inquiry-e2e).

### Verified test cleanup

Seth authorized archiving the synthetic inquiry and disabling the temporary Editor account. The Admin confirmed that the inquiry left the active queue and appeared in the archive with its reply date and history intact. The employee directory showed the temporary Editor as Disabled, and the app confirmed the account was signed out. This completes the prior pending cleanup. [Work log](../ai-work-log.md#2026-12-04t055457z-seth-live-inquiry-test-cleanup).
