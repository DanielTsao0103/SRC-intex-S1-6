# Staff work during interrupted connections

Daniel asked for independent reviews, repairs and repeated checks through the morning. The starting AWS version was [8dff9ea](2026-12-03-admin-mobile.md#hosted-verification-on-8dff9ea). These results separate browser evidence on a disposable database from checks against the course environment.

## How staff recover work

- **Navigation.** Back, Forward, links, sign-out and browser exit can discard unfinished work. Staff receive a single confirmation for the dirty forms on a screen. Cancel keeps the draft. A browser without the navigation history index can restore the URL but may lose Forward. The prompt does not provide durable storage. A browser crash or forced close can still erase an unsaved draft.
- **Inquiries.** Save notes, status, contact or owner changes separately. Archiving requires a decision about outstanding edits. If someone else archives the inquiry, staff can recover unsaved text.
- **Website editor and Settings.** A failed read offers an in-place retry. A staff request has 15 seconds including the response body. When a save may have reached the server, check the record before submitting again. The client does not automatically repeat writes.
- **Directory.** A prompt protects work when switching account actions. After an action, focus returns to the relevant row or search control. Do not put passwords in project documentation.
- **Field review.** Unsaved reasons stay in the tab across list refreshes. When a visit moves off the loaded page, expand **Unsaved review reasons outside this list** after a successful refresh. Check the saved decision, copy the note if needed, or explicitly discard it. A failed training setup reads the current pairing back, retains still-eligible selections and asks for confirmation again if no pair was saved.
- **Enlarged text.** Staff shortcuts wrap on narrow screens. The public landing page has no design changes.

## Reproducing the checks

Run `npm run verify` in `prototype`. The browser cases in `prototype/verification` use a disposable HTTPS loopback server, the hosted API flags, a migrated PostgreSQL database and fictional staff. Use a fresh database for each independent run. Never point these scripts at the course database. Set the local fixture variables documented in the scripts. Seed two distinct active Editors named training.recorder and training.reviewer for the field exercise.

1. Run `inquiry-dashboard-browser.py` and `inquiry-drafts-browser.py` in order. The latter archives the former's synthetic inquiry.
2. Run `hosted-editor-browser.py` and `staff-directory-browser.py` against the disposable instance. Check interrupted reads, editor draft reload, local publication, history, sign-out and account action recovery.
3. Run `field-review-drafts.py`. It simulates two setup replies and one missing page. The synthetic recorder sends a visit, a different reviewer approves it and a reload reads the saved reason. Cancel and Confirm on Discard are both exercised.
4. Run `hosted-navigation-browser.py` using the role fixtures. Inspect the keyboard menu, Escape and the return focus at small widths.

## Evidence before deployment

Codex judges reviewed individual workflows. Claude independently reviewed staff forms and release packaging. Automatic approval review blocked a field review that included project instructions with potentially sensitive context. A separate review used a fictional field scenario only. Judge suggestions were treated as test ideas.

The local hosted build passed type checking, all 25 project verification suites and the staff cases above. Across Admin, Editor and Viewer, 58 Chromium scans at 320 and 1280 CSS pixels reported no axe violations for the selected WCAG tags. All 72 Admin visits at 200% root text size across six widths from 320 through 1280 had zero horizontal document overflow. At 320, 390 and 1280 the hero geometry and styling, main sections, text, links and hero photograph matched the previous release. These checks do not establish full conformance, human usability, physical Android performance or screen-reader acceptance.

## Operational baseline on December 3 UTC

During the 09:00 UTC hour the AWS console showed the existing load-balanced web environment healthy with one instance, a one-to-two scaling range and rolling deployments with an additional batch. PostgreSQL was available in one Availability Zone with seven days of automated backup retention. The December 3 automatic snapshot reached Available. A snapshot listing cannot verify a restore. The two production alarms observed were network scaling actions. We did not verify a production notification recipient for service health, database faults or load balancer 5xx errors.

This change requires no new migrations, user accounts, AWS environment settings or public content edits. Record the preceding application version from the deploy job before release. If the new version fails its checks, redeploy that preceding version through the existing Beanstalk application version history. Verify the environment version, readiness, login and inbox again. Do not restore content or a database to roll back this UI change.
