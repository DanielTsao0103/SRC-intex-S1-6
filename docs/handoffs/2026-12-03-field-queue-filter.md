# Pending field visits

**Verified locally on December 3.** The staff overview linked to `#/admin/field-review?status=pending`. Only the separate simulated example used this filter. With one approved training visit and one pending visit, the connected queue returned both. Both the training and regular database tests reproduced the issue before the fix.

**Proposed implementation.** Use `GET /api/v1/field-entries?status=pending` for the pending shortcut. PostgreSQL selects the latest revision per visit, removes those with a decision and then returns the newest 100 matches. A correction to a reviewed visit reappears as pending. The ordinary unfiltered endpoint still includes approvals and rejections. Both views retain the existing restrictions on training and operational records.

1. Use the [training recorder and reviewer](field-training-access.md) in separate browsers. Deliver one synthetic visit, approve it, then deliver another.
2. As reviewer, choose **Field entries pending review** on the staff overview. The database list loads automatically. Only the second visit should appear.
3. Reject that visit and reload the pending queue. It should be empty. Choose **Switch to all visits** and wait for the database list. Both decisions and reasons should remain.

**Evidence.** A local HTTPS build in Chrome passed the steps above using a disposable PostgreSQL installation with the restricted runtime login. The schema matched the catalog across 35 migrations. All 11 feature integration checks passed. Before the change, the same Chrome steps showed two rows in the pending view and the new assertions failed. This initial version stopped at 100 visits. The follow-up below supersedes that limit. Operational account setup and public release remain separate work. No hosted verification or deployment was performed.

## Staff overview count

**Verified locally.** The Staff overview now reads `GET /api/v1/field-entries/summary`. It shares the queue’s linked-account check, separation of training and operational visits, latest-revision selection and pending filter. The count has no row limit. The response includes no visit details. An unlinked account receives only an unlinked state. Viewers see an unavailable message. The inquiry and field counts refresh independently.

A disposable PostgreSQL check counted 101 pending training visits while the visible pending list returned the newest 100. The correction test counted only the latest version and returned to zero after each decision. Separate Chrome sessions verified an unlinked Admin, a Viewer and both training accounts. A failed refresh cleared the stale count. A successful retry at 360 pixels showed one pending visit. Reload after review showed zero, with both decisions retained under all visits. The full feature suite passed 13 checks. No hosted records or permissions changed.

## Reaching older visits

**Verified locally on December 3.** The overview counted 101 pending visits, but staff could open only 100 of them. Both connected review views now load the first 100 on arrival. **Load older visits** appends up to 100 more. **Refresh visits** returns to the latest page. Review decisions remain private. The separate simulated example does not persist.

The response to `GET /api/v1/field-entries` includes the staff ID, database actor ID and optional training role, so reviewers skip the recorder’s project directory request. A non-null `nextBefore` is the last displayed revision ID. Pass it as `before` on the next request, preserving `status=pending` when applicable. PostgreSQL compares the original revision timestamp and ID after selecting each visit’s latest revision. Reviewing the boundary item between page loads no longer skips the next record. Each page rechecks the existing staff and project scope. No migration or grant change is needed.

A confirmed review updates the matching row in place or removes it from the pending view. An interrupted response asks the reviewer to refresh before retrying. The server may already have committed the decision. To check that behavior locally, interrupt the response after a synthetic review commits, refresh the queue and confirm that exactly one matching decision and reason appear under **Switch to all visits**.

**Regression evidence.** The PostgreSQL fixture failed on the original 101-visit case and then passed all 15 feature checks. Six field suites passed. A separate Chrome run on loopback queued a synthetic training visit offline, reopened it, reconnected and delivered it. The recorder delivered 100 more. The reviewer retried an interrupted page load, read 101 unique visits, approved the oldest and recovered a second decision after its acknowledgement was lost. The pending view showed 99 remaining. The all-status view retained both reasons. At widths of 320, 360, 390, 768 and 1280 pixels the review page had no horizontal overflow.

Opening the pending list from the overview took one click and one field request, down from two clicks and two sequential requests. One local HTTPS sample per build took 205 ms before and 142 ms after, including browser automation. These timings do not predict AWS or physical-device performance. The change adds no server delivery for photos, stories, people counts or business metrics.
