# Follow up on a repeat inquiry and export the queue

## Staff workflow

From **Inquiries**, filter by type, status, pillar or owner. Open an inquiry to see other submissions saved against the same contact. A matching name or email address by itself never establishes a link. Admins and Editors can follow these links. A Viewer sees the existing limited detail. Each inquiry keeps its own notes, ownership, response record and status. Archived inquiries are labeled. Close the detail to return to the filtered queue.

The detail shows up to three earlier and three later inquiries in date order, with a stable ID as the tie breaker. Open a neighboring result to continue through a longer history. Loading a detail adds one bounded-result query. No new table or application privilege is required. A previous API instance can omit this optional section during a rollout.

## Admin CSV

1. Select the active or archived queue and set filters. Check the visible results.
2. Choose **Export CSV**. The file covers the entire matching set, including pages still unloaded. Up to 5,000 rows are supported. A larger result returns a request to narrow the filters without downloading a partial file.
3. Cancel a slow download with the same control, or change the filter. The browser abandons the old selection. If a download fails, retry explicitly. The browser stops waiting after 15 seconds.

The nine columns are the inquiry reference, received time, type, status, pillars, owner, overdue flag, recorded response time and archive flag. Times are UTC. Recipient details, messages, notes and search terms stay out of the file. Store operational exports in approved staff locations. The audit row records preparation of the export, not whether a file was subsequently opened. Cancellation cannot undo existing server work.

## Implementation and tests

The [original CRM brief](../prd-readable.md#original-crm-requirements-restated-in-the-meeting) and [API contract](../backend/api-contract.md) call for repeat-contact handling and filtered Admin downloads. The nine-column choice and size cap are implementation decisions. They keep the initial download small and predictable. The [staff inbox card](https://trello.com/c/ZZreFJ2y) tracks progress.

The list and download share filters, sort and deadline rules in `deploy/beanstalk/inquiries.mjs`. A single SQL statement reads the matching rows for one file. The browser accepts only a successful CSV response. Old servers can still serve the queue if they cannot yet create an export.

Local verification used a disposable HTTPS build and PostgreSQL. Run the prototype verification suite, Beanstalk CRUD integration suite and the following scripts in `prototype/verification`. Use a fresh loopback database per workflow.

- `inquiry-related-browser.py` submits two synthetic inquiries, archives one, follows a related link and checks unsaved exit and return focus at 320 px. Database tests cover ambiguity and a 102-row contact history.
- `inquiry-export-browser.py` needs one new donor inquiry in the fixture. It verifies the downloaded file and filters, oversized and non-CSV responses, cancellation, keyboard focus and a delayed stale response at 320 and 1280 px. The database suite compares 101 rows across three pages, 5,000 matches and a 5,001st match, and checks the audit record.
- `inquiry-queue-browser.py` checks the 101-row return path, keyboard reset and retries. The public intake suite covers 320 and 1280 px. The project suite includes mixed-version responses. No real inbox download is required to reproduce these checks.

## Hosted editor verification

[Editor PR #58](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/58) reached [successful deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47084540964) on 8953524. All 69 package files matched the reviewed PR. From 10:16 to 10:29 UTC, 1,188 HTTP samples, 136 standard and 72 landscape browser checks passed with no observed 502s. All 73 field starts with offline readback passed. Independent checks after rotation matched both field entry URLs, the worker and Home to the release package. The public pages API had median 48 ms and p95 110 ms. The 38 clean page visits had median 426 ms to heading. At 400 ms latency and 50,000 bytes/s the slowest heading was 5.016 s and the largest paint took 11.8 s. The next release work should reduce transfer cost.

A staff browser edited the visible Home title and undid it without saving. A previously archived synthetic test page retained a new heading and color in private revision 5 after reload. Restoring the prior draft and saving it as revision 6 returned the original heading and color. It remained archived with its public pointer at revision 4. No public page was changed.

**Mixed versions.** During replacement, both 14493bc and 8953524 answered requests successfully. The older editor read the new title but rendered its old color and flagged the unfamiliar property. A reload on the new editor showed the exact saved color. This was a real compatibility problem even with all HTTP probes green. For future document fields, release validation and public rendering first. After all instances support the data, release the controls. Reopen older editor tabs after copying any unsaved work.
