# Project status

**December4 — iPhone photo fix deployed.** Drew explicitly requested deployment. Teammate9fca095 resolved the photo-library blocker; [run47383965581](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47383965581) passed all checks and deployed the fix to `intex-web`, reaching Ready/Green twice with DB/staff ready. Live field HTML and offline worker match the checked ZIP in fresh rounds; [release/rollback and full observations](handoffs/2026-12-04-drew-iphone-photo-metadata.md#deployed-release--december4172320-utc). This supersedes the blocked status. Drew can retest a fresh photo/new fictional entry after the app updates; existing rejected snapshots/storage remain intact. Physical iPhone/Admin acceptance remains pending. No owner DDL or manual configuration/secret/permission change.

**Demo autofill · December 4 UTC · deployed.** “Autofill the entry” is live for six inquiry and four Field entry types. Field autosaves locally. Submitting or queuing still creates real records. [Release verification](ai-work-log.md#2026-12-04t072038z-daniel-demo-autofill-live).

**Field bandwidth · December 4 UTC.** The largest live cold transfer including offline setup was 349,225 bytes. Sign-in and public results were readable within 3.406 s. Four private screens using the local release and synthetic data took up to 4.518 s. Physical Android testing with populated records remains open. [Measurements](handoffs/field-size-2026-12-04/README.md) · [Log](ai-work-log.md#2026-12-04t064605z-daniel-field-size-check).

**Field Android follow-up · December 4 UTC · deployed.** Implemented the five changes from Tests 3–9. The editor keeps focus during autosave, preserves indentation and explains count limits. Explicit saves return to Records. Confirmed deliveries collapse into Sent. AWS release `9eeca6b` passed live checks. Daniel’s physical Android retest remains open. [Release evidence](ai-work-log.md#2026-12-04t063907z-daniel-field-android-live). [Evidence](ai-work-log.md#2026-12-04t061721z-daniel-field-android-polish).

**December 3 Mountain time · Staff form save ([PR #118](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/118), pending review).** One bottom blue Save changes button saves the inquiry fields together; Archive and related destructive staff actions are red. PostgreSQL rollback/retry checks and phone/desktop Chromium checks passed. Trello sync is blocked by automatic approval review. [Evidence and pending update](handoffs/2026-12-03-staff-form-save.md).
**December 3 Mountain time · Live inquiry triage works, with acceptance gaps.** The AWS staff API confirmed automatic processing on an existing synthetic inquiry before and after its follow-up form. A fresh OpenRouter/Google Claude Haiku 5.5 run saved all editable triage fields, a reported USD 0.0002352 cost and an internal approval. Its correction and reason survived reload. Queue routing still needs a person to pick the actual owner. The recorded 21/30 full matches are from prompt v1 and exclude likely value from scoring. Current prompt v3 accuracy, a named owner suggestion or an accepted queue alternative, and monthly operating cost remain open. [Audit](ai-work-log.md#2026-12-04t062158z-daniel-live-ai-triage-audit).

**Field Android · Test 9.** Daniel confirmed arrival in Admin. Deferred idea for after testing: collapse confirmed deliveries under Sent in Records, keeping unfinished work visible. [Test log](ai-work-log.md#2026-12-04t061004z-daniel-field-android-9).

**Field Android · Test 8 passed for automatic sending.** Daniel reported that all entries queued offline sent on reconnect. Staff-side reconciliation remains open. [Test log](ai-work-log.md#2026-12-04t060831z-daniel-field-android-8).

**Field Android · Test 7 passed.** Daniel confirmed the pending queue survived closing and reopening offline. Reconnect delivery remains unverified. [Test log](ai-work-log.md#2026-12-04t060609z-daniel-field-android-7).

**Field Android · Test 6 passed.** Daniel confirmed one entry queued offline while the other drafts stayed unchanged. Delivery remains unverified. [Test log](ai-work-log.md#2026-12-04t060507z-daniel-field-android-6).

**Field Android · Test 5 passed.** Daniel confirmed offline reopening and saved record retention after a phone restart. This closes the restart check left open in Test 4. [Test log](ai-work-log.md#2026-12-04t060130z-daniel-field-android-5).

**Field Android · Test 4 passed.** Daniel confirmed three distinct offline drafts reopened with their own information. A full offline restart with all three drafts remains to be checked. [Test log](ai-work-log.md#2026-12-04t055924z-daniel-field-android-4).

**Field Android · 3E passed.** Daniel reported the incomplete draft saved and reopened as expected. Follow-up after testing: return to Records on successful Save to edit later. [Test log](ai-work-log.md#2026-12-04t055350z-daniel-field-android-3e).

**Field Android · Test 3D.** Daniel confirmed submission was blocked with a blank photo description. Next is 3E, saving and reopening an incomplete draft. [Test log](ai-work-log.md#2026-12-04t055156z-daniel-field-android-3d).

**Field Android · Test 3C · December 4 UTC.** Daniel reported that Notes accepted the test characters but indentation was off and typing pauses repeatedly caused focus loss. Next is 3D. [Test log](ai-work-log.md#2026-12-04t055051z-daniel-field-android-3c).

**Field Android testing · December 4 UTC.** Daniel reported 3A passed and 3B rejected invalid counts but gave misleading feedback for a large integer. Continue with 3C. [Test log](ai-work-log.md#2026-12-04t054515z-daniel-field-android-3ab).

## Employee roles and invitation release

The employee release integrates the remaining features with the deployed [inquiry workflow](handoffs/2026-12-03-inquiry-forms-workflow.md). See the [work log](ai-work-log.md#2026-12-04t060648z-seth-release-employee-roles) for scope and verification.

## Mobile menu fix deployed · December 3 Mountain time

**Verified live.** [PR #122](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/122) merged at `a989ab2`; [run 47274926421](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47274926421) deployed the exact version to intex-web and passed two Ready/Green checks with database and staff ready. Live Chromium/WebKit passed 16 viewport combinations at four scroll positions and 40 public-page checks. The open menu stays above the animated logo and keeps scrollable full-size items on short screens. Daniel's [QA card #76](https://trello.com/c/7wWd6kNf) is synchronized. This supersedes the earlier local-only release hold and Trello block. Physical-phone and screen-reader checks remain open. [Release, monitoring and rollback record](handoffs/2026-12-03-mobile-homepage-qa.md).

## December 4 UTC · Everything editable in the Website editor

Implemented, pushed to main, not yet confirmed on the hosted editor: automatic selection of every text, photo and box on each page, plus an Add to this section tool for text, buttons, approved photos, shapes and live data trackers. See the [work log](ai-work-log.md#ivy-editor-everything-editable) for limits and verification.

## December 4 UTC · Website editor controls

**Verified locally.** The [editor tests](ai-work-log.md#2026-12-04t030627z-daniel-editor-controls) cover header arrangement, explicit moves between drafts, whole FAQ rows, social links, and cropping all three original Home pillar photos. The editor preserves approved files when publishing. This supersedes earlier instructions to replace the two original Home photos. [Released to intex-web](ai-work-log.md#2026-12-04t032754z-daniel-editor-controls-release) via PR #111. Public checks passed in Chromium and WebKit at desktop and phone widths. Staff edits were tested with a disposable database.

**December 4 UTC · Field Settings deployed.** PR #107 is live on intex-web. Three fresh Field loads included Settings and matched the offline worker integrity check. This supersedes the pending review note below. [Release evidence](ai-work-log.md#2026-12-04t023909z-daniel-field-settings-live).

**December 4 UTC · Field Settings (pending review).** Account, offline access, encrypted backup and background delivery preferences are collapsed beside the title. Records and Review & send remain visible. [Evidence](ai-work-log.md#2026-12-04t022513z-daniel-field-settings).

**December 3 Mountain time · [Donor receipt intake](handoffs/2026-12-03-donor-receipt-intake.md).** [PR #108](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/108) deployed to AWS at `0c4b2f2`. All six live form paths passed at 390 and 1366 px. Private submission, email and AI checks used synthetic fixtures. The private form saves one unverified gift report and refreshes triage. U.S. prompts support review. Other jurisdictions and legal issuer status require finance review. No migration or automatic tax receipt. [Work log](ai-work-log.md#2026-12-04t024925z-daniel-donor-receipt-release).

**December 4 UTC · Field release.** PR #96 merged and passed all four checks. The hosted app still shows the previous offline passphrase screen. Later university copy tests blocked deployment. See [release evidence](ai-work-log.md#2026-12-04t021632z-daniel-field-main-release).

**December 4 UTC · Field access check.** The live Field app accepted an existing staff session, then requested the older separate offline workspace step. The localhost preview uses synthetic accounts. PR #96 now labels that distinction and links to live Field.

**December 4 UTC · [Three first-time user tests](handoffs/2026-12-03-field-novice-qa.md) in PR #96.** An AI tester and separate reviewer identified and addressed navigation, validation and delivery-state confusion. A Chrome test recovered all ten photos offline and the independent synthetic staff account found all ten entries after reconnect. Human and Android acceptance remain open.

**December 4 UTC · Field save actions in PR #96.** Save and queue sends a completed entry automatically when connected and signed in. Save to edit later keeps a local draft. Chrome verified both paths, including offline reload and reconnect. [Test record](ai-work-log.md#2026-12-04t015003z-daniel-field-save-actions).

**December 4 UTC · Draft and review distinction in PR #96.** Unfinished drafts stay in Records. Required items are visible before review. A previous delivery remains visible if a correction is incomplete. Local browser, queue and server validation checks passed. [Evidence](ai-work-log.md#2026-12-04t014254z-daniel-field-review).

**December 4 UTC · Field project list in PR #96.** Local previews reuse one sample project and one sample business. Chrome verified the two choices and separate handling of same-name records and multi-pillar projects. [Work log](ai-work-log.md#2026-12-04t014011z-daniel-field-choices).

**December 4 UTC · Shared credential check in [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96).** The in-app employee form now appears directly on Field. Local tests exercised identical synthetic credentials on both screens, reuse of the admin session and Viewer restrictions. The live site still served the earlier passphrase build at inspection. Review and deployment remain pending.

**December 3 · [Inquiry replies for staff review](handoffs/2026-12-03-inquiry-email-plan.md#two-emails-for-an-inquiry).** Live on AWS in [PR #100](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/100). One receipt reached Gmail. SES accepted it in 290 ms. The first AI draft appeared and later answers changed the triage. Replacement generation failed, so the previous draft remained blocked. Recovery merged in [PR #102](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/102). The live review queue recovered a single staff template with the missing answers flagged. [PR #103](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/103) captured all six confirmations in 18–41 ms on merged main. [Final rollout](handoffs/2026-12-03-inquiry-email-plan.md#final-live-inquiry-check) passed. SES accepted the final test in 343 ms. Gmail showed one receipt for each test. A fresh AI draft using both forms is waiting for staff QA. Neither test reply was sent.

**December 4 UTC · Field sign-in in [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96).** Shared employee login returns to Records and new workspaces have no additional password. Chrome verified the flow with simulated MFA and offline device verification. See [acceptance evidence](backend/field-acceptance.md). Review, physical phone testing and AWS verification remain open.

**December 3 · [Donor inquiry update](handoffs/2026-12-03-zeffy-guest-donations.md#major-gift-inquiries).** The [deployed page](https://solomonriseandcare.1-06.is404.net/#/work-with-us) leaves only Choose your path in the hero, offers direct giving above the donor form and directs gifts over US$10,000 to a donor inquiry. SR&C still needs to finish Zeffy setup.

**December 3 · Field location recovery in PR #96.** The connected entry screen now retries a slow location fix, keeps a valid reading on failed refresh and ignores late results from a previous form. Real device accuracy and hosted acceptance remain open. [Checks](ai-work-log.md#2026-12-04t012229z-field-owner-location-recovery).

**December 3 · Field save and delivery feedback in PR #96.** Explicit saves now show a confirmation time. Each queued entry shows offline, waiting, interrupted or receipt-confirmed status beside its actions. [Evidence](ai-work-log.md#2026-12-04t011844z-field-owner-save-send-feedback).

**December 3 · Field entry requirements checked in [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96).** The form now has distinct project and pillar dropdowns, hours and extra minutes, required indicators and read-only review information. [Local checks and limits](ai-work-log.md#2026-12-04t011226z-field-owner-entry-inputs).

**December 3 · Field navigation ready for review.** The connected field UI now puts Records and Review & send together, shows missing items on both screens and lets staff save and review a draft in one step. [Local evidence and limits](ai-work-log.md#2026-12-04t010523z-field-owner-navigation). Pending teammate review and hosted and physical Android checks.

**December 3 · [Student challenges and volunteer interest](decisions.md#december-3-2026---university-ideas-and-volunteer-interest).** Five fictional problems invite student ideas through the inquiry form. Volunteer interest carries no placement guarantee. On AWS before the copy change, all six inquiry types saved once and matched the staff inbox. All six test records were archived and verified after reload. [PR #97](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/97) deployed on [AWS](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47243176857). All 18 post-release type and viewport checks passed. [Trello](https://trello.com/c/4g1jyU2p)

**December 3 · [Zeffy form deployed](handoffs/2026-12-03-zeffy-guest-donations.md#aws-release-and-payment-readiness).** The link above volunteering opens the [interactive form](https://solomonriseandcare.1-06.is404.net/#/work-with-us?donate=1). Zeffy requires SR&C to link its bank before accepting payments. Recheck the suggested amounts before launch. No donation or receipt was tested.

**December 3 · [Staff KPI dashboard live on AWS](https://solomonriseandcare.1-06.is404.net/#/admin/dashboard).** The live Editor view loaded the inquiry totals, status breakdown and new inquiries by type. Admins see actual funding, next month’s projection, estimated monthly net burn and runway below inquiries. Enter unrestricted cash to calculate runway when burn is positive. Estimates stay in the current view. [Release checks and limits](ai-work-log.md#2026-12-03t233147z-daniel-kpi-aws-release).

**December 3 · [Inquiry release #90 live on AWS](handoffs/2026-12-03-inquiry-email-plan.md#aws-release-and-email-activation).** Required email validation passed all six hosted paths. The new private page rejects missing invitations. [Automatic confirmations are live](handoffs/2026-12-03-inquiry-email-plan.md#production-email-activation). The production test reached the inbox exactly once. SES accepted the message in 331 ms. Staff verified the saved partnership responses and archived the test. Bounce alerts reached the monitored inbox.

**December 3 · [Tailored partnership forms](handoffs/2026-12-03-inquiry-email-plan.md#tailored-partnership-form) verified locally.** Daniel confirmed receiving the earlier samples. The revised confirmation previews the next questions. Both existing test links opened the two steps on the test Mac. A separate browser submission saved the answers for staff. The later [live verification](handoffs/2026-12-03-inquiry-email-plan.md#production-email-activation) supersedes the local-only status.

**December 3 · Two Gmail examples received.** The [inbox check](ai-work-log.md#2026-12-03t222206z-daniel-inbox-smoke-test) verified locally generated university and volunteer confirmations, sent separately through the requester’s Gmail. Both temporary forms opened with the correct selection. The deployed service and SES remain untested by this check.

**December 3 · Reviewed email workflow built locally.** [Drew’s handoff and verification](handoffs/2026-12-03-inquiry-email-plan.md#drews-handoff-and-reviewed-sends) cover staff previews, protected donor updates, preferences, delivery attempts and retry limits. Automatic confirmations subsequently went live. Reviewed staff mail was outside that live test.

**December 3 · Low-bandwidth UI baseline reviewed.** Use the connected `/field/` UI on current main for the upcoming fixes. The field owner is identifying the screens and issues. Preserve the distinction between local save, confirmed delivery and staff review, and keep the Android offline, bandwidth and accessibility checks visible. [Requirements and outstanding verification](ai-work-log.md#2026-12-04t005404z-field-owner-low-bandwidth-ui-baseline).

**December 3 · Drew’s field update deployed to Elastic Beanstalk.** [PR #82](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/82) went live in the [deployment of c4ad12d](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47215290353). The hosted field page serves the new workspace and receipt indicators. The exact School Fee Support visit still needs authenticated receipt and independent review verification. [Release record](ai-work-log.md#2026-12-03t222921z-seth-drew-field-aws-release).

**December 3 · Drew’s field app handoff verified locally.** The connected app on `main` already contains Drew’s connected field implementation and a newer public results view. The local `codex/drew-field-presentation` branch carries over the original Records layout and shows queued entries and server-confirmed delivery receipts separately. See the [handoff investigation and verification](ai-work-log.md#2026-12-03t215505z-seth-drew-field-presentation). Native Chrome verified ten synthetic offline entries, resumed delivery and independent staff access. Seth’s hosted School Fee Support receipt and independent review remain unverified.

**December 3 · [Authenticator fix live on AWS](handoffs/2026-12-03-authenticator-store-release.md#first-visit-fix-deployed).** Both readiness endpoints passed. All 12 live browser scans decoded the correct store without a cookie choice. Five phone and tablet profiles passed with simulated pairing. Physical installation remains unverified.

**December 3 · [Employee-only release check](handoffs/2026-12-03-in-app-staff-mfa.md#employee-only-release-check).** The live form already asks for employee username and password. Mandatory MFA is pending. [Draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) removes the public account demo and keeps the authenticator flow on Ivy’s page. The project console showed only staging in us-west-1. Provision production Cognito, apply the owner migrations, verify existing staff links and rehearse a linked Admin before merging.

**December 3 · [Mandatory staff MFA](handoffs/2026-12-03-in-app-staff-mfa.md#required-mfa-for-every-staff-sign-in).** [Draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) replaces password-only onboarding with an Admin invitation and requires authenticator verification on every new sign-in. The local Admin-to-Admin test passed with simulated Cognito and disposable PostgreSQL. Keep production on hold pending the project pool, permissions, migrations, verified existing staff links and a real invitation rehearsal.

**December 3 · Inquiry confirmations built locally.** All six website inquiry types have a confirmation and private follow-up form. Admin and Editor can see the saved details. [Local verification and release steps](handoffs/2026-12-03-inquiry-email-plan.md#local-implementation) update the earlier proposal. SES is off. Partnership migrations 105 and 106, sender setup, production access, deployment and real delivery tests remain open.

**December 3 · Operational field sync enabled.** School Fee Support is available under Education. Ivy and Drew have matching field access and need to enroll their authenticators before the first hosted capture and review.

**December 3 · Education release live on AWS.** PR #75 deployed as `32406e9`. Beanstalk returned Ready/Green and the fresh browser matched the PostgreSQL-backed API’s empty result. [AWS receipt](handoffs/2026-12-03-website-database-baseline.md#aws-release-and-education-browser-receipt). A populated production record and independent SQL match are still unverified.

**December 3 · Public donation and inquiry tickers live on AWS.** PR #80 deployed as `3ca7005` after the owner applied migration 104. Fresh Home and Impact tabs matched the production API and redacted PostgreSQL readback. Both showed their empty states because no approved releases were available. [AWS release and verification](handoffs/2026-12-03-measurement-tickers.md#aws-production-release-and-redacted-readback).

**December 3 · Home program figures verified on AWS.** PR #86 shipped in `0d97ede`. A fresh signed-out browser showed all three empty states, matching both the production app API and an independent redacted PostgreSQL query with zero eligible records for each figure. [AWS release and verification](handoffs/2026-12-03-website-database-baseline.md#home-program-figures-on-aws).

**December 3 · Website database checklist started.** Fresh-tab checks on the AWS site found that all 13 advertised public routes rendered while their CMS publication and site settings responses were empty. Education showed the expected empty state for released field observations. [Route baseline and proposed implementation order](handoffs/2026-12-03-website-database-baseline.md). Authenticated writes, labeled demo persistence and redacted database matches remain open for the other routes.

**December 3 · On-canvas animation editing.** The [interaction and test notes](handoffs/2026-12-03-direct-motion.md) cover dragging Start and End, live inspector values, phone controls and the local save-to-visitor check. See the associated PR for release status.

**December 3 · Simpler Website editor (local branch, not merged).** Adds Left, Center and Right placement, brand palette, font choices, four new section types, Before and after, and a Simple or Advanced switch. See the work log entry editor-simple-tools. Needs review and a hosted round trip test before release.

**December 3 · Field app deployed to Beanstalk.** Migrations 102/103 are installed. Operational delivery remains disabled pending eligible accounts, MFA configuration and an approved project or business. See the [production release receipt](ai-work-log.md#2026-12-03t194200z-seth-field-production-release).

**December 3 · AWS field release candidate reconciled.** The existing Beanstalk environment is healthy and serves the practice field app. The complete field release remains pending schema-owner review, verified live migration/configuration and hosted acceptance. See the [release preflight](ai-work-log.md#2026-12-03t184504z-seth-field-aws-release-preflight).

**December 3 · Website images and visitor verification.** [Image editing and publication checks](handoffs/2026-12-03-site-images.md) covers logo and photo replacement, private drafts, one-step publication and the public readback. The candidate passed local storage, browser and package checks. Check the release PR for AWS status before assuming it is live.

**December 3 · [Employee MFA coverage update](decisions.md#employee-mfa-coverage-update).** Production Cognito, scoped permissions and owner migrations are in place. The latest private owner verification reported 1 of 5 active Admins linked. The isolated HTTPS rehearsal passed readiness, disposable Viewer recovery and MFA-capable rollback. The release bundles staff MFA settings and a server-side secret reference. The operator explicitly approved proceeding with four unlinked accounts, and the linked Admin will coordinate their onboarding.

**December 3 · Staff MFA release remains on hold.** Seth reports that production Cognito now exists. The [staging runbook](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/90a8cb86b1be26d1dce32d87319715ca0679c034/docs/backend/staff-staging-test.md) covers an earlier hosted sign-in. [Draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) still needs verified production employee links and a separate HTTPS rehearsal of its in-app flow. See the [readiness review](decisions.md#december-3-2026---staff-mfa-readiness-review).

**December 3 · Defer the Mission poster on smaller phones.** [Mission poster loading and QA](handoffs/2026-12-03-mission-poster.md) records the live workshop check and the follow-up for a slow connection. The video still requires Play.

**December 3 · Edit motion paths and groups on the canvas.** [Mission and editor verification](handoffs/2026-12-03-mission-studio.md) covers the new Home example, authoring controls and release checks. The separate community film remains outstanding.

**December 3 · Prepare the site to read scroll paths, groups and copies.** [Motion paths, groups and overview media](handoffs/2026-12-03-motion-paths.md) describes the compatible reader. Verify its release before the editor can write the new fields.

**December 3 · Edit individual entrances and exits in the Website editor.** [Animation controls and QA](handoffs/2026-12-03-animation-inspector.md) covers effects, timing, playback, private drafts and publication. Use the linked deployment run and a matching live package to confirm rollout. Existing content keeps its original appearance unless an editor publishes a change.

**December 3 · [Individual donor options](handoffs/2026-12-03-zeffy-guest-donations.md#individual-donor-inquiries).** [Draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) keeps the inquiry form and adds an optional Zeffy link for individuals before and after sending. All 25 frontend suites, 16 browser cases and packaged inquiry checks at two widths passed locally. Online giving remains off.

**December 3 · Prepare hosted pages to store and display element motion.** [Motion compatibility and release notes](handoffs/2026-12-03-element-motion-support.md) covers animation validation, playback and the rollout order. This compatibility release has no authoring controls. Let it settle across the environment before enabling the inspector.

**December 3 · Edit text, frame photos and recover a first draft.** [Editor guide and test coverage](handoffs/2026-12-03-editor-framing.md) covers the 234 selectable targets, photo controls, template recovery, keyboard actions and size stepper. Verify the separate compatibility deployment before merging. The [first draft handoff](handoffs/2026-12-03-first-draft-recovery.md) explains when to offer the template.

**December 3 — Field teammate transfer prepared; AWS work paused.** Drew requested a source ZIP for an authorized teammate to launch. [Transfer instructions](handoffs/2026-12-03-drew-field-teammate-transfer.md) include all tracked frontend/admin/backend/database/deployment dependencies and the existing test evidence. Project account754947719325/us-west-1 is now reached as `Intex-AppDeployer/student-admin`, superseding the earlier account mismatch. CloudShell credential retrieval returned500; Drew approved restarting `intex-daniel-dev-shell`, but AWS denied `cloudshell:StopEnvironment`, so restart did not proceed. [Access receipt](handoffs/2026-12-03-drew-field-live-integration.md#daniels-cloudshell-follow-up). PR28 now reports conflicts against newer main; reconcile and retest before release. No merge, live migration/configuration or deployment; physical/manual/human acceptance limits remain.

**December 3 · [Work With Us navigation](handoffs/2026-12-03-zeffy-guest-donations.md#navigation-recheck).** The blue button and original homepage link now lead to Work With Us in [draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56). Direct giving stays on that page. All 25 frontend suites and 12 browser cases passed locally. The preview remains read-only pending SR&C’s Zeffy setup and approval.

**December 3 · Keep public pages readable and prepare the editor for photo positioning.** [Delivery and compatibility checklist](handoffs/2026-12-03-page-delivery-and-photo-compatibility.md) describes the mobile table, contrast changes and precompressed website. Deploy the shared photo model to every instance and verify it before enabling the picker.

**December 3 morning · [Guest giving draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56).** All 40 overnight recovery cycles passed. After reconciling the editor and inquiry changes through `df20580`, [local checks](handoffs/2026-12-03-zeffy-guest-donations.md#overnight-results) again verified all four guest inquiry paths and one record per retry. The preview is read-only. SR&C still needs to complete Zeffy setup.

**December 3 · Follow up on repeat inquiries and export filtered results.** [Staff workflow and verification](handoffs/2026-12-03-inquiry-history-and-export.md) covers the website editor rollout and local verification of related inquiries and the Admin CSV. The CRM additions require a fresh release and hosted check.

**December 3 website editor.** [Editor use and verification](handoffs/2026-12-03-visual-editor.md) records the deployed inquiry and field release, then local checks of direct page editing, private draft recovery and publication. The public defaults and reviewed content stay intact. Confirm the candidate on AWS after the release workflow completes.

**December 3 inquiry and field recovery.** [PR #55 and follow-up checks](handoffs/2026-12-03-inquiry-and-field-recovery.md) include hosted release verification, inbox return, late submissions and original-visit retries. The follow-up passed local checks and awaits release verification.

**December 3 guest donation candidate.** The [local Zeffy preview](handoffs/2026-12-03-zeffy-guest-donations.md) opens from Donate and keeps prefilled inquiries available to guests. The provider reports incomplete nonprofit setup. No payment was submitted and production remains unchanged. See the handoff for test evidence and limits.

**December 3 staff recovery released.** [PR #54](handoffs/2026-12-03-overnight-staff-readiness.md#hosted-verification-on-9dd733c) reached Green twice on 9dd733c. The live directory kept a cancelled draft and cleared an explicitly discarded one. A separate monitor saw connection failures, despite all 897 two-second rollout probes passing. The [packaged runtime and field rotation changes](backend/rolling-releases.md#december-3-release-checks) passed local checks. [Synthetic recovery](../ops/database/recovery/README.md) passed on PostgreSQL 16 and 18. Hosted restore, alert delivery, physical Android and manual accessibility acceptance remain open.

**December 3 first-time staff phone test passed.** [Staging evidence](handoffs/2026-12-03-in-app-staff-mfa.md#first-time-phone-result) confirms enrollment, returning authenticator sign-in and Viewer access. This supersedes earlier pending phone-test notes. Production setup remains open. [Guest giving](decisions.md#december-3-guest-giving-and-optional-donor-profiles) does not require a site account. No public account behavior changed in this review.

**December 3 staff recovery candidate.** [Staff interruption checks](handoffs/2026-12-03-overnight-staff-readiness.md) passed locally on disposable data. The AWS console showed an available automated snapshot. An AWS restore and an alert recipient for application errors remain unverified.

**December 3 login design correction, local demo.** The [restored logo link and dedicated login page](handoffs/2026-12-03-logo-login.md) supersede the dialog described below. The initial form controls matched Ivy’s build at phone and desktop widths. Synthetic public and staff browser tests passed. Production configuration and real first-time staff enrollment remain pending.

**December 3 public login, local demo.** [Same-page account access](handoffs/2026-12-03-public-account-dialog.md) passed synthetic registration, phone-code simulation, private profile editing, repeat sign-in and unfinished inquiry preservation. Staff use a separate invitation. The new staging employee reached password replacement. Phone setup remains pending. The live service still has no public registration or verified organization management.

**December 3 in-app staff MFA is in staging development.** The [production handoff](handoffs/2026-12-03-in-app-staff-mfa.md) records a separate staging API client, a local login using the employee design, the tested owner linking scripts and a locally checked production template. AWS denied pool creation. The [real in-app Viewer sign-in](handoffs/2026-12-03-in-app-staff-mfa.md#returning-sign-in-on-december-3) passed after a retry. A separate first-time enrollment invitation was delivered. Production provisioning and approved employee links remain pending. The hosted login remains unchanged.

**December 3 staff release.** [Release 8dff9ea](handoffs/2026-12-03-admin-mobile.md#hosted-verification-on-8dff9ea) passed the hosted receipt and archive checks after 87 local role and navigation checks. At 320 pixels, the inbox table fit the available 253 pixels and both update controls were visible. Across #51 and #53, 2,157 HTTP requests and 353 browser checks passed. On the emulated slow network the field heading appeared at 2,492 ms, while the largest paint on Work With Us still took 11,560 ms. Physical-device and screen-reader acceptance remain open.

**December 3 workflow release.** [Release 7c2d464](handoffs/2026-12-03-workflow-and-speed.md#hosted-verification-on-7c2d464) passed 1,086 HTTP samples, 113 mobile donor journeys and 62 landscape keyboard checks. The same synthetic receipt appeared in the New queue, then in Closed after staff saved and reloaded. Field media and business metrics remain device-only. Automatic email and approved financial and impact totals remain open.

**December 3 resumed field app:** frozen review candidate integrates known main `d49159d` in PR28. All50 backend tests (no skips),25 frontend suites,37 migration/catalog/runtime probes, native stale-shell retry/ten-photo/admin/recovery checks and six Lighthouse100 snapshots pass locally. Frozen implementation `fe06641` passed all four GitHub jobs in run47149386348; deployment skipped, PR28 read back mergeable. A documentation-only receipt follows the tested app. [Current handoff](handoffs/2026-12-03-drew-field-three-round-qa.md#frozen-review-candidate-on-main-d49159d) distinguishes local/pushed/reviewed/deployed/owner-enabled states. Full acceptance remains open for authorized owner activation, Android, independent human use, manual accessibility and production restore.

**December 3 staff sign-in code deployed.** [PR #29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) merged and [release 1b43df7](handoffs/2026-12-03-staff-mfa-release.md) reached Ready and Green. Staging passed authenticator enrollment, replacement and a fresh returning login. The live site still uses passwords. The team must resolve staff coverage and complete the separate production setup before enabling MFA. This supersedes earlier pending merge and deployment notes below.

**December 3 recovery test passed.** The [recovered Viewer](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-returning-sign-in-after-recovery) signed out and signed back in with the replacement authenticator. Chrome retained Viewer access after reload. [PR #29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) includes a [first-time installation guide](backend/staff-cognito-mfa.md#first-time-installation). This supersedes the pending staging sign-in checks below. Production still uses password login.

**December 3 replacement enrollment passed.** The [staging Viewer regained access](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-replacement-enrollment-verified). A separate repeat login with the replacement is pending. [PR 29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) adds an [authenticator installation guide](backend/staff-cognito-mfa.md#first-time-installation), reconciles the latest staff, editor and inquiry work, and keeps the existing production login mode. Local checks passed. GitHub checks, merge and deployment need separate verification.

**December 3 staging reset succeeded.** The [Viewer reset](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-viewer-reset-verified) ended the old app session even after access was restored. Cognito removed only the Viewer’s authenticator. The Admin stayed signed in. Replacement enrollment and a new regular Viewer sign-in are pending. Production was unchanged.

**December 3 recovery Viewer enrolled.** [AWS verification and the Viewer dashboard reload](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-viewer-enrolled) passed. The separate administrator must sign back in after the demo restart. Session revocation, replacement enrollment and a fresh Viewer sign-in are pending.

**December 3 recovery invitation delivered.** The [separate staging Viewer](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-invitation-delivered) is mapped in the restarted local demo. Both password prompts passed. Viewer enrollment, role verification and replacement are pending. The administrator’s factor and production are unchanged.

**December 3 repeat staging sign-in passed.** Daniel confirmed a fresh sign-in and the [second dashboard survived a reload](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-repeat-staff-sign-in-verified). This supersedes the pending phone-code check below. An optional separate Viewer mapping and [recovery rehearsal](backend/staff-cognito-mfa.md#recovery-rehearsal) are ready locally. Both frontend builds, browser tests, simulated replacement and the PostgreSQL session-revocation test passed. A second staging invitation, supervised Cognito recovery and release review remain open. The original administrator and production are unchanged.

**December 3 first staging sign-in passed.** Daniel completed authenticator setup and the [local dashboard survived a reload](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-first-staff-sign-in-verified). This supersedes the pending first-login entries below. Separate setup and sign-in buttons, recovery guidance and a single sign-out redirect are local. Both frontend builds, 11 authentication tests, responsive browser checks and simulated recovery passed. A separate staging browser reached the returning password prompt. A fresh phone code, supervised recovery and release review remain open. No production change.

**December 3 staging client changed.** The [replacement client](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-local-sign-in-correction) permits initial sign-in. The level 4 request blocked the invited username before password entry. [First-time setup](http://127.0.0.1:4191/auth/enroll) now reaches the password screen. Password change and authenticator enrollment remain pending.

**December 3 staging recheck.** The staging pool has an active Managed Login domain, two branded clients and an invited demo user. The [local enrollment attempt](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-enrollment-recheck) stopped before a password change. Real MFA enrollment, a second login and recovery are pending.

**December 2 staging login ready for phone enrollment.** Seth created the pool. The [ten scoped permissions](handoffs/2026-12-02-staff-mfa-staging-access.md#staging-access-verified) are verified. The [local app](backend/staff-cognito-mfa.md#real-cognito-with-the-local-staff-app) reaches the real Managed Login form. The demo invitation arrived. Physical enrollment, authenticated dashboard and recovery remain unverified. Production was unchanged by this work.

**December 2 rollout decision.** Daniel selected the authenticator app. The earlier account and pool blockers below were superseded by Seth's provisioning. The staging app runs locally on the Mac.

## Local passkey feasibility, December 2, 2026

A virtual authenticator passed enrollment and sign-in in an isolated Chromium test using WebAuthn and Node. The phone demo still uses authenticator codes. Real-device testing, enrollment, recovery and staff session integration remain open. [Evidence and options](backend/staff-cognito-mfa.md#passkey-feasibility-december-2)

## Travel sign-in recommendation, December 2, 2026

The local demo uses an authenticator app. Same-device passkeys are proposed for simpler travel sign-in. The team still needs to verify provider support, recovery and slow-network performance. [Travel and coverage](backend/staff-cognito-mfa.md#staff-travel-and-weak-coverage)

## Local staff phone demo available, December 2, 2026

The [local test instructions](backend/staff-cognito-mfa.md#local-phone-demo-december-2) cover a first QR scan, repeat sign-in, lost-phone recovery and authenticator replacement. Chromium exercised the flow using a software QR reader. All 14 backend tests also passed. AWS denied the staging pool creation request under the project deployer role. The local demo uses a simulated provider. Real pool enrollment and a phone trial remain open.

## Staff MFA integration ready for staging review, December 2, 2026

The branch connects Seth's Cognito callback to the current employee login and staff schema. Fourteen backend tests, both frontend builds and the mobile Chromium login check passed locally. At initial review the region had zero pools and the deployed login advertised the legacy password flow. The staging update above supersedes that inventory. [Requirement, costs and rollout](backend/staff-cognito-mfa.md)

## Our work navigation review

**Verified on the hosted site.** [Release 76659a7](handoffs/2026-12-03-our-work-navigation-qa.md#hosted-verification-on-76659a7) kept all 24 focused actions fully visible across four viewport sizes. The rollout recorded 1,140 successful fresh HTTP checks, 130 successful donor journeys and 69 landscape rounds. Only the 40 rounds on the prior version showed clipping. The earlier archived inquiry still appeared once with its original details. Physical-device and screen-reader acceptance remain open.

## Fresh connections during rollout

**Verified observation on #48.** The [final counts](handoffs/2026-12-03-fresh-connection-monitoring.md#final-counts-and-monitor-verification) show 939 successful HTTP samples alongside 23 failed browser rounds on the test Mac. The cause remains unconfirmed. PR #49 changed the monitoring tools without deploying another application. The final tool check passed all 90 HTTP requests and 11 Chrome rounds.

## Inquiry interface review

**Verified on the hosted site.** [Release ae09467](handoffs/2026-12-03-inquiry-interface-qa.md#hosted-verification-on-ae09467) passed 1,188 HTTP samples and 208 completed browser rounds. One separate check still saw the previous privacy behavior during instance rotation. After deployment, all six response checks matched the package and one fictional donor receipt matched the staff record. Staff verified the archive after reload. Unsent form text remains in the open tab only. The [48-run review](handoffs/2026-12-03-inquiry-interface-qa.md#deployment-history-at-the-start-of-review) covers the earlier release history.

## Rolling release and browser checks

**Verified release, December 3 UTC.** [Build fa7488f](handoffs/2026-12-03-rolling-release-qa.md#verified-release-on-fa7488f) passed 987 HTTP checks and 214 completed fresh-browser rounds. The workflow waited through five Red observations and required two consecutive Ready / Green checks on the deployed version. All eight test inquiries were archived with zero active. The [offline field checks](handoffs/2026-12-03-rolling-release-qa.md#offline-field-checks) cover device storage and queue behavior.

## Public and staff startup during release

**Verified defect on 6036a68 rollout.** A real browser saw HTTP 404 on versioned JavaScript in 13 of 30 fresh profiles across the sampled window. Both the old and new filenames failed during the overlap. The [package change and browser check](backend/rolling-releases.md#check-the-browser-through-the-whole-release) passed the [next monitored deployment](handoffs/2026-12-03-rolling-release-qa.md#availability-samples).

## Staff Cognito staging and rolling deployments

**Verified configuration, December 3 UTC.** SR&C has an invite-only Cognito Essentials pool in `us-west-1` with required authenticator-app MFA. `Intex-AppDeployer` has ten setup and recovery permissions scoped to that pool until 2026-12-06 06:12:15 UTC. The requester will configure Managed Login and exercise sign-in and lost-phone recovery with a demo account.

**Verified configuration, December 3 UTC.** `intex-web` saves Rolling with additional batch, Fixed batch size 1, and `/health/ready` for its default process. The load balancer reports one healthy target. The app version stayed the same and Auto Scaling reports desired 1, min 1, max 2. Release continuity remains to be measured on the next approved application deployment. [Deployment runbook](backend/rolling-releases.md)

## Monitored consent release

**Verified result, December 3 UTC.** The [one-time consent exercise](handoffs/2026-12-03-consent-practice.md#hosted-result) passed on `59481e8`. Confirmation persisted and the fictional page disappeared for returning and new visitors. File access and cache removal remain outside the exercise. The merged monitor and main push filter in `105588f` left the application version unchanged.

**Observed deployment interruption.** The [release monitor](handoffs/2026-12-03-monitored-consent-release.md#availability-evidence) recorded six HTTP 502 responses in 39 requests with the previous settings. The next monitored release will exercise the [saved rolling settings](backend/rolling-releases.md).

## Rolling release preparation

**Verified baseline.** Two requests briefly returned HTTP 502 during previous deployments. The environment used one minimum instance and updated all targets at once. Two settings changes rolled back during the stack update. The operator saved `/health/ready` directly on the target group while Beanstalk still declared `/`. The December 3 configuration update reconciled both paths and saved the rolling settings.

## Five hosted QA rounds

**Verified result, December 3 UTC.** [Release 1036c8f and five repeatable checks](handoffs/2026-12-03-five-round-hosted-qa.md) supersede the earlier review and pending-hosted notes below for inquiry follow-up, repeat submissions, staff totals, page drafts and field recovery. All six release runs passed. AWS reported Ready / Green and RDS available. Both synthetic inquiry batches were archived and all four testers disabled. The hosted consent list was empty. Withdrawal and linked-copy checks used local fixtures only. Two brief HTTP 502 interruptions recovered after reload. [Release and rollback](handoffs/2026-12-03-five-round-hosted-qa.md#release-history-and-rollback)

## Repeat inquiry contact fix under review

Two concurrent requests reproduced duplicate contacts. With the fix, six local browser submissions shared one contact while retaining six conversations. Hosted verification is pending. [CRM01 evidence](handoffs/2026-12-02-work-with-us-crud.md#repeat-public-inquiries)

## Field app entry under review

The [staff shortcut follow-up](handoffs/2026-12-02-drew-field-database-connection.md#staff-shortcut-follow-up) opens the offline app from the staff header. Both hosting layouts passed a local Chromium offline reopen. The capture fix preserves distinct consecutive records and resumes unfinished work.
## Full field app implementation — December 2, 2026

**Verified local result:** four-type encrypted offline capture, resumable private photos, independent consent/review, preserved conflicts, Admin release/public projections and session MFA now connect to the existing PostgreSQL model on `codex/field-complete-checklist`. Ten offline photos survived native desktop Chrome close/reopen and delivered exactly once after lost ACKs; six Lighthouse screens scored100; compressed field content was readable in2.6 seconds under the recorded throttle. Prepared migrations102/103 are owner-review drafts, not live schema changes. Android is unavailable; hosted activation, independent tester, manual accessibility, deployed cold audits and production restore remain open. [Current evidence/owner handoff](handoffs/2026-12-02-drew-field-completion.md), [acceptance register](backend/field-acceptance.md), [user guide](field-app-guide.md). No final DONE or deployed-service claim.


Current field continuation complements the separate [practice-store/staff shortcut PR30](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30). Production legacy bookmarks now open the encrypted recorder in PR28; the old shipped draft-loss audit is preserved. Local six-screen accessibility and field/public/admin/pillar load checks pass. Owner AWS access/activation, review and final device/independent/restore acceptance are still pending. [Final source/test receipt](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

Field PR28 is reconciled with merged inquiry PR31 and shortcut/practice PR30 at main `9f3fbf5`. Combined local verification passes24 frontend suites,7 backend tests, shipping-mode native recovery/load checks and six accessibility100 snapshots. Source is not merged/deployed or owner-enabled; AWS-dependent activation stays on hold. [Current receipt](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).


PR28 also preserves merged PR36 as a separate generated-text practice entry. It cannot enable real capture/public APIs. Current combined regression passes24 frontend and8 PostgreSQL tests; operational activation remains owner-gated and Android/manual/independent/restore acceptance is pending. [Current completion receipt](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

## Wednesday FigJam evidence · December 2, 2026

The [Wednesday section](https://www.figma.com/board/9TN4cvL1VD2zbcMZGEgjY7/2026F-INTEX-Figma-template-1-06?node-id=8405-364) contains the team's backlog, burndown, sprint goal, peer feedback, and five page evaluations. The hosted landing page and four signed-in local admin pages each scored 100/100 on desktop Lighthouse accessibility. The team still needs a deployed save confirmation and matching redacted database row for the working-page demo.

## 2026-12-02T20:55:00Z - Ivy - Real client content on the public site; gh-pages updated

Original client content from the founders bio, company profile and BYU briefing now replaces placeholder copy across the public pages. Every missing requirement is marked ADDITIONAL INFO NEEDED (search the repo or the site). A reserved impact map spot with a text fallback is on the Impact page. gh-pages was rebuilt with the staff login gate off, as for earlier static demos. 18 verification suites pass. Details and open conflicts (110 vs about 115 employees, Lindley family vs Orchard Charities as funder, legal status wording): [work log](ai-work-log.md#2026-12-02t205500z-ivy-real-content-pass).

## Staff Cognito MFA integration branch, December 2, 2026

The branch adds a Cognito Managed Login callback, shared PostgreSQL cookie sessions and a TypeScript integration example for Ivy's employee login. Cognito mode requires signed proof of password plus authenticator code before issuing a session. The login page wiring, Cognito pool configuration, migration application and live HTTPS acceptance check remain rollout work. [Implementation and rollout](backend/staff-cognito-mfa.md)

## Live GitHub-source release published through AWS Core - 2026-12-02T18:21:21Z

Daniel authorized a live publication. Codex deployed source commit1e8e4c79fb506cccbab943e549f0f5311ec447ba from its successful GitHub Actions ZIP to intex-web as intex-publish-1e8e4c7-20261202T181955Z. AWS reports exact version Ready/Green/Ok; public page/CSS and both health endpoints return HTTP200; database readiness is ready. [Release receipt, source, rollback and limits](handoffs/2026-12-02-live-aws-publication.md).

The published change removes the Log in underline. The old queued rerun was canceled, and a version guard prevented overwriting a concurrent teammate release. No schema/data, IAM or environment-option changes. HTTPS and application CRUD verification remain open; the real publication supersedes the earlier statement that only write simulations had been performed.


## 2026-12-02T18:25:55Z - Ivy - Staff login built locally, not deployed

Verified locally: server-side username/password login with Admin-only account creation and role changes passes 9 tests on a real Postgres engine and a browser run. Assistant proposal: staff_account/staff_session schema, pending reconciliation with the ERD. Not deployed; needs a write-capable DB role, a one-time seed run, and HTTPS for Secure cookies. /admin is still a demo gate. [Work log](ai-work-log.md).

## 2026-12-02T18:07:29Z - Daniel - AWS Core target-role access verified

Verified result: Core now authenticates as Intex-AppDeployer in account754947719325 after reconnecting the Primary OAuth account. Seth's eight managed and two inline policies are readable; infrastructure reads succeed and 14 representative write-action/resource pairs simulate allowed. No writes executed. Data Analytics currently fails before AWS execution with an Unknown tool error; its identity remains unverified.

Beanstalk reports Ready/Green with version gh-60f895479b5ef08eb4a71beb89bda609239fa7c9-46934520831-1; RDS is available/private/encrypted with seven-day backups. ALB has HTTP80 only; the project certificate awaits DNS validation. Old pipeline S3 failure is historical and was not rerun. [Full evidence, limitations and conditional pipeline-edit JSON](handoffs/2026-12-02-aws-core-reconnection-and-access.md). Supersedes earlier target-role inspection denials, not SQL or end-to-end readiness gates.


## Daniel's private PostgreSQL dev connection verified - 2026-12-02T06:50:55Z

Created intex-daniel-dev-shell in the specified VPC/subnet with only intex-daniel-db-client (sg-068100b9e8b7e4915). Seth's supplied script connected with verify-full TLS; live SQL returned `intex_daniel_dev | daniel_migrator`. No table/data changes or migrations. Dev SQL work can proceed separately from CodePipeline, using synthetic data and the vertical-slice PR. [Connection evidence, limits and next step](handoffs/2026-12-02-aws-browser-resume.md).

## Pipeline visible; existing deployment fails on s3:GetObjectAcl - 2026-12-02T05:43:24Z

Fresh IAM sign-in and role switch succeeded. Live intex-deploy view in us-west-1 now shows source success and deployment failure for execution aa86012e; the action reports missing s3:GetObjectAcl. This supersedes earlier pipeline-not-found observations. CloudShell CreateEnvironment and execution-view ListRuleExecutions remain denied. No run started or IAM change made; Seth/admin must identify the denied S3 principal/resource before a narrow fix. [Exact error, artifact and limits](handoffs/2026-12-02-aws-browser-resume.md).

**Access retry 2026-12-02T03:39:17Z:** CloudShell reload and a fresh regional terminal still fail to create an environment; a new intex-deploy page still returns PipelineNotFoundException in us-west-1. The deployment-role session remains active. [Retry evidence](handoffs/2026-12-02-aws-browser-resume.md). No deployment started.

## Daniel's role switch succeeds; pipeline not found and CloudShell denied - 2026-12-02T03:31:30Z

Verified live console session `arn:aws:sts::754947719325:assumed-role/Intex-AppDeployer/student-admin`; this supersedes the previous trust-access blocker. The role lacks cloudshell:CreateEnvironment, preventing CLI use in the switched session. The exact intex-deploy page in us-west-1 returns PipelineNotFoundException. No deployment started. Seth should confirm/create the intended pipeline or supply the correct identifier and arrange the authorized execution path. [Exact errors and limits](handoffs/2026-12-02-aws-browser-resume.md#role-switch-verified-cloudshell-and-pipeline-blockers---2026-12-02t033130z).

## Seth's Beanstalk RDS probe passed; Daniel's access check next - 2026-12-02T03:27:47Z

Seth reports an upload to `intex-web`, Ready / Green, and `{"status":"ready"}` from the deployed Node app. This records a read-only private RDS query over verified TLS from the serving instance. Seth also reports applying the named MFA trust update for Daniel on the pipeline-only `Intex-AppDeployer` role. The live trust, role switch and pipeline access still require readback. Schema adoption and a real write remain open. [Seth-to-Daniel handoff](handoffs/2026-12-02-aws-browser-resume.md#seth-to-daniel-live-database-probe-and-deployment-access).

## Source IAM login verified; target role still denies access - 2026-12-02T01:36:04Z

Live STS confirms student-admin in account455394301525. Console and CLI attempts to assume project Intex-AppDeployer fail; CLI returns AccessDenied. Source policy simulation allows the action with supplied MFA=true, and an MFA device is enrolled, but target trust and actual session MFA remain unverified. This supersedes the root-login blocker below. Next Seth/project administrator reads current role trust and policies; [exact commands and evidence](handoffs/2026-12-02-aws-browser-resume.md#iam-login-verified-project-role-assumption-denied---2026-12-02t013604z). No AWS policy/resource changes or deployment.

## Cross-account access test: current session is root - 2026-12-02T01:25:07Z

Live CloudShell STS identified `arn:aws:iam::455394301525:root`; viewing student-admin in IAM did not mean that user was signed in. Attempting the documented project role returned a generic switch-role error. AWS disallows role switching from root, so the student's cross-account trust remains untested. Next authenticate as source-account student-admin with MFA, then retry Intex-AppDeployer and inspect actual permissions. No access-policy or cloud resource changes. [Evidence and next step](handoffs/2026-12-02-aws-browser-resume.md#cross-account-check-found-root-session-iam-login-required---2026-12-02t012507z).

## Browser/CLI deployment continuation authorized; project-account login needed - 2026-12-02T01:06:56Z

The user asks Codex to resume Seth's work through browser-controlled AWS CLI and continue setup/deployment while preserving completed resources. Chrome control works, but its current AWS session is in account 455394301525 rather than project account 754947719325. Local aws CLI is absent. Correct-account browser authentication is required before cloud operations; no AWS mutation this turn. Latest main still has a Vite/React prototype and no production start/runtime package, so deployment preparation remains substantive work. [Verified checkpoint, execution sequence and blocker](handoffs/2026-12-02-aws-browser-resume.md).

## Deployed Beanstalk platform/profile supplied; IAM role and key readback next - 2026-12-02T00:05:04Z

Seth supplied application `intex`, Deployment `deployed`, Node.js 26 AL2023 `6.12.4`, and instance profile `intex-beanstalk-ec2-role` for the requested intex-web configuration. AWS's platform history dates this version to November 19, 2026, satisfying the documented January 13, 2026 JSON-key extraction threshold. This is platform capability plus user-provided configuration evidence, not an app-secret integration test.

Next two read-only standard-CloudShell commands resolve the role inside the profile and read the app secret's KMS/rotation metadata. [Commands and permission scope](research/2026-12-01-seth-aws-deployment-brainstorm.md#deployed-platform-and-instance-profile-received). No IAM grant, secret value access, environment update or deployment yet.

## CloudShell paste correction; Beanstalk discovery still pending - 2026-12-01T23:59:10Z

Seth reported Bash `--region: command not found` and `--query: command not found` while pasting the metadata lookup. These options were interpreted as commands because multiline continuation did not survive the paste; the exact formatting cause was not observed. Replace the prior multiline block with the [single-line equivalent](research/2026-12-01-seth-aws-deployment-brainstorm.md#cloudshell-paste-correction-single-line-beanstalk-lookup) in standard us-west-1 CloudShell. Instance profile/platform remain unknown; no IAM or Beanstalk configuration mutation was requested/performed.

## App role baseline passed; Beanstalk identity discovery next - 2026-12-01T23:54:08Z

Seth reports `intex_app` with every boolean false in the requested role/membership/CREATE query. This verifies from user output: no displayed elevated attributes, no direct role memberships, no database CREATE or public-schema CREATE. It is not a full object/function/default-privilege audit. Next use standard regional CloudShell (not the no-internet VPC session) to read intex-web application, deployed/draft platform configuration and EC2 instance profile. Then resolve its IAM role and prepare exact-secret read permission plus supported JSON-key references. [Commands and boundaries](research/2026-12-01-seth-aws-deployment-brainstorm.md#app-role-baseline-passed-beanstalk-secret-preparation). No IAM/Beanstalk mutation or deployment yet.

## App PostgreSQL login and TLS passed; permissions check next - 2026-12-01T23:51:22Z

Seth supplied `intex | intex_app | t` from the requested fresh-login query. This verifies the reported app SQL identity/database and encrypted transport from VPC CloudShell; no independent Codex connection or Beanstalk test occurred. Next: read-only inspection of elevated role flags, role memberships, database CREATE and public-schema CREATE before preparing Beanstalk secret access. [Query and boundaries](research/2026-12-01-seth-aws-deployment-brainstorm.md#app-login-and-tls-passed-permissions-check-next). Full effective privileges, certificate hostname verification, secret configuration and app integration remain open.

## App password entry reported; fresh app login pending - 2026-12-01T23:47:40Z

Seth supplied app secret ARN `arn:aws:secretsmanager:us-west-1:754947719325:secret:intex/app/db-Zsx50r`, then reported entering the app password twice and returning to `intex=>`. This is user-reported completion of the interactive password step; neither CREATE ROLE/ALTER ROLE output nor a fresh `intex_app` login has been supplied. Returning to the prompt alone does not prove success. A preceding psql connection error came from curly quotes; quote-free connection flags now avoid that parsing issue.

Next: exit psql with `\q`, reconnect from the same VPC CloudShell as `intex_app` using TLS-required settings and the app password, then run a read-only current-database/current-user/SSL query. [Exact commands and evidence limits](research/2026-12-01-seth-aws-deployment-brainstorm.md#app-secret-and-password-entry-reported-fresh-login-next). No schema grants, IAM changes or deployment by Codex. Seth explicitly authorized ongoing handoff synchronization; this update reconciles the earlier locally pending ARN/command correction.

## Admin PostgreSQL/TLS login verified by Seth; separate app secret next — 2026-12-01T23:23:22Z

Seth supplied read-only `psql` query output: database `intex`, login `intex_admin`, `pg_stat_ssl.ssl=t`. This verifies SQL authentication to the intended database and an encrypted session from the temporary VPC CloudShell environment; it does not establish certificate hostname validation, app identity/privileges, schema or production app connectivity. Next bounded stage is a **separate** Secrets Manager JSON secret (`intex/app/db`) with top-level `username=intex_app` and a strong unique `password`, created in the AWS console with the default AWS-managed key and rotation off until an app refresh procedure exists. Only its name/ARN should be reported; never its value. Then create/test the restricted SQL role, grant schema/table rights only after approved migrations, and wire Beanstalk `DB_USER`/`DB_PASSWORD` references with exact instance-role access. Read-only Antigravity review completed without edits.

## Private DB TCP path confirmed by Seth — 2026-12-01T23:15:50Z

Seth reports `Database port reachable` from the requested CloudShell VPC session after a five-second Bash TCP5432 test to the private `intex-db` endpoint. This is user-reported network reachability, not PostgreSQL authentication or a query result; the session's exact VPC/subnet/SG attachment was instructed but not independently read back. Next bounded step: check `psql` availability in that same ephemeral VPC session; if installed, retrieve the RDS-managed admin password via console only and enter it at a hidden `psql -W` prompt for a read-only query. Do not paste the password in chat, put it in shell arguments/environment, create a schema, or use the admin secret as the eventual app credential.

## Private RDS available; first network connection test next — 2026-12-01T23:11:41Z

Seth supplied `describe-db-instances` output: `intex-db` **available**, endpoint `intex-db.cf4os46uazm8.us-west-1.rds.amazonaws.com:5432`, us-west-1c, `Public=false`, encrypted, subnet group `intex-db-subnets`, attached DB SG `sg-0bf9982f2f48fa271`, managed master secret `active`. This confirms the reported instance and endpoint configuration from user-provided AWS output; SQL authentication, backup/maintenance readback and app connectivity remain untested. Next manageable stage: create temporary CloudShell **VPC environment** in project VPC/public app subnet2 with the app SG, then test TCP5432 without a password. The CloudShell VPC session itself has no public IP and, in this no-NAT VPC, no public internet. No schema, runtime DB role or secret integration yet.

## RDS creation accepted; availability pending — 2026-12-01T23:04:08Z

Seth supplied the `create-db-instance` response for `intex-db`: status `creating`, PostgreSQL `18.3`, `db.t4g.micro`, `Public=false`, `MultiAZ=false`, `Encrypted=true`, and RDS-managed master secret ARN `arn:aws:secretsmanager:us-west-1:754947719325:secret:rds!db-b16616a1-8358-48a5-bb93-765ca74a6107-hzg6GT`. This is user-supplied AWS API output, not an independent Codex cloud read. AWS accepted the creation request; instance availability, endpoint, actual subnet/security group, backup/maintenance properties, secret status, SQL access, and application integration are still unverified. Next stage is one read-only wait/describe command with selected nonsensitive properties. Seth reports low remaining chat usage; this receipt and resume point are saved here and in the AWS research note.

## RDS regional options confirmed; launch command prepared — 2026-12-01T22:57:01Z

Seth supplied API output: `intex-db-subnets` Complete with exactly both reserved private subnets; regional default PostgreSQL18.3; db.t4g.micro/gp3 minimum20GiB/encryption supported in 1a and 1c. Proposed launch: independent `intex-db`, database `intex`, private Single-AZ us-west-1c, encrypted20GiB gp3, only DB group `sg-0bf9982f2f48fa271`, seven-day backups, managed admin secret, deletion protection. No RDS creation yet. Antigravity read-only review and official CLI/pricing checks completed; guarded command leaves an existing identifier unchanged. Current baseline approximately $18.49/month at730h for instance+storage+one secret, before credits/tax/usage extras and separate app infrastructure. [Launch settings, cost assumptions and remaining gates](research/2026-12-01-seth-aws-deployment-brainstorm.md#concrete-rds-launch-proposal-and-price-check).

## AWS DB access group receipt supplied — 2026-12-01T22:55:19Z

Seth supplied successful CloudShell output: `sg-0bf9982f2f48fa271` in project VPC, one inbound TCP5432 permission from app group `sg-0b658223c4a7bc03e`, no IPv4/IPv6 CIDR or prefix-list sources. This is user-supplied API output, not an independent Codex cloud read. DB group creation/rule step is now reported complete; no DB instance exists from this receipt. Next read-only regional discovery obtains actual DB subnet-group membership/name, default available PostgreSQL version and gp3/db.t4g.micro offering before a concrete Single-AZ private RDS launch command/cost review. Exact sizing/version remain proposals.

## CloudShell identity supplied; DB group commands next — 2026-12-01T22:53:06Z

Seth supplied STS output showing account `754947719325`, ARN `arn:aws:iam::754947719325:user/student-admin`. Identity verified from user-pasted command output; effective permissions are not inferred from the name. Continue with staged CloudShell commands: create/reuse `intex-db-sg` in project VPC and add TCP5432 from app SG, tolerating only an exact duplicate-rule error and returning all ingress for review. Commands are proposed/unexecuted by Codex; DB group creation and RDS remain unconfirmed.

## CloudShell setup option discussed — 2026-12-01T22:51:37Z

Seth asks whether copy/paste CloudShell commands can replace console clicking. Verified official AWS guidance: CloudShell includes AWS CLI and uses the current console identity; no access-key setup required, subject to that identity's permissions. Proposed workflow is staged commands with explicit us-west-1, identity/existing-resource checks and no duplicate creation; not yet a confirmed switch or resource execution. DB group `intex-db-sg` creation remains unconfirmed. Standard CloudShell can provision through AWS APIs, but later private PostgreSQL connections need a VPC-connected path.

## AWS manual guidance resumed — 2026-12-01T22:49:56Z

Seth canceled browser assistance and requested continuing as before. Pending browser work stopped; no sign-in or AWS change by Codex is claimed. Continue user-operated console steps: create/reuse `intex-db-sg` in project VPC with PostgreSQL TCP5432 from app group `sg-0b658223c4a7bc03e`, then private RDS creation. Subnet-group creation is user-reported; DB group/instance creation remains unconfirmed.

## AWS browser assistance offered — 2026-12-01

Seth asks to connect AWS so Codex can perform setup. Live tool discovery found no active workspace connection or suitable available AWS infrastructure plugin; AWS Data Analytics was disabled/unavailable and is not the required RDS/Beanstalk provisioning tool. Browser control is available only through the in-app browser here, with a separate unauthenticated AWS session. Codex opened AWS RDS us-west-1 and observed AWS IAM sign-in; user sign-in/MFA is pending. No credentials requested in chat, no AWS resource created, no DB group/rule creation inferred. After user returns control, inspect existing resources and prepare the concrete DB configuration using the authorized project plan; required consequential-action confirmations remain at action time.

## AWS DB subnet-group creation reported — 2026-12-01T22:44:26Z

Seth reports creating the requested subnet group(s). Intended group is `intex-db-subnets` covering the two reserved private subnets; actual name/membership/count not independently read. Next guided creation: VPC security group `intex-db-sg` in `vpc-001a1acc3d6928eef`, inbound PostgreSQL TCP5432 from app group `sg-0b658223c4a7bc03e`. Rule/group creation remains pending; future RDS will use this group. No DB instance, schema or connection exists from this report.

## AWS database setup stage requested — 2026-12-01T22:41:19Z

**Confirmed Seth direction:** move from repeated sample-environment checks to database setup. Next guided action: in us-west-1 create/reuse DB subnet group `intex-db-subnets` in `vpc-001a1acc3d6928eef`, containing only reserved private subnets `subnet-0616510e9fc87c6e0` (1a) and `subnet-0796b880cb373ec92` (1c). This is guidance, not reported creation. Follow with DB security group, separately managed RDS PostgreSQL and Secrets Manager-backed Beanstalk properties. No approved schema/SQL or runtime integration is implied. Managed updates/effective IAM checks remain open and are deferred rather than blockers to this subnet-group step.

## AWS private subnet routing supplied — 2026-12-01T22:37:47Z

In response to the two DB-subnet Route table checks, Seth supplied private1 table `rtb-07893cd83fe27066a` and private2 table `rtb-069b15e42413c3efd`, each with only `10.20.0.0/16` to `local`. No IGW/NAT route appears in the supplied route lists; route status fields were not supplied. This supports the isolated-subnet routing plan, not an existing/private RDS deployment. Next inspect actual Beanstalk managed platform update setting/window; effective IAM review and production runtime/package remain open. No AWS change.

## AWS instance placement confirmed by Seth — 2026-12-01T22:30:03Z

Seth reports instance `i-0d590fd3db1b75f14` is in `subnet-0f94b2ef0809b2ec8` and its **Public IPv4 address** is present; the address value was not requested/recorded. Combined with preceding public route/association/SG/health evidence, the reported sample placement matches the public-app/no-NAT plan. This is user-reported configuration, not an independent complete network audit. Next inspect **Route table** for both reserved private DB subnets, `subnet-0616510e9fc87c6e0` and `subnet-0796b880cb373ec92`, capturing table IDs/routes to ensure no direct IGW route. No DB or AWS configuration changed; IAM/update/runtime/package work remains pending.

## AWS healthy sample target supplied — 2026-12-01T22:27:25Z

Seth supplied one registered-target row, interpreted despite shifted Markdown columns: instance `i-0d590fd3db1b75f14`, name intex-web, port 80, us-west-1c (usw1-az3), **Healthy**, no active administrative override, anomaly result Normal. This supplies actual target-port/health evidence, not independent cloud verification or a production app/DB test. Target-group name was not supplied. Next inspect this instance's actual **Subnet ID** and whether **Public IPv4 address** is populated; no need to publish the address value. One healthy target in one AZ does not demonstrate multi-instance failover. No AWS changes.

## AWS sample health-check settings supplied — 2026-12-01T22:25:52Z

Seth supplied target-group health settings: HTTP, path `/`, port **Traffic port**, healthy threshold 3, unhealthy threshold 5, timeout 5s, interval 15s, success codes 200. These match the planned sample settings; leave unchanged until actual readiness is implemented/tested. **Traffic port** uses each target's registered receiving port, which still needs capture along with target-group name, instance ID/AZ and target health under **Targets**. No new live/ready endpoint or DB-readiness claim; no AWS change.

## AWS ALB HTTP egress supplied — 2026-12-01T22:22:33Z

Seth supplied ALB group `sg-0b0010b96a7da66b5` outbound rule `sgr-06753c14d998ffc5d`: IPv4 HTTP/TCP 80 to `0.0.0.0/0`. This permits the intended instance port-80 path but is broader than destination instance group `sg-0b658223c4a7bc03e`; strict egress least privilege is not established. No change made. Next inspect the ALB listener's forwarding target group and its actual health-check path/success codes/target status; retain sample `/`/200 until real readiness exists and is tested.

## AWS ALB HTTP ingress supplied — 2026-12-01T22:21:25Z

Seth reports one inbound rule on ALB group `sg-0b0010b96a7da66b5`: `sgr-04875558bb1578b23`, IPv4 HTTP/TCP 80 from `0.0.0.0/0`. This is expected public HTTP ingress for the current sample. The supplied group has no reported HTTPS 443 rule; custom DNS/TLS/redirect remain incomplete. Next inspect this group's **Outbound rules** (port/protocol/destination). No AWS change or independent cloud read.

## AWS ALB source group confirmed by Seth — 2026-12-01T22:20:04Z

Seth confirms `sg-0b0010b96a7da66b5` is listed on the candidate ALB `awseb--AWSEB-SFH4vIqjYDXK` under **Security groups**. Together with the supplied instance rule (TCP 80 from this group), this establishes the intended ALB-group-to-instance-rule relationship from user reports. It does not prove the source group is exclusive to the ALB or that no other instance ingress exists. Next inspect this ALB group's **Inbound rules**; complete rule inventory/outbound, private DB routing, IAM and managed updates remain unverified. No AWS change.

## AWS load balancer candidate supplied — 2026-12-01T22:16:17Z

Seth reports only one load balancer listed: `awseb--AWSEB-SFH4vIqjYDXK`; supplied console link identifies application LB ARN `arn:aws:elasticloadbalancing:us-west-1:754947719325:loadbalancer/app/awseb--AWSEB-SFH4vIqjYDXK/b906ec848dfe53ca`. This is a user-supplied candidate, not yet independent environment ownership or SG-membership verification. Next open its **Security** tab and compare attached groups with source `sg-0b0010b96a7da66b5`. No AWS changes. Repository refreshed through `3ff6081`, preserving new team frontend changes; earlier build/18-suite results apply to inspected source `988db40`, not automatic verification of this newer frontend.

## AWS instance ingress row supplied — 2026-12-01T22:13:29Z

**User-supplied console evidence:** instance security group `sg-0b658223c4a7bc03e`; inbound rule `sgr-0ebb6d90ded6c7c33` allows TCP 80 from source group `sg-0b0010b96a7da66b5`. This matches the intended group-restricted proxy-port pattern, pending confirmation that the source group belongs to the intex-web ALB and that all attached groups/rules were supplied. No public CIDR, SSH or direct Node-port allowance appears in the supplied row; absence of other rules is not independently verified. Next inspect the ALB's Security tab for source-group membership. No AWS changes.

## AWS public subnet associations supplied — 2026-12-01T22:09:26Z

**Confirmed user-supplied console evidence:** after the requested Explicit subnet associations check on public table `rtb-0065d32a0d5e09181`, Seth supplied exactly the planned public rows: `subnet-0f94b2ef0809b2ec8` / 10.20.2.0/24 / us-west-1c and `subnet-0e3d74033fcc29c29` / 10.20.1.0/24 / us-west-1a. Combined with the preceding active IGW default-route row, this supports the intended public-subnet routing. Table/tab identity follows the request; Codex has not independently read AWS. Next inspect the running intex-web EC2 instance's attached security groups and inbound rules. Actual EC2 addressing, private DB routing, ALB/instance SG restrictions, IAM and managed updates remain unverified. No configuration changed.

## AWS public route supplied — 2026-12-01T22:07:50Z

**Confirmed user-supplied console evidence:** in response to the requested check of `rtb-0065d32a0d5e09181`, Seth pasted destination `0.0.0.0/0`, target `igw-0bc7b7e5ee70cfbbc`, status **Active**, propagated **No**, origin **Create Route**. This resolves the earlier missing default-route-row evidence; it is not an independent AWS read or proof of subnet associations. Next inspect **Subnet associations**, specifically **Explicit subnet associations**, for public subnets `subnet-0e3d74033fcc29c29` and `subnet-0f94b2ef0809b2ec8`. Private DB subnet routing, actual instance addressing, SG/IAM and managed updates remain unverified. No AWS changes.

## AWS sample response and source checked — 2026-12-01T22:02:21Z

**Verified result:** Codex fetched Seth's supplied `http://intex-web-754947719325.us-west-1.elasticbeanstalk.com/` and received HTTP 200 with title **AWS Elastic Beanstalk - Node.js Sample Application**. This supersedes the earlier URL/response-unknown status below; authenticated health/configuration remains unverified.

Fresh main `988db40` contains AWS sync `bac33af` and newer team context. Existing dirty workspace folders were preserved using a separate `aws-deploy-current` checkout. Source inspection and read-only Antigravity review found no production Express server, start script, implemented live/ready routes or Beanstalk package. The React/Vite production build passed locally on Node 24.22.0 / npm 12.2.0 after a filesystem-sandbox retry. This is a static build, not a deployable production app.

**Confirmed user report:** Seth inspected the running environment and reports **Instance public IP address = Enabled**. This resolves the earlier final-setting uncertainty, without independently verifying actual instance addressing or routes. **Next small stage:** inspect public route table `rtb-0065d32a0d5e09181`, its active `0.0.0.0/0` Internet Gateway target and both public subnet associations; then security groups, IAM and update settings. Keep sample health `/` with success `200`. [Evidence and package preparation proposal](research/2026-12-01-seth-aws-deployment-brainstorm.md#sample-url-and-current-source-inspection). Database/secrets, authentication, custom DNS/TLS, real deployment, pipeline/access and course evidence remain unfinished.

## AWS sample environment launched — 2026-12-01T21:44:16Z

**Confirmed user report (Seth):** the Elastic Beanstalk environment `intex-web` in application `intex`, account `754947719325` / `us-west-1`, launched successfully and shows **green / Ok** health. This is the AWS sample application, not the production SR&C website. Codex did not independently access AWS or test the environment URL.

The supplied pre-launch Review showed a load-balanced Node.js 26 / Amazon Linux 2023 environment, min 1 / max 2 On-Demand instances, dedicated public ALB, project service/EC2 roles, and VPC `vpc-001a1acc3d6928eef` with the two public subnets in us-west-1a/us-west-1c selected for both instances and ALB. Exact IDs and the setup history are in [Seth's AWS research and handoff](research/2026-12-01-seth-aws-deployment-brainstorm.md#sample-launch-receipt-and-github-sync).

**Still unverified:** environment URL/ID and sample response; final public-IP assignment, IGW route, health-check parameters and managed-update settings after the last review; effective IAM trust/policies and actual security-group rules. The last Review showed Subnet default for public IPv4 and managed updates on; explicit public IPv4 Enabled was advised. Successful health is not an audit of those settings.

**Remaining work:** package and test the actual Express/React runtime; finish custom DNS, ACM HTTPS and HTTP redirect; independently managed private RDS PostgreSQL and Secrets Manager-backed credential properties; tested app-only pipeline and teammate role assumption; security/availability/cost tests and full course handoff. No database, production application, offline sync, HTTPS, pipeline or full course completion is claimed. The GitHub Pages frontend remains a separate demo.

**Publication:** Seth explicitly requested synchronizing the local project log to GitHub. This documentation-only update incorporates the pending AWS log entries and their linked research/status/decision notes while preserving the newer shared-main content. Earlier local-only/publication-blocker entries remain historical; this update supersedes their current-status interpretation once published.

## Revised IS 402 ERD candidate — 2026-12-01T20:45:18Z

Drew answered the remaining structure questions: full core app plus donations/hours, Zeffy guest gifts with verified account linking, staff-approved individual volunteer shifts, and evidence-backed staff-approved offline gifts. [PR #13's revised ERD](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd.md) and its [readable PDF](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd-readable.pdf) model these alongside overlapping profiles/organization affiliations, multi-pillar programs, field review, consent, CMS and Daniel's proposed tax-aware records. It has 52 entities and 100 declared relationships; endpoint, Mermaid syntax, PDF extraction/visual and whitespace checks passed. This is a review candidate on Drew's ERD branch, not merged schema approval, a normalization workbook, executable SQL, a database-backed app or a deployment. Daniel/team review and the separate IS 402 artifacts remain.

## Donation tracking demo and tax handoff - 2026-12-01T20:29:03Z

Daniel's requested donation, volunteer-hour and expense screens are built and tested **locally** at `#/admin/contributions`; the real database remains deferred. [Current handoff](handoffs/2026-12-01-daniel-contribution-demo.md) records capabilities, legal placeholders, exact local launch location, executed checks and remaining integration work. All 19 automated suites and 21 browser assertions passed. Research was published on main in `26a882c`; this status/handoff is context-only publication. New app source remains local pending the normal implementation review/publication path; the shared Pages site has not been updated. IRS recognition, fiscal sponsorship and official tax receipts remain unverified/inactive.

## U.S. donor tax research and database handoff - 2026-12-01T19:14:29Z

Daniel confirmed a primarily U.S. donor audience and asked to proceed with explicit legal-status placeholders because recognition/sponsor details are unavailable. [Research](research/us-donor-international-tax-2026-12-01.md) covers current 2026 federal rules, volunteer time versus expenses, international control, receipts, special gifts and local-adviser questions. [Database handoff](database/donation-tax-records.md) contains candidate entities, null setup fields, owners, receipt workflows and 20 proposed scenarios. It incorporates Drew's actual-donation/hour scope and the prepared Zeffy link. IRS recognition remains unverified; no official receipt, tax filing, database or provider integration has been created. These are research findings and design proposals, not a final schema or professional tax opinion. Publication/check receipt is in the work log.

Latest course-source check: December 1, 2026. Sections below retain dated project history.

**Course submission:** 4/14 required slots received at approximately 11:33 AM MST: service project plus all three Monday slots. Tuesday and Wednesday each have one missing slot; Thursday has eight. SQL and ERD are file uploads. Team presentation remains Friday December 4, 1:15–2 PM MST, TNRB 2325. No rubrics/results published. See the [full source audit](research/course-source-audit-2026-12-01.md) for evidence, coverage and limits.

## Initialization snapshot — November 30, 2026

## Verified deliverables
- Full PRD planning version v8, including source-QA corrections and sections 20–23 covering additions, dollar-to-impact, visual editor and latest meeting notes.
- Second-brain Page snapshot, sequence 3.
- Private GitHub repository: https://github.com/DanielTsao0103/srca-intex-f26, owned by DanielTsao0103.
- All 18 planning/collaboration files pushed to main in initial commit 10c06b0.
- Repository privacy/default main branch verified remotely; squash-only merges and automatic deletion of merged branches enabled.
- Enforced branch protection is unavailable on the current GitHub account plan for this private repository (GitHub API returned 403). PR/review remains a team convention.
- Teammate roles: Daniel Product Owner; Ivy Scrum Master; Drew and Seth developers; Daniel and Ivy also develop.

## Not verified
Teammate invitations/access are pending GitHub usernames. No working application, deployment, received client media, generated mission video, completed board evidence or numerical impact result is verified by this initialization.

## Open decisions
1. Obtain Ivy, Drew and Seth’s GitHub usernames, grant repository access, and verify each teammate and AI can read the files. Repository ownership: DanielTsao0103.
2. Confirm Viewer versus Reviewer without changing source permissions silently.
3. Decide Home versus About Us and confirm Work With Us label.
4. Select stack versions and visual editor approach; React/TypeScript is Daniel's preferred direction, not proof of course approval or implementation.
5. Agree first-release scope for mentorship, finance/impact ledger, dashboards and editor alongside all original deliverables.
6. Confirm media/consent/document receipt, email sender and assignment rules, actual donation route, wage/cost/FX definitions and maintenance owner.
7. Assign and estimate Trello cards and technical ownership; link corresponding branches/PRs.

## Recommended next integration proof
Public inquiry → saved contact/inquiry → staff owner/status → acknowledgment and notification processing → protected staff view. Develop a deployable slice early, then integrate field approval, CMS and public approved data according to the agreed backlog. This sequence is a proposal, not a Sprint commitment.

## Update rule
Each contributor updates only supported status with date and evidence/PR links. Attach large/private evidence in the authorized course or client system, not git. A merge, demo or planned test is not deployment evidence.


## Shared-brain workflow update — November 30, 2026 (America/Denver)

Daniel requires every qualifying AI task to persist code changes, planning changes and new project knowledge in the repository. [AGENTS.md](../AGENTS.md) contains the mandatory writeback policy; [ai-work-log.md](ai-work-log.md) is the ongoing chronological record and entry template. README.md and AI_START_HERE.md now direct teammates and tools to this process. These documentation changes are saved on main; the policy commit is [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6), the log commit is [e6ebb23](https://github.com/DanielTsao0103/srca-intex-f26/commit/e6ebb23fe0a614fdbafd5c3288d7d62538a19233). See the log entry 2026-12-01T00:40:00Z — daniel — shared-brain-writeback.

Verification: GitHub displayed successful commits on main for the policy, log and both entry points. This is a documentation workflow, not automatic enforcement or an application deployment. Each AI must actually read the instructions and have repository access; otherwise it must report an unsynced handoff. Earlier initialization counts describe the original snapshot, not the current file count.

## Paper prototype intake — November 30, 2026 (Mountain Time)

Daniel supplied two photos of Team 1-06's paper screens. The [prototype brief](prototype/README.md) indexes both originals and maps the public, admin and field flows to the planned frontend-only demo. The [Claude prompt](prototype/claude-orchestrator-prompt.md) prepares Claude to plan and hand off a bounded task to Codex. This update records design inputs and scope only. Build authorization is pending; no prototype or preview was built or published.

## Context writeback policy — November 30, 2026 (Mountain Time)

Daniel adopted the [same-session fast path](../AGENTS.md#fast-path-for-context-only-shared-brain-updates) for informational updates and requested that Claude receive the full repository context. See D013 in the [decision register](decisions.md). This does not change the implementation review or deployment process.

## Prototype orchestration plan — November 30, 2026 (Mountain Time)

Claude reviewed the full repository and both sketch boards, and proposed a three-slice frontend-only prototype: (1) shell and public journey, (2) admin, (3) field. Each slice is one Codex assignment that Daniel authorizes separately. To make sure no requirement is missed, every prototype PR traces against the new [requirements inventory](prototype/requirements-inventory.md). Items a frontend-only prototype cannot meet (database, auth, email, sync, AWS) are recorded as deferred to production, not faked. Nothing has been built yet. Open questions added by this review are listed in the [AI work log](ai-work-log.md) entry "prototype-orchestration-plan". They include four pillar-name variants, undefined giving ranges, and the PR #3 decision-ID collision.


## Prototype slice 1 — November 30, 2026 Mountain Time / December 1 UTC

Daniel authorized the shell + public journey assignment via Claude orchestrator. OpenAI Codex (CLI) implemented the local frontend under [prototype/](../prototype/README.md) on `daniel/prototype-lofi`, base `7b929e4`. Public routes, full conditional inquiry, demo confirmation/reset, and placeholders for slices 2/3 exist; no production services, real submissions, media, figures or deployment. This supersedes the earlier “nothing built / build authorization pending” notes for slice 1 only.

**Verified result:** locked install/build/strict typecheck pass; DOM navigation/validation/focus/reset tests pass; raw build 218,593 bytes (gzip 68,194). The [trace](../prototype/TRACEABILITY.csv) preserves all 402 inventory IDs; README marks original obligations Complete or Not complete. [D014](decisions.md#d014--prototype-slice-1-defaults-provisional-id) records proposed defaults without claiming team adoption.

**Not verified / blockers:** Chrome launch failed and browser host was unavailable. No real keyboard/layout/zoom/screenshots/Lighthouse/slow-3G checks ran. QA is pending; WCAG 2.2 AA and course DoD are not complete. Git staging was denied creating `.git/index.lock`, so all changes are **local, uncommitted and unsynced**; HEAD is still the base. Nothing pushed, merged or deployed.

Next: Claude QA performs the [browser checklist](../prototype/verification/results.md), then the orchestrator commits with the required co-author footer, refreshes decision IDs, and pushes/opens the reviewed implementation PR. No merge or deployment is authorized. Daniel/Ivy supply the Trello card. See [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md) and work-log entry `2026-12-01T01:57:23Z-daniel-prototype-slice1`.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `3d683a4`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## Prototype design pass — 2026-12-01T02:09:25Z

**Verified result:** This checkout starts at the orchestrator's slice-1 commit `3d683a4`; that supersedes the earlier local-HEAD status above. The authorized presentation pass now exists as uncommitted working-tree changes on `daniel/prototype-lofi`: shared tokens, editorial layouts, labeled CSS photo frames and restrained accessible interaction styles. Brand tokens are an **assistant proposal**, not client approval. Routes, labels, inquiry behavior, dependencies and all trace statuses are unchanged.

Build/typecheck, 19-route/20-destination DOM suite and inventory/API/contrast checks pass. Final artifacts: **227,801 raw bytes / 69,908 gzip bytes**. [Design evidence](../prototype/verification/design-results.md), [audit](../prototype/verification/design-audit.md), [log entry](ai-work-log.md#2026-12-01t020925z--daniel--prototype-design). Chrome aborted again; screenshots, keyboard, native-control contrast, reflow/zoom, Lighthouse and slow-3G remain **not run**. Full acceptance is pending Claude QA.

Local only, uncommitted and unsynced; no push, PR, merge or deployment. The assignment explicitly reserves commit/review to the orchestrator and prohibits `.git` workarounds. Next owner: Claude QA executes the browser checklist, then orchestrator reviews and commits the saved diff. No production or course DoD completion is implied.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `38954ed`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## Prototype fix round 1 — 2026-12-01T02:24:00Z

**Confirmed authorization:** Daniel's November 30 Mountain Time dispatch permits only D1–D10, traceability/documentation corrections and the quiet sample-data button. OpenAI Codex (CLI), dispatched by Claude orchestrator, left the patch uncommitted on `daniel/prototype-lofi`, base/HEAD `38954ed`; no `.git` writes, push, PR, merge or deployment.

**Verified result, prior Claude QA round 1:** Playwright + axe at 375/1280 on 20 routes; mobile Lighthouse Accessibility 100 and Performance 100 on `#/`, `#/work-with-us`, `#/inquiry?type=donor`, `#/about`, `#/inquiry/done`; separate simulated slow-3G Home FCP/LCP/TTI 3.6 s, ~71.6 KB transfer; 0 external requests reported. Verified by Claude QA round 1, headless Chromium, simulated throttling — not a real device and not WCAG conformance. The separate slow-3G JSON has Performance 82. Scores are prototype evidence only, and QA found the defects addressed here.

**Current patch:** Submit-only error-summary focus; no initial heading focus; later route/reset heading focus without ring; measured/capped banner clearance and non-sticky short viewports; visible-text logo name; route-cleared reset notice; empty data favicon; three >=44px CTA hooks; decorative arrows hidden; quiet sample button. Docs now distinguish existing local commits from this uncommitted patch. Only PROC-10, PROC-12 and PROTO-01 README completion labels change to N/A; trace statuses remain unchanged, production/accessibility obligations not complete.

**Current verification / limits:** Build/typecheck, expanded DOM regression suite and existing static/inventory/contrast checks pass. Raw 228,837 bytes / gzip 70,203 bytes, no dependency changes. Current Chromium launch failed with sandbox permission denial, so patch browser checks are **not run**; this does not erase prior Claude QA evidence. See [fix evidence](../prototype/verification/fix1-results.md), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#fix-round-1-addendum--2026-12-01t022400z), [work log](ai-work-log.md#2026-12-01t022400z--daniel--prototype-fix1).

Next: Claude QA re-runs browser/axe/form/zoom checks; orchestrator reviews and commits. Shared-brain writeback is saved locally and remains unsynced; no publishing or production/course completion claimed.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `df84c03`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## Prototype slice 2 — 2026-12-01T03:03:43Z

**Verified local result:** Authorized staff frontend built on `daniel/prototype-lofi`, base/HEAD `df84c036ee13a048b0b7729684ab0f87a457ad32`; all changes remain uncommitted and unsynced for Claude QA/orchestrator. Staff routes, computed counts, CRM/history/static triage/unsent reply, illustrative roles, field conflicts/revisions, one-headline CMS, consent, KPI placeholders and mentorship switch use in-memory synthetic data. Shared FieldEntry/store is ready for slice 3; field capture remains a placeholder. No PRD, dependencies, public route source or global styling changed. No new confirmed product decisions, authentication, database, email, AI, real synchronization or deployment.

Offline locked install/build/typecheck, public and staff DOM workflows, state boundary checks, full 402-ID trace/API/Unicode/token/contrast checks pass; **269,716 raw / 81,379 gzip bytes**. Browser launch blocked by macOS sandbox; keyboard walkthrough, 375/1280 screenshots, Lighthouse, slow-3G and measured transfer **not run**. [Slice-2 behavior/limits](../prototype/README.md#slice-2-staff-demo), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#slice-2-staff-area-addendum), [work log](ai-work-log.md#2026-12-01t030343z--daniel--prototype-slice2). Next: Claude QA browser review, then orchestrator commit. Local only; not pushed, merged or deployed. Course/production completion remains unverified.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `8e86a46`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## Prototype fix round 2 QA update

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

Claude QA round 2 verified D1–D10; axe reported 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse routes scored Accessibility 100 / Performance 100, with approximately 81 KB transfer. Headless Chromium and simulated throttling; prototype evidence only, not WCAG conformance or production evidence. Round 1 measured Home simulated slow-3G FCP/LCP/TTI 3.6 s (Performance 82). Prior builder browser-launch restrictions remain historical evidence, not the current slice-1/2 QA state. [Fix and slice-3 evidence](../prototype/verification/fix2-slice3-results.md) will record new checks separately. Daniel authorized A1–A9 and slice 3 via Claude orchestrator on November 30 Mountain Time; this does not approve deployment or new production requirements.


## Prototype fix round 2 and slice 3 — 2026-12-01T03:31:14Z

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

**Verified local result:** A1–A9 implemented, then slice 3: Records/New entry/Review & send, all 11 input slots, conditional metrics and currency/month, story per-person consent, unresolved GPS and disabled photos. In-memory UUID queue, Offline hold, one-second Syncing to Synced/Failed, manual Retry, Pending staff approval/rejection and reset-safe timers. No production data or services. Final build 291,740 raw / 87,059 gzip bytes; artifact sizes, not measured transfer.

Build/typecheck, public/admin/fix/field DOM tests, state and static checks pass. 402 trace rows, no blanks and zero Planned slice statuses. Browser checks for this build **not run** because Chromium launch is denied; prior Claude QA rounds 1–2 remain historical evidence, not certification of this build. Manual/device checks, WCAG 2.2 AA, Lighthouse ≥90, 1 MB/five-second slow-3G and production/course DoD remain required. No real offline or security behavior is implemented.

[Work log](ai-work-log.md#2026-12-01t033114z--daniel--prototype-fix2-slice3), [handoff](handoffs/2026-12-01-daniel-fix2-slice3.md), [checks](../prototype/verification/fix2-slice3-results.md). Claude QA re-verifies both parts; orchestrator owns commit. Shared-brain files are local and not synced to remote main. No push, PR or deployment authorized.


## Prototype fix round 3 — 2026-12-01T03:55:00Z

**Confirmed authorization:** Daniel via Claude orchestrator, November 30 Mountain Time: F1–F9 only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Current fix-3 changes remain uncommitted locally for the orchestrator and unsynced to remote main.

**Verified prior evidence:** Claude QA round 3 checked 34 routes at widths 320–1280; axe reported 0 violations including field states. Seven mobile Lighthouse routes scored Performance 100 / Accessibility 100 / Best Practices 100, each with 88,760 bytes (~88.8 KB) first-load transfer. Full field journey exercised at 360×740. Headless Chromium and simulated throttling only, not WCAG conformance or production evidence. Fix round 3 browser re-verification is not run in the builder because Chromium launch is denied; manual/device and final course acceptance remain incomplete.

**Verified current builder result:** Build/typecheck, all four existing DOM suites, targeted fix-3 DOM regressions and static/contrast/inventory checks pass. Raw artifacts 294,328 bytes; gzip 87,670 bytes, below 1 MB (artifact totals, not current measured transfer). Browser scripts were attempted but Chromium was denied before any page; no rendered fix-3 or fresh axe/Lighthouse/slow-3G result. [Results](../prototype/verification/fix3-results.md), [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

**Next / owner:** Claude QA re-verifies F1 at 320/375/767 and the full public/admin/field journey, especially disclosure keyboard operation and chips; orchestrator reviews and commits. Real device/manual accessibility, WCAG 2.2 AA, Lighthouse ≥90, first-load <1 MB/readable slow-3G ≤5 s and production/course DoD remain required. Original PRD and all deferred enforcement remain intact. No push, PR, deployment, Pages or workflow changes.


## Prototype polish — 2026-12-01T04:17:39Z

**Confirmed authorization:** Daniel via Claude orchestrator, P1–P5 only. Publication baseline: Committed by the Claude orchestrator on daniel/prototype-lofi and pushed to PR #5 for teammate review; not merged, not deployed. Current polish patch is local/uncommitted/unsynced at `feefb9b`; no remote or git metadata actions by builder.

**Verified result:** Five scoped fixes implemented; build/typecheck, five existing DOM suites, targeted polish suite and static checks pass. Artifacts 294,628 raw / 87,797 gzip bytes, below 1 MB. **Browser checks not run** due to sandbox Chromium launch denial; actual geometry, new first-load transfer, axe/Lighthouse and spoken announcements await Claude QA. Earlier Claude QA is headless Chromium + axe + Lighthouse simulated, not WCAG conformance or production evidence. Original WCAG 2.2 AA, Lighthouse ≥90, <1 MB and ≤5 s slow-3G constraints remain; no production or course acceptance claim.

[Handoff](handoffs/2026-12-01-daniel-prototype-qa.md#polish-round-handoff--2026-12-01t041739z), [checks](../prototype/verification/polish-results.md), [work log](ai-work-log.md#2026-12-01t041739z--daniel--prototype-polish). Next: Claude QA re-verifies; orchestrator commits/pushes for teammate review. This note supersedes stale current publication/pending-polish statements above without changing historical entries.

## Prototype merged — November 30, 2026 (Mountain Time)

The low-fidelity, frontend-only prototype is on main via [PR #5](https://github.com/DanielTsao0103/srca-intex-f26/pull/5). It was merged on Daniel's instruction without teammate review. Run it with `cd prototype && npm ci && npm run dev`.

- **Built and checked:** OpenAI Codex built it under a Claude orchestrator, and five independent Claude QA rounds checked it. The final round passed. The [QA handoff](handoffs/2026-12-01-daniel-prototype-qa.md) has the evidence.
- **Not deployed:** it is not hosted anywhere, and it does not meet the production requirements (database, auth, email, sync, AWS). Those are traced as deferred in `prototype/TRACEABILITY.csv`.
- **Still open:**
  - D014 defaults need confirmation.
  - Two minor UI leftovers.
  - PR #3 needs a new decision ID.

## Prototype publicly previewable — November 30, 2026 (Mountain Time)

The prototype is live at **https://danieltsao0103.github.io/srca-intex-f26/**. This is GitHub Pages from the `gh-pages` branch, with demo data only.

- **Public repo:** on Daniel's instruction, the repository is now public ([D015](decisions.md)).
- **Not the course deployment:** this is not the AWS deployment IS 404 requires.
- **Manual updates:** updates are pushed by hand to `gh-pages`.

## Existing Trello owner assignments — 2026-12-01T05:20:19Z

Drew narrowed the active request to assigning names to the existing backlog cards. All 65 existing PBI cards on [the team board](https://trello.com/b/3bYfxeUZ/group-1-6-intex) have an assigned actual member: Ivy 19, Seth 11, Daniel 13, Drew 22. Codex verified each member in its card dialog and reopened PBI-007/PBI-054 to confirm persistence. See [the assignment record](backlog/assignment-state.json) and [independent QA pass 4](backlog/qa-pass-4.md).

The proposed full 178-item detailed backlog remains in [PR #4](https://github.com/DanielTsao0103/srca-intex-f26/pull/4), based on fixed source snapshot 7b929e4. Only 65 PBI cards currently exist on Trello; importing the remainder and detailed descriptions was outside the narrowed pass. This subset totals 76 estimated hours and is not equally balanced (Ivy 22.5, Seth 11.5, Daniel 14.5, Drew 27.5). No task completion, Product Owner acceptance, full chart validation or application deployment is claimed. Daniel remains final acceptance authority and Ivy Scrum Master.


## Prototype branding finding — 2026-12-01T05:39:28Z

Verified by Codex in Chrome: [the live prototype](https://danieltsao0103.github.io/srca-intex-f26/#/) still uses SR&C in its header link/accessibility name, About heading, footer, photo placeholder and document title. Drew previously required the short name SR&C. Proposed next small fix: consistently replace user-facing SR&C branding with SR&C, including public and demo staff/field views where present, accessible labels and page titles; preserve the full organization name and technical repository identifiers. Suggested owner Ivy, estimate 1 point/about 15 minutes, assuming text references are straightforward. This is a separate small branding correction, not completion of the full logo or brand-guidance cards. Done evidence: inspect routes/header/footer/titles and labels for remaining SR&C branding, verify mobile layout and existing links, merged/reviewed code and deployed version, then Daniel explicitly accepts. No code was changed, card created/moved, acceptance recorded or burndown reduction claimed by this investigation.


## Demo branding implementation — 2026-12-01T05:48:31Z

Drew authorized changing the demo and saving it in GitHub. The `drew/demo-src-branding` patch changes rendered SR&C branding to SR&C, including page titles and accessible logo name. Build/typecheck and targeted Chrome checks passed; Home fits at 360px. Source PR and live GitHub Pages publication are pending at this entry; the publication result will follow below. No card has been accepted or burned down.


## SR&C branding published — 2026-12-01T05:51:16Z

[PR #6](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/6) merged at source commit `a35be796d80c2f9cab23972240ca00053ca8344d`. GitHub Pages reports build `082c62937209ebf10b032ac6533ebe364a746eb3` **built** with no error. Chrome verified the live [demo](https://danieltsao0103.github.io/SRC-intex-S1-6/#/) loaded `assets/index-Bdavt9rf.js`, showed SR&C in the logo/footer and Home/About titles, and contained no SR&C in those pages' rendered text. Local targeted/public/admin and 360px checks are recorded in the implementation entry.

GitHub reported an externally performed repository rename during publication; current canonical repository is `DanielTsao0103/SRC-intex-S1-6`, with the live URL above. Codex did not rename the repository or change Pages settings. Source and build are pushed, merged and deployed. No Trello card was created/moved and no Product Owner acceptance was recorded; Daniel can review the small branding correction separately. AWS/production completion is not asserted.


## Cirro visual reference assessment — 2026-12-01T05:25:31Z

Daniel requested a feasibility assessment, not implementation. A Cirro-inspired public redesign is an assistant proposal: roughly 4/10 difficulty, with imagery, mobile layouts and restrained motion the main work. Existing React components and CSS tokens provide a usable base. See the [work-log assessment](ai-work-log.md#2026-12-01t052531z--daniel--cirro-theme-feasibility). No theme was applied or deployed; no brand decision changed. This context record is local/uncommitted/unsynced because GitHub refresh failed (DNS).


## Cirro local redesign — 2026-12-01T05:38:26Z

**Confirmed authorization / implemented locally:** Daniel requested the full reference theme/animation treatment with replacement images, explicitly without a GitHub push. The public prototype now has the new homepage sequence, shared public styling and interactions. Stock landscape placeholders are labeled; client imagery/copy approval remains pending.

**Verified:** build/typecheck, six DOM suites, selected browser interactions and desktop/narrow/tablet layouts; tablet overflow found and fixed. Full build approximately 732 KB including images (not transfer timing). [Evidence and limits](handoffs/2026-12-01-daniel-cirro-local.md). **Local/uncommitted only; not pushed, merged or deployed.** This supersedes the feasibility-only note for current local state; production deferrals remain unchanged.


### 2026-11-30 — source-measured Cirro refinement (local)

Daniel requested closer fidelity to the published Cirro source, preserving its original palette. The local prototype now uses measured typography/geometry/motion, SR&C naming throughout the site and project prose, and verified Solomon Islands photographs. Memory correction saved. Build/typecheck and six DOM suites pass; sampled desktop/480px browser interactions pass. See [refinement evidence and limits](handoffs/2026-12-01-daniel-cirro-local.md#source-measured-refinement-and-naming-correction--2026-11-30-mountain). Explicitly uncommitted, unpushed and undeployed; production acceptance remains outstanding.


## Donor and volunteer journeys — 2026-12-01T06:23:02Z

**Implemented and verified locally:** full-screen choice, donor mission/funding page, volunteer/mentor/program paths, credited real international service gallery and Cirro-style interactions. Build, seven DOM suites and sampled desktop/narrow browser checks pass. [Handoff and limits](handoffs/2026-12-01-daniel-donor-volunteer-journeys.md). **Local/uncommitted/unsynced only.**

**GitHub reconciliation:** remote main `91f1cbe` contains the same shared-brain mission content (branding normalized), newer team status and merged branding PR #6. Canonical repo is `DanielTsao0103/SRC-intex-S1-6`. The older prototype is already on GitHub Pages; earlier statements that no prototype is deployed are superseded for that baseline. The local redesign has not been published.


## Visual website editor — 2026-12-01T06:39:07Z

**Implemented locally:** refined staff workspace and a functional visual editor for Home, Work With Us and Volunteer. Includes live section selection/editing, image library, section arrangement/insertion, device previews, undo/redo, validation and saved-revision publish/restore to the local public routes. Build and eight DOM suites pass; sampled browser workflows and desktop/narrow shells verified. [Evidence and limitations](handoffs/2026-12-01-daniel-visual-editor-local.md).

**Boundary:** session memory only; reload/reset clears edits. No real login, database, autosave, uploads, server publication or deployment. This supersedes the old “one Home headline only” editor limitation, not production deferrals. Current GitHub main rechecked at `91f1cbe`; these changes remain uncommitted/unpushed/unsynced.


## Comprehensive editor and community direction — 2026-12-01T07:05:05Z

**Confirmed Daniel request / verified local result:** [customization direction and verified local status](handoffs/2026-12-01-daniel-customization-direction.md). Fourteen original public pages, custom page lifecycle, granular registered text/links, responsive design controls, shared header/footer drafts, JSON backups and optional local MCP bridge now work in the local prototype. Volunteer backdrop and family/community-centered copy refined; full-main focus outline and SVG click interception fixed. Build, nine application suites, two AI suites and selected real-browser checks passed. Remaining production, unrestricted editing, media, device/accessibility/performance gaps are explicit in the handoff.

**Publication boundary:** this context is authorized for GitHub's shared brain; app code and implementation remain local, uncommitted and undeployed. Earlier three-page editor entries are historical. Existing live GitHub Pages branding deployment is unchanged.


### Shared-brain publication receipt

Verified GitHub main at [9a18d17](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/9a18d17a221e1a86cdd2a29545ecf97e1fca22c3). Exactly five documentation files changed: status, decisions, second-brain, ai-work-log and the customization-direction handoff. No application/dependency/workflow file was included; no Actions run was present for this commit at verification. Local website implementation remains uncommitted and undeployed. Local checkout/history and all unrelated edits were preserved.


## Zero-data KPI visuals — 2026-12-01T07:16:59Z

**Confirmed request / verified local result:** [zero-data KPI preview](handoffs/2026-12-01-daniel-kpi-preview.md). The admin dashboard now renders six zero cards, funding and impact chart frames, an empty pillar allocation ring and a giving-to-impact flow; staff home has a compact overview. Zeroes are explicitly visual placeholders, not actual results/forecasts. Build, admin/public regression suites and selected desktop/480px browser interactions passed. App changes remain local; this documentation-only sync is not deployment.


Documentation-only GitHub receipt: [7a4f67a](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/7a4f67ae72a3206ae10ef9117ed2b0e32a64b5a0). Five intended documentation files verified on main; no application code pushed or deployed.


## Full-tab direct editor — 2026-12-01T07:36:12Z

**Confirmed request / verified local result:** [direct canvas editor handoff](handoffs/2026-12-01-daniel-direct-canvas.md). Registered headings/text/buttons and hero bubbles support drag, corner resize, keyboard nudge and per-breakpoint geometry controls. Editor fills the tab with independently scrolling panels. Build, four regression suites, 15 independent gesture/validation groups and selected desktop/narrow browser interactions passed. App implementation remains local and session-only; documentation sync is not deployment.


Documentation-only GitHub receipt: [300a865](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/300a86575791e88c1d983c3c361f1fbfcd6170dc). Five intended documentation files verified on main; no application code pushed or deployed.


## Prospective collaborator logo strip — 2026-12-01T07:45:22Z

**Confirmed request / verified local result:** [prospective collaborator strip](handoffs/2026-12-01-daniel-collaborator-strip.md). Landio DOM-informed CSS logo loop, eight official-source logos plus a Church name treatment, nine official links, pause/resume and reduced-motion layout; new editor section. Public/editor/builder suites, build and selected desktop/narrow browser checks passed. Partnerships remain explicitly unconfirmed. App remains local; this documentation sync is not deployment.


Documentation-only GitHub receipt: [b15de92](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/b15de92c732f5c12d570b952d7d0ee2a289e7ded). Five intended documentation files verified on main; no application code pushed or deployed.


## Reviewed website release — 2026-12-01T08:06:45Z

**Confirmed direction / verified local result:** Daniel authorized pushing the reviewed app plus research/context to main after QA, superseding the previous local-only boundary. [Release handoff](handoffs/2026-12-01-daniel-reviewed-site-release.md) records scope, checks and remaining production gaps. Three subagent reviews completed; combined build and regression suites passed, with actual browser checks across 31 routes at three widths. Chart-first funding/impact visuals, community-led country storytelling and clearly labeled social platform samples are implemented. [Research and sources](research/solomon-islands-story-context-2026-12-01.md) are part of the shared brain. No real social profiles, partnerships, outcomes or forecasts are claimed. Remote reconciliation/push receipt follows separately; source publication is not deployment.


## Source publication verified — 2026-12-01T08:16:15Z

[Reviewed source release 419a197](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/419a197196cc06a0ff8c06afed4f694328db15b3) is pushed to main. `git ls-remote` independently confirmed the exact remote SHA `419a197196cc06a0ff8c06afed4f694328db15b3`. The history-preserving merge includes the existing team main tip `b15de92`; no force push or dropped team records. Combined build and all 14 verification suites passed, with a separate passing public DOM rerun after its final portable dependency-path correction.

The separate gh-pages branch remains `082c62937209ebf10b032ac6533ebe364a746eb3`; this source release was **not deployed** to GitHub Pages or AWS. The prototype remains session-only with synthetic data. Production rollout and original acceptance gates are still open. Research, source boundaries, source-release authorization and QA evidence are now shared with the repository.


## Comprehensive editor refinement — 2026-12-01T08:37:04Z

**Confirmed request / verified result:** alignment snapping, dimensions/gaps, multi-element alignment/distribution, exact spacing and size matching; clearer undo/revert, recoverable deleted pages and page/navigation tools. [Handoff](handoffs/2026-12-01-daniel-editor-alignment-recovery.md) records independent reviews, all 16 passing suites and browser drag/resize/recovery/responsive checks. [Usage guide](../prototype/EDITOR-GUIDE.md). Session-only frontend scope remains; no physical ruler, production persistence or full Framer equivalence claimed. Source publication receipt follows; live demo unchanged.


## Source publication verified — 2026-12-01T08:44:12Z

[PR #7](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/7) is merged to main at `2fb92a7bc1217b3e299d7e599d03c8325c840977`. The repository requires squash merging; no repository rule was bypassed. The merged tree exactly matches reviewed/tested commit `9532d69c07f11e4c2b4e12cebb0c7af2b9e60569`. Local main fast-forwarded to the merge. All 16 suites and the browser evidence above apply to that identical source.

The source/guide/shared brain are published; gh-pages remains `082c62937209ebf10b032ac6533ebe364a746eb3`. No live Pages or AWS deployment occurred. Session-only persistence and remaining production acceptance limits still apply.


## Collaborator-strip polish — 2026-12-01T08:49:06Z

Removed pause/resume, hover pausing, the organization dropdown and Provo/under-logo captions; tightened logo sizing and spacing. All eight official assets verified, build and relevant suites passed, desktop/narrow browser and continuous-hover motion checked. [Handoff](handoffs/2026-12-01-daniel-logo-strip-refinement.md). System reduced-motion/editor stability remains; full accessibility acceptance is not asserted. No live deployment.


Publication receipt — 2026-12-01T08:50:24Z: [PR #8](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/8) merged at `1317a24ad353b63819520f462546b55be4e5f776`. The merged tree exactly matches tested `67d3588`; local main fast-forwarded. Source and verification notes are published; no Pages/AWS deployment.


## Ten-round persona refinement — 2026-12-01T09:29:01Z

**Verified result:** improved donor choice/hero with credited Solomon Islands teaching imagery; measured responsive navigation, reachable compact CTA, short-screen scrolling, maximum-length branding, keyboard recovery, clearer donor/volunteer paths and editor accessibility. Ten simulated persona/designer rounds completed with separate real-browser sessions; build and all 17 suites passed, 93 route/width observations passed, six sampled axe states have zero violations with incomplete checks retained. [Full evidence and limits](handoffs/2026-12-01-daniel-ten-round-persona-qa.md). Source publication receipt follows; no live Pages/AWS deployment.


## Source publication receipt — 2026-12-01T09:31:39Z

[PR #9](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/9) merged to main at `3bf60ebab456018c3ca663168918d5ec3bb1f0d5`. The merged tree exactly matches independently reviewed/tested commit `0acae4179b288e6a90e83fc42d6fbf1d617f6704`; local main fast-forwarded cleanly. Build, all 17 suites and the ten-round QA evidence apply to that identical implementation. No CI checks were configured; the actual local checks are recorded in docs/qa.

Source and shared-brain evidence are published. Remote gh-pages remains `082c62937209ebf10b032ac6533ebe364a746eb3`; no Pages or AWS deployment occurred. Isolated QA browsers and the temporary production-preview server were closed; the existing local development site remains available.


## Immersive Get Involved — 2026-12-01T15:34:53Z

**Verified result:** photos begin at viewport y=0, transparent navigation overlays the desktop scene, and mobile choices stack without horizontal overflow. Build/typecheck and journey checks passed; four browser viewport checks and donor/volunteer navigation verified. [Handoff](handoffs/2026-12-01-daniel-immersive-get-involved.md). Source publication receipt follows; no live deployment.


## Source publication receipt — 2026-12-01T15:36:12Z

[PR #10](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/10) merged at `ccd9878835d811bdce637ecc0d997cfc7d4efb0a`; the merged tree exactly matches tested `2fa092d6a6896790b471f188e66338d18378000d`. Local main fast-forwarded. Source and shared-brain context published; no configured CI checks, no live Pages/AWS deployment.


## Navbar appearance restored — 2026-12-01T15:37:24Z

Restored the standard navbar background, border, blur and text colors on Get Involved, retaining edge-to-edge photos behind it and no prototype/reset strip. Build/typecheck and desktop/mobile browser checks passed. Source publication follows; live hosting unchanged.


## 2026-12-01T15:38:13Z — daniel — navbar-correction-publication

Verified: [PR #11](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/11) merged at `e2eafa1f02b66356bec59b4a7b2dedd7a3ebd6bd`, exact tree match to tested `3fb676b`. Local main fast-forwarded; source and shared-brain correction published. Codex performed build/typecheck and desktop/mobile browser checks; no configured CI checks or live hosting deployment.


## Team reproduction verified — 2026-12-01T17:25:15Z

Local IPv4 and IPv6 port-5173 servers both serve this repository’s `prototype` directory. Local main and fetched GitHub main matched `7197b79` before this handoff; the HTTP-served CSS includes the restored navbar pill. A clean export of that GitHub revision installed via `npm ci`, built and started successfully. All 17 verification suites passed after correcting the outdated Get Involved banner assertion (the MCP suite needed loopback permission and passed separately). [Current run instructions](../README.md#run-the-current-website) supersede stale setup notes. No website source change or live deployment in this handoff.


## 2026-12-01T17:26:01Z — daniel — team-run-publication

[PR #12](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/12) merged at `d1cb506e1cc11b49557f88460a0ccaf18b3d2f88`; merged tree exactly matches verified `ece0995`. Local main fast-forwarded. Current website source, corrected verification and teammate run instructions are published. Clean-install build/start and 17-suite evidence are recorded above; no live hosting deployment. Owner Daniel, tool Codex; remaining teammate requirement is repository access and a compatible Node/npm installation.


## Current website deployed to Pages — 2026-12-01T17:40:43Z

The public [GitHub Pages demo](https://danieltsao0103.github.io/SRC-intex-S1-6/) now serves reviewed source `f369908` through deployment `68313eb`. GitHub reports built; live assets match the build and desktop/mobile/editor smoke checks passed. [Deployment evidence and rollback](handoffs/2026-12-01-daniel-pages-current-site.md). This supersedes earlier statements that Pages remains on the older branding demo. AWS and production integration remain separate.


## Frontend prepared for future AWS CRUD — 2026-12-01T18:21:41Z

Build/typecheck and all 18 suites passed. New mocked API tests cover page CRUD, publication/recovery commands, version/idempotency/CSRF headers, safe errors, timeout/cancel, response validation and no eager requests. Typed inquiry submission preserves existing demo workflow. A final empty-response decoder refinement passed its focused suite and typecheck. [AWS plan](backend/aws-readiness.md) covers data/API/network/auth/media/operations and [integration map](backend/api-contract.md) identifies work still required. No backend, database, real authentication or persistent CRUD is implemented. Source publication receipt follows; AWS resources remain uncreated.


## 2026-12-01T18:22:39Z — daniel — aws-readiness-publication

[PR #14](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/14) merged at `b681231b3f34d2adfe65ad5e70dfc531a79688e2`, exact tree match to reviewed/tested `ae82955`. Local main fast-forwarded. Frontend preparation, public-source AWS plan and integration contracts are shared; build/typecheck and 18-suite evidence recorded above. No authenticated AWS resource calls, database, backend activation or cloud provisioning. No new Pages/AWS deployment was performed for this planning change; Pages remains the current visual demo deployed as `68313eb`. Backend connection and remaining UI cutover are explicitly future work. Owner Daniel, tool Codex.

## IS 402 normalization discussion — 2026-12-01T18:24:30Z

Drew confirmed public identity roles overlap: one logged-in person may donate personally, fund as an institution's representative, and arrange institutional volunteers. The ERD in PR #13 remains a proposal; its single-organization-per-profile simplification needs review during normalization. [Discussion record](database/normalization-discussion.md) captures the proposed raw-data-to-3NF approach and the open question of inquiry-only versus actual gift/volunteer transactions. No Excel workbook, revised ERD, SQL script or database integration has been completed by this discussion.


## Donation and volunteer-hour normalization scope — 2026-12-01T18:28:09Z

Drew confirmed that actual donation receipts and volunteer hours belong in the database. The [discussion record](database/normalization-discussion.md) now lists proposed raw records and unresolved payment-source/hour-granularity questions. PR #13's ERD is incomplete for this clarified scope and should be revised after the normalization workbook, not treated as implementation-ready. No workbook, SQL, backend or payment processing exists from this decision.


## Donation route research — 2026-12-01T18:31:18Z

A [processor-hosted donation page](database/normalization-discussion.md#proposed-donation-collection-path--2026-12-01t18:31:18z) linked from SR&C is an assistant proposal for the Thursday build. Provider choice, SR&C-owned account, settlement/reconciliation source and whether guests may donate remain undecided. No payments, accounts or bank details were set up.


## AWS plan reviewed and reconciled — 2026-12-01T18:31:43Z

[Refined architecture and team checklist](backend/architecture-review.md) is the current recommendation: single modular Beanstalk app, external RDS PostgreSQL, private S3, managed identity, secrets and operations; PostgreSQL sessions/outbox avoid premature cache/queue services. Demo/real-service network and availability profiles are explicit. Drew’s newly merged public-login, overlapping role/affiliation and multi-pillar requirements are incorporated; PR #13 remains unmerged and schema normalization incomplete. API/readiness/deployment docs cross-link the review. Documentation review/link checks only; no code, database, provisioning or deployment changed.

## Zeffy donation link preparation — 2026-12-01T18:41:34Z

Drew confirmed SR&C is a US nonprofit with no provider account. [Zeffy handoff](payments/zeffy.md) records the assistant recommendation to use its organization-owned hosted campaign for card and optional US ACH giving, with donor bank details handled by the provider. The frontend now has a campaign-URL-gated CTA; when unset, the demo still shows the inquiry path. No account, live campaign, completed payment, verified receipt import, database record or published Pages change is claimed. An authorized SR&C representative must create and verify the campaign and give the team its public URL; backend receipt reconciliation and donor-account linking remain open.

[PR #15](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/15) merged this link preparation into `main` as `f7c3368`. The current hosted Pages demo has not been rebuilt with a campaign URL; this merge does not enable donations.

## Zeffy client handoff plan approved for the shared brain — 2026-12-01T19:21:52Z

Drew reports creating a Zeffy account for the Thursday SR&C presentation. His dashboard showed a `Solomon Rise & Care` campaign and a `Link your bank` prompt; SR&C ownership, legal/identity/bank verification, campaign approval and any real payment remain unverified. The [client handoff and launch plan](handoffs/2026-12-01-drew-zeffy-client-handoff.md) separates a prewired but non-collecting presentation link, later client-controlled verification/publication, and future server-side API/webhook donation sync. The current Pages demo has **not** been connected to that campaign or republished; no Zeffy settings, website code, backend or AWS resources were changed by this documentation update. The prior no-account status is historical.

## Normalization decisions and publishing recovery - 2026-12-01T21:19:35Z

Reviewed main and Drew's ERD candidate plus the shared conversation; neither inspected tree contained an Excel normalization workbook or SQL script. Independent inquiry choices, editable versioned inquiries, staff review of approved-hour/verified-gift corrections, and simple donor giving with staff allocation are now recorded in the [normalization review](database/normalization-review-2026-12-01.md). Proposed key/dependency examples remain teaching work, not completed workbook tabs. Existing workbook location and canonical workbook ownership need coordination. GitHub connector writes return 403; existing authenticated CLI access provides the documentation publication path without changing permissions. Earlier unsynced normalization notes are incorporated by this commit. No app/database/ERD/Trello/deployment change.

## Volunteer normalization clarification - 2026-12-01T21:24:48Z

Daniel confirmed one simple form for time split among projects. Session/allocation separation is proposed; the existing ERD single-target shift model needs reconciliation. [Details and next question](database/normalization-discussion.md#multi-project-volunteer-entry---2026-12-01t212448z). Workbook and implementation remain unfinished; no completed card claimed.


## Zeffy embed research and upcoming task - 2026-12-01T21:21:11Z

**Verified research:** inspected official documentation, current main and live Work With Us; the signed-in Zeffy dashboard exposes a Campaign v2 embed for Solomon Rise & Care but still asks to link a bank. The menu offers Unpublish, so an unpublished state must not be assumed. No payment readiness or legal/tax status was verified. **Assistant proposal:** retain the current photo-led page and add an on-demand inline checkout with a hosted-link fallback, protected configuration and separate preview/live states. [Detailed plan](payments/zeffy-integration-plan-2026-12-01.md). [Upcoming Trello task](https://trello.com/c/kBMZim3z) created, assigned to Daniel, saved and verified in Product Backlog; implementation remains unstarted. No site/account setting, payment, database or deployment changed.

## Volunteer time allocation rule - 2026-12-01T21:27:42Z

Daniel confirmed no double counting across projects. The [normalization discussion](database/normalization-discussion.md) now records session-versus-allocation facts, proposed validation and unexecuted examples. Next: determine who can enter hours before finalizing actor relationships. Workbook/SQL/ERD implementation remains unfinished.

## Volunteer entry roles clarified - 2026-12-01T21:30:28Z

Both volunteer self-entry and staff-assisted hour entry are confirmed, with staff approval retained. Compact form and offline submission behavior are documented as proposals/retained field requirements, not implemented features. [Normalization discussion](database/normalization-discussion.md). Next: resolve staff approval of their own worked hours; workbook and final ERD/SQL remain unfinished.

## Hour verification requirement - 2026-12-01T21:33:03Z

Daniel requires verification behind hour approval. Proposed independent review and revision-specific evidence are documented in [normalization discussion](database/normalization-discussion.md). No fraud-prevention or payroll functionality is implemented; next question resolves unpaid-only versus paid-time scope.

## Paid-work normalization added - 2026-12-01T21:35:43Z

Daniel confirmed tracking employees as well as volunteers. Existing ERD/workbook coverage must expand to employment and paid-time facts; one database with separated records/access is recommended, not approved physical architecture. Compensation type remains open. [Discussion](database/normalization-discussion.md). No paid-work implementation, payroll processing, workbook completion or database provisioned.

## Employee compensation scope confirmed - 2026-12-01T21:39:25Z

Daniel approved one database and both hourly/salaried employee tracking. Proposed compensation history and simple form implications are recorded in [normalization discussion](database/normalization-discussion.md). Next question bounds actual payroll/paycheck handling; no payroll service, schema implementation or completed normalization workbook is claimed.

## Payroll scope recheck - 2026-12-01T21:43:11Z

Live original brief reread in full: payroll is not required; business employees/hours/revenue are reporting metrics, not an explicit timesheet/pay system. Daniel has reopened the recently added compensation scope. Payroll design is stopped in this conversation; deferring compensation/timer/payroll modules is recommended while finishing the original database deliverables. Donations/volunteer shifts remain labeled team additions, not course mandates. [Scope review](database/normalization-discussion.md). No schema/workbook/app changes or completed acceptance claims.

## Payroll handoff feasibility - 2026-12-01T21:51:25Z

Research only: conceptual time/employee records could feed an external payroll system, but operational data and compatibility remain unverified. Prefer existing-provider CSV if supported; no implemented export, payment execution or payroll integration. HeadOffice advertises USD49/month but local compliance/import/payout fit is unverified; SmoothPay is closed to new customers. Next dependency is the client's existing payroll process. See [discussion](database/normalization-discussion.md).

## AWS deployment brainstorm — 2026-12-01T18:05:14Z

**Research finding / assistant proposal:** Seth requested an illustrated AWS deployment slideshow. [Research and handoff](research/2026-12-01-seth-aws-deployment-brainstorm.md) explains browser-local offline capture, retry-safe API/S3 synchronization, optional SQS background jobs, shared public/staff data, one-environment URL options, two-AZ VPC/egress, secret refresh, course evidence and cost inputs. A 30-slide editable PPTX was generated, rendered/visually inspected and file-validated in Seth's local chat. This is planning evidence only. No app, IAM, AWS resources or live hosting changed. Antigravity review was unavailable and is not claimed. Next: Seth/team confirm runtime/account/region/domain/egress budget, devices and current handoff instructions before implementation.

**Follow-up scope:** teammate onboarding guidance covers individual Identity Center access, MFA, permission-set/account assignments, CLI SSO profiles and verification, constrained IAM-role fallback, and separation from app/runtime/database identities. No live credential or role creation.

Publication status: AWS brainstorm writeback is local, uncommitted and unsynced after automatic approval review rejected the GitHub documentation update. See the research brief and work log.

AWS setup-order follow-up (2026-12-01T18:14:15Z): local research now records the prerequisite order and first HTTPS/database milestone. Advice only, no resources or application changes. See research/2026-12-01-seth-aws-deployment-brainstorm.md. GitHub sync remains blocked by the earlier automatic approval rejection.

Identity Center onboarding research (2026-12-01T18:19:06Z): simple setup/permissions guidance saved locally. Newly verified AWS Free plan/Organization billing-credit effect requires confirming account type before enabling. Account type and required teammate write privileges pending. No live access changes; GitHub writeback remains unsynced.

AWS access clarification (2026-12-01T18:20:15Z): Seth confirms all teammates deploy app updates and Seth manages infrastructure. Cross-account role access from existing IAM/federated identities is an option; actual principal/target inputs and deployment policy remain pending. Local documentation only; no live AWS or GitHub publication changes.

Pending AppDeployer role preparation (2026-12-01T18:24:58Z): temporary deny-all-assumption trust JSON prepared locally and syntax-checked. Live role NOT created: AWS CLI/connector unavailable and browser tab creation failed. Console steps provided for a new role with no permission policies; teammate trust and deployment permissions remain pending. Documentation unsynced.

AppDeployer permissions preparation (2026-12-01T18:39:43Z): Seth reports the role created; exact six-action policy for proposed intex-deploy pipeline in the supplied account/us-west-1 is prepared and read-only reviewed by Antigravity. JSON/scope checks passed. Region remains tentative, pipeline unverified, live permission attachment and role use not performed. See research brief. Documentation remains local/unsynced.

Pipeline/teammate follow-up (2026-12-01T18:48:20Z): Seth reports policy attached and no Beanstalk environment. First teammate's exact caller/trust JSON prepared, MFA required; target trust remains pending pipeline readiness. GitHub connection can be prepared now; deployment needs custom VPC/Beanstalk and production bundle first. Antigravity-reviewed local artifacts only; no AWS or GitHub mutations. See research brief; writeback unsynced.

VPC-first setup (2026-12-01T19:22:00Z): Seth selected public app/private DB subnets, no NAT, and Node.js/Express. Stage-one manual VPC instructions prepared; CIDR math passes local checks. No AWS resources created/verified. Await actual VPC/subnet IDs before Beanstalk sample environment and production bundle work. See research brief; local writeback unsynced.

VPC ID receipt (2026-12-01T20:38:26Z): Seth reports vpc-001a1acc3d6928eef. Await subnet IDs/CIDRs/AZs and route evidence before Beanstalk setup; no independent AWS verification. Documentation local/unsynced.

Subnet inventory receipt (2026-12-01T20:44:21Z): Seth supplied four Available subnets in intex-vpc across us-west-1a/us-west-1c. Exact IDs/CIDRs/route-table associations recorded in the AWS research brief. Public pair is for ALB and EC2; private pair reserved for RDS. Route destinations and auto-assign public IPv4 remain unverified. Next: Node.js 24 AL2023 sample web environment, load-balanced; inspect service access before resource creation. No Beanstalk environment created or production bundle tested; writeback local/unsynced.

Beanstalk UI correction (2026-12-01T20:57:00Z): user screenshot confirms application intex exists and redesigned Create environment screen has Standard selected. Environment not yet confirmed created. Prior wizard label/order assumptions superseded: follow new console from observed sections; next inspect content below deployment-mode cards before exact next settings. Keep Standard and course network plan. Local documentation unsynced.

Current Create Environment guide (2026-12-01T21:01:04Z): pasted new-console form mapped field by field in AWS research; replace default VPC/172.31 subnets with intex public pair for ALB and instances, explicitly enable public IPv4, choose Load balanced, proposed min1max2/Node24 AL2023 sample. Antigravity read-only review inspected and overstatements corrected. Service access remains collapsed/unobserved and public IGW route still needs confirmation before launch. HTTP sample is temporary; custom DNS/HTTPS/redirect/RDS/Secrets/real runtime bundle remain outstanding. No cloud creation/test by Codex; local writeback unsynced.

Beanstalk role guidance (2026-12-01T21:06:17Z): service default configuration accepted as sample bootstrap proposal, not strict least-privilege validation. Dedicated EC2 role intex-beanstalk-ec2-role with WebTier only proposed; source IAM EC2 use case, refresh Beanstalk instance-profile list. Role creation/selection unconfirmed; shared lab roles unchanged. Resource-specific permission review pending before actual application operation. Writeback local/unsynced.

Service-role naming clarification (2026-12-01T21:10:35Z): no GitHub repository-context dependency for Beanstalk service-role setup. Proceed with offered role creation/name, or select already-created project service role after expected trust/policy check; avoid duplicate for naming alone. Role existence/creation/selection still unverified. Local writeback unsynced.

Service-role creation in progress (2026-12-01T21:12:50Z): Seth entered intex-beanstalk-service-role; advised retaining the two named default service policies, creating role and selecting it in Beanstalk. Completion and effective trust/permissions not independently verified. Local documentation unsynced.

Health-check guidance (2026-12-01T21:19:30Z): sample should retain process health path / with200; future Express /health/live and /health/ready endpoints proposed based on class discussion, not implemented/verified. Switch ALB to ready only after real route deploy/validation. Configuring URL does not create route or wire automatic restart. ASG replacement policy is separate; no AWS changes/tests. Local writeback unsynced.

Service access/property follow-up (2026-12-01T21:27:32Z): user pasted project service-role/profile names in new-console selectors. Advise Use another role with each project name, no key pair, sample environment properties empty. Actual selection/trust/policies unverified. Database properties will use Secrets Manager when actual app/DB configuration exists; no secrets or AWS resources changed. Local writeback unsynced.

Launch guidance (2026-12-01T21:29:06Z): Seth reports completing instructed configuration and asks to create environment. User-reported only, no independent AWS configuration review. Proceed with sample Create after self-checking publicRT rtb-0065d32a0d5e09181 active0/0-to-IGW route, customVPC/both public subnet selectors, publicIPv4enabled, loadbalanced/min1max2, project roles and /200 sample health path. No additional approval requested; Seth initiates billable launch. Environment creation/health/runtime still pending. Next report Ready/green sample URL or first failing Event; full course DNS/TLS/RDS/Secrets/production bundle/pipeline/handoff remains. Local writeback unsynced.

Final Review inspection (2026-12-01T21:32:20Z): supplied review matches customVPC/publicsubnets for both EC2/ALB, loadbalanced/min1max2, projectroles, noSSH/IMDSv1, monitoring/logging plan. Fix Instance public IP from Subnet default to explicit Enabled before noNATlaunch. Node26 and managedupdatesON are nonblocking deviations from proposed24/offbootstrap; recommend24ifavailable and temporaryupdatesoff, explainvalidalternatives. HiddenALBhealth/envprops/metrics, activeIGWroute and IAMeffectivepermissions remain unverified. Read-onlyAntigravity review inspected; no cloudchange/test or creationconfirmed. Localwritebackunsynced.

## AWS launch status correction

The latest current AWS state is the green / Ok user-reported sample launch documented at the top of this file. Earlier pending-creation and unsynced notes immediately above remain historical; do not interpret them as the current environment status.

## Payroll handoff design confirmed - 2026-12-01T21:55:11Z

Confirmed team addition: simplest employee/approved-hours handoff to external payroll. [Concrete contract and proposed data relationships](database/normalization-discussion.md) now specify minimum fields, approval/export history, project totals and correction handling. Design only; provider/template unknown, no implemented CSV or tested import. External payroll onboarding remains necessary. This does not complete any normalization workbook stage.

## Monthly and yearly reporting evaluation - 2026-12-01T22:03:15Z

Confirmed monthly report uniqueness, corrections and multi-year retention. Candidate business-month key and derived annual reporting recorded in [normalization discussion](database/normalization-discussion.md). Next question: monthly employee-count definition; revenue/hours may be summed with consistent units, headcount cannot be summed as unique employees. No workbook tab, database implementation or historical data import completed.

## Headcount evaluation answered; accounting framework pending - 2026-12-01T22:06:09Z

Confirmed month-end/year-end headcount definitions in [normalization discussion](database/normalization-discussion.md). Annual headcount requires the final month's approved record. Accounting-alignment requirement recorded with no compliance claim; accountant confirmation of framework/basis/year/currency remains pending. Next normalization question: SBD-only business revenue or other currencies. No workbook stage or application implementation completed.

## Accounting research documented; compliance not established - 2026-12-01T22:08:31Z

Published [framework applicability, gaps and acceptance gates](research/accounting-standards-review-2026-12-01.md) with official sources. New clarity: covered Solomon Islands company retention is current plus seven completed accounting periods; monthly summaries alone do not replace source accounting records; fiscal year/currency/revenue basis and report revisions need explicit treatment. Entity registration/ownership, selected framework, donor terms and actual controls remain unknown. Research and documentation only, no production code/database changes, no completed accounting certification or workbook stage. Client registration question pending; Trello update unsynced.

## Client handoff prepared; Trello normalization update synced - 2026-12-01T22:27:15Z

[Client guide](handoffs/client-financial-reporting-compliance.md) documents roles, policy fields, operating steps, acceptance checks and release evidence. [Daniel's 2NF card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab) ownership verified, description saved and moved to In progress; no workbook completion claimed. This supersedes earlier unsynced notes for the normalization progress captured in that card. Accounting compliance and production controls remain unverified.

## Dual-currency direction recorded - 2026-12-01T22:31:28Z

Confirmed SBD/USD display support; original amount/currency must remain intact. Suggested defaults remain assumptions, including business revenue currency. Dated conversion policy/source and fiscal year still require confirmation. Documentation only, no live rates or implemented toggle. [Discussion](database/normalization-discussion.md).

## Reporting-year default recorded - 2026-12-01T22:36:17Z

Use January–December provisionally; client confirmation remains open in the handoff. Next normalization question is business-to-project cardinality. Workbook, database implementation and client accounting-policy approval remain incomplete.

## Business/project normalization decision - 2026-12-01T22:39:04Z

Confirmed multiple projects per business. Separate association rows proposed; count each business-month once in combined metrics. Next: can a project include multiple businesses? No final many-to-many assumption, schema implementation or workbook completion.

## Business/project maximum cardinality confirmed - 2026-12-01T22:41:11Z

Many-to-many participation confirmed; junction uniqueness and deduplicated business-month reporting documented. Next normalization question: may either record exist before it is linked? No completed workbook/ERD implementation claimed.

## Business/project optionality confirmed - 2026-12-01T22:44:46Z

Zero-to-many participation on both sides now confirmed. Business/project junction uses required parent references when a link exists. Three follow-up questions issued together; recommendations remain pending. No workbook or implementation completion claimed.

## First batched normalization answers recorded - 2026-12-01T22:45:26Z

Confirmed ended-link retention, multiple optional report documents and non-destructive archive behavior. No workbook/ERD implementation completed. Next: repeated participation periods and reuse of evidence across monthly reports.

## Participation episodes and shared evidence - 2026-12-01T22:46:48Z

Approval interpreted from “go ahead”: preserve rejoining periods and reuse documents across reports. Candidate relationships/keys updated in [discussion](database/normalization-discussion.md). Need overlap and document-version rules; no implemented schema or completed normalization tab.

## Overlap/version rules confirmed - 2026-12-01T22:49:00Z

Confirmed no overlapping participation episodes per relationship and retained document versions for historical evidence. [Normalization discussion](database/normalization-discussion.md) records proposed constraints and revised evidence relationships. Next batch: core business/report field definitions. Workbook, schema implementation and tests remain unfinished.

## Three monthly-report decisions confirmed - 2026-12-01T22:51:41Z

Business names need not be unique; distinguish businesses by ID. Sales/funding and paid/volunteer hours remain separate measures. Confirmed design only, no workbook stage or application completion. Next batch covers employee-count population, report versus submission dates and missing versus zero values.

## Report lifecycle decisions confirmed - 2026-12-01T22:54:01Z

Paid-only employee headcount, late submission and missing-versus-zero draft rules recorded. Business-month uniqueness remains independent of submission date. Next batches appear directly in chat. Normalization workbook and implementation remain incomplete.

## Database assignment artifacts prepared - 2026-12-01T23:24:41Z

Reviewed assignment artifacts are available in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) and the [exact artifact commit](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/9fe648079de23e3d6348457f3ec690434d78c340/docs/database/submission-2026-12-01). This is a review candidate, not a merged database, deployed application or submitted assignment.

Verified locally: nine-tab normalization workbook with eight worked families and full supporting lineage; ERD covering 66 tables, 407 fields and 120 foreign keys; 111 synthetic seed rows; 20 PostgreSQL integrity/reporting checks; successful combined create/populate upload SQL and actual Python read/update/reread demo. Workbook style/formula checks, LibreOffice reopen/recalculation, rendered layout inspection and independent automated scrutiny passed within their documented scope. Temporary PostgreSQL stopped.

Remaining: team schema adoption/review, real frontend database integration, deployment/security/offline acceptance checks, client/accountant facts and actual course submission. AI disclosure is separate and must gain actual team contributions before submission. Daniel’s 2NF Trello task records progress; no Product Owner acceptance is invented.

## 2026-12-01T23:44:24Z - Daniel - five-round database QA follow-up

**Verified result:** Daniel requested at least five further scrutiny rounds. Completed requirements, dependency, adversarial SQL, artifact-agreement and final regression rounds with separate scrutinizer, decision-making and ERD QA agents. The corrected candidate is in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16), commit `ceacc14d338d7878b7b60aa715ddec88ce20597c`; it is pushed, not merged or deployed. [QA report and package](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/ceacc14d338d7878b7b60aa715ddec88ce20597c/docs/database/submission-2026-12-01/deliverables/QA-REPORT.md).

Final candidate: **67 tables, 408 fields, 125 foreign keys, 112 synthetic rows and nine worked normalization families**. Local PostgreSQL 16.15 passed 20 baseline plus 34 added cases and two actual concurrent-session checks; seven independent rejection probes overlap some author tests. All 408 columns and 252 PK/UK/FK constraints matched the live local catalog. Workbook reconstruction, saved formulas, rendering and LibreOffice reopen passed; Microsoft Excel was not run. ERD and workbook field/key agreement passed. The temporary local server is stopped.

The earlier 66-table/407-field/120-FK and 20-case checkpoint is historical, superseded by this stronger review. Reproduced defects were fixed, including inquiry authentication dependencies, historical attribution edits, correction currency mixing, duplicate payroll exports, approval/provenance mutation and deletion of used target/pillar membership. Four native composite FKs now protect membership. This is a candidate implementation under confirmed rules, not new client requirements or a payroll engine.

**Remaining gates:** Daniel/team and Drew review/adopt; actual application permissions/integration/offline workflow; target RDS 18.3 compatibility and backup/restore; client/accountant legal, reporting/FX, retention and payroll-provider confirmation; actual team contributions/disclosure and submission receipts. No certification, production acceptance or course submission is claimed. Daniel's [Trello card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab) was updated and the saved description verified; remains In progress pending acceptance.

## 2026-12-02T00:02:58Z - Daniel - assignment grading and readiness

**Verified result:** Rechecked the live original INTEX article against the saved source; no substantive requirement drift. Independent automated grading of the actual Excel/PDF artifacts estimated 89/100 before targeted fixes and 94/100 afterward. These are explicitly illustrative advisor weights, not an instructor rubric, earned grade, AI-detector result or estimate for the entire INTEX project. [Criterion-level grading review](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/review/assignment-grader-review.md).

**Changes:** Replaced 35 generic supporting-table rationales with specific grain/key/dependency explanations; refined two other notes and six field meanings; clarified assumed source identifiers, tightened the F01 stage explanations and corrected the placement of the 2200-versus-3200 sales example. Regenerated workbook/ERD/disclosure and added [submission readiness](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/deliverables/SUBMISSION-READINESS.md). Physical model and SQL are unchanged (67 tables, 408 fields, 125 FKs); prior database execution remains evidence for the same SQL, not a new run.

**Confirmed by Daniel:** "Everything that AI has done has been reviewed by a human. always human in the loop". The separate disclosure records this attestation and documented business decisions; it does not invent reviewer identities, manual SQL execution, app integration, client approval or final acceptance.

**Checks actually performed:** Final saved workbook agreement (1013 structural checks), 12 sample reconstructions, formula/style/order checks, rendered changed explanations and LibreOffice reopen/recalculation passed. Numeric cells and six formulas unchanged. ERD's 36 pages render/text-match the previous checked diagram; refreshed file metadata/hash recorded. Updated one-page disclosure rendered and read. Package ZIP byte-checked across 98 files; published 30 PR changes verified by path and blob hash. Daniel's Trello card updated and save verified; remains In progress pending acceptance.

**Remaining course work:** Demonstrate the real submitted app reading and persisting permitted PostgreSQL updates; align the app's actual schema with the reviewed artifact; upload Excel/ERD/SQL/disclosure into the live correct slots and verify receipts. Human review is confirmed; specific integration is still not evidenced. Client legal/accounting/payroll policy gates are separate release matters, not additional normalization-tab requirements. No extra tables, payroll engine or compliance certification needed for these database files. No AWS access, deployment, course upload or merged schema claimed.

[PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) now contains artifact commit `1363ef08208d368ce34905d25e84ef0a5f0f2d0e`. This context-only main entry uses the authorized fast path; the original dirty local checkout is preserved.

## 2026-12-02T00:22:51Z - Daniel - complete connected ERD

**Correction confirmed by Daniel:** The multi-page reference packet was not the requested ERD. He needs every table and connector visible together in one clean, industry-style database diagram. Earlier grading/QA acceptance of that presentation is superseded; structural completeness alone did not satisfy his format requirement.

**Delivered candidate:** [one-page vector PDF, SVG and 10000-pixel PNG](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/deliverables), covering all 67 tables, 408 fields and 125 FK connectors on one canvas. Eight colored subject groups, standard crow-foot optional/one/many endpoints, PK/FK/unique-member/nullability markers and matching composite-FK labels. No schema, workbook-data or SQL behavior change. [Diagram guide](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/deliverables/ERD-GUIDE.md).

**Verified:** independent checker compared actual SVG/PDF/layout with canonical fields, types, FK endpoints and all min/max cardinalities; 67 unique table boxes, 408 fields, 125 connectors, one PDF page, no overlapping tables, four composite-FK labels and three required-child minima. Inspected whole SVG/PDF renders and readable final-PNG crops. [Independent review](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/review/erd-poster-review.md). Large-format overview requires zoom for field detail; dense cross-domain lines remain, especially at shared account/program entities. No claim of zero connector crossings.

**Publication/status:** PR16 artifact commit `42d1628dbf144c29ec4b6a217695759c096605ab` pushed with all 20 changed blob paths verified; candidate remains unmerged, undeployed and unsubmitted. ZIP rebuilt/byte-checked across 111 files. Daniel's Trello card updated and saved description verified; remains In progress pending acceptance. Actual app database integration and course uploads remain separate open work. Current filenames replace prior PDF; the old reference builder no longer overwrites it.

## 2026-12-02T00:33:45Z - Daniel - ERD readability and complexity review

**Verified result:** Inspected current GitHub requirements and PR16 at `42d1628dbf144c29ec4b6a217695759c096605ab`. The course does not prescribe 67 tables; that is one candidate implementation of the core plus confirmed additions. New [complete single-canvas ERD](database/erd-readability-2026-12-01/src-erd-clean.pdf) uses right-angle routes and preserves 67 tables, 408 fields/types and 125 FKs. The [12-table overview](database/erd-readability-2026-12-01/src-erd-overview.pdf) shows selected keys/relationships only, not a replacement schema. Read the [complexity review](database/erd-readability-2026-12-01/complexity-review.md).

**Assistant recommendation, not a decision:** consider postponing the five-table payroll handoff to reduce 67 to 62. This would change an earlier confirmed addition; no tables/SQL were removed. Preserve currently required history, consent, approvals, allocations and many-to-many facts. Session outsourcing and rate-catalog deferral are conditional alternatives, not approved removals.

**Checks:** local canonical schema Git blob matches the inspected PR. All fields/types, FK endpoints and cardinality symbols checked; no table-box overlaps; both one-page vector PDFs rendered and visually inspected. Dense shared-identity routes/crossings remain; full-field viewing needs zoom. Exact field pairs are in the relationship register because orthogonal routes attach to table boundaries. SQL/workbook unchanged; database tests not rerun. Local interactive viewer generated and JavaScript syntax checked, but browser policy blocked its file URL, so interaction is not browser-verified.

**Status and next steps:** alternative review artifacts only; original candidate PR remains separate. No schema adoption, app integration, deployment, course submission or acceptance. Automatic approval review blocked opening the private Trello card as outside this request; no card access or mutation occurred. Exact pending update saved locally. Daniel/team chooses final presentation and scope; any scope reduction must update SQL, workbook, tests and integration together.

## 2026-12-02T01:06:47Z - Daniel - assignment-first ERD scope review

**Request:** quick review of whether the 67-table design is overbuilt for immediate assignment implementation and what should change. **Assistant assessment:** yes, scope/lifecycle complexity needs revision, not just line cleanup. Missing finished pages is not the cause; documented forms/actions/reports supply the data requirements.

**Proposed, not accepted or implemented:** [six specific changes](database/erd-readability-2026-12-01/assignment-scope-recommendation.md) account for 15 fewer tables (67 to a proposed 52): defer five-table payroll handoff, two-table frozen annual issuance and exchange-rate catalog; move four review outcomes onto exact immutable revisions under a one-decision-per-revision rule; consolidate two document tables into immutable shared file assets; consolidate participation episodes into business-project association rows. These include explicit tradeoffs against earlier team additions. Preserve core identities, many-to-many links, offline/conflict controls, consent, version approval, corrections and split allocations. Table count is not the goal or a verified minimum.

**Status:** supersedes the assistant's earlier keep-all-67 implementation recommendation, not confirmed requirements or the existing candidate files. No SQL/workbook/schema/app change, migration or new test pass. Read actual model and original brief; refreshed current main. Next: Daniel/team chooses scope, then rebuild matching ERD/workbook/SQL/contracts and test actual flows. Trello remains unsynced due to the previous automatic approval-review block; exact additional update saved locally and no retry attempted.

## 2026-12-02T01:36:37Z - Daniel - persona and future-data ERD scrutiny

**Request:** scrutinize proposed simplifications against actual personas/use cases and useful future data. **Sources:** current repository's team-created Jeff/Samantha persona handoff and requirements, not newly interviewed users; actual canonical columns; 13 hypothetical persona/operational-role scenarios. [Full assessment](database/erd-readability-2026-12-01/persona-data-review.md).

**Revised assistant recommendation:** withdraw the earlier 52-table target as premature. Retain issued-report source snapshots, attributable review history, document versions and minimal exchange-rate provenance when the corresponding workflows are retained. Payroll handoff deferral is conditional on release scope; defer unneeded integrations/automation first. Participation table consolidation is low priority and not worth changing solely for one fewer table. No new table-count target or blanket keep-all-67 mandate.

**Useful data:** stable identities and scoped external references; original amounts/currencies and minutes; event/record/report times; exact source/revision/actor links; per-person consent and withdrawals; independent interests and dated affiliations; correction/refund/history and split allocations. **Gaps identified:** immutable inquiry opt-in is not current unsubscribe state; consent wording/version evidence needs a capture contract; donation allocation is not actual spending/outcome proof; saved converted results need a pinned rate; service counts are not automatically unique people. These are proposed follow-up decisions, not implemented additions or permission to expand into payroll/accounting/case management.

**Status:** supersedes the assistant's blanket 15-table-cut recommendation, not a user decision. SQL/schema/workbook/app unchanged, no database tests or human usability study performed. Next owner: Daniel/team selects actual workflows and defines capture/review semantics before schema changes. Trello remains unsynced under the earlier private-card automatic approval-review block; pending note saved locally, no retry.


## 2026-12-02T07:17:35Z - Daniel - AWS plugin audit and permission plan

**Verified result:** AWS plugin STS confirms the project Intex-AppDeployer role. VPC/subnet/security-group metadata and the S3-source CodePipeline are readable. Latest observed Deploy action failed on s3:GetObjectAcl at 06:01:53Z; its actual denied principal remains unknown. The observed ALB security group permits public port80 but has no443 rule. Beanstalk environment enumeration returned empty while exact configuration/resource reads were denied; current environment health is unresolved.

**Blocked verification:** role permissions deny RDS, routes, load-balancer details, secret/IAM/S3 configuration, DNS/certificates, logs, backups and other readiness reads. Region discovery is denied, so this is not an account-wide completed audit. The earlier dev SQL login proves connection only. [Findings and full permission handoff](handoffs/2026-12-02-aws-permissions-and-readiness.md).

**Proposal, not applied:** target-role inspection access, scoped release/infrastructure responsibilities, separate pipeline/runtime permissions; a complete inspection policy is recorded as a review draft. Its 110 action names and non-mutating classification were checked against AWS service references; AWS ValidatePolicy itself was denied. No policy application, migration, app change or deployment occurred. Daniel's existing AWS planning card was updated and its saved text verified; its completed planning status is not implementation acceptance.

**Next:** Seth/authorized administrator reviews target-role read access; finish the audit, identify/fix the pipeline principal/object permission, and verify live HTTPS, health, secrets and application persistence before readiness claims.


## 2026-12-02T07:39:23Z - Daniel - overnight development feasibility

**Confirmed request:** assess what an overnight agent could build/verify with current AWS access, retain work on GitHub and remember the approach. Planning only; no overnight run started. [Plan and verification boundaries](handoffs/2026-12-02-overnight-development-plan.md).

**Verified baseline:** shared main has the React/Vite frontend and proposed API adapters/contracts; Node/npm/PostgreSQL tools are locally discoverable, not newly runtime-tested. Remote schema PR16 remains open/unmerged, while newer dirty local normalization work exists. Resolve the agreed canonical schema before migrations. AWS checks at 07:30:50Z still deny key configuration reads; pipeline status is readable and still reports s3:GetObjectAcl failure. SQL login evidence does not establish migration grants; AWS write permissions remain unproven.

**Assistant recommendation:** keep GitHub permanently for source/review/history and deploy tested releases to AWS. Aim first for local real-PostgreSQL foundation plus inquiry-to-staff-review persistence; CMS as stretch, then field sync if time permits. Record implementation, local integration, review/merge and AWS verification separately. No promises of whole-app completion or mocked-integration readiness. Save code/migrations/tests/synthetic data, never real credentials/private data/dumps. Daniel's requested memory note was saved and verified.

## 2026-12-02T16:59:20Z — GitHub Actions Beanstalk release workflow

The Beanstalk runtime and its Windows ZIP packager are versioned under `deploy/beanstalk/`. The workflow in `.github/workflows/intex-beanstalk.yml` builds the ZIP on main and saves the `intex-web-bundle` artifact. The live deploy job requires either the manual deploy checkbox or `INTEX_AUTO_DEPLOY=true`. A live run uses the dedicated GitHub OIDC role and checks the deployed version and `/health/ready`. GitHub and AWS setup and a first successful live run are separate from this source change. [Work log](ai-work-log.md#2026-12-02t165920z--seth--github-actions-beanstalk).


## 2026-12-02T19:32:49Z - Daniel - database access distinction

Verified through AWS Core as Intex-AppDeployer in account 754947719325, us-west-1: intex-db already exists and is available. Its master user is intex_admin, with an active RDS-managed secret. Live GetSecretValue against that exact master secret returned AccessDeniedException because no identity-based policy allows the action. No secret value was returned. The existing secrets grant covers intex/*, while the master secret name begins rds!db-.

Live policy inspection and exact-resource IAM simulations allow ModifyDBInstance on intex-db, CreateDBInstance within intex-restore-test-*, and Create/ModifyDBParameterGroup within intex-*. These are authorization checks, not executed infrastructure changes; additional creation dependencies still apply. The current default.postgres18 parameter group is in-sync.

Daniel reported password authentication failed for daniel_migrator against intex. The intended development database is intex_daniel_dev; switching databases alone does not change the role password. SQL CREATE DATABASE/schema/table and data import/update privileges require a working SQL login and must be checked in PostgreSQL. AWS management permissions are not proof of SQL privileges. No SQL migration, data write, password reset, IAM change or deployment occurred in this check.

Next: restore a working scoped migration login through the existing administrator, verify its actual grants from VPC CloudShell, reconcile the canonical schema, and apply/test reviewed migrations and synthetic data in development before production. An authorized admin-secret access grant is an alternative, not a change performed here. Do not recreate the working server to solve a forgotten SQL password.


### 2026-12-02T19:58:35Z-daniel-hosted-staff-access

**Verified result.** The hosted staff login route is `/#/login`. The published Beanstalk hostname answered the PostgreSQL readiness and signed-out session checks, but staff-account setup reported `42501` (insufficient privilege). HTTPS timed out on that hostname. A successful staff login on the hosted site remains unverified. See the [evidence and account provisioning options](ai-work-log.md#2026-12-02t195835z-daniel-hosted-staff-access).


### 2026-12-02T20:15:03Z-daniel-simple-admin-workflows

**Verified locally.** The admin overview now links directly to settings, staff creation and filtered work queues. Staff roles determine available actions. Website settings reuse the existing editor, and account role changes require explicit confirmation. Synthetic admin, editor and viewer journeys passed in Chromium. The [work log](ai-work-log.md#2026-12-02t201503z-daniel-simple-admin-workflows) contains accessibility scores, scope and outstanding human and hosted verification.

### 20261202T215530Z-daniel-live-staff-ready

Verified by Codex on December 2, 2026. The [live setup endpoint](http://solomonriseandcare.1-06.is404.net/api/v1/setup-status) returned HTTP 200 and `{"status":"ready","code":null}`. This supersedes the earlier live setup blocker. GitHub shows [PR 20](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/20) is open at `16704e285b7f84d3edd5ffc8e1ea671b3e0851a6`.

Daniel reports that the SQL from PR 20 was applied to `intex` with session user `daniel_intex_migrator` and effective role `intex_migration_owner`. That role owns `staff_auth` and its account and session tables. The app has schema usage, account select/insert/update and session select/insert/update/delete. It has no CREATE on public or staff_auth. Daniel reports that a secure, active `SRCAdmin` account with role Admin was created before the app gained access.

For future migrations Daniel uses the dedicated `intex/migrations/daniel-live` secret, the existing VPC CloudShell, hostname-verified TLS, and `SET ROLE intex_migration_owner`. Daniel reports IAM simulation allowed the deploy role and denied the runtime role for the secret. Live secret retrieval by those roles and an end-to-end website sign-in remain unverified in this check.

## 2026-12-02T23:10:00Z — Team CRUD integration

The owner reported installing the 35 operational migrations through `101_android_pairing.sql` in private RDS, preserving staff accounts and sessions. Live database readiness and staff setup both returned ready. The latest observed successful GitHub deployment was `9434dff`; `INTEX_AUTO_DEPLOY` is enabled.

The team CRUD integration branch imports the applied migration sources and grant map, adds a shared query/transaction and staff authorization path, removes runtime staff DDL and default seeding, and adds PostgreSQL 18 PR checks. The disposable database matched all 35 digests, 118 tables, 728 columns, 223 foreign keys and 27 views. HTTP CRUD, rejection cases, rollback, frontend build and ZIP contents passed locally. The branch awaits review and production verification. See the [contributor guide](backend/aws-intex-db-integration.md) and [work log](ai-work-log.md#2026-12-02t231000z--seth--team-database-crud).
## 2026-12-02 — Work With Us vertical slice

The Work With Us branch connects the existing inquiry form and staff inbox to the running schema contract. The local PostgreSQL 18 API and live-mode DOM checks covered create, view, status update and archive with synthetic data and the restricted runtime login. Production still requires the custom hostname’s HTTPS certificate and listener. See the [release handoff](handoffs/2026-12-02-work-with-us-crud.md).


## 2026-12-03T01:12:10Z - Live database build verified

The live application schema matches all 35 migrations on main, and the migration owner passed a write, duplicate check and rollback. A second clean build passed with the restricted application login. The hosted database and staff setup endpoints both reported ready. [Verification details](handoffs/2026-12-02-live-db-migration.md)


## 2026-12-03T02:22:17Z — Drew — initial field database connection (local)

Implemented a disabled-by-default, linked-staff connection for text-only GPS visits: durable local send snapshots/receipts, real PostgreSQL revision/idempotency/audit writes, and persisted independent admin review. Based on main 32f0a4b in a separate worktree; existing dirty capture/AI work preserved. PostgreSQL 18 restricted-role API tests and focused client recovery checks pass. No live configuration, schema, database or deployment changed. Photos/stories/counts/business metrics/public projections and full account-isolated/Android acceptance remain open. [Enablement, evidence and limitations](handoffs/2026-12-02-drew-field-database-connection.md). Local/unpushed/unmerged/undeployed.
## 2026-12-03T02:24:16Z - Daniel - AWS delivery and workflow validation

**Verified result.** Beanstalk is serving commit `8018a3c`. All 38 public assets match the deployed artifact, private database readiness passes, and the public hostname goes directly to the load balancer. Its only listener is HTTP. Employee account and session changes passed in a disposable browser-to-PostgreSQL test of the packaged release. The hosted inquiries, editor, field workflows and dashboards still use demo data. The inquiry branch passed its submission, retry, update and archive test separately. [Workflow matrix, database fields, delivery evidence and HTTPS dependency](handoffs/2026-12-02-aws-vertical-slice-validation.md)


## 2026-12-03T02:43:36Z — Field publication authorized

Drew explicitly requested main publication of the initial field connection. Latest main website changes are preserved on the integration branch. Publication follows PR database/build checks; the feature remains disabled pending verified staff/domain-account mapping and owner configuration. Merge/deployment have not yet been claimed. [Scope and enablement](handoffs/2026-12-02-drew-field-database-connection.md).


## 2026-12-03T02:49:34Z — Field connection merged and deployed

**Verified:** [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26) merged at `73561fb` after passing PR database/build checks; [automatic AWS deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47022415357) succeeded with exact release `gh-73561fb743ac4da991ad81262e6f3fa5b6199cf6-47022415357-1`. All eight live field files match its ZIP; public database/staff readiness returned ready. Default-off field configuration/mapping unchanged; no authenticated live submission/review or Android acceptance claimed. Earlier local-only field status is superseded for source/code delivery only. [Receipt, limitations and rollback](handoffs/2026-12-02-drew-field-database-connection.md#publication-verified--2026-12-03t024934z).

## 2026-12-03T03:09:16Z - Daniel - published staff login

Verified during the December 2 check that the production staff setup endpoint returned ready and the load balancer served HTTP only. The domain’s certificate was pending validation. Three sign-in attempts in the preceding two-hour log window returned 401, with no username in the access logs. Secure browser authentication as SRCAdmin remains unverified. The password secret’s description records an earlier successful comparison with the active database account. The DNS validation record is prepared in the course portal and awaits publication. Group 1-06 can access the course DNS portal using the instructor-supplied shared credentials. [IS 404 Lab 6, section 2](https://byu.instructure.com/courses/36707/pages/lab-6-instructions#lab-6-section-2) · [Staff workflow verification](handoffs/2026-12-02-aws-vertical-slice-validation.md).

## 2026-12-03T03:28:59Z - Live HTTPS and staff login verified

**Verified result.** The public SR&C website redirects HTTP to HTTPS. The database and staff setup endpoints returned 200 over verified TLS. Daniel's existing `SRCAdmin` account signed in through the published login form, opened the protected employee directory, and retained Admin access after a full reload. This supersedes the earlier pending certificate and login entry. [HTTPS and live sign-in evidence](handoffs/2026-12-02-aws-vertical-slice-validation.md#live-https-and-admin-sign-in).

## 2026-12-03T03:39:21Z - Direct staff sign-in

**Verified locally.** The staff entry change passed all 24 prototype verification suites and the Chromium staff task test against disposable PostgreSQL. The browser covered cookie restoration in another tab, sign-in, sign-out, revoked sessions and protected bookmarks. See the [work log](ai-work-log.md#2026-12-03t033921z-daniel-staff-login-redirect) for release verification.

## Private field practice

**Verified locally.** Two dedicated staff Editors can exercise text-only delivery and review in a private project after Admin setup. The normal field mappings remain separate. See [access and recovery](handoffs/field-training-access.md). The course release still needs hosted verification.

## Hosted field training verified

**Verified December 2, Mountain time.** The recorder and reviewer independently reopened the same private Education visit, approval and reason on `c83a4e5`. Both practice accounts are disabled and their pairing is retained. The six archived test inquiries survived the deployment. General field operations and media delivery remain open. [Access guide](handoffs/field-training-access.md) · [Live evidence and remaining review work](handoffs/2026-12-02-live-backend-audit.md#hosted-field-training-verified)

**Receipt follow-up, verified locally.** In the [field app](handoffs/field-training-access.md#send-and-review), a matching saved receipt marks the visit delivered across offline reloads. Only outstanding versions count toward Review & send. Deployment remains pending.

## Direct staff login is live

**Verified result, 2026-12-03T03:46:01Z.** The published [staff login](https://solomonriseandcare.1-06.is404.net/#/login) opens the employee form for signed-out visitors. A fresh `SRCAdmin` login and a second visit with that session both went directly to Staff overview. [Release and browser verification](ai-work-log.md#2026-12-03t034601z-daniel-live-staff-entry).

**Verified follow-up.** A staff tab left open across the release could still show the old confirmation screen. Reloading that tab preserved its session and opened Staff overview automatically. [Browser reproduction](ai-work-log.md#2026-12-03t040243z-daniel-stale-staff-tab).

## Integrated inquiry branch verification

The [Work With Us release handoff](handoffs/2026-12-02-work-with-us-crud.md) records the integrated inquiry, field and employee-login verification. Local PostgreSQL and a separate staff browser verified intake, status change, archive and retained history. Deployment and hosted receipt matching remain open.

## Inquiry staff follow-up under review

**Verified locally.** The database inbox now supports assigning or clearing an owner, dated staff notes and additional contacts in the [CRM review branch](handoffs/2026-12-02-work-with-us-crud.md#staff-follow-up). A separate Editor session read the Admin’s changes. Viewer detail stayed restricted. Repeated requests, concurrent edits, archival and readback passed with disposable PostgreSQL. The overdue flag cleared across staff sessions only when the tester explicitly recorded a manual reply. Review and hosted acceptance remain open.

## December 2 live backend audit

**Verified result.** Staff accounts, roles and sessions persisted across independent browsers on hosted release `76482e6`. All six public inquiry types disappeared on reload, as did staff follow-up, published page and site-setting edits, and a simulated consent withdrawal. The field recorder retained its draft on one device. The server declined submission and review while the connection was disabled. Both synthetic staff accounts were disabled after testing. The acceptance checks and remaining limits are in the [live backend audit](handoffs/2026-12-02-live-backend-audit.md).

## December 2 inquiry and field patch verification

**Verified result.** The [inquiry integration](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31) and [staff field shortcut](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30) passed local browser checks. The inquiry test verified the expected rows in disposable PostgreSQL. Both pull requests are open for review. The [audit handoff](handoffs/2026-12-02-live-backend-audit.md#patch-handoff) records the branch results and the pending hosted checks.

## Staff overview and account under review

**Verified locally on December 2.** The overview counts active volunteer, donor and overdue inquiries in PostgreSQL, including records beyond one inbox page. It shows when totals cannot load and lets staff retry. Settings opens the signed-in employee’s profile. These changes are in review and have no effect on the deployed site yet.

## December 2 offline field draft loss

**Verified result.** The recorder shipped on release `76482e6` retained one of four records after repeated **+ New** saves offline. Selecting **Start another record** when the previous draft appeared preserved all four. The local field patch preserved all four drafts and the compressed photo through ordinary **+ New** saves. The inquiry branch also passed checks for all six inquiry types. Hosted acceptance remains pending. [Reproduction and verification](handoffs/2026-12-02-live-backend-audit.md#offline-field-retest)

## December 2 live inquiry and offline recorder release

**Verified result.** Hosted build `9f3fbf5` retained all six inquiry types across reloads, staff status changes and archive. All four field draft types, zero values and a synthetic photo survived offline reload. The staff shortcut opens the recorder. Field delivery and review remain disabled, while website publishing, consent changes and mentorship still reset on reload. The dashboard and email workflows remain unfinished. [Release and browser evidence](handoffs/2026-12-02-live-backend-audit.md#hosted-release-follow-up)

## 2026-12-03T04:46:00Z — Hosted website drafts and publishing

**Verified locally.** The [website editor branch](handoffs/2026-12-03-hosted-page-publishing.md) lets Admins and Editors save private page revisions, reopen them and publish to independent visitors. The hosted build passed disposable PostgreSQL and separate Chrome visitor checks. Shared website settings, navigation and footer publication also passed local staff and visitor checks. Source-linked page editing and production verification remain open.

## Website image consent under review

**Verified locally.** Admins can review and withdraw existing non-field media grants on the [consent branch](handoffs/2026-12-03-media-consent.md). A second Admin saw the recorded action, and reloading and republishing the linked historical revision left it unavailable to visitors. Storage access, external cache handling and hosted acceptance remain open. Field and licensed-library controls remain separate.

**Linked pages, verified locally.** The [combined editor and consent check](handoffs/2026-12-03-media-consent.md#linked-page-copies) caught an ordinary duplicate losing its media link. Linked pages are now read-only in the editor. Copies of unlinked pages still publish after a separate save and review.

### Field recovery after Trash

**Verified locally.** [An unchanged restored visit](handoffs/field-training-access.md#recover-a-delivered-visit) now retains its receipt through offline reload. No server request is needed to recover it. Hosted verification is pending.

## Consent exercise under review

**Verified locally.** The [one-time Admin exercise](handoffs/2026-12-03-consent-practice.md) retained its withdrawal on reload and removed the text page from independent visitor reads. Hosted verification and direct file revocation remain open.

## Field review shortcut under review

**Verified locally.** [Pending field visits](handoffs/2026-12-03-field-queue-filter.md) now excludes completed decisions from the connected queue. Chrome and PostgreSQL checks retained the full decision history in the ordinary view. Hosted verification remains open.

**Field count, verified locally.** The [Staff overview](handoffs/2026-12-03-field-queue-filter.md#staff-overview-count) counts all pending visits visible to linked staff, even when the list reaches its 100-row limit. A missing link or failed load no longer resembles an empty queue. Hosted verification remains open.

## December 3 — Staff inquiry workflow

**Verified locally, submitted for review.** [Inquiry workflow refinement](handoffs/2026-12-03-inquiry-forms-workflow.md) brings the original submission to the top, shows whether and when staff replied, and scopes Editors to the intake queue and their own assignments. Passed 25 disposable PostgreSQL tests, TypeScript and focused frontend checks. GitHub checks and team review follow in [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113). Release and hosted staff acceptance remain pending.

**December 4 UTC · Verified on AWS.** [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113) merged as `ed26d6b`. The later Startups styling build carried the inquiry changes to production. [All five release jobs passed](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265869378). The signed-in Admin inbox showed Replied and its matching date in detail. Original submission opened expanded, and the test inquiry showed the note-claim guidance. [Version, live checks and rollback](handoffs/2026-12-03-inquiry-forms-workflow.md#december-4-utc--verified-aws-release).

**December 4 UTC · Verified end to end on production.** A temporary Editor claimed a dummy inquiry by adding a note, moving New to Contacted. The first reply reached provider acceptance and updated the open detail and the inbox date automatically. Assigned-to-another access was denied. [Test evidence and cleanup status](handoffs/2026-12-03-inquiry-forms-workflow.md#december-4-utc--live-editor-and-reply-test).

**December 4 UTC · Test cleanup verified.** The synthetic record is archived with its reply history intact, and the temporary Editor was disabled and signed out. [Cleanup receipt](handoffs/2026-12-03-inquiry-forms-workflow.md#verified-test-cleanup).

## Inquiry source fix under review

**Verified locally.** [Published-page attribution](handoffs/2026-12-03-inquiry-sources.md) now retains About and a new outreach page in the original inquiry. An old receipt still replays after the publication state changes. No previous records were changed. Hosted verification remains open.

**Mixed-version check, verified locally.** [Both versions of the inquiry service](handoffs/2026-12-03-inquiry-sources.md#mixed-version-receipts) recognized each other’s receipts. Five requests produced exactly two inquiry records. All 13 PostgreSQL feature checks and 24 frontend suites passed.
Field continuation source is pushed in [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28); review/CI and owner activation remain separate. Drew offered waiting for AWS access; live field setup is on hold. Local impact/admin/pillar cold audits now pass under the documented throttle. [Receipt and limits](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

# December 3 AI integration candidate

**Verified locally; activation pending.** Drew requested integration into Daniel's connected AWS app. The [AI handoff](handoffs/2026-12-03-ai-live-integration.md) describes real inquiry triage/reply review, Admin donor drafts, persisted corrections/approvals and manual fallback using the existing database. All 26 frontend suites, 21 existing PostgreSQL checks and four AI checks passed. A privacy-filtered live Haiku test returned valid JSON on 30/30 synthetic inquiries but matched all expected labels on 21/30. Competing-model evaluation, privacy/account approval and hosted acceptance remain open. Automatic triage defaults off; no AWS key or IAM change has been made. Source, merge and deployment status must be recorded separately from these local checks.

# December 3 AI release verified

**Verified deployed:** [PR #69](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/69), commit `9f37af1`, is on Daniel's existing `intex-web` AWS application. The [release receipt](handoffs/2026-12-03-ai-live-integration.md#merged-release-and-approved-testing-key) records all passing CI jobs, the deployed version, two consecutive Green/database/staff checks and signed-out API protection. Drew approved the existing OpenRouter key for staff-triggered testing, but it has not been stored: CloudShell credentials failed and browser upload requires a user-controlled extension permission. Hosted staff sign-in and generation acceptance remain pending. Manual mode is available; automatic triage remains off. This supersedes the candidate-only publication status above without approving a production model.

## AI testing configuration blocked by AWS role

**Verified update:** the approved testing key is now retained in AWS configuration, but deployment failed because `Intex-AppDeployer/student-admin` lacks `cloudformation:UpdateStack` on the existing app stack. The running service still reports AI unconfigured. The [precise permission and hosted receipt](handoffs/2026-12-03-ai-live-integration.md#testing-setup-returned-aws-configuration-deployment-denied) supersede the upload/sign-in blocker. Hosted manual correction, approval, reload, history and approval-gated copying passed; the synthetic inquiry was archived. No IAM change or outbound email occurred. Daniel/AWS admin must resolve the stack permission or supply an already authorized session before inference verification. Automatic triage remains off.

## AI retry: S3 authorization now blocks configuration

**Verified:** the four settings were reapplied with `AI_AUTO_TRIAGE=false` after teammate release `61c3e00` finished. The retry failed at 20:01:14 UTC with CloudFormation `S3 error: Access Denied`; the former `UpdateStack` denial did not recur. [Exact event and Seth handoff](handoffs/2026-12-03-ai-live-integration.md#retry-reached-an-s3-denial) distinguish the likely S3 template-read issue from unconfirmed object/action/principal details. Readiness passed; no IAM changes or live inference occurred. Earlier transient configuration visibility did not establish persistence after failure.

## December 3 website editor workspace

**Verified locally.** The [editor guide](../prototype/EDITOR-GUIDE.md#find-your-way-around-the-canvas) covers the new layer list, direct text and motion toolbar, magnification, focus mode and compact mobile review. The canvas starts at 239 CSS pixels on the tested 390 × 844 screen, previously 396. The preview no longer jumps down for feedback. Selecting an item after animation uses the resting bounds. Browser and release evidence is tracked in the [work log](ai-work-log.md#2026-12-03t203200z-daniel-editor-workspace). Real-device and user acceptance remain open.

## December 3 inquiry email readiness

**Verified result.** The live staff Email page reported manual follow-up and unconfigured AI. Project SES in Northern California showed sandbox access and zero sender identities. The database queue design and local sending prototype provide a starting point. Daniel and SR&C still need to confirm a sender domain, reply inbox and form wording. See the [rollout proposal and checks](handoffs/2026-12-03-inquiry-email-plan.md).

## December 3 editor save and publication checks

**Verified locally.** A draft save checks the committed PostgreSQL revision. A separate public read verifies the published document. Interrupted responses, differing documents, private reload, public rendering and recovery are covered by the [editor tests](handoffs/2026-12-03-hosted-page-publishing.md#december-3-receipt-checks). These checks cover the editor portion of the [website database baseline](handoffs/2026-12-03-website-database-baseline.md). Built-in pages can still use templates before their first publication. See the [work log](ai-work-log.md#2026-12-03t212500z-daniel-editor-save-proof) and the associated PR for the separate AWS result.

## December 3 published header links

**Verified locally.** After a published destination is archived, the header action and menu both hide that link. A staff preview can still show a draft destination. The [work log](ai-work-log.md#2026-12-03t214140z-daniel-editor-header) distinguishes isolated database and browser checks from the live release.

## December 3 uploaded logo sizing

The [published-logo check](ai-work-log.md#2026-12-03t221425z-daniel-editor-logo-fit) passes locally with zero horizontal overflow. During the branding rollout some browsers also received a 404 on the new default logo. The prior package lacked that file. When adding a new public asset, ship the asset before switching references so both versions can serve it during rotation.

## December 3, 2026 - Authenticator store codes

**Verified locally.** Both [installation links](backend/staff-cognito-mfa.md#first-time-installation) now include QR codes. Browser screenshots decoded to the correct store on both login and pairing screens at 320, 390, 768 and 1280 CSS pixels. Pending review, deployment and physical phone installation checks.

## December 3, 2026 - One store at a time

**Verified locally.** The [revised guide](backend/staff-cognito-mfa.md#first-time-installation) supersedes the two-code layout. Both platform choices decoded correctly at four desktop browser widths in login and pairing. Synthetic tests passed for iPhone, Android phone, iPad, iPad desktop mode and Android tablet, including switching devices and returning to enrollment. Public review and deployment are pending. Native store handoff and installation on physical devices remain unverified.

## December 3, 2026 - Pairing preview

**Verified locally.** The [account QR appears first](decisions.md#december-3-2026---pairing-qr-first) on desktop, phone and tablet during first-time setup. Opening the download guide temporarily hides the private code, setup key and verification form. A local preview uses a sample QR that cannot enroll an account. Physical installation, public review and release remain pending.

## December 3 single-picture publication

The [CMS01 verification](ai-work-log.md#2026-12-03t225800z-daniel-editor-picture-publication) covers a live private save, visitor photo and animation checks, and re-archival of the synthetic page. Single-image publication passed local database and client tests. Hosted logo verification and a fresh main Admin MFA sign-in were still pending when submitted for review.

## December 3, 2026 - Staff authenticator setup live

**Verified production.** [PR #89](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/89) shipped in the [combined release](handoffs/2026-12-03-authenticator-store-release.md). Both signed-out store QR codes and four emulated mobile link checks passed. The pairing view used a simulated challenge. This supersedes the local-only [preview status](#december-3-2026---pairing-preview).

## December 3 live logo verification

**Verified on AWS.** [CMS01 shipped with #88](handoffs/2026-12-03-live-picture-publication.md). Staff published just the saved header logo. Fresh visitors saw it at 390 and 1280 px, then saw the original after restoration. The private draft matched all 44 original fields. The synthetic photo and animation page remained archived.

The employee sign-in form was reachable and synthetic checks passed on the release package. The account holder still needs to verify a fresh main Admin MFA sign-in. The [live check](ai-work-log.md#2026-12-03t232213z-daniel-live-picture-publication) used an existing Editor session.

## December 3 website editor photo selection

**Verified locally.** In Simple and Advanced mode, dragging across the Home photo selected the two buttons above it. Clicking opened the photo controls. Chromium and WebKit passed, along with all 29 frontend suites. The [work log](ai-work-log.md#2026-12-04t002644z-daniel-editor-photo-selection) records touch coverage and pending release checks.

## December 3 page publishing and visitor refresh

**Verified locally.** The [editor guide](../prototype/EDITOR-GUIDE.md#change-a-page-without-publishing-it) covers one-click publication and the photo comparison when original images need review. A PostgreSQL-backed browser test verified two successive Home publications, independent visitor updates and unchanged About responses. Daniel approved release of this and the photo-selection fix. See the [work log](ai-work-log.md#2026-12-04t005500z-daniel-editor-page-publishing) for release status.

**Verified on Elastic Beanstalk.** [Both editor fixes reached the live site](ai-work-log.md#2026-12-04t013637z-daniel-editor-live-release). Live checks covered drag selection, photo review cancellation and background revalidation. The [toolbar fix](ai-work-log.md#2026-12-04t021254z-daniel-editor-toolbar-release) passed 14 widths locally in two browser engines and the full Review & publish button fit the live 808 px window. Staff still need to review two Home photos before publishing the private draft.

**Live persistence verified.** [Two successive heading changes](ai-work-log.md#2026-12-04t022330z-daniel-editor-live-persistence) reached an open signed-out tab without a reload and survived fresh browser visits, reloads and navigation away and back. The test page is archived again. Home stayed private at v1. At 390 px the generic page heading and missing-page notice partly overlap the header.

## December 3 connected Field review feedback

**Reproduced on the prior AWS release.** Entry details rendered below the queue while focus stayed on the review button. Refresh could return the same queue without a visible completion message.

**Verified locally.** The patch confirms queue refresh next to the button and brings the chosen entry heading into view and focus. Chromium passed on narrow and wide viewports with synthetic API responses. The patch is merged to main. [Work log](ai-work-log.md#2026-12-04t012323z-daniel-field-review-feedback)

**Queue organization follow-up.** [PR #99](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/99) now shows a single entry picker with Pending only and All entries views. Newer and Older replace the current group of up to 20 entries. Selecting a different option keeps the current review open until staff choose Open entry. [Work log](ai-work-log.md#2026-12-04t013612z-daniel-field-review-picker)

**Merged to main.** Daniel authorized [PR #99](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/99). Commit `66f13e0` matches the checked tree. The dedicated AWS run deferred deployment to a newer application commit. [Merge and rollout record](ai-work-log.md#2026-12-04t015711z-daniel-field-review-main)

**Verified live on AWS.** The [successor release and browser check](ai-work-log.md#2026-12-04t021325z-daniel-field-review-live) confirmed that the entry picker and filter load, opening an entry focuses its details, and refreshing keeps the open review visible. Older and Newer passed the local multi-page browser test.

## December 3 field requirements and failure-path QA

**Implementation for review.** The [field QA handoff](handoffs/2026-12-03-daniel-field-requirements-qa.md) traces Daniel’s supplied brief through the new capture and sign-in baseline. The branch addresses stale capture callbacks, idle requests, background retry preferences, invalid backups, interrupted sign-out, cleared image descriptions and dates on approved public figures. See the [implementation decision](decisions.md#december-3-field-reliability-and-public-evidence) and [acceptance gates](backend/field-acceptance.md). The Field entry met the local slow-3G target, while four connected public or staff screens exceeded five seconds in a repeat run. Android, an independent SR&C staff walkthrough, manual accessibility and production acceptance remain open.

## December 3 direct Field review selection

**Verified locally.** The follow-up to the [deployed picker](#december-3-connected-field-review-feedback) opens the first result and switches directly on selection. Previous and Next step through the current page. The [browser check](ai-work-log.md#2026-12-04t021854z-daniel-direct-field-review) covered delayed responses, retries and unsaved text during navigation. [Live verification](ai-work-log.md#2026-12-04t023900z-daniel-field-review-release) confirmed automatic opening and direct selection on AWS.

## December 3, 2026 — Public impact

**Verified locally on `daniel/report-impact`.** The map and totals refreshed in Chrome after publication. Twelve fictional examples populated ten locations in the preview. Owner installation of example data is optional.

**Accountability follow-up.** Local commit `88b9bc0` restores Ivy’s five dated cards and dashboard design with PostgreSQL filters. [Chrome and database checks](handoffs/2026-12-03-report-impact.md#accountability-layout) passed. The [release evidence](handoffs/2026-12-03-report-impact.md#verified-aws-release) supersedes the local release status. Trello remains unsynced.

## December 3, 2026 — Shared website numbers

**Verified locally.** [Publication and dashboard checks](handoffs/2026-12-03-report-impact.md#current-rds-release) passed with the current schema. A separate visitor saw a saved number without reloading. Daniel chose the existing RDS schema for deployment. [PR #109](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/109) merged as [`e9960bf`](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/e9960bfa8a3368ddba7e9f902435b070d74f06c2). [Live verification and rollback](handoffs/2026-12-03-report-impact.md#verified-aws-release) cover the existing schema, public counts and automatic refresh.

## December 3 — Lowbandwidth Field deployment

**Verified result.** [Field](https://solomonriseandcare.1-06.is404.net/field/) shipped with PR #105 in [AWS release 47253114303](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47253114303). Two fresh Chrome sessions reopened the signed-out screen offline. [Verification and remaining device checks](handoffs/2026-12-03-daniel-field-requirements-qa.md#production-verification-on-december-4-utc).

## December 4 UTC — Field dropdown refresh

**Verified locally.** The [Field guide](field-app-guide.md#project-list-refresh) describes the candidate fix for stale offline project lists. The Android user saw one choice. The live catalog count remains unverified. No database or production change.

## December 4 UTC — Field dropdown release

**Verified result.** [PR #110](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/110) shipped in [AWS run 47257109084](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47257109084). Two fresh desktop Chrome sessions verified the updated offline app. [Refresh instructions](field-app-guide.md#project-list-refresh). The authenticated list on Daniel’s phone still needs confirmation.

## December 4 UTC — SR&C Startups integration

[PR 112](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/112) combines Ivy’s Startups page with Daniel’s profile manager and PostgreSQL publication flow. Live on [Startups](https://solomonriseandcare.1-06.is404.net/#/startups) and [Admin](https://solomonriseandcare.1-06.is404.net/#/admin/startups). Codex published the original six entries through Daniel’s Admin session. Reload and anonymous readback confirmed version 1. See the [release and rollback](ai-work-log.md#2026-12-04t034543z-daniel-ivy-startups-release) and [staff workflow](handoffs/2026-12-03-sr-c-startups.md).

## Image consent review and uploads

**Image consent · Live and verified.** [PR 127](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/127) is deployed. The Admin gallery, group example, private upload, held review, fresh read and guardian reference search passed on AWS. The test remains private. [Release log](ai-work-log.md#2026-12-04t062638z-daniel-image-consent-live) · [live verification](handoffs/2026-12-04-photo-screening.md#live-verification).

## Website photo source tracking under review

December 3, 2026 · [Register and owner checks](handoffs/2026-12-03-website-photo-register.md) · [Daniel’s card](https://trello.com/c/HA0djRDu). Verified the 14 bundled files, separate private import, automatic staff-upload monitoring and retention of public credits locally. The production database and private import are verified. The pending app release pairs the Admin register with a public credit for each team-supplied file.

**December 3 follow-up.** The named AWS Core project connection now reaches the INTEX environment and private RDS metadata. Primary stayed on the student account. [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) initially used photo migration 105 after the merged ticker migration 104. The [owner import](handoffs/2026-12-03-website-photo-register.md#owner-rollout) still needs a separate database owner session.

**December 3 owner retry.** Seth recorded 104 in production. The corrected role still fails the installer identity check. A private owner package passed an isolated upgrade from 104, negative checks and repeat import. [Handoff and verification](handoffs/2026-12-03-website-photo-register.md#owner-retry-and-transfer). The private import, release and hosted acceptance remained open.

**December 3 photo register release.** [PR 90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) merged inquiry migrations 105 and 106. [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) adds the photo register as 107. Production is verified through 107. The live public credits match the release file. The hosted Admin register displayed all 14 bundled photos and one staff-attested photo, and search found the founders photo. Signed-out register requests returned HTTP 401. [Production release receipt](handoffs/2026-12-03-website-photo-register.md#production-application-release).

## December 4 UTC — Startups page layout

**Verified live.** [PR 116](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/116) follows [PR 114](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114) and combines the refreshed Startups layout with the existing editor, photo and stage behavior. [Local checks and limits](ai-work-log.md#2026-12-04t042025z-daniel-startups-layout). [Release and rollback](ai-work-log.md#2026-12-04t043845z-daniel-startups-layout-release). The [public page](https://solomonriseandcare.1-06.is404.net/#/startups) passed six viewport checks and scored 100 in the Lighthouse accessibility audit.

**December 4 UTC correction.** Daniel requested a return to Ivy’s layout after reviewing PR 116. The [restoration](ai-work-log.md#2026-12-04t045046z-daniel-startups-restoration) fixes the mobile title overlap and tightens the space before the first listing. Live on [Startups](https://solomonriseandcare.1-06.is404.net/#/startups) after [PR 119](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/119) with [seven viewport checks and rollback details](ai-work-log.md#2026-12-04t050610z-daniel-startups-restoration-release).

## December 4 UTC — Field updates and catalog

**Verified result.** The authenticated production list returned only School Fee Support under Education. [Activation history](ai-work-log.md#2026-12-03t202246z-seth-field-sync-activation) records its creation. The offline worker previously waited for every old client to close. The [new update flow](field-app-guide.md#automatic-field-updates) passed Chrome release switching with a draft, photo and queued operation. Live counts and physical Android update acceptance remain pending.

**Typed names.** [PR #115](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/115) also retains the dropdown and adds offline project or business names with all three pillars. [Guide](field-app-guide.md#field-users). Clean PostgreSQL and browser checks passed locally. No production sample insertion.

## December 3 Field review inbox

**Verified locally.** The [four-tab review workflow](decisions.md#december-3-field-review-inbox) passed approval, rejection, automatic advancement and after-reload checks against disposable PostgreSQL. [Evidence and limits](ai-work-log.md#2026-12-04t043300z-daniel-field-inbox). Branch review and AWS deployment remain pending.

## December 4 UTC — Automatic Field updates live

**Verified result.** [PR #115](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/115) shipped in [AWS run 47266767075](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47266767075). Signed-in Admin counts confirmed one operational project (School Fee Support, Education), zero businesses, zero archived and zero missing pillar links, excluding training. [Typed names and update instructions](field-app-guide.md#automatic-field-updates) are live. Two fresh desktop Chrome sessions reopened offline. The installed Android upgrade still needs physical confirmation.

**Field release controls.** [PR #117](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/117) now separates the release button from inputs and suggests the public province when the recorded GPS is sufficiently clear. [Local checks](ai-work-log.md#2026-12-04t044150z-daniel-release-spacing) passed. Hosted review remains pending.

**December 4 UTC · Verified result.** A signed-in desktop tab still showed the earlier Field form. One normal online reload on Records restored **Enter a new name** beneath the single saved project. [Update instructions](field-app-guide.md#automatic-field-updates). Android upgrade remains unverified.

## December 4 UTC — Field review inbox live

**Verified on AWS.** [PR #117](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/117) supersedes the pending deployment notes for the four tabs, automatic advancement, GPS suggestion and release spacing. All four live queues loaded. [Health, rollback and verification limits](ai-work-log.md#2026-12-04t045845z-daniel-field-inbox-live).

## December 4 UTC — Field review button colors

**Verified locally.** The [button styling](decisions.md#december-4-utc--field-review-button-colors) keeps primary and secondary actions distinct and pairs Previous and Next at narrow widths. [Browser results](ai-work-log.md#2026-12-04t050420z-daniel-review-buttons). Review and deployment pending.

## December 4 UTC — Direct Field name entry

**Verified locally.** New entries open on Project name. Record for switches to Business. All three pillars are available for typed names. Local Chrome checks covered duplicate references, offline reopening and automatic updates. [Guide](field-app-guide.md#field-users). Release and physical Android verification remain pending.

**Field review button colors live.** The [AWS handoff](ai-work-log.md#2026-12-04t052012z-daniel-review-buttons-live) supersedes the pending deployment note for PR #120. The released build passed responsive checks using synthetic data.

## Field direct name release

**Verified result, December 4 UTC.** [PR #121](ai-work-log.md#2026-12-04t052700z-daniel-field-direct-live) shipped to [Field](https://solomonriseandcare.1-06.is404.net/field/). New entry begins with Project name. Record for switches to Business. Desktop Chrome passed two offline reloads after deployment. Physical Android remains unverified.

## December 4 UTC — Website KPI controls

**Verified locally.** Admins can search 37 figures, edit individual facts and choose automatic or dated manual reporting for 10 program measures. Checked the dashboard, an open visitor tab, cross-page updates, simultaneous edits, mobile layouts and accessibility. Daniel owns review and the release decision. [Procedure, testing and limits](handoffs/2026-12-03-report-impact.md#website-numbers-in-admin).

**Homepage follow-up, local only.** Each of the three Home columns now puts the number above the caption. Verified [dated results, mixed reports, manual restoration and a released zero](handoffs/2026-12-03-report-impact.md#homepage-figures). Daniel owns review and hosted acceptance.

**Verified release.** Following [Daniel’s authorization](ai-work-log.md#2026-12-04t055458z-daniel-homepage-numbers-release), [PR #126](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/126) shipped to AWS. Live Home and Admin showed 977, 450+ and 110. All three previews worked. Publication and restoration used a disposable database. See the [release checks, two timeouts and rollback record](handoffs/2026-12-03-report-impact.md#homepage-numbers-release).

## White admin sidebar — December 3 Mountain time

Daniel selected only the white sidebar style from the older local workspace. The current live menu and role controls are preserved. All 31 local frontend suites, production builds and four PR gates passed. PR #130 deployed as `e85b520`; the AWS workflow confirmed Ready/Green, database and staff readiness twice at 06:25:32/06:25:44 UTC. The signed-in live menu and released sidebar CSS were verified. Trello QA note remains unsynced after automatic approval review rejected the external post. [Evidence, limits and rollback](handoffs/2026-12-03-white-admin-sidebar.md).


## Live RDS ERD - 2026-12-04T06:13:27Z

Verified [live RDS ERD](database/erd-2026-12-03/README.md): 132 tables, 805 columns and 235 foreign keys from a fresh read-only TLS catalog capture at 2026-12-04T05:57:13.414287Z. All schemas are included. Complete/vector/readable/editable exports and coverage checks are saved. No database or production permission changed. Unapplied PR 129 staff-control tables and optional 108 are excluded. [Daniel's completed follow-up](https://trello.com/c/tKwvE2Ai/84-update-the-erd-from-the-live-rds-database) is verified in Done.


**December 3 Mountain time · KPI sample charts ([PR #125](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/125), merged and deployed).** The Admin KPI page reads a private PostgreSQL sample dataset: populated inquiry charts, an actual/projected funding line chart, dollar net burn and runway in months. Manual estimate inputs are removed. Operational and public totals stay separate. [Implementation and local checks](handoffs/2026-12-03-kpi-sample-charts.md).


## Admin professional review — December 3 Mountain time

PR118 and PR125 are merged. Three AI professional-role reviewers graded all admin pages and verified focused refinements locally: protected drafts, retained searches, directory-first staff management, closer inquiry Save and clearer action hierarchy. All 31 frontend suites and desktop/phone checks passed. [Scorecard, evidence and live release record](handoffs/2026-12-03-admin-professional-review.md). AWS and final live status are recorded in that handoff; human/device acceptance remains separate.
## ERD right-angle cleanup - 2026-12-04T06:34:20Z

The [live RDS ERD](database/erd-2026-12-03/README.md) now uses straight horizontal/vertical connectors with sharp 90-degree bends. All 132 tables, 805 fields and 235 relationships from the existing live snapshot are retained. Geometry checks found zero diagonal connector-spine segments and zero table-interior crossings; rendered PDF and browser checks passed. Daniel's matching Trello card was updated and verified. Presentation only; no database or permission changes.

## Prototype wording

December 3 Mountain time. The web app copy and tab title use SR&C branding and describe practice limitations where applicable. The wording change is deployed to AWS at `83b122f`. The live Home and Staff overview titles use SR&C, and readiness checks passed. [Release verification](ai-work-log.md#2026-12-04t071357z-daniel-wording-live). [Release recovery](ai-work-log.md#2026-12-04t065914z-daniel-wording-release-recovery). [Change and local checks](ai-work-log.md#2026-12-04t064600z-daniel-remove-prototype-wording).

## ERD second QA and cleanup - 2026-12-04T06:46:52Z

Verified [complete ERD](database/erd-2026-12-03/README.md): reorganized subject-area table positions, sharp orthogonal routes, crossing halos, R IDs and exact single-relationship tracing. Same captured 132 tables, 805 fields and 235 FKs, with zero table/connector collisions. Full vector PDF, SVG, 6000px PNG and viewer saved; desktop/mobile/keyboard checks passed. [Work log](ai-work-log.md#2026-12-04t064652z-daniel-erd-second-qa) records evidence and limits. Daniel's Trello card is saved and verified in Done. Documentation only; no database, permission or app changes.


## Admin refinement release — 2026-12-04T07:05:14Z

PR118, PR125 and PR134 are merged and deployed in containing version `gh-a28eb517b2726aad1b28172c37fae452605e56f2-47283777918-1`. All five release jobs and two stable health/database/staff checks passed. Live combined inquiry status/owner persistence and restoration passed. NordVPN blocks the KPI sample API in the connected Chrome profile; Daniel has browser control to review its warning, and live chart/refinement spot checks remain pending. [Receipt, all 17 page grades and limits](handoffs/2026-12-03-admin-professional-review.md). No security bypass, outgoing email or migration. Trello remains unsynced.


## Website tab title

**December 4 UTC · locally verified.** The website uses “Solomon Rise and Care” as its initial and rendered browser title. Production builds and existing navigation checks passed. Review/release and live verification remain pending; Trello is unsynced. [Work log](ai-work-log.md#2026-12-04t071851z-daniel-website-tab-title).
## Impact map sample database - 2026-12-04T07:26:36Z

**Confirmed Daniel request / verified local implementation.** The map has a separate database-backed fixture of 15 fictional reports across 10 locations, with varied concentration bubbles and visible sample labels. PostgreSQL checks passed with and without optional Impact tables; connected Chromium checks passed at 1440/390/320 pixels. Real publication permanently retires samples, and normal public totals remain separate. All 31 frontend verification suites passed. Review, release and live verification remain pending. [Implementation, evidence and recovery](handoffs/2026-12-04-impact-map-samples.md).


Impact map samples are pushed for review in [PR #139](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/139), not deployed. The matching Daniel-owned Trello card has a saved progress note; its move to In progress was blocked by automatic approval review and awaits explicit approval.


## Impact map samples verified live - 2026-12-04T08:04:57Z

**Verified result.** [PR #139](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/139) is merged and deployed as `gh-9327f60d16db711a51c5c8da8a66722085614fa7-47292909918-1`. All five release jobs and two consecutive Green/database/staff checks passed. The live API and Chrome map show 15 labeled fictional reports, 10 concentration bubbles, 1,085 service instances and 20 example employees; Honiara keyboard filtering/reset passed. Normal public totals remain separate. Daniel approved the previously blocked Trello move; In progress and the saved release note were verified. This supersedes the pending release/move entries above. [Release evidence and rollback](handoffs/2026-12-04-impact-map-samples.md). No sample-map follow-up remains; physical-device/client acceptance is separate.

## Compact work queues

**December 4 UTC · deployed and verified.** PR #141 is merged and live as `1bae5e6`. All five release jobs passed, including two exact-version Green/database/staff checks. Authenticated Chrome shows the five-item strip and both refresh controls work. All 31 frontend suites and six-width local checks passed. Trello remains unsynced under the earlier private-board access block. [Handoff](handoffs/2026-12-04-compact-work-queues.md).

## Home partner artwork — December 4

**Verified live via [PR #143](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/143).** The Church now uses Daniel’s supplied wordmark as its default, replacing the earlier Christus symbol, with existing staff logo overrides preserved. Daniel’s clarified presentation uses white lettering with PNG transparency directly on the navy ribbon, with horizontal proportions retained; phone/reduced-motion/editor layouts show each organization once. The two marks are closer in size: Orchard uses 26px desktop / 24px phone text and the Church remains larger. Daniel confirmed Orchard Charities has no official logo; its plain name is the intended final presentation and no artwork is outstanding. All five release jobs passed; exact-version Green/database/staff checks passed twice. Live desktop/phone/reduced-motion checks and exact release-file comparisons passed. HTTP monitoring recorded 1,389 requests with no failures; browser monitoring recorded 144 clean rounds. Deployed version `gh-2385ce5a851bf951b1135535a2c34384a0efc4d9-47300700742-1`. Trello is unsynced under the earlier approval block. [Details and exact pending update](handoffs/2026-12-04-home-partner-logos.md).


## Home hero framing

**December 4 UTC · verified live.** Daniel requested lowering the group photograph to avoid clipped heads. Home CMS version 14 changes the hero focal Y from 100% to 70%, preserving X 49.93% and zoom 100%. Published through the existing editor; live desktop and phone viewport checks passed. No application-code deployment was needed. Trello note remains unsynced under the prior approval block. [Evidence and recovery](ai-work-log.md#2026-12-04t091800z-daniel-home-hero-framing).

**December 4 · Impact accountability branch.** The four cards read approval-gated finance figures and downloadable annual and governance files. Disposable PostgreSQL verification passed. The public data gap remains. [API contract](backend/api-contract.md#public-accountability) · [Work log](ai-work-log.md#2026-12-04t155349z-seth-impact-accountability-cards).

**December 4 · Labeled accountability sample.** The update to PR #144 prepares sample finance, report and governance records and one section-wide note. [Database runbook](../ops/database/README.md#labeled-course-accountability-records) · [Work log](ai-work-log.md#2026-12-04t160344z-seth-labeled-accountability).

**December 4 · Labeled Impact accountability data live.** [PR #144](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/144) deployed at `b5f1edc`. All four cards showed data with one section note. Verified the downloads and reconciled totals. [Release evidence](ai-work-log.md#2026-12-04t161914z-seth-labeled-accountability-live).
- Editor: shape presets, edge-to-edge fit and photo washes added (ivy-editor-shape-fit-wash).


## Mobile static Home logo

**December 4 UTC · deployed and verified.** PR #146 merged as `ca95c78`; all five release jobs passed, including two exact-version Green/database/staff checks. Mobile retains the big static hero wordmark and the small header logo, with no blending. Live 320/390/760px scroll checks passed; 761/1440px retain desktop morph, and phone-desktop-phone resizing passed. The live homepage matches the checked ZIP; the photo crop remains 49.93%/70%. The authorized photo-register repair passed all 12 local editor/database checks and current CI. No production migration, rights approval or hosting configuration change. 1,800 public samples recorded no failures. Logo release complete; Trello remains unsynced. [Evidence, limits and recovery](handoffs/2026-12-04-mobile-static-hero-logo.md#verified-live-release).

## Website tracker sample data - 2026-12-04T17:16:52Z

**Confirmed request / verified locally.** All 21 editor tracker choices now resolve published values or labeled database samples. Production build, 32 frontend suites, 14 restricted PostgreSQL tests and connected Chromium component checks passed. **Not live:** automatic approval review rejected external source/documentation publication; explicit user approval to push and release remains required. Work and Trello note remain unsynced. [Handoff](handoffs/2026-12-04-website-tracker-samples.md).


## Explicit release authorization - 2026-12-04T17:20:18Z

Daniel confirmed: “Yes, push and deploy it so all the trackers show data on the live website.” This supersedes the earlier publication blocker for this exact tested tracker change and its project documentation. Proceed through the normal PR, required checks and AWS release; no unrelated draft, schema or permission change is authorized. Live results will be recorded after verification.


## Website trackers live - 2026-12-04T17:47:09Z

**Verified deployed result.** [PR #147](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/147) is live in the superseding `87e2b85` release. All 21 choices were added and checked in the live Website editor: four labeled samples, six historical figures and eleven website facts. All test additions were undone without saving. Existing published numbers and ordinary field totals match the pre-release baseline. Two exact-version Green/database/staff readings passed; Trello progress and final notes were saved and verified. No tracker release work remains. [Receipt and recovery](handoffs/2026-12-04-website-tracker-samples.md).

**December 19 · INTEX retired.** The AWS environment and legacy pipeline were removed after preserving and verifying three final database snapshots and the final application release. [Retirement and backup record](ai-work-log.md#2026-12-19t144252z-seth-intex-retirement).

**December 19 · Final AWS snapshots moved to local backups.** All final INTEX databases restored successfully from encrypted operator-held copies. The original manual snapshots were then deleted. [Backup and restore evidence](ai-work-log.md#2026-12-19t151605z-seth-is404-local-db-backups).
