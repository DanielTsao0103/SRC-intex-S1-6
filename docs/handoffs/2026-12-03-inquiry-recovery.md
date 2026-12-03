# Inquiry entry and recovery

**December 3, 2026.** Dan asked for fewer steps and a check of interrupted database workflows. This focused review covers the [staff inbox](https://trello.com/c/ZZreFJ2y) and the [original inquiry fields](../prd-readable.md#exact-inquiry-fields-from-the-brief).

## Giving preference

**Original client requirement.** INQ-09 calls for a dropdown for donors and funders. SR&C still needs to approve monetary ranges.

**Implementation choice.** The hosted form shows “Discuss giving with SR&C” as an automatic value because the API accepts only `discuss`. This removes one mandatory selection. Changing to another inquiry type clears the value. Visitors still need to check contact consent themselves. Staff see the same wording in Original submission. The demo retains its sample range choices.

## Staff recovery

- Opening a saved queue, clearing filters and changing dropdowns load results immediately. Typing a nonblank name, ID or owner waits 200 ms after the last edit to avoid sending a request per keystroke.
- When loading another page fails, use **Retry loading more inquiries** below the last row. The inbox reuses the failed cursor and filters. Retrying an initial load still starts at the first page.
- If another person updates an open inquiry, choose **Reload inquiry** after a conflict. Check the saved status and owner against the choices still in the form. Each pending change requires its own explicit update. A choice that already matches the server after a lost reply counts as saved. If a selected owner becomes unavailable, staff must choose an available owner before saving that change.
- These edits live in the current form. Closing the tab, refreshing the browser or leaving the inquiry can discard unsaved work.

## Local verification

**Verified result.** A hosted-mode build ran on loopback HTTPS with disposable PostgreSQL, synthetic inquiries and separate staff browser contexts.

| Exercise | Before | After |
| --- | --- | --- |
| Warm staff navigation to first matching table rows | 207 ms median | 5.5 ms median. Five quick keystrokes triggered one search. |
| Donor form at 320 px | A blank dropdown with one valid choice blocked submission. | Giving needed zero actions. Contact consent still blocked submission until checked. The stored row had `discuss` and `#/work-with-us`. |
| Interrupt page three of 101 matching inquiries | Retry reset the list from 100 rows to 50. | One retry appended the last result for 101 distinct rows. |
| Change status in a second browser, then reload after the first browser’s stale save | Pending status and owner disappeared. | Both choices and a note survived. The other browser saw both explicitly saved updates after reload. |
| Lose a successful status response with unassignment still pending | Untested | Reload recognized the saved status and retained the pending unassignment and note. |

**Timing method.** Ten visits per build in local Chromium at 390 px, starting at the staff overview and ending when a mutation observer detected the first rendered rows for a prefiltered queue with 101 matches. These timings cover warm navigation on loopback. All 24 prototype verification suites passed.

**Repeat the check.** Run [the browser regression](../../prototype/verification/inquiry-queue-browser.py) with a disposable local HTTPS build, an Admin or Editor, at least one active New inquiry and an empty archive. Set `STAFF_TEST_URL`, `STAFF_TEST_USERNAME` and `STAFF_TEST_PASSWORD` in the local test environment. The script simulates short pages and an interrupted update in the browser. The 101-row and concurrent-writer checks above used the actual application routes and separate synthetic records. Hosted AWS verification belongs in the release record.
