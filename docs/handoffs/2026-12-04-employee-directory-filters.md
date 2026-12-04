# Employee directory filters and retained history

## Confirmed request

Daniel requested Delete after deactivation while preserving employment/history records, filters at the top right for active employees, recent sign-ins and Admins, and Admin editing of employee information. This is a Daniel/team addition supporting ADM01/ADM02, not a new original course requirement.

This request resumes implementation on draft PR #129. It supersedes the previous implementation hold for this local/source work only. The earlier decision to leave production IAM unchanged remains in effect. No production migration, deployment or employee write was attempted.

## Implemented behavior

- Status: Current employees (active and deactivated), Active, Deactivated, Deleted, and All including deleted. Deleted records load on demand and stay read-only. Deactivated accounts remain visible and can be enabled; Delete still requires deactivation and confirmation and preserves immutable staff/domain IDs, provider links, inquiry ownership and audit history.
- Role: All roles, Admin, Staff-Editor and Staff-Viewer. Role and status filters combine with search and Last login. Filtering uses saved roles, so a pending role draft cannot silently change search results.
- Last login: Any time, Last 24 hours, Last 7 days, Last 30 days and Never logged in. These use completed website sign-ins, not online status. Windows roll every minute; invalid/future timestamps do not establish recent sign-in. The exact lower boundary is included.
- Admin Edit saves username, display name and role in one action, preserving employee identity/history. Username or role changes sign the employee out. The existing private temporary-password action remains separate. Work email remains the verified identity-provider value; it is not an invented or freely editable address.
- Search stays left and filters align right above the table; controls wrap on phones. Clear filters restores current employees. Empty/error/loading messages and the explicit Refresh action remain available. Search typed during a pending role save survives the subsequent directory reload.
- Current main was merged into the task branch, retaining its invitation form, role labels, loading/retry behavior, password visibility controls, current navigation and unrelated backend changes.

## Verification

Verified locally with synthetic accounts only:

- All 32 frontend verification suites and normal website/Field production builds passed.
- All 61 current backend checks passed on disposable UTF-8 PostgreSQL 18 with the restricted runtime login, including staff controls, immutable history, Admin/Viewer denial, Origin/CSRF enforcement, last-Admin concurrency and existing domain workflows.
- Focused filter checks cover combined predicates, case-insensitive search, exactly 24 hours, older values, never, invalid/future timestamps and separation of deactivated versus deleted records.
- Native Chromium passed desktop and 390px phone flows: combined filters, no matches, reset filters, deactivated/never views, search during a held PATCH response, username/name/role persistence after reload, temporary-password action, disable then delete, cancel/confirm, deleted history, no editing actions on deleted rows and Viewer restrictions. Phone document width did not overflow.
- A read-only professional-role subagent review found a hidden unfinished-reset regression after filtering. Cancelling a reset switch now clears every hiding filter and restores the original reset input. This is an AI code review, not client acceptance.

The first broad backend attempt initialized SQL_ASCII; the existing multilingual-roster test failed. Recreating the disposable cluster with UTF-8 passed all 61 checks without changing feature code. Browser checks initially exposed ambiguous nested select labels and outdated role-name expectations; explicit filter accessible names and current Staff-Editor/Staff-Viewer assertions passed. Screenshots and raw logs live outside Git under `/tmp/intex-employee-evidence` and `/tmp/employee-directory-*.log`.

## Release and Trello

Continue to hold production: owner installer 004, the exact previously proposed Cognito runtime policy, review/CI and deployment/hosted acceptance are still pending. This task does not authorize those permission changes. See the [existing scope and release gate](2026-12-03-employee-account-controls.md#production-permission-approval). No live employee account or password was changed. Physical-device/screen-reader/client acceptance remain unverified.

Automatic approval review rejected moving Daniel's card because it did not recognize authorization for shared-board changes. Daniel then explicitly selected **Leave Trello unchanged**. No board mutation occurred. Keep [the card](https://trello.com/c/Hw6HX5b3) unchanged; the following note is a local pending record only, not permission to post:

> Daniel resumed employee tools: safe deletion with history, Admin editing and combined status/role/recent-login filters are implemented and tested in draft PR #129. Local frontend, API/database and Chromium checks passed. Production database installer, scoped permission approval, CI/review and hosted deployment remain pending. No production accounts or permissions changed.


## Local toolbar cleanup

Daniel requested removing the comments under the search/filters and aligning their boxes. Both explanatory paragraphs are removed; the count remains an assistive status announcement without visible text. Search, dropdowns and toolbar buttons share a 48px height, label gap and baseline. Narrow screens use full-width search/status and paired role/login. The open local copy is refreshed after building. This presentation refinement preserves filtering and employee controls. Trello and production remain unchanged.

Verified at 1440px: search, Status, Role, Last login and Refresh have identical top/bottom coordinates and 48px heights. At 390px all remain 48px tall, search/Status share full width, Role/Last login align on one row, and the document has no horizontal overflow. Both helper paragraphs are absent. The browser viewport override was restored and the updated local page left open.


## Deployment request and AWS permission denial

Daniel subsequently authorized deployment and explicitly approved the exact scoped role/boundary permissions. Validation passed, but the correct Intex-AppDeployer role cannot create a new version of INTEX-RuntimeBoundary. No permission or production change was saved. [Current release evidence and exact next steps](2026-12-04-employee-live-release.md) supersede the earlier unapproved-scope hold.
