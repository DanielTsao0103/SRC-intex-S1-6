# Using the staff workspace on a phone

Daniel asked us to prioritize staff tasks and preserve Ivy’s public design. This change is limited to the admin branch of the layout, staff components, and verification. It changes no public page content, database tables, API contract or account permissions.

## What changed

The connected staff workspace keeps one Settings entry and removes the generic environment notice. Demo warnings still appear in demo mode. The header and dashboard shortcuts have touch targets at least 44 CSS pixels tall. Counts stay beside their refresh action. A staff member can open a filtered queue in one action and a record in two from the overview.

Admin and Editor can identify inquiries by name, type and a short reference. Viewer retains the restricted summary. Narrow tables keep receipt time and owner with their related cells. The detail view keeps the full selectable ID, a Copy ID action and a manual fallback. Long names wrap to two lines and the original submission retains the complete name for permitted roles. Updating status and assigning an owner remain separate writes. An explicit update helps prevent changes while staff browse options.

## Local verification

| Admin overview | Before | After |
| --- | ---: | ---: |
| First queue top at 320 × 700 | 587 px | 407 px |
| Fully visible queues at 320 × 700 | 1 | 4 |
| Fully visible queues at 390 × 844 | 2 | 5 |
| Settings links on overview | 2 | 1 |
| Narrow inbox table in 268 px of space | 878 px | 268 px |

A disposable PostgreSQL database and a hosted-mode HTTPS build supplied synthetic Admin, Editor and Viewer accounts. Chromium checked the overview at 320, 390, 568 landscape, 768, 1024 and 1280 pixels. In 87 route visits at 320, 390 and 1280 pixels, the heading received focus, the next Tab stop was visible and the page fit its viewport. At 568 × 320 a scroll is still required to reach the work queues.

## Recheck after a change

1. Use a disposable local installation with both hosted API options on. Run the hosted navigation browser check for each role and the inquiry queue, dashboard and hosted editor browser checks in prototype/verification. Do not point fixture setup at shared data.
2. Open the overview at 320 × 700. Check that three or more work queues fit without scrolling, Settings is reachable once, and the menu closes on Escape. Choose a filtered queue, open an inquiry by keyboard and go back. Confirm the filter remains applied.
3. In a synthetic record, change status and owner, reload and check a separate signed-in browser. Archive the record and locate it with Archived selected. Test a long name, an unavailable clipboard, failed reads and retry. Confirm a Viewer sees no submitted name.
4. Verify the hosted ZIP, deployment health, synthetic receipt, and staff readback before reporting a live result. To roll back, redeploy the prior healthy application version. There is no data migration to reverse.

The successful clipboard path used a test double. Actual browser refusal was checked separately. Emulated viewports cannot establish physical phone or screen reader acceptance. See the [earlier workflow report](2026-12-03-workflow-and-speed.md) for the remaining field and reporting limits.
