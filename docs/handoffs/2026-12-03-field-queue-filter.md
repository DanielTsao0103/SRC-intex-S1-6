# Pending field visits

**Verified locally on December 3.** The staff overview linked to `#/admin/field-review?status=pending`. Only the separate simulated example used this filter. With one approved training visit and one pending visit, the connected queue returned both. Both the training and regular database tests reproduced the issue before the fix.

**Proposed implementation.** Use `GET /api/v1/field-entries?status=pending` for the pending shortcut. PostgreSQL selects the latest revision per visit, removes those with a decision and then returns the newest 100 matches. A correction to a reviewed visit reappears as pending. The ordinary unfiltered endpoint still includes approvals and rejections. Both views retain the existing restrictions on training and operational records.

1. Use the [training recorder and reviewer](field-training-access.md) in separate browsers. Deliver one synthetic visit, approve it, then deliver another.
2. As reviewer, choose **Field entries pending review** on the staff overview and **Load database visits**. Only the second visit should appear.
3. Reject that visit and reload the pending queue. It should be empty. Choose **Switch to all visits** and reload the database list. Both decisions and reasons should remain.

**Evidence.** A local HTTPS build in Chrome passed the steps above using a disposable PostgreSQL installation with the restricted runtime login. The schema matched the catalog across 35 migrations. All 11 feature integration checks passed. Before the change, the same Chrome steps showed two rows in the pending view and the new assertions failed. The 100-row queue remains a bounded view. Older history, operational account setup and public release remain separate work. No hosted verification or deployment was performed.

## Staff overview count

**Verified locally.** The Staff overview now reads `GET /api/v1/field-entries/summary`. It shares the queue’s linked-account check, separation of training and operational visits, latest-revision selection and pending filter. The count has no row limit. The response includes no visit details. An unlinked account receives only an unlinked state. Viewers see an unavailable message. The inquiry and field counts refresh independently.

A disposable PostgreSQL check counted 101 pending training visits while the visible pending list returned the newest 100. The correction test counted only the latest version and returned to zero after each decision. Separate Chrome sessions verified an unlinked Admin, a Viewer and both training accounts. A failed refresh cleared the stale count. A successful retry at 360 pixels showed one pending visit. Reload after review showed zero, with both decisions retained under all visits. The full feature suite passed 13 checks. No hosted records or permissions changed.
