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

## Hosted verification on 9dd733c

[PR #54](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/54) merged as [9dd733c](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/9dd733c483f8ea73167f524dd59b2d40dda867f3). The [production run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47074601469/job/144142846308) changed `intex-web` from `gh-8dff9ea8ef7825c46cd2c66ba4552ee2c580e7d5-47069512628-1` to `gh-9dd733c483f8ea73167f524dd59b2d40dda867f3-47074601469-1`. No database migration ran. For rollback choose the preceding version above, then repeat the deployed checks.

The extra web instance launched at 09:19:53 UTC. The batch completed at 09:22:16 and the environment update at 09:23:12. The release verifier saw six Red health readings followed by Green at 09:24:34 and 09:24:46. Database readiness and staff setup passed all eight times. All three jobs finished successfully. All 68 files in the production ZIP matched the reviewed PR package. The production ZIP SHA-256 was `b3b2b1bf4f6d11e66559f980633360eaa66ee00cfb80919469c925ced79a7902`. The served page matched its embedded HTML SHA-256 of `36f0fb82cf5290fea94d18fedab22410c21274a04b7b5038438bd72dbe47d039`. The field script matched the reviewed local build.

From 09:16:56 to 09:26:53 UTC the two-second rollout monitor completed 897 HTTP requests with no errors or 502 responses. Median and 95th-percentile times were 93 and 186 ms on the home document, 44 and 105 ms on readiness and 55 and 118 ms on the public page API. All 100 mobile donor checks and 54 landscape keyboard checks passed. A separate one-minute monitor experienced intermittent connection failures before and during the deployment. Keep these observations separate. The successful samples cannot establish continuous availability.

The signed-in Admin opened Add staff member, typed a fictional name, chose Home, cancelled the warning and found the same name intact. Confirming discard returned focus to the overview. Reopening Add focused a blank username. No new account was created. Public navigation, WebKit form retention and offline reload checks passed. In 38 cold Chromium loads at 390 and 1280 pixels, the median visible heading appeared in 560 ms. No horizontal overflow or page errors occurred. The largest transfer was 632,392 bytes. Five throttled loads at 400 ms latency and 50,000 bytes per second displayed headings in 2.55 to 4.81 seconds. The largest paint reached 11.59 seconds on Work With Us. A heading alone cannot prove that all main content was readable in five seconds.

## Backup and notification decision

The AWS console showed the private, encrypted PostgreSQL 18.3 source and an available encrypted automated snapshot dated December 3 at 09:05 UTC. The source used one Availability Zone and 20 GiB gp3 storage. Daniel asked us to leave alert delivery unchanged and work independently of the AWS administrator. The two verified scaling alarms do not establish staff notification for application errors. No test database was created in AWS. The available project access did not establish a private verification connection or authority to remove a temporary copy. The [local recovery exercise](../../ops/database/recovery/README.md) used synthetic data only.

For a future authorized hosted drill, first confirm a private verification client, a restricted network path, a named cleanup owner and permission to remove the test copy. Record the UTC recovery point and the source version. Use [point-in-time restore](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html) with a unique target identifier in private subnets. Keep the live application on its original endpoint. Check encryption and network isolation, then compare approved counts, a known synthetic inquiry and its history, a reviewed visit, and an attachment checksum using a read-only account. Record elapsed time, data-loss interval and any discrepancies without copying private records into the log. [Remove only the temporary instance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html), check that the test copy and any unintended retained backups are absent, then recheck the original instance and the application. Verify separately stored media independently.

## Release rehearsal with synthetic records

We downloaded the production artifacts of [#53](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47069512628) and [#54](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47074601469) and checked their HTML digests. These two releases had identical backend modules and schema. A disposable PostgreSQL 18.7 database and local HTTPS fixture served each package’s entry and mounted its application modules in turn. Each stage used a fresh staff browser.

1. On #54 a visitor submitted a synthetic inquiry and an Admin saved a dated note.
2. On #53 the same single reference and note were visible. The Admin changed the status to Contacted.
3. Back on #54 the same reference, note and Contacted status remained.

This rehearsal exercised application rollback across compatible releases. It did not roll back the AWS environment or a database migration. No live visitor or staff records were involved.
