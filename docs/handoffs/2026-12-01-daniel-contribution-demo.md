# Donation, volunteer and tax handoff

Updated 2026-12-01T20:29:03Z. Requester/owner: Daniel. Tool: Codex. This is the current context record for the requested U.S.-donor research and working frontend demonstration.

## Read these first

- [Tax research and primary sources](../research/us-donor-international-tax-2026-12-01.md): U.S. recipient eligibility, overseas control, 2026 donor rules, services versus expenses, acknowledgments and special gifts.
- [Database specification](../database/donation-tax-records.md): candidate entities, dependencies, controls and 20 proposed production acceptance scenarios. This is not an approved schema or completed normalization workbook.
- [Empty configuration example](../database/donation-tax-setup.example.json): missing facts are null; display placeholders must never become real identifiers.
- [Drew's current Zeffy handoff](2026-12-01-drew-zeffy-client-handoff.md): an account/campaign now exists according to Drew; client ownership, verification and live use are still pending. No donor transaction was inspected in this task.

## Working local demo

Open `http://127.0.0.1:5182/#/admin/contributions` while this session's preview server runs. This is a local URL on Daniel's computer, not a shared deployment. The worktree is `/Users/danieltsao/.codex/worktrees/nonprofit-tax-research/srca-intex-f26-repo`. The original checkout and its unrelated unpublished Trello commits were preserved.

To restart from that worktree:

```sh
npm ci --prefix prototype
npm run build --prefix prototype
npm run preview --prefix prototype -- --host 127.0.0.1 --port 5182 --strictPort
```

The new source is in `prototype/src/demo/contributions.ts` and `prototype/src/routes/admin/Contributions.tsx`, integrated with the existing in-memory store, admin navigation and Reset demo. Local working branch: `daniel/contribution-tracking-demo`. Source publication/deployment requires the normal implementation review path; this context-only writeback does not publish the new app code.

| Screen | Implemented demonstration |
| --- | --- |
| Gifts | Person/organization legal donor, acting contact, money/noncash/DAF/IRA/match classification, USD/SBD, date, source, purpose, benefits, pending/received state, bounded partial refunds, review checklist and draft acknowledgment |
| Volunteer hours | Actual date/minutes/project/work, pending/approved shift, approved-hour total; no monetary tax valuation |
| Expenses | Expense amount/currency, service purpose, evidence reference, review state and bounded partial reimbursements; unreimbursed balance is not a certified deduction |
| Setup and handoff | Empty legal name/EIN/sponsor/evidence/owner, optional EIN format check, handoff instructions, synthetic JSON download |

Records survive route navigation within the session. Reload or Reset clears them. Money is held as integer cents, currency totals stay separate, duplicate gift references are rejected, and pending gifts do not increase received totals. Noncash previews describe property without assigning tax value. Adjustments append events rather than erase the original amount. Filling every setup field still leaves tax eligibility unverified and official receipt buttons inactive.

Admin/Editor/Viewer behavior is illustrative. Admin can fill setup and export; Viewer cannot edit. There is no authenticated user, server authorization, database, import, receipt upload, official receipt generation, email or payment execution. The JSON download is a synthetic session snapshot, not persistence or a tax filing artifact. Use fictional information only.

## Verification actually performed

- Pinned dependency install and TypeScript/production build passed. No dependency manifest changes.
- All 19 existing/new verification suites passed, including meaningful contribution flows: duplicate source, excess precision, pending/received totals, refund and reimbursement bounds, donor benefits, noncash description, approval, blank/invalid setup, inactive issuance, Viewer illustration and reset.
- Chromium Playwright browser: 21 assertions passed for receipt state/totals, partial adjustments, approved hours, route persistence, saved setup, inactive issuance, actual JSON download, Viewer input disabling, all four views at 390px/320px without page overflow, and reload reset. Desktop width was 1440px. Exported JSON was parsed and checked for expected gifts/refunds/reimbursements and its unverified status.
- Desktop/mobile screenshots were inspected. Browser console reported zero errors and zero warnings. Browser-test selector mistakes were corrected; these were test harness fixes, not application failures.
- This does not claim physical-device testing, screen-reader coverage, a new Lighthouse score, full WCAG conformance, slow-3G performance, financial reconciliation or execution of all 20 proposed production scenarios. The schema scenarios remain future integration work.

## Handoff owners and remaining work

1. **SR&C authorized finance/board representative:** verify the actual legal recipient, EIN, determination/eligibility and effective dates, classification, address, any sponsor agreement and authoritative receipt issuer. Supply protected evidence through the eventual secure system, not public GitHub or demo inputs.
2. **Finance/adviser:** approve benefits, gift-acceptance policy, expense/reimbursement policy, cross-border controls, supported gift types and acknowledgment wording. Time/service value remains separate from any eligible expense support.
3. **Drew/database team:** reconcile the logical records with current normalization/ERD and real redacted provider headings; preserve the shared person/organization model. Define tax dates versus settlement/import dates and event uniqueness scope before SQL.
4. **Technical owner, to be assigned:** authenticated API/SQL, protected evidence, audited revisions, actual provider reconciliation, immutable receipt versions/delivery and negative access tests. No real database is requested in this task.
5. **Daniel/team:** review the local implementation before source publication and any separate Pages deployment. A source push must not be reported as a deployed site.

## Publication and board status

Research/configuration documentation was pushed to main in [26a882c](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/26a882c83890c99c2fe643a21d1a1db5d765912c); exact remote SHA was verified. Original documentation checks passed: 11 changed files, JSON parse, 264 local links, no hidden format characters and whitespace checks. Drew's concurrent `7e02abc` account handoff was retained and reconciled before this update.

Daniel's existing [Make the 2NF workbook tab](https://trello.com/c/LsbeLDtH) card was inspected, but its owner/status/description were not changed. Automatic approval review rejected adding the handoff links because editing the shared Trello record needed explicit Trello authorization. A concise permission request is pending; this did not block research or the local demo.

Pending exact board addition, only if authorized:

> Tax planning update, December 1: U.S. donor research and database handoff are published. Include recipient/status evidence, benefits/refunds, receipt history and volunteer expenses/reimbursements in the raw-record discussion. Volunteer time has no charitable deduction value. Missing legal details stay blank/unverified for finance handoff. Local demo tracking screens are built and tested; no real database or 2NF workbook was completed by this work. Research: https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/main/docs/research/us-donor-international-tax-2026-12-01.md ; database handoff: https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/main/docs/database/donation-tax-records.md
