# Decision register

**Confirmed decision · Daniel · December 4 UTC.** Publish the inquiry and Field demo autofill after checks pass. Keep consent, GPS, uploads, submission and staff review under the existing controls. [Evidence](ai-work-log.md#2026-12-04t065922z-daniel-demo-entry-autofill). [Released after checks](ai-work-log.md#2026-12-04t072038z-daniel-demo-autofill-live).

**Verified result · December 4 UTC.** The existing Field bandwidth targets passed on representative screens. The test counts background offline installation in live transfer totals and separates synthetic private screens from production measurements. No change to requirements or app behavior. [Measurements](handoffs/field-size-2026-12-04/README.md) · [Log](ai-work-log.md#2026-12-04t064605z-daniel-field-size-check).

**Confirmed decision · Daniel · December 4 UTC.** Release the five tested Field fixes in [PR #132](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/132) through the existing main-to-AWS workflow. The separate [five-minute lock proposal](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/128) remains open and this release preserves the current lock behavior. [Release evidence](ai-work-log.md#2026-12-04t063907z-daniel-field-android-live).

**Confirmed decision · Daniel · December 4 UTC.** Implement the five deferred Field refinements now. This supersedes the deferrals for [validation](ai-work-log.md#2026-12-04t054515z-daniel-field-android-3ab), [Notes](ai-work-log.md#2026-12-04t055051z-daniel-field-android-3c), [draft navigation](ai-work-log.md#2026-12-04t055350z-daniel-field-android-3e) and [Sent](ai-work-log.md#2026-12-04t061004z-daniel-field-android-9). Only the current confirmed version belongs in Sent. Keep work needing attention visible and preserve Review & send. [Evidence](ai-work-log.md#2026-12-04t061721z-daniel-field-android-polish).

## December 3 Mountain time · Live inquiry triage acceptance

**Verified result.** The deployed staff app reports a configured provider with automatic processing enabled. Stored provider-backed initial and follow-up runs supersede the earlier activation blockers as runtime evidence. **Open interpretation.** The Briefing asks for a suggested owner. The implementation maps the category to a queue and leaves the named assignee to staff. Daniel and the team still need to decide whether to accept queue routing. The earlier direction to review accuracy, privacy terms, account ownership and budget remains open. [Audit and source](ai-work-log.md#2026-12-04t062158z-daniel-live-ai-triage-audit).

**Daniel/team idea · deferred, not approved for implementation.** Reduce clutter in Records after sending. **Assistant proposal.** Keep drafts, queued or sending entries, failures, conflicts and newer local edits visible. Only when staff delivery is confirmed for the current version, move it to a collapsed **Sent (count)** section with a receipt and details. Show a clear confirmation with a link to the sent entry. Resurface entries needing corrections when staff feedback arrives. Preserve history and offline access. Delivery is separate from approval. [Test log](ai-work-log.md#2026-12-04t061004z-daniel-field-android-9).

**Confirmed decision · Daniel.** Defer automatic return to Records after **Save to edit later** until testing finishes. Only navigate after a successful explicit save. Keep the entry open on failure. Autosave should stay in place. [Test log](ai-work-log.md#2026-12-04t055350z-daniel-field-android-3e).

**Confirmed decision · December 4 UTC.** Daniel extended the testing-first decision to Notes. Defer indentation and focus fixes until the test sequence is complete. [Test log](ai-work-log.md#2026-12-04t055051z-daniel-field-android-3c).

## Employee roles and invitation release

**Confirmed direction from Seth.** Ship the employee roles, invitation layout and password controls using the existing website styles. Preserve stored role IDs and access outside inquiries. Editors can claim an unassigned inquiry through the existing note workflow or the Claim inquiry action. Admin controls reassignment. Staff-Viewer can see submitter name, receipt date and confirmation status, and reply status and date. [Work log](ai-work-log.md#2026-12-04t060648z-seth-release-employee-roles).

## Mobile menu release completed · December 4 UTC

**Verified result.** Daniel authorized the release after the QA-only hold. PR #122 is merged and its AWS release passed. Live Chromium/WebKit checks confirmed the dropdown clears the body-portaled logo and retains scrollable full-size items. Trello synchronization is verified; the prior block is resolved. No requirement, database or infrastructure change. [Release evidence and limits](handoffs/2026-12-03-mobile-homepage-qa.md).

**Confirmed decision · December 4 UTC.** Daniel requested finishing the Field test sequence before changing the People served validation message. [Test log](ai-work-log.md#2026-12-04t054515z-daniel-field-android-3ab).

## Mobile menu release authorization

**Confirmed by Daniel.** Update the matching Trello card, then merge and deploy the mobile fix. This supersedes the earlier QA-only restriction for PR #122. Preserve the existing deployment gates and verify the hosted menu after release. [Handoff](handoffs/2026-12-03-mobile-homepage-qa.md).

## December 3 Mountain time · Mobile QA without deployment

**Confirmed direction from Daniel.** QA and fix the mobile public site, especially the animated Home logo overlapping the dropdown; his correction excludes deployment. **Implementation choice:** raise the open menu's stacking context, retain closed-menu animation, and keep short-screen menu items scrollable without shrinking. Browser checks passed locally; review and release are separate. [Evidence and limits](handoffs/2026-12-03-mobile-homepage-qa.md).

## December 4 UTC · Image consent release

**Confirmed decision · Daniel.** Deploy the per-person Image consent workflow using the installed photo register. Preserve blanket site permission for original files. Require individual adult consent, or each child’s assent and guardian permission, before approving new photos. Fictional examples confer no rights. Use one private synthetic record for the hosted check. [Release log](ai-work-log.md#2026-12-04t055759z-daniel-image-consent-release). [Deployment and verification](ai-work-log.md#2026-12-04t062638z-daniel-image-consent-live) completed with the synthetic upload on hold.

## December 4 UTC · Website photo reuse

**Confirmed decision.** Daniel confirmed SR&C consent for sitewide reuse of the existing supplied website photos. This supersedes draft-only treatment of those photos and the automatic landscape replacement option. New uploads retain their approval rules. A withdrawn file stays unavailable. Header controls belong to the edited page and a move between pages edits two drafts, each with its own publication. [Evidence](ai-work-log.md#2026-12-04t030627z-daniel-editor-controls).

## December 4 UTC · Release Field Settings

**Confirmed decision.** Daniel authorized releasing #107 through the existing main workflow. Account, backup and offline preferences now sit under Settings. The previous review hold is closed. [Release evidence](ai-work-log.md#2026-12-04t023909z-daniel-field-settings-live).

## December 4 UTC · Field Settings

**Daniel/team idea.** Keep occasional account actions out of daily navigation. **Assistant implementation.** Replace duplicate sign-out buttons with one connection-aware action in Settings. Keep recovery controls available when locked and manual delivery checks in the queue. [Evidence](ai-work-log.md#2026-12-04t022513z-daniel-field-settings).

## December 3 donor receipt requests

**Confirmed by Daniel.** Collect structured donor reports through inquiry follow-up, use AI for triage, apply U.S. guidance first and refer other jurisdictions to staff. Leave the issuer unverified. Daniel authorized a public PR, merge after checks and AWS release after independent QA.

**Implementation choice.** [Private gift reports](handoffs/2026-12-03-donor-receipt-intake.md) use existing answer rows. Limit raw answers to Admin inquiry detail. Ask for an address only for postal delivery. Preserve separate payment verification, approval and receipt issuance.

## December 4 UTC · Field merge

**Confirmed decision.** Daniel authorized merging the reviewed Field changes to main. This supersedes pending merge notes for #96. Keep normal AWS release checks in place. See [release evidence](ai-work-log.md#2026-12-04t021632z-daniel-field-main-release).

## December 4 UTC · Distinguish preview credentials

**Assistant implementation.** Label the local password fixture as test-only and link directly to live Field. Keep staff sign-in on the hosted site. The local preview must not suggest using real credentials.

## December 4 UTC · First-time field user feedback

**Confirmed request.** Daniel requested three usability rounds followed by independent review and implementation. **Assistant implementation.** Use contextual links and plain labels in the existing workflow. GPS alone no longer creates an empty entry. Retain the explicit two save actions, safeguards and the immutable queued version. Display that version separately from a newer local draft. [Observations and reviewer decisions](handoffs/2026-12-03-field-novice-qa.md).

## December 4 UTC · Two field save actions

**Confirmed decision (Daniel).** The blue primary action is Save and queue. The outlined action is Save to edit later. This supersedes the earlier Review before sending shortcut. Queueing requires a complete entry and schedules delivery without a second tap. Only a server receipt confirms delivery. Staff review remains required for publication. Local drafts and autosaves do not create delivery jobs.

## December 4 UTC · Drafts, review and delivery

**Original course.** The [Field entries table](https://intex.schuetzler.net/projects/intex-f26#section-draft-database-fields) marks project or business, pillar, type, date, automatic GPS, recorder and review status as required. Metrics depend on type. Consent applies to people shown in photos or stories, with guardian consent for children. Photos and notes are optional. The app supplies recorder and pending status on delivery.

**Assistant implementation responding to Daniel.** Keep local draft saves available offline. Replace Save and review with Review before sending, disabled while incomplete. Only explicit sending queues a complete version. This supersedes the previous incomplete-draft review shortcut. Separate validation at the queue and server remains in place. Detailed evidence, reporting source and timing checks are application rules.

## December 4 UTC · Field project choices

**Assistant implementation.** Retain each distinct project or business ID even if names match. Show a reference only when labels collide within a type. The local preview lists only its two stable synthetic examples. This is not a limit on the operational list.

## December 4 UTC · Same employee credentials in both apps

**Confirmed decision (Daniel).** Field staff use the exact admin username, password and authenticator. In hosted in-app Cognito mode the same EmployeeSignIn component now appears directly inside Field. This supersedes the extra navigation step in PR #96. Staff roles and restrictions remain in force. Local fixture accounts are isolated from real users.

## December 4 UTC · Shared employee access to Field

**Confirmed decision (Daniel).** Reuse the admin sign-in and keep first loads under 1 MB. The [original course brief](https://intex.schuetzler.net/projects/intex-f26) requires staff MFA, roles, offline capture and reconnect. It does not specify a separate offline password. This supersedes mandatory passphrase creation in the prior field guide.

**Assistant implementation in PR #96.** New workspaces use a browser key and separate backup recovery code. Existing encrypted data needs its old secret once. Optional device verification allows offline reopening on personal devices. Access depends on browser and device trust. See the [field guide](field-app-guide.md) before testing.

## December 3, 2026 - Donor inquiries and major gifts

**Confirmed by Daniel.** Keep only Choose your path in the Work With Us hero. Keep the direct link above volunteering and explain the choice before the individual donor form. The setup warning belongs on the donation view. This supersedes the extra hero action in the [earlier layout](handoffs/2026-12-03-zeffy-guest-donations.md#direct-donation-link-below-the-cards).

Daniel requires an inquiry for gifts over $10,000 so SR&C can discuss a major gift or partnership. We use US dollars to match the campaign. This is a website instruction. Zeffy controls the amount field, and neither a visit nor an inquiry assigns donor or partner status. [Details](handoffs/2026-12-03-zeffy-guest-donations.md#major-gift-inquiries).

## December 3 · Location capture and sending

**Field owner request.** Troubleshoot unreliable location and simplify navigation. **Implementation choice.** Request a fresh high-accuracy reading first. On timeout or unavailability, try standard accuracy once and show reported precision. Keep a prior reading if refresh fails and ask the recorder to verify the visit location. Preserve draft saving and required GPS before sending. [Checks](ai-work-log.md#2026-12-04t012229z-field-owner-location-recovery).

## December 3 · Confirm field saves and sends

**Field owner request.** Make Save and submit visibly acknowledge each action. **Implementation choice.** Confirm device storage separately from queuing. Show Sent to staff only after the completed delivery receipt. Approval remains a separate staff decision. [Evidence](ai-work-log.md#2026-12-04t011844z-field-owner-save-send-feedback).

## December 3 · Field entry form interpretation

**Original client draft and implementation choice.** The [brief’s field table](https://intex.schuetzler.net/projects/intex-f26#section-draft-database-fields) specifies eleven data groups and input types. It leaves screen layout open. Use linked dropdowns and retain valid project/pillar pairs. The recorder sees review status, while staff decisions remain with a separate reviewer. Preserve whole minutes for existing reports and allow entry in hours with extra minutes. [Source reconciliation](ai-work-log.md#2026-12-04t011226z-field-owner-entry-inputs).

## December 3 · Field UI scope

**Confirmed direction from the field app owner.** Use their original Records, New entry and Review & send screens as navigation references. Keep the connected workflow, the existing data requirements and the review gate. **Implementation choice for review.** Use two primary destinations, show New entry on Records, and keep a separate explicit queue action after saving. [Rationale and verification](ai-work-log.md#2026-12-04t010523z-field-owner-navigation).

## December 3, 2026 - University ideas and volunteer interest

**Confirmed by Daniel.** Keep the homepage Donate link to Work With Us and the separate Zeffy and donor inquiry choices there. Present five fictional challenges as questions for students to solve. Invite a university inquiry about a possible approach. Keep volunteering and mentoring interest-only, with independent programs clearly identified.

**Original client scope.** The [brief](sources/2026-12-01/brief.txt#L47-L49) also calls for applications, rubric scoring, approvals, milestone funding and progress reports. This release demonstrates the inquiry alternative in [UNI01](prd-readable.md#uni01-university-board). The presentation must identify the remaining workflow as unimplemented. SR&C still needs to supply [approved opportunities and terms](missing-content.md).

## December 3, 2026 - Interactive Zeffy form during setup

**Daniel requested testing and deployment.** Use the interactive campaign on Work With Us with a setup notice and a direct fallback. This supersedes the website preview-only release plan. Zeffy controls collection and SR&C remains responsible for completing its own account setup. [Release details](handoffs/2026-12-03-zeffy-guest-donations.md#interactive-website-release).

## December 3, 2026 - Direct giving below the inquiry cards

**Daniel’s direction.** Match the volunteer row and open Zeffy directly from Work With Us. This [placement](handoffs/2026-12-03-zeffy-guest-donations.md#direct-donation-link-below-the-cards) supersedes the second link inside the donor card. The inquiry form and volunteer page remain independent. Existing campaign activation rules still apply.

## December 3, 2026 - Staff KPI dashboard

**Daniel's request.** Put useful measures and charts directly on the dashboard. This updates the [original chart preview](handoffs/2026-12-01-kpi-chart-refinement-qa.md) for the connected workspace.

**Implementation choices.** Use the unarchived inbox as the denominator for status shares. Overdue replies overlap those statuses. The type chart covers New inquiries only. Show Admins verified gross receipts for six Solomon Islands calendar months by original currency, with the current month through today. Keep all-time gross and adjusted totals distinct. The separate preview retains the original planning concepts. The financial cards below supersede the preview-only funding and runway approach. No change to public disclosure rules. [API contract](backend/api-contract.md) and [local checks](ai-work-log.md#2026-12-03t225125z-daniel-kpi-dashboard).

**Daniel's follow-up.** Keep inquiries first. Show actual and projected funding, estimated net burn and runway immediately below the inquiry charts. Daniel authorized public GitHub publication and deployment following checks.

**Estimation method chosen for this release.** For each currency, default to the prior three complete Solomon Islands calendar months of verified gross donations and paid expenses, averaged separately. This is a historical estimate, with no guarantee that gifts recur. Admins can enter assumptions for this view. Monthly burn subtracts reliable unrestricted net income (default zero) from expenses. Report a surplus or break-even separately and divide unrestricted cash by positive burn only. The ledger has no verified unrestricted cash balance. Neither gross gifts nor adjusted lifetime receipts can stand in for cash available today.

## December 3, 2026 - Employee sign-in only

**Confirmed by Daniel.** The SR&C logo opens the employee username and password form directly. This supersedes the public email sign-in, account creation and profile demo for this release. Administrators still send invitations privately to work email. Keep authenticator setup and code entry on the same page. Guest inquiries and giving remain available without an account. [Current entry flow](handoffs/2026-12-03-logo-login.md) and [production requirements](handoffs/2026-12-03-in-app-staff-mfa.md#employee-only-release-check).

## December 3, 2026 - Require MFA on every new staff sign-in

**Confirmed by Daniel.** Admin-created accounts must enroll an authenticator before first access and provide a fresh code on every subsequent login. This supersedes the optional password rollout and earlier US-only idea. The rule follows all staff roles regardless of location. Existing verified sessions can continue until sign-out, revocation or expiry. Guest inquiries and donations remain open. [Decision, evidence and rollout](handoffs/2026-12-03-in-app-staff-mfa.md#required-mfa-for-every-staff-sign-in).

## December 3, 2026 - Database-backed website measurements

**Teammate direction relayed by Seth.** Displayed operational and impact measurements should come from the application API and PostgreSQL. The teammate called out updating public donation and inquiry tickers. Education is the first implementation slice. Recorded service instances are a repeat-capable measure, distinct from enrollment or unique beneficiaries.

**Proposed follow-up.** Use reviewed donation receipts with explicit currency, reporting period and refund rules. Give public inquiries a separate aggregate contract with an eligibility definition and privacy review. Exclude synthetic records from production metrics. Treat missing data separately from recorded zero. See the [Education evidence and follow-up](handoffs/2026-12-03-website-database-baseline.md#education-api-to-postgresql-acceptance).

**PR #80 implementation choices.** Publish only explicitly included verified donation balances, separately by original currency. The inquiry publication uses a closed Solomon Islands calendar month, a seven-day delay, at least 10 distinct submitters, and a count rounded down to a multiple of five. Each month can be published once. The anonymous endpoint serves the latest published range without filters. [Public ticker policy](handoffs/2026-12-03-measurement-tickers.md#public-ticker-policy).

## December 3, 2026 - Set motion directly on the selected item

**Confirmed Daniel direction.** Keep motion controls on the selected element and show the same coordinates in the side inspector. **Implementation choice.** Release sets one point, Escape cancels the drag and Done exits positioning. A phone tap keeps the canvas open with Edit and Animate nearby. This supersedes the previous automatic phone inspector behavior for visible elements. The existing private save and separate publication rules still apply. See [direct motion](handoffs/2026-12-03-direct-motion.md).

## December 3, 2026 - Website images and visitor verification

Keep uploaded artwork and photos in a private staff library until an active website or page revision references them. Preserve the separate draft action. Verify the exact publication through the visitor endpoint before confirming success. See [Image editing and publication checks](handoffs/2026-12-03-site-images.md) for limits, review and rollback.

## Employee MFA coverage update

**December 3 team evidence from Seth, relayed by Daniel.** This updates the [earlier inventory](#december-3-2026---staff-mfa-readiness-review). Seth reports the production pool, confidential client, scoped permissions, snapshot and both owner migrations are in place. No need to repeat those steps. The detailed settings handoff remains with the operator. This summary contains no credentials or employee records. The latest private owner query found linked versus active totals of Admin 0/4, Editor 0/1 and Viewer 0/0. No linked Admin is confirmed.

**Still blocked.** Management must privately verify all five active usernames, roles and invitation destinations. The identity administrator verifies or invites each approved employee and confirms the canonical username and immutable provider subject. Seth’s database owner links the existing records and returns fresh aggregate coverage. The release operator needs an exact isolated HTTPS origin, approved test identities and an independent recovery operator. Rehearse linked Admin access, invitation, first password change, authenticator enrollment, fresh code after sign-out, role access, lost-phone recovery, application and staff readiness, and rollback with MFA intact. The [pinned handoff](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/ad34d2b2f6f4b382456b85623c73c3c0eba46009/docs/handoffs/2026-12-03-in-app-staff-mfa.md#seth-and-the-database-owner) governs the release process. Daniel owns the cutover. No activation is authorized by this update.

## December 3, 2026 - Staff MFA readiness review

**Team update from Seth, relayed by Daniel.** Seth reports a production staff pool and confidential client. This supersedes the earlier staging-only inventory for planning. Verify the existing resources and runtime permissions before considering any provisioning. Seth’s agent owns the database work. The [course brief](sources/2026-12-01/brief.txt#L90) requires staff MFA. The employee-only form and in-app authenticator are Daniel’s implementation choice.

**Verified result and limits.** The signed-out staging page still offers “Continue to staff sign-in.” Its [runbook](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/90a8cb86b1be26d1dce32d87319715ca0679c034/docs/backend/staff-staging-test.md) describes an older callback build with synthetic staff. Seth reports enrollment, repeat login, recovery, rejection of the old code and sign-out passed there. Repeating that demo is optional. Its temporary recovery access applies to staging only.

**Remaining work from the [production handoff](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/ad34d2b2f6f4b382456b85623c73c3c0eba46009/docs/handoffs/2026-12-03-in-app-staff-mfa.md#seth-and-the-database-owner).** Management verifies each active employee’s exact username, role and invitation inbox privately, including the new Admin. The identity administrator verifies the production identity and immutable subject. Seth’s database owner confirms migrations 002 and 003, links existing rows and reports active and linked totals by role with at least one linked Admin. Resolve exceptions without email-only matching or duplicate employees. Confirm server secret access and invitation permissions. On isolated HTTPS, test the release candidate with approved accounts and an independent recovery operator. Cover linked Admin access, invitation, first password change, enrollment, fresh code after sign-out, role permissions, recovery, readiness and an MFA-capable rollback. Daniel owns the launch decision.

## December 3, 2026 - Defer the Mission poster on smaller phones

Use the existing deferred photo component when the Mission poster is more than 320 pixels below the viewport. See [Mission poster loading and QA](handoffs/2026-12-03-mission-poster.md) for the measured reason and rollback.

## December 3, 2026 - Edit motion paths and groups on the canvas

Keep the Mission scroll effect local to the intro. Use the existing page document for per-layer paths and section groups. Stack columns on smaller screens and keep the player still during use. See [Mission and editor verification](handoffs/2026-12-03-mission-studio.md).

## December 3, 2026 - Prepare the site to read scroll paths, groups and copies

Keep animation paths and group membership in the existing versioned page document. Stage the optional overview video and reader first. The future community film remains a separate deliverable. See [Motion paths, groups and overview media](handoffs/2026-12-03-motion-paths.md).

## December 3, 2026 - Edit individual entrances and exits in the Website editor

Give authors independent Entrance and Exit settings in a single inspector. Share them across screen sizes and keep ordinary editing still. Respect Reduce Motion during manual and automatic playback. See [Animation controls and QA](handoffs/2026-12-03-animation-inspector.md) for the compatibility release and reversal steps.

## December 3, 2026 - Keep donor inquiries and donations independent

**Confirmed by Daniel.** Individual donors should have both options. The form stays available without giving and a donation needs no inquiry. **Implementation choice.** Link to the Work With Us donation view in a new tab while someone is writing. Offer it again on the matching confirmation. This extends the previous navigation decision without adding sitewide buttons. [Donor flow and verification](handoffs/2026-12-03-zeffy-guest-donations.md#individual-donor-inquiries).

## December 3, 2026 - Prepare hosted pages to store and display element motion

Keep per-element entrance and exit settings in the existing page document. Use the same validator for drafts, imports and hosted publication. Ship a compatible reader before the authoring surface. [Motion compatibility and release notes](handoffs/2026-12-03-element-motion-support.md) describes reduced motion, focus recovery and rollback.

## December 3, 2026 - Edit text, frame photos and recover a first draft

Use the computed size as the starting value of a number control without marking the document changed on focus. A drag or a recovery is one Undo step. Let staff review the original template as a draft when a built-in page has no publication. Keep evidence, consent and transaction data under their source workflows. [Editor guide and test coverage](handoffs/2026-12-03-editor-framing.md) lists the boundaries.

## December 3, 2026 - Keep direct giving inside Work With Us

**Confirmed by Daniel.** Keep Ivy’s blue Work With Us navigation button. The homepage Donate link opens Work With Us, where a donor can choose Zeffy or ask about giving. This supersedes the earlier guest giving draft’s sitewide checkout shortcuts. [Navigation and demo](handoffs/2026-12-03-zeffy-guest-donations.md#what-visitors-see).

## December 3, 2026 - Keep public pages readable and prepare the editor for photo positioning

Send the original HTML with the browser’s preferred supported encoding. Break equal preferences in favor of prebuilt Brotli. Keep the public page API live for consent checks. Deploy both readers and writers of a photo position before letting staff set one. [Delivery and compatibility checklist](handoffs/2026-12-03-page-delivery-and-photo-compatibility.md) covers rollout order and recovery.

## December 3, 2026 - Follow up on repeat inquiries and export filtered results

Use only the saved submitter relationship to link histories. Keep each inquiry’s original responses, notes and status separate. The first export is an operational report capped at 5,000 matching rows with no contact fields. Return a clear limit instead of a partial download. [Staff workflow and verification](handoffs/2026-12-03-inquiry-history-and-export.md) explains the choices and cancellation behavior.

## December 3, 2026 - Edit registered content and keep publication explicit

Daniel requested direct manipulation without replacing Ivy’s public design. Use [the editor controls and shared document rules](handoffs/2026-12-03-visual-editor.md) for responsive layout, text and actions. Allow unchanged original template photos only in private drafts. Keep withdrawn and unreviewed media out of publication. Verify lost write receipts against the exact server version before indicating success.

## December 3, 2026 - Guest giving alongside inquiries

**Daniel request and team direction.** Give donors a direct path to Zeffy while preserving the original prefilled inquiry options and management-controlled staff access. **Implementation choice.** The [guest donation candidate](handoffs/2026-12-03-zeffy-guest-donations.md) uses a dedicated view of the published Work With Us page. An explicit preview or live mode and the pinned campaign replace the December 1 URL-only approach. SR&C controls provider activation. No production approval or donor-account requirement was added.

## December 3, 2026 - Check the package before AWS

The [release checks](backend/rolling-releases.md#december-3-release-checks) exercise the artifact and a separate synthetic database before deployment. Keep a complete field entry together through mixed-version rotations. Older jobs must yield to changed application source. Under Daniel’s overnight direction, leave notifications unchanged, avoid asking an unavailable administrator and rehearse [recovery locally](../ops/database/recovery/README.md) until private readback and cleanup can be verified. No production database clone was made.

## December 3 guest giving and optional donor profiles

**Original course and client brief.** [Public inquiry paths and staff MFA](sources/2026-12-01/brief.txt#L47-L55) are explicit. The brief does not require donors to register. **Confirmed team direction.** [Guest gifts](database/normalization-review-2026-12-01.md#L26) may proceed without a website account. Verify identity before linking a gift to an account. Earlier public profile decisions still apply.

**Assistant proposal for Daniel.** Keep inquiries and giving open to guests. Defer donor-specific sign-in until SR&C offers a private service such as giving history. Organization profile administration is a separate verified permission. Daniel asked about scope and did not request removal of public login or a change to MFA policy.

## December 3, 2026 - Protect unsaved staff work

Daniel requested production readiness reviews, with staff usability first. [The recovery rules](handoffs/2026-12-03-overnight-staff-readiness.md) keep unfinished work in the active tab and use one exit prompt. After an uncertain write, check the saved state before retrying. This avoids silently submitting an action twice or persisting sensitive drafts to shared device storage.

## December 3 correction to the login page

**Confirmed by Daniel.** [Ivy’s original navigation and login card](handoffs/2026-12-03-logo-login.md) are the design reference. The logo takes visitors to `#/login`. All password and authenticator steps happen there. Remove the separate login button and overlay. This corrects the earlier interpretation of “on this page” while retaining public registration, staff invitations and the signed-in employee shortcut.

## December 3 public account entry and staff invitations

**Confirmed decision from Daniel.** Replace the public employee-only entry with [same-page login and registration](handoffs/2026-12-03-public-account-dialog.md). Collect name, email and password, then set up an authenticator and offer optional, overlapping public profile choices. Managers originate employee accounts. Keep protected staff bookmarks and the existing valid-session shortcut. This supersedes the assumption that every visitor logging in is an employee.

**Implementation choice.** Use an isolated local public account service for testing. Keep a separate staff option for existing invitation usernames. Public descriptions of affiliations are private and unverified. Production email verification, recovery, organization review and account linking remain open.

## December 3 first-time in-app enrollment test

**Confirmed decision.** Daniel authorized one new [staging invitation](handoffs/2026-12-03-in-app-staff-mfa.md#returning-sign-in-on-december-3) to test onboarding without resetting either existing factor. Keep this Viewer in its own loopback app and disposable database. The approval covers this staging test only.

## December 3 in-app employee authentication

**Confirmed decision.** Daniel wants Cognito setup and codes inside the employee login screen. The [in-app flow](handoffs/2026-12-03-in-app-staff-mfa.md) replaces the planned production redirect with server-side Cognito challenges, while retaining the earlier Managed Login test. The app server now handles credentials transiently in this optional mode. Keep it disabled on production until the real flow, account mappings and cutover have been verified.

## December 3, 2026 - Prioritize the admin workspace

**Confirmed direction from Daniel.** Preserve Ivy’s public design. Focus simplification on staff tasks. Keep one Settings entry, identify inbox records at a glance and keep status and owner updates explicit. See the [admin mobile checks](handoffs/2026-12-03-admin-mobile.md).

## December 3, 2026 - Release only confirmed workflow results

**Implementation choice.** Show actionable inquiry counts first and keep financial previews separate. Page through all pending field work. Preserve unsaved choices on recovery and suppress no-op draft writes. Keep live eligibility checks on each public read and compress only static assets. [Evidence, test steps and remaining limits](handoffs/2026-12-03-workflow-and-speed.md).

## December 3 staff sign-in release

**Verified result.** The [tested release](handoffs/2026-12-03-staff-mfa-release.md) preserved production password login. The staging recovery test used a local database and a loopback client. Production activation remains a separate decision because it requires production identities and affects every staff role in that environment. Daniel's US-only preference and the course's staff-wide requirement remain open for reconciliation.

## December 3, 2026 - Guide new staff before they start authentication

**Confirmed decision.** Daniel requested help for staff without an authenticator and authorized merging once ready and tested. **Implementation choice.** Offer one free example with official store links in an expandable guide before the Cognito redirect. Keep compatible apps usable and distinguish new invitations from approved phone replacements. Merging the code leaves the active password configuration in place until production identities and enrollment are ready. See [setup and release checks](backend/staff-cognito-mfa.md#first-time-installation).

## December 3, 2026 - Authorize one recovery test invitation

**Confirmed decision.** Daniel approved the [second staging invitation](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-invitation-delivered) for the separate Viewer. Keep the administrator’s authenticator intact and limit the replacement rehearsal to the Viewer.

## December 3, 2026 - Keep recovery testing separate from the staging administrator

**Implementation choice.** The local staging server can optionally map a second approved Cognito identity to a Viewer for the [recovery rehearsal](backend/staff-cognito-mfa.md#recovery-rehearsal). This lets the administrator verify session revocation without losing access. The mapping is off by default. No new invitation or production access is implied.

## December 3, 2026 - Separate setup from everyday staff sign-in

**Implementation choice.** The [staff page](backend/staff-cognito-mfa.md#real-cognito-with-the-local-staff-app) offers first-time setup and returning sign-in in Cognito mode. This extends the earlier local demo choice to the application source. Both paths require signed MFA evidence before granting access. Staff can read lost-phone instructions, while the identity administrator retains control of factor removal. These changes remain local and require review before deployment.

## December 3, 2026 - Replace the local Cognito test client

**Implementation choice.** Keep the same staging user and invitation. Use a [separate client with initial authentication enabled](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-local-sign-in-correction) because the original client was configured for refresh alone and our role cannot update it. Opt the local demo into a separate enrollment route to let Cognito register the first factor. Keep the signed MFA checks on both callbacks, the hosted client and production unchanged.

## December 2, 2026 - Staging enrollment and local testing

**Confirmed decision.** Daniel authorized a single personal staging invitation. **Implementation choice.** Use a dedicated public loopback client with PKCE and a disposable staff database for the [local test](backend/staff-cognito-mfa.md#real-cognito-with-the-local-staff-app). Keep production configuration separate. Individual work-email invitations for future hires and operator-assisted recovery are proposals.

## December 2, 2026 - Authenticator app selected for staging

**Confirmed decision.** Daniel selected password plus an authenticator-app code for the first release. Passkeys are deferred. The [staging access request](handoffs/2026-12-02-staff-mfa-staging-access.md) proposes administrator provisioning and a temporary pool-scoped test role. Daniel has not authorized a live cutover.

## December 2, 2026 - Simplest staff MFA rollout

**Assistant proposal.** Finish the existing password and authenticator flow first if the project administrator can provision Cognito. The local demo already covers enrollment, repeat sign-in and recovery. Codes work without roaming service after setup. Passkeys are easier for daily use, but the standalone test still needs account linking and recovery. Prefer [Cognito's verified passkeys](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html) as a later option under the same provider. This refines the [prototype proposal](#december-2-2026---passkey-implementation-proposal) and leaves the team's production decision open.

## December 2, 2026 - Passkey implementation proposal

Daniel asked whether device unlock requires an external service. Codex verified a local browser and server flow with a virtual device. The proposal uses one passkey button and a free server library for the local prototype. The team can use Cognito's built-in passkeys if it retains managed identity. Production ownership and account recovery remain open. [Passkey feasibility](backend/staff-cognito-mfa.md#passkey-feasibility-december-2)

## December 2, 2026 - Staff travel and low-connectivity sign-in

Daniel prioritizes ease of use for US employees traveling to the Solomon Islands. His proposed geographic limit conflicts with the assignment's staff-wide wording if local employees also have staff access. Codex recommends same-device, user-verified passkeys as the target experience with authenticator codes available as a fallback. The current build uses TOTP. [Options, scope and evidence](backend/staff-cognito-mfa.md#staff-travel-and-weak-coverage)

## December 2, 2026 - Test staff MFA locally before release

Daniel requested a separate staging or local environment for staff phone enrollment and recovery before considering a production merge. Both AWS connections use the same project deployer role, which lacks permission to create the pool. The [local phone demo](backend/staff-cognito-mfa.md#local-phone-demo-december-2) uses real TOTP codes and a disposable local identity. A single-use demo recovery key models the administrator's approval. The proposed Cognito rollout retains operator-assisted recovery.

## Staff Cognito MFA integration, December 2, 2026

**Confirmed direction from Seth:** staff and Admin accounts use Cognito for MFA and cookies for app sessions. **Implementation choice:** use Managed Login for the password and authenticator code, link the Cognito issuer and subject to existing staff accounts, and keep database roles as the source of staff permissions. An explicit Cognito mode supports a staged cutover. In that mode the API rejects the old password flow and its sessions. [Implementation and rollout](backend/staff-cognito-mfa.md)

## December 3 browser startup and release verification

**Implementation decision for review.** Keep the website entry script and style in one response. Negotiate compression for this static HTML only. Retain the original uncompressed response for clients that request it. Verify the exact deployed version and AWS health independently of browser readiness, with a bounded recovery window. A healthy API cannot prove that an uncached page starts, and a failed workflow can occur after a version starts serving. [Evidence and rollback](handoffs/2026-12-03-rolling-release-qa.md)

## Keep website startup within one release

**Proposed package change.** Serve the compiled public and staff JavaScript and CSS with their own HTML. This removes the dependency on which server receives the second request during a rolling update. Retain the separate field worker and Vite outputs. [Tradeoffs and checks](backend/rolling-releases.md#check-the-browser-through-the-whole-release).

## Inquiry page attribution

**Proposed implementation.** Validate [inquiry sources](handoffs/2026-12-03-inquiry-sources.md) against the live navigation addresses when a new request is accepted. Keep receipt retries independent of later publication and archival. [Mixed-version compatibility](handoffs/2026-12-03-inquiry-sources.md#mixed-version-receipts) supersedes the proposed versioned hash. Both releases must recognize the same request without overwriting its original source.

## Pending field visits

**Proposed implementation.** Apply the [pending queue filter](handoffs/2026-12-03-field-queue-filter.md) to the latest revision of each visit before the 100-row limit. Preserve the ordinary all-status view for reading saved decisions. The [overview count](handoffs/2026-12-03-field-queue-filter.md#staff-overview-count) shares the pending filter and counts every match before that limit.

## Staff Cognito staging and rolling deployment configuration

**Confirmed request.** Provision invite-only SR&C staff MFA staging and scope the ten setup and recovery actions to that pool. Configure `intex-web` for Rolling with additional batch, Fixed batch size 1, and default process readiness at `/health/ready`.

**Operator decisions.** Create the Essentials pool directly and require software-token MFA. Give `Intex-AppDeployer` a 72-hour window, restricted to the staging pool and `us-west-1`. Apply the Beanstalk change separately from an application deploy. [Verified settings and follow-up](status.md#staff-cognito-staging-and-rolling-deployments)

## One synthetic consent exercise

**Proposed implementation for CONS01.** Keep [the exercise](handoffs/2026-12-03-consent-practice.md) explicit and Admin-only in course mode. Use the two existing fictional domain identities, one unlisted text page and the ordinary withdrawal path. Preserve the withdrawal permanently so retrying a demonstration cannot restore withdrawn content.

## Repeat public submitter matching

**Proposed implementation for CRM01.** Reuse a contact only when one prior public submitter matches the exact normalized email. Keep account identities, unrelated contacts and ambiguous historical records separate. [Matching rules and verification](handoffs/2026-12-02-work-with-us-crud.md#repeat-public-inquiries)
## Complete field workflow and prepared consent release — 2026-12-03T04:18:14Z

**Confirmed Drew direction:** finish all seven checklist areas; no Android phone is available; prepare independently verified consent/guardian-cleared photo publication. **Assistant implementation decision:** retain existing staff identities/pool/roles and immutable capture receipts; use additive owner migrations102/103 for guarded media release and session second-factor state. Keep independent consent verification, review and Admin release separate; approval alone does not replace an existing public version. **Verified local results and limits:** native desktop ten-entry recovery/lost-ACK proof, restricted PostgreSQL journey and six Lighthouse100 screens; production activation/device/manual/restore gates remain open. This supersedes earlier statements that four-type/photo/review/public integration is unimplemented locally, not the earlier dated deployment receipts. [Handoff](handoffs/2026-12-02-drew-field-completion.md), [acceptance](backend/field-acceptance.md).


## Continue AWS setup through browser and CLI - 2026-12-02T01:06:56Z

**Confirmed user direction:** continue beyond Seth's completed checkpoint using browser control/AWS CLI, preserving existing resources. This supersedes user-operated-only guidance for this continuation, not the existing course-demo architecture or evidence requirements. **Verified access limit:** available browser is signed into a different account; correct project identity is required. **Implementation boundary:** source publication or serving the current frontend does not establish real backend/database functionality. [Continuation handoff](handoffs/2026-12-02-aws-browser-resume.md).

## RDS launch profile prepared — 2026-12-01T22:57:01Z

**Verified from user API output:** default PostgreSQL18.3 and db.t4g.micro/gp3 encrypted minimum20GiB available in both project AZs; private DB subnet group Complete with exact pair. **Assistant launch proposal, not completed creation:** Single-AZ us-west-1c RDS `intex-db`/database `intex`,20GiB encrypted gp3, seven-day backups, managed admin secret, deletion protection; initial same-AZ placement avoids cross-AZ traffic to current single app instance without claiming multi-AZ DB availability. Baseline cost/guarded CLI/review limits in [research](research/2026-12-01-seth-aws-deployment-brainstorm.md#concrete-rds-launch-proposal-and-price-check). Later restricted runtime role/secret/Beanstalk refresh remains separate.

## Proceed to guided database setup — 2026-12-01T22:41:19Z

**Confirmed Seth request:** proceed to database setup rather than repeat sample checks. **Assistant implementation proposal:** start with named private DB subnet group `intex-db-subnets`, then restricted DB group and independent RDS PostgreSQL, then required secret-backed environment properties and actual integration. Preserve unresolved managed-update/IAM verification for its relevant stage; no need to block subnet-group preparation on it. This advances guided infrastructure work, not approved application schema or a claim of completed provisioning. [Current stage](research/2026-12-01-seth-aws-deployment-brainstorm.md#move-to-database-setup).

## AWS instance ingress evidence — 2026-12-01T22:13:29Z

**User-supplied result, no new decision:** instance group `sg-0b658223c4a7bc03e` has a supplied TCP 80 rule sourced from `sg-0b0010b96a7da66b5`. Retain this expected source-group pattern while verifying actual ALB membership and complete attached-rule inventory. No permission or SG mutation authorized/performed by this check. [Evidence](research/2026-12-01-seth-aws-deployment-brainstorm.md#instance-inbound-rule-supplied).

## AWS public association evidence — 2026-12-01T22:09:26Z

**User-supplied result, no new design decision:** the requested public route-table association rows match both planned public subnet IDs/CIDRs. This advances routing evidence, not full network/security verification. Next read-only stage is instance security-group membership/inbound rules; retain existing public-app/private-DB/no-NAT design. [Evidence and limits](research/2026-12-01-seth-aws-deployment-brainstorm.md#public-subnet-association-rows-supplied).

## AWS active public route evidence — 2026-12-01T22:07:50Z

**Confirmed user-supplied evidence, no new architecture decision:** Seth's requested route-table row shows `0.0.0.0/0` to `igw-0bc7b7e5ee70cfbbc`, **Active**. Retain existing public-app/no-NAT choice; next verify the two public subnet associations before claiming the intended routing is verified. No route or AWS setting changed. [Current evidence](research/2026-12-01-seth-aws-deployment-brainstorm.md#public-default-route-row-supplied).

## AWS continuation baseline — 2026-12-01T22:02:21Z

**Confirmed Seth instruction:** progress one manageable stage at a time, use actual console labels and preserve team/local changes. **Verified finding:** supplied environment URL returns HTTP 200 with the AWS sample title; main `988db40` has a buildable frontend but no production Express runtime/package or implemented health routes. **Assistant recommendation:** inspect public-IP setting first, retain sample ALB `/`/200, then prepare a reviewed serving wrapper/package in a subsequent implementation stage. No AWS setting, schema or application behavior changed. [Evidence](research/2026-12-01-seth-aws-deployment-brainstorm.md#sample-url-and-current-source-inspection).

**Follow-up confirmed user report:** Seth reports the running environment's **Instance public IP address = Enabled**. Next verify the active public IGW route and subnet associations; no setting change needed from this reported value. Actual routing/security/IAM and managed updates remain unverified.

| ID | Date | Decision or question | Origin | Status | Owner / next step |
| --- | --- | --- | --- | --- | --- |
| D001 | 2026-11-30 | Daniel Tsao is Product Owner; also develops. | Explicit conversation | Confirmed | Daniel |
| D002 | 2026-11-30 | Ivy Sanford is Scrum Master; also develops. | Explicit conversation | Confirmed | Ivy |
| D003 | 2026-11-30 | Modern, warm, personable, real-people visual direction and editable public sections. | Daniel | Requested direction; scope not fully committed | Daniel and developers |
| D004 | 2026-11-30 | Use GitHub as shared source/docs and AWS as runtime. | Daniel authorized GitHub setup after recommendation | Confirmed repository setup; AWS remains course target | DanielTsao0103 owns srca-intex-f26 |
| D005 | 2026-11-30 | Third role Viewer versus spoken Reviewer. | Original source versus meeting transcription | Open; keep Admin/Editor/Viewer baseline | Clarify with Daniel/client as appropriate |
| D006 | 2026-11-30 | Work With Us label for fund page; Home/About Us distinction. | Meeting discussion | Proposed label; structure open | Daniel |
| D007 | 2026-11-30 | Mentorship, funding-to-impact and runway/jobs visualizations. | Daniel additions | Requested planning; implementation scope open | Team estimates and prioritizes |
| D008 | 2026-11-30 | Higgsfield-assisted mission video from supplied assets. | Meeting discussion | Planned; asset receipt/output not verified | Assign content owner |
| D009 | 2026-11-30 | Latest apparent profanity was a voice-to-text error. | Daniel correction | Confirmed wording correction | Do not reproduce as intentional speech |
| D010 | 2026-11-30 | Use repository docs as canonical team plan once adopted, with ChatGPT Page as capture/reference. | Daniel authorized the proposed shared-brain setup | Adopted for this repository; no claim of every teammate’s review | Merged repo docs are canonical; Page additions must be reconciled |

Add new entries with source links, rationale, consequences and superseded decision IDs. Never convert an assistant proposal into a confirmed decision without evidence.


## D011 — Mandatory AI shared-brain writeback

- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Daniel Tsao, explicit instruction to keep all meaningful prompt-driven repository changes and new project information in a consecutive shared repository record.
- Status: Confirmed by Daniel; documented on main. Individual teammate adoption and cross-tool automatic loading are not verified.
- Decision: Every participating AI must read current repository instructions and the [AI work log](ai-work-log.md) at session start. Every qualifying task must append a dated log entry, update affected current documents, publish authorized work, and report synchronization status before completion. This includes planning and new understanding with no code diff.
- Rationale / consequences: Shared project knowledge must survive private chats and remain recoverable across teammates. Record concise conclusions, evidence and rationale, preserve prior history and concurrent entries, and distinguish proposals from confirmed decisions. Secrets, sensitive personal information and private internal reasoning are excluded.
- Implementation / evidence: [AGENTS.md](../AGENTS.md), [README.md](../README.md), [AI_START_HERE.md](../AI_START_HERE.md), [status.md](status.md), and log entry 2026-12-01T00:40:00Z — daniel — shared-brain-writeback. Policy commit [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6); subsequent commits are available in file history.
- Affected requirements: Team documentation and handoff workflow. No product, course, access-control or deployment requirement changes.
- Supersession: Extends D004 and D010; does not replace the original PRD or preserve a competing live specification in the baseline snapshot.

## D012 — Stage the paper prototype before implementation

- **Date / owner:** November 30, 2026 (Mountain Time); Daniel Tsao.
- **Confirmed direction:** Preserve the team sketches as design input. Claude plans the work and prepares assignments; Codex builds after Daniel authorizes it. The future prototype is low fidelity and frontend only with synthetic interactions. Final system requirements remain in the PRD.
- **Boundary:** Current task is capture and handoff only. No backend, database, live integrations, or deployment for the prototype stage. A GitHub Pages link is a possible later static preview and has not been authorized or configured here.
- **Evidence / next step:** [Paper sketches and scope](prototype/README.md), [Claude handoff](prototype/claude-orchestrator-prompt.md). Claude should reconcile mockup alternatives and PRD constraints before recommending the first build slice.

## D013 — Land informational writeback on main in the same session

- **Origin / owner:** Daniel Tsao, November 30, 2026 (Mountain Time).
- **Confirmed decision:** Repo context, evidence and status updates do not wait for team review. The agent lands eligible context-only changes on main; if it uses a PR, it merges it after verification when repository rules allow. Implementation and substantive specification changes retain the normal review path.
- **Claude handoff:** Provide the full repository rather than a PR diff alone, so the orchestrator can recover the authoritative context and sources. Prefer current main with the accompanying commit if delivered as a snapshot.
- **Follow-up:** Extends D011. See [AGENTS.md](../AGENTS.md#fast-path-for-context-only-shared-brain-updates).


## D014 — Prototype slice 1 defaults (provisional ID)

- **Date / owner:** November 30, 2026 Mountain Time (December 1 UTC); Daniel Tsao, PO.
- **Origin:** Assistant proposal using the Claude orchestrator defaults supplied in Daniel's authorized slice-1 dispatch. The assignment calls defaults (a)–(e) PROPOSED pending Daniel confirmation, but later calls the implementation defaults confirmed. Build authorization is explicit; product/team adoption is conservatively not promoted. See the [exact conflict and proposed grouping](../prototype/OPEN-QUESTIONS.md).
- **Status:** Proposed — pending team review; defaults (a)–(e) also pending Daniel's confirmation. Implemented for local prototype review only.
- **Proposal:** Vite + React + strict TypeScript under `/prototype`, minimal pinned dependencies and lockfile, in-repo hash routing and relative assets; Home mission/pillars/two paths/About preview plus separate About; Work With Us label; Education / Basic human needs / Job creation; SR&C text-logo placeholder; frontend-only in-memory demo with reset.
- **Rationale / consequences:** Review the public journey without claiming backend, data, auth, payments, email, sync or AWS. Reuse app/components/fixtures boundaries for later admin/field slices. Vite 7.3.8 selected after install audit; no extra app dependencies.
- **Source / affected requirements:** Authorized slice assignment dated November 30, 2026; PRD §5/§6/§22/§23; PUB01–06, NAV-01–08, INQ-01–21, PROTO-01–12. [Coverage](../prototype/COVERAGE.md), [trace](../prototype/TRACEABILITY.csv), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md).
- **Supersession:** Extends D006/D012 for this prototype only; preserves historical/source wording and final AWS requirements. Explicit automated dispatch and slice build permission supersede prior manual-dispatch/capture-only wording for this task. No PRD edits.
- **ID coordination:** Read-only remote main check returned 7b929e4; D014 is free there. No PR opened. Orchestrator must refresh main and allocate the next free ID at PR time. Existing PR #3's D012 collision remains Drew's follow-up, not repaired here.
- **Open:** Pillar variants, giving ranges, individual qualifier, unlabeled sketch panel, actual assets/contact, no Trello card; see OPEN-QUESTIONS.
- **Publication:** Local uncommitted work only. Builder cannot create `.git/index.lock`; orchestrator must commit after QA with the required Codex co-author footer.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `3d683a4`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## D003 / D014 implementation note — 2026-12-01T02:09:25Z

- **Confirmed authorization:** Daniel's November 30 Mountain Time dispatch through Claude authorized presentation and micro-interaction changes on the existing `daniel/prototype-lofi` slice only. It explicitly requires uncommitted local work and prohibits push/PR/deployment; this task-specific boundary overrides the context-only main fast path for this implementation-linked documentation.
- **Assistant proposal:** Warm paper/deep green/sun tokens, system serif/sans typography, editorial rows and split bands, CSS-only labeled photo frames. These implement D003's direction for prototype review; they do not approve branding, replace original content requirements or change D014's unresolved defaults.
- **Rationale:** A shared CSS foundation adds visual coherence while preserving consent placeholders, frontend-only honesty and the bandwidth budget. Admin density and field target variants are comments for future slices, not new screens.
- **Verified result / limits:** [Design verification](../prototype/verification/design-results.md) records passing build/typecheck/DOM/static checks and browser checks not run after Chrome abort. Every behavior/trace status is preserved. [Work log](ai-work-log.md#2026-12-01t020925z--daniel--prototype-design). No new decision ID allocated or main reconciliation claimed.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `38954ed`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## D003 / D014 QA correction note — 2026-12-01T02:24:00Z

- **Confirmed authorization:** Daniel authorized fix round 1 via Claude orchestrator, source Claude QA round 1. Fix only listed focus/scroll/name/target/favicon/notice defects, quiet sample action and stale evidence; retain routes, fields, validation, copy, dependencies and proposed visual direction. Leave implementation-linked documentation uncommitted with code; no push/PR/deployment. This task-specific boundary applies instead of the context-only main fast path.
- **Verified result / limits:** Prior Claude QA measured five mobile Lighthouse Accessibility/Performance 100 results and 3.6 s simulated slow-3G timing (separate slow-3G Performance 82), ~71.6 KB transfer and no external requests. Headless Chromium, simulated throttling; not a real device or WCAG conformance. Current patch passes build/typecheck/DOM/static checks; browser retest not run because Chromium launch was denied. [Evidence](../prototype/verification/fix1-results.md), [work log](ai-work-log.md#2026-12-01t022400z--daniel--prototype-fix1).
- **Supersession / rationale:** Corrects publication status and stale browser-blocker claims in current docs while preserving historical builder logs. No new product/default approval or decision ID; production statuses remain incomplete. Initial entry must preserve natural Tab order; only later route/reset transitions move focus, and only submit attempts focus errors.

**Update: 2026-12-01T03:55:00Z (fix round 3):** Original historical wording restored from `df84c03`; its builder publication/browser limits describe that round only. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Claude QA rounds 1–3 subsequently supplied browser evidence; slice 3 replaced the field placeholder. Current F1–F9 work remains uncommitted for orchestrator review/commit. This supersedes stale publication/QA/placeholder statements above without rewriting their history. See [fix-3 results](../prototype/verification/fix3-results.md) and [work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).

## Prototype fix round 2 QA update

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

Claude QA round 2 verified D1–D10; axe reported 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse routes scored Accessibility 100 / Performance 100, with approximately 81 KB transfer. Headless Chromium and simulated throttling; prototype evidence only, not WCAG conformance or production evidence. Round 1 measured Home simulated slow-3G FCP/LCP/TTI 3.6 s (Performance 82). Prior builder browser-launch restrictions remain historical evidence, not the current slice-1/2 QA state. [Fix and slice-3 evidence](../prototype/verification/fix2-slice3-results.md) will record new checks separately. Daniel authorized A1–A9 and slice 3 via Claude orchestrator on November 30 Mountain Time; this does not approve deployment or new production requirements.


## D014 implementation and correction follow-up — 2026-12-01T03:31:14Z

- **Confirmed authorization:** Daniel's combined fix2/slice3 dispatch authorizes A1–A9 and local frontend field simulation; orchestrator owns commits. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.
- **Implementation rationale / verified result:** Persistent focus destinations and live regions cover removed admin controls; explicit Update avoids accidental select-history changes. Home now receives published text by prop. Field uses the existing shared contract and in-memory store, with timers canceled on Reset and no storage/network APIs. Input contract versus working capture UI is distinguished in FIN/ENT trace rows. [Evidence](../prototype/verification/fix2-slice3-results.md).
- **Needs clarification / assistant interpretation:** Unlabeled Board 2 lower-right list means queue/review for this prototype per dispatch; sketch author/team confirmation remains outstanding. Optional minor/guardian inputs carry forward the existing review safeguard; full consent provenance remains deferred. No new product requirement, role/default approval or decision ID.
- **Supersession:** Field placeholder and slice-2 type-only FIN/ENT claims are superseded by explicit slice-3 simulation and production deferrals; original GPS/photo/durable/offline/security/automatic-background/resume requirements remain intact. [Work log](ai-work-log.md#2026-12-01t033114z--daniel--prototype-fix2-slice3), [current handoff](handoffs/2026-12-01-daniel-fix2-slice3.md). Both PRD files unchanged.


## D014 QA follow-up — 2026-12-01T03:55:00Z

- **Confirmed authorization:** Daniel's November 30 Mountain Time fix-round-3 dispatch permits only F1–F9, no new requirements/dependencies or remote actions. Orchestrator commits; builder leaves changes uncommitted. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.
- **Verified result / rationale:** Menu collapse precedes route focus/scroll; local calendar dates, form-consistent metric/conflict labels, padded New action, distinct token chips, narrow simulation disclosure, automatic labels and HTTP-safe session IDs address the reported defects. [Checks and limits](../prototype/verification/fix3-results.md).
- **Confirmed documentation correction:** Preserve earlier entries verbatim and append dated Update/supersession notes. Restored three altered historical decision sections and four historical status sections from their first commits; earlier work-log entries were already intact and are unchanged. OFS-01–04 and USR-05 now explicitly use Simulated (slice 3); enforcement remains deferred.
- **Supersession:** Replaces current round-2/field-browser-pending claims with attributed round-3 baseline evidence, without certifying the current patch or WCAG/production conformance. No new decision ID, PRD/default/role change. [Work log](ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3).


## D014 polish follow-up — 2026-12-01T04:17:39Z

**Confirmed authorization:** Daniel's November 30 Mountain Time dispatch limits this task to P1–P5, local uncommitted changes and appended handoff/evidence. No new requirement, dependency, role/default approval or decision ID. The assignment overrides the context-only main fast path for these implementation-linked docs; orchestrator owns commit/push to existing PR #5.

**Rationale / verified result:** Share conditional admin focus logic to preserve visible desktop context and include back links when scrolling; reuse local calendar dates; match review chip labels; retain a single live announcer. [Checks and limits](../prototype/verification/polish-results.md). Publication baseline: Committed by the Claude orchestrator on daniel/prototype-lofi and pushed to PR #5 for teammate review; not merged, not deployed. This patch is still local/uncommitted/unsynced; browser re-verification not run after Chromium denial. Earlier history is preserved. [Work log](ai-work-log.md#2026-12-01t041739z--daniel--prototype-polish).

## D015 — Public repository and GitHub Pages preview of the prototype

- **Date / owner:** November 30, 2026 (Mountain Time); Daniel Tsao, Product Owner and repository owner.
- **Origin / status:** Confirmed decision. Daniel explicitly instructed it in the Claude Code session ("just deploy it on github… that everyone can use and see"; "make the repo public instead"), after being told what public visibility exposes.
- **Decision:**
  - The repository `DanielTsao0103/srca-intex-f26` is now **public**.
  - GitHub Pages serves the static prototype build from the `gh-pages` branch at https://danieltsao0103.github.io/srca-intex-f26/.
  - `gh-pages` contains only the built files (index.html, assets, .nojekyll), built from main 8809578.
- **Why:** Pages for a private repository is not available on the account's current plan (the API returned "Your current plan does not support GitHub Pages for this repository"). Daniel declined a separate site-only repository.
- **Consequences:**
  - The whole repository and its history are public: PRD, second-brain snapshot, course and client links, teammate and client names, open branches, and commit author emails. The commit emails include teammates' personal addresses, so **teammates should be told**.
  - The site is a demo with fictional data. It is marked noindex but is reachable by anyone with the link.
  - It does **not** satisfy the IS 404 AWS deployment requirement (D004 stands).
  - There is no deployment workflow: updating the site means rebuilding `prototype/` and pushing a new build to `gh-pages`.
- **Supersedes / follows up:** Supersedes the "leave Pages and visibility alone" boundary in [docs/prototype/README.md](prototype/README.md) and D012 for the preview only. Open PR #3 must now use D016 or later for its decision.


## SR&C short-name clarification — 2026-12-01T05:48:31Z

**Confirmed decision / source:** Drew's earlier “It will always be SR&C” instruction and current “change it on the demo and add it to the git hub.” Apply SR&C as the displayed short name across the existing demo, including accessible labels and document titles. Preserve the full organization name and technical identifiers. This supersedes displayed SR&C shorthand in the prototype, without rewriting historical source evidence. Publishing this bounded correction to the existing GitHub Pages demo is authorized; D015's existing Pages arrangement remains in use.


## D003 visual direction follow-up — 2026-12-01T05:38:26Z

- Confirmed by Daniel in this chat: apply https://cirro-ai.framer.website/ theme/layout/animations to the existing site locally, replacing the original pictures; do not push to GitHub yet.
- Implemented for local review: public React presentation and interactions, using labeled stock scenery while consented SR&C media remains unavailable. Proposed public wording is not client-approved.
- User's local-only instruction supersedes the same-session publication fast path for this change. No new production requirement, deployment choice or approval of all D014 defaults. [Handoff](handoffs/2026-12-01-daniel-cirro-local.md).


### 2026-11-30 — SR&C naming and Cirro fidelity

- **Confirmed by Daniel:** Use **SR&C** everywhere in visible UI and project prose; this is the name to retain in future memory. Existing repo identifiers/URLs remain stable.
- **Confirmed by Daniel:** All site photographs must depict verified Solomon Islands locations. This supersedes generic stock landscape placeholders in the earlier local concept. Photographer/source/license records accompany each asset.
- **Confirmed by Daniel:** Reproduce Cirro’s current theme and animations as closely as practical before changing colors. Current measured blue/navy palette supersedes the earlier approximate teal adaptation. Work remains local only; no GitHub push.
- **Implementation detail:** Public HTML/CSS/JS/source maps informed the native React reconstruction. The published Framer runtime and tracking were not incorporated. See the [handoff](handoffs/2026-12-01-daniel-cirro-local.md).


## Donor/volunteer journeys and international service imagery — 2026-12-01T06:23:02Z

**Confirmed request:** Daniel authorized local customization beyond the Cirro replica, preserving its motion and interactions, with a full-screen donor/volunteer choice and separate journeys. Real international service photos are an explicit exception to the previous Solomon-Islands-only photography direction when clearly labeled. **Implementation interpretation:** keep the mentorship concept gated, distinguish independent programs from partners, and retain source-backed funding/mission content. HXP/former HEFY is one organization. No change to original production requirements or approval of actual programs, payments, budgets or deployment. [Handoff](handoffs/2026-12-01-daniel-donor-volunteer-journeys.md).


## Visual editor prototype scope — 2026-12-01T06:39:07Z

**Confirmed Daniel instruction:** refine admin and build the Framer-like editing prototype locally. **Implementation choice:** use the existing React component renderer with registered sections and constrained fields for three primary public pages, a real iframe responsive preview, reversible structure edits, in-memory revisions and explicit saved-draft publication. No new dependency, arbitrary executable code, role/default approval, database schema or deployment decision. Existing global navigation/footer, source labels and derived impact content remain protected. This is a prototype slice of PRD §22/CMS01, not adoption of the full production design. [Handoff](handoffs/2026-12-01-daniel-visual-editor-local.md).


## Editor priority and community-centered presentation — 2026-12-01T07:05:05Z

**Confirmed Daniel direction:** customization is a core app feature for beginners; support comprehensive public-page and device-size editing, optional AI/MCP draft access, happy service photography, and joyful family/community-led mission language. **Implementation choices:** registered React fields/sections, draft/save/publish separation, preserved old published URL aliases, explicit local pairing and bounded commands, JSON backup for session state. No new production architecture approval, executable editing, automatic publication or partnership/outcome claim.

**Supersession:** broadens the prior three-page visual-editor prototype to fourteen original pages plus custom pages and shared navigation/footer editing; protected factual content remains protected. Local-only code instruction remains. Latest request specifically authorizes informational GitHub writeback. [customization direction and verified local status](handoffs/2026-12-01-daniel-customization-direction.md) records tests, donor-image proposals and open production work.


## KPI empty-state visual preview — 2026-12-01T07:16:59Z

**Confirmed Daniel instruction:** show planned KPI graphics before data exists, using zero values. **Implementation interpretation:** display clearly labeled placeholder zeroes, including uncalculated projections/runway; use a flat funding baseline, empty allocation ring and zero-height impact bars. Retain source definitions and distinguish missing data from measured zero. No reporting currency/financial assumptions or production data integration approved. [zero-data KPI preview](handoffs/2026-12-01-daniel-kpi-preview.md).


## Direct canvas interaction — 2026-12-01T07:36:12Z

**Confirmed Daniel instruction:** selecting and manipulating H1/H2 text and bubbles must happen directly inside a full-tab editor. **Local implementation:** bounded numeric presentation geometry, one undo step per completed gesture, responsive inheritance/reset, and cancellation on stale drafts or changed canvas state. This extends the prototype without permitting arbitrary scripts or overriding protected evidence. [direct canvas editor handoff](handoffs/2026-12-01-daniel-direct-canvas.md).


## Aspirational organization display — 2026-12-01T07:45:22Z

**Confirmed Daniel direction:** show organizations SR&C hopes to officially partner with using a Landio-inspired scrolling strip. **Truthful implementation:** label all as prospective, not existing partners or endorsers. HXP/former HEFY appear once. World Vision and UNICEF are assistant-suggested additions based on Solomon Islands work; inclusion does not confirm willingness or affiliation. Church uses its written name; brand permissions and actual relationships need confirmation before release. [prospective collaborator strip](handoffs/2026-12-01-daniel-collaborator-strip.md).


## Reviewed site, research and source publication — 2026-12-01T08:06:45Z

**Confirmed Daniel decision:** after agent review loops, push the accumulated website changes and research/context to repository main. This supersedes this task's earlier local-only restriction; preserve team changes and existing history. No general future workflow change or AWS deployment is authorized by this record. **Confirmed clarification:** SR&C social accounts have not been created; use labeled sample platform links, not invented profile handles. **Confirmed direction:** chart-first actual/projected funding, self-sufficiency as a future goal, community-led and family-centered storytelling. **Verified result:** reviewed prototype and responsive browser checks detailed in [release handoff](handoffs/2026-12-01-daniel-reviewed-site-release.md); research sources and numeric conflicts in [research brief](research/solomon-islands-story-context-2026-12-01.md). Proposed accounting definitions still need approval before real-data use.


## Editor alignment and recovery — 2026-12-01T08:37:04Z

**Confirmed Daniel direction:** comprehensive placement, spacing, undo/revert, page lifecycle and navbar editing for beginners. **Implementation choices:** CSS-pixel geometry with labeled CSS mm/cm conversions, six-pixel snapping/Alt bypass, one undo per arrange/drag, separate settings history and recoverable custom-page trash. Saved/published restores change drafts only. Larger menus collapse instead of crowding. Prototype choices, not production architecture approval. [Scope/evidence](handoffs/2026-12-01-daniel-editor-alignment-recovery.md).


## Continuous collaborator ribbon — 2026-12-01T08:49:06Z

**Confirmed Daniel correction:** remove the pause option, remove the Provo label while keeping the standard BYU mark, remove/subdue the directory, verify logos and simplify the design. **Implemented choice:** remove the directory entirely, keep one quiet prospective-status line and continuous normal-motion loop; retain system reduced-motion/static editor behavior. Supersedes earlier visible pause/directory presentation. [Evidence](handoffs/2026-12-01-daniel-logo-strip-refinement.md).


## Persona-led refinement and responsive navigation — 2026-12-01T09:29:01Z

**Confirmed Daniel request:** donor imagery must connect to people and the mission; navigation should adapt cleanly as page size changes; perform ten tester/designer review and refinement loops using the actual FigJam personas. **Observed source:** team board personas Jeff and Samantha, not the earlier hypothetical donor/field-staff suggestion. **Implementation choices:** real archived Solomon Islands education photo with honest context; intrinsic-width measurements plus conservative compact mode, two-line brand display with full accessible text, discussion-first giving and volunteer fit guidance. AI persona simulations are not human testing. [Review log](handoffs/2026-12-01-daniel-ten-round-persona-qa.md) records actual findings, retests and remaining production/manual acceptance work.


## Immersive Get Involved — 2026-12-01T15:34:53Z

**Confirmed Daniel correction:** Get Involved should open directly onto the photos without the prototype/reset strip or white navbar backing. **Implementation choice:** transparent overlaid navigation, white labels, a top image gradient and a dark opened phone menu; preserve the existing split choice links and credits. [Evidence](handoffs/2026-12-01-daniel-immersive-get-involved.md).


## Get Involved navbar correction — 2026-12-01T15:37:24Z

**Confirmed Daniel correction:** preserve the normal navbar pill and its colors; remove only the separate white area behind it. Supersedes the transparent-navbar implementation from PR #10. Keep full-bleed photos and no prototype/reset strip.


## Same website for teammates — 2026-12-01T17:25:15Z

**Confirmed Daniel request:** ensure the localhost version is on GitHub so everyone can run it. **Verified:** served source already matches published main; use the committed lockfile, public media/fonts and current `prototype` commands. Browser session editor/form state is separate and not synchronized by source control. No new hosting or persistence decision.


## Publish current GitHub Pages demo — 2026-12-01T17:39:51Z

**Confirmed Daniel correction:** the shared Pages URL still displays the old site; update it to the current reviewed localhost version. This authorizes the current static demo deployment, distinct from AWS/production integration. Keep the existing gh-pages setup and history. [Release record](handoffs/2026-12-01-daniel-pages-current-site.md).


## AWS CRUD readiness scope — 2026-12-01T18:21:41Z

**Confirmed Daniel decision:** AWS will provide backend hosting and database; prepare the frontend and plan all backend pieces now, without creating a database/resources. Research must work without signing in. Existing PRD PostgreSQL/Beanstalk constraints remain. **Assistant proposals:** RDS PostgreSQL starting point, same-origin API/session architecture, Cognito identity and endpoint contracts; sizing, exact schema and identity remain team decisions. [Plan](backend/aws-readiness.md) and [contracts](backend/api-contract.md).

## Public identity and institution roles — 2026-12-01T18:24:30Z

**Confirmed by Drew:** One person can be a donor and funder while also representing an institution, including as its president, and may seek to provide volunteers through that institution. Public users need login and separate role/profile treatment, as recorded in the ERD discussion. These are overlapping roles and affiliations, not mutually exclusive user types. **Design implication (assistant proposal):** one account per person; many account-to-role and person-to-organization affiliations, with position and dates where useful. A personal inquiry/contribution must remain distinguishable from an institutional one. The exact contribution and volunteer-tracking scope is still open. [Normalization discussion](database/normalization-discussion.md).


## Actual donations and volunteer hours — 2026-12-01T18:28:09Z

**Confirmed by Drew:** The database must store actual donations and volunteer hours, not merely inquiries expressing interest. **Assistant interpretation for normalization:** Donation receipts and volunteer-work entries are distinct source records linked to accounts and, when applicable, organizations/projects. The existing [ERD PR #13](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/13) lacks these entities and remains a draft. The course/client brief rules out real card processing or bank transfers in the student build; whether receipts are imported from an external processor is open. See [normalization discussion](database/normalization-discussion.md).


## Refined AWS architecture recommendation — 2026-12-01T18:31:43Z

**Confirmed Daniel request:** refine the AWS setup for actual requirements and established practices before final shared-brain handoff. **New source reconciled:** Drew’s `13818b5` public accounts, overlapping institutional roles and multi-pillar decisions. **Assistant recommendations, not new team approvals:** minimal modular Beanstalk/RDS stack; PostgreSQL sessions/outbox; two deployment profiles; separate Cognito staff/public policies using separate pools if needed; no premature Aurora, Redis, RDS Proxy or microservices. Email exactly-once delivery is not guaranteed by an outbox. [Rationale, gates and remaining build checklist](backend/architecture-review.md). No sign-in/provisioning authorized or performed.

## Hosted donations with Zeffy — 2026-12-01T18:41:34Z

**Confirmed input from Drew:** SR&C is a US nonprofit without an existing payment account; Drew requested a free or budget-friendly provider and compared a bank-details form with hosted processing. **Assistant recommendation, pending SR&C authorization:** Use an organization-owned Zeffy campaign for card or ACH donations. Zeffy currently advertises $0 nonprofit platform/transaction fees and optional donor contributions. ACH requires a US donor bank account and may take 5–10 business days to settle. **Implementation choice:** prepare a public link gated by a verified Zeffy campaign URL; retain the inquiry CTA if unset. No SR&C account, campaign, bank verification, payment, donation import or database integration exists. This supersedes the undecided-provider part of the earlier [hosted donation proposal](database/normalization-discussion.md#proposed-donation-collection-path--2026-12-01t18:31:18z), but does not change the PRD's no direct student-app payment processing boundary. See [payment handoff](payments/zeffy.md).


## Course source correction — 2026-12-01T18:56:00Z

**Verified result, not a new scope decision:** live course review corrects SQL/ERD submission fields to file uploads, records 4/14 slots received, and identifies current named-kudos feed visibility. [Coverage and evidence](research/course-source-audit-2026-12-01.md). **Attribution correction:** the 18:28 “Actual donations and volunteer hours” entry's statement that the course/client brief rules out card processing/bank transfers is incorrect. PRD §3 labels that boundary a recommendation and BOUND-01 labels it Assistant proposal. This correction also qualifies later references to it as a course rule or established prohibition. Drew's actual-donation/volunteer-hours scope and the prepared hosted-provider approach are preserved; this audit grants no payment or deployment authorization. Original Admin/Editor/Viewer roles, 110-versus-115 employee uncertainty, source attribution for prospective partnerships, and all course acceptance requirements remain unchanged.

## U.S. donor tax records and missing legal details - 2026-12-01T19:14:29Z

**Confirmed Daniel direction:** prioritize U.S. donors; preserve international nonprofit tax research and database consequences in the shared brain. Recognition/sponsor details may exist but are unavailable: use placeholders with later handoff instructions. Daniel selected working demo screens plus research/handoff, with the real database deferred. **Verified research:** donated time is distinct from potentially eligible unreimbursed expenses; 2026 donor rules differ from 2025; overseas control and legal-recipient eligibility matter. **Assistant proposals:** candidate schema, acknowledgment gates, finance permissions and test scenarios in the [database handoff](database/donation-tax-records.md); no final ERD or tax opinion. [Sources and scope limits](research/us-donor-international-tax-2026-12-01.md). Prepared Zeffy link is retained; no account/payment/recognition is assumed.

## Zeffy client-controlled activation plan — 2026-12-01T19:21:52Z

**Confirmed by Drew:** the Thursday deliverable should be ready for SR&C to take ownership and enter its own legal, identity and organization-bank details in Zeffy after accepting the website. Drew created a Zeffy account and approved publishing this plan to the GitHub shared brain. **Observed, limited:** a `Solomon Rise & Care` campaign and `Link your bank` prompt appeared in Drew's account; this does not verify recipient, banking, tax eligibility, account ownership transfer or fundraising readiness. **Assistant plan:** use a reviewed public campaign URL without an API key; keep collection off before SR&C approval; transfer admin or use a client-created account; let the client complete verification and publish. A future API key/webhook integration requires an active verified organization, a backend and separate server-side secrets. This supersedes the earlier no-account/provider-undecided state, not the separate course/demo scope or SR&C's authorization to accept money. [Launch handoff](handoffs/2026-12-01-drew-zeffy-client-handoff.md) · [tax placeholders](database/donation-tax-records.md).

## Local contribution demo verification - 2026-12-01T20:29:03Z

**Confirmed scope retained:** working frontend screens with placeholders; defer the real database. **Verified locally:** gift/hour/expense capture, partial refund/reimbursement, draft previews and synthetic export; 19 suites and 21 browser assertions passed. **Implementation choices:** session-only data, no activation from a typed EIN, currency-separated exact amounts, no tax value for services, and explicit review of donor benefits. These are prototype choices, not approved final schemas or production financial permissions. [Handoff and limits](handoffs/2026-12-01-daniel-contribution-demo.md). New app source remains local, while research and this context are shared on main; no Pages deployment or official receipt occurred.

## ERD scope and transaction granularity — 2026-12-01T20:45:18Z

**Confirmed by Drew:** model the full core app plus donations and volunteer hours; defer optional university scoring and forecasts. Allow Zeffy guests without website accounts, linking a gift to a site account only after identity verification. Also record evidence-backed, staff-approved received cash/check/bank gifts. Record volunteer work by individual, staff-approved shifts. **Assistant schema proposal:** the [revised ERD](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd.md) uses one PERSON with optional ACCOUNT, overlapping subtype profiles and many person–organization affiliations, separate gift/event and shift/expense records, and legal-recipient evidence placeholders. Daniel/team review and the normalization workbook remain necessary before treating this as the approved physical schema.

## Inquiry history, reviewed corrections and simple giving - 2026-12-01T21:19:35Z

**Confirmed Daniel direction:** choose independent inquiry pillar/support lists using the assignment field contract; preserve historical inquiry details while allowing users to edit their own profiles/inquiries; changes to approved hours or verified gifts require staff review. Allow split/unallocated gifts with minimal donor friction. **Design interpretation:** revision-specific inquiry selections and submitted details, separate current profile facts, and staff-managed donation allocations. Preserve donor restrictions; unallocated does not mean unrestricted. No forced signup/allocation step for guest giving. [Rationale, source distinctions and normalization implications](database/normalization-review-2026-12-01.md). No completed workbook, final physical-schema approval or implementation claim.

## Volunteer sessions across projects - 2026-12-01T21:24:48Z

Confirmed Daniel direction: allow multiple projects and split hours through one simple form; enter shared information once. Single-task focus is a recommendation, not a restriction. Proposed session/allocation relations and default single-row form are documented in [normalization discussion](database/normalization-discussion.md#multi-project-volunteer-entry---2026-12-01t212448z). Simultaneous-time counting remains a question; no final schema approval.


## Zeffy donation design proposal - 2026-12-01T21:21:11Z

**Confirmed Daniel request:** investigate Zeffy's integration rules and design fit, then preserve a plan as upcoming shared-brain work; Daniel reports his account is set up. **Verified result:** current dashboard provides linked-button, popup and Campaign embed options, including the v2 snippet; bank-link prompt remains. **Assistant recommendation, not launch approval:** inline Campaign embed below the existing Work With Us hero, using SR&C styling around Zeffy's own inputs; retain direct-link fallback and inquiry path. No custom external payment form, no website-login requirement, no API key in frontend, and no received-money inference from a redirect. Complements Drew's client-controlled handoff and confirmed guest-donation scope. [Plan and evidence](payments/zeffy-integration-plan-2026-12-01.md) / [Daniel-owned upcoming task](https://trello.com/c/kBMZim3z). Original course requirements and final schema remain unchanged.

## Volunteer time conservation - 2026-12-01T21:27:42Z

Confirmed by Daniel: divide actual worked time among supported projects without double counting. One hour across two projects remains one hour overall. Proposed form/reconciliation rules and source-versus-derived duration distinction are in [normalization discussion](database/normalization-discussion.md). This supersedes the open simultaneous-time question; initial hour-entry permissions remain open. No app or schema implementation claimed.

## Low-data volunteer hour entry - 2026-12-01T21:30:28Z

Confirmed Daniel direction: volunteers and staff may submit hours, with staff approval required and simple low-data forms for both. Proposed implementation defaults volunteer/date, captures recorder metadata automatically and separates worked-by, entered-by and approved-by relationships. The Workday comparison is not explicit approval to build a live timer. [Details and open self-approval question](database/normalization-discussion.md).

## Verified hour approvals - 2026-12-01T21:33:03Z

Confirmed by Daniel: review and verify worked hours to prevent false or inflated logs; trust alone is insufficient. Assistant proposal: independent reviewer, exact-version review history and re-review after corrections. Verification source and unpaid-versus-paid scope remain open; concern about money does not authorize payroll. [Discussion](database/normalization-discussion.md).

## Paid and volunteer work scope - 2026-12-01T21:35:43Z

Confirmed Daniel requirement: track employees and volunteers separately. Completely separate databases were suggested tentatively, not finalized. Assistant recommendation: distinct workflows/tables with permissions inside one PostgreSQL database and shared person/project identities. [Rationale and next question](database/normalization-discussion.md). Paid-work tracking is now in scope; payroll execution/tax/benefits scope is unconfirmed. Hourly versus salary is the next dependency question.

## Compensation types and database arrangement - 2026-12-01T21:39:25Z

Confirmed by Daniel: hourly and salaried employees are both supported, using one database with simple UX. This approves the prior single-database recommendation while retaining separate employee/volunteer records and permissions. Effective-dated compensation terms and conditional setup fields are assistant proposals; actual payroll calculation/execution and salary-period choices remain open. [Normalization discussion](database/normalization-discussion.md).

## Scope correction: payroll is not an original requirement - 2026-12-01T21:43:11Z

Daniel explicitly questioned the recent payroll expansion and requested an original-source recheck. Verified live brief: business employee/hour/revenue metrics are requested; individual employee payroll and salary calculations are not. Earlier employee/hourly/salary confirmations are now under scope reconsideration, not automatic launch commitments. Assistant recommendation: stop payroll design, defer compensation/time-clock/payroll modules, prioritize original core normalization plus consciously retained team additions; consider an existing payroll service later if needed. [Evidence and distinctions](database/normalization-discussion.md). No original requirement deleted and no vendor selected.

## Payroll outsourcing boundary - 2026-12-01T21:51:25Z

Daniel conditionally favors outsourcing payroll if feasible. Enough conceptual data exists to discuss a handoff, not to assert operational payroll readiness. Assistant recommends identifying the current provider and its supported import format before choosing a new vendor or building an API. Payroll remains outside the original course requirements. No vendor selected, subscription purchased or integration authorized as a new required deliverable. [Research and unresolved compatibility](database/normalization-discussion.md).

## AWS architecture research proposals — 2026-12-01T18:05:14Z

**Requester:** Seth Sherman. **Status:** assistant proposals, pending team decisions. [Research brief](research/2026-12-01-seth-aws-deployment-brainstorm.md) recommends one Beanstalk web environment/shared API, protected /staff and /field routes, independent RDS PostgreSQL and private S3 media. Offline saves occur on the phone, followed by authenticated, idempotent sync. SQS is optional for identified server jobs. A second hostname does not require another environment or VPC and does not create a security boundary. Candidate CIDR 10.20.0.0/16, private app egress, exact roles and true photo-resume support require decisions and tests. No architecture adoption, source requirement change, infrastructure implementation or deployment is recorded by this research.

**Follow-up scope:** teammate onboarding guidance covers individual Identity Center access, MFA, permission-set/account assignments, CLI SSO profiles and verification, constrained IAM-role fallback, and separation from app/runtime/database identities. No live credential or role creation.

## AWS access responsibility split — 2026-12-01T18:20:15Z

**Confirmed user instruction:** Seth already has administrative IAM access. Everyone needs to deploy app updates; Seth manages infrastructure. **Research/proposal:** existing teammate IAM/federated identities can assume a narrowly trusted role in the project account. Identity Center is optional for that pattern. Exact policy/principal/target choices remain pending. Direct Beanstalk UpdateEnvironment also authorizes environment configuration changes, so a fixed deployment workflow is a proposed stronger separation. No live role, IAM policy, pipeline or account changes. See the AWS research brief's account-access clarification.

AppDeployer follow-up (2026-12-01T18:39:43Z): user reports creating the role and proposes us-west-1. Assistant proposal is a one-pipeline run/monitor policy for intex-deploy; exact JSON prepared and Antigravity-reviewed, not attached or a confirmed pipeline implementation. Everyone-app-deploy/Seth-infrastructure responsibility split remains confirmed. Source revision/script controls and service roles require separate implementation.

Pipeline prerequisite clarification (2026-12-01T18:48:20Z): confirmed user reports IntexRunAppDeployment policy attached and Beanstalk target not yet created. First teammate supplied an IAM user ARN; exact MFA-required trust replacement is prepared but not activated. Assistant recommends source-connection/caller-policy prep, then course VPC/Beanstalk/runtime packaging, then tested pipeline before trust cutover. No pipeline, platform or broad service-role grant is recorded as implemented.

## AWS network and runtime selection — 2026-12-01T19:22:00Z

**Confirmed user choices (Seth):** lower-cost public app subnets, private DB subnets, no NAT Gateway; Node.js/Express backend. Supersedes the prior private-app/NAT candidate for this guided setup. Candidate address plan remains 10.20.0.0/16 with public /24s 1/2 and private DB /24s 21/22 across two available AZs in us-west-1. Exact resource IDs/routes/SGs are not yet verified. VPC math checked locally; Beanstalk sample environment and production bundle follow after network verification. No new implementation/deployment completion claimed. See research brief follow-up.

## AWS sample launch and context publication — 2026-12-01T21:44:16Z

**Confirmed user report / instruction (Seth):** the Beanstalk sample environment `intex-web` launched successfully with green / Ok health, and the local project log is authorized for GitHub synchronization. This advances infrastructure bootstrap; it is not approval of every research proposal or proof of production application deployment.

The selected low-cost network profile remains public app/ALB subnets and private database subnets without NAT, in account `754947719325` / `us-west-1`. User-pasted subnet inventory and pre-launch Review provide resource IDs; final public-IP/route/SG/IAM settings and application response still need independent verification. The pre-launch platform was Node.js 26 AL2023; no final runtime change is confirmed. Separate RDS/PostgreSQL, credential-secret references, custom DNS/HTTPS/redirect, real bundle, pipeline and teammate assumption remain pending.

**Supersession:** earlier no-environment and publication-blocked statements in this session's dated AWS notes are historical. This receipt supersedes their current-status interpretation without rewriting the original planning record or changing original requirements. [Current launch receipt and remaining work](research/2026-12-01-seth-aws-deployment-brainstorm.md#sample-launch-receipt-and-github-sync).

## Simple external payroll handoff confirmed - 2026-12-01T21:55:11Z

Daniel confirms a minimal handoff of employee information and approved hours to an external payroll system. This advances the previous conditional proposal to a confirmed team design addition, without making payroll an original assignment requirement. Plan a staff-reviewed CSV download; defer vendor-specific mapping until the provider is identified. External payroll owns pay configuration, deductions and payments. Preserve project splits without double counting, exclude volunteer time, and track exported revisions/corrections. [Contract, proposed normalization and acceptance criteria](database/normalization-discussion.md). No API, payroll engine or working export is claimed.

## Monthly business report uniqueness and annual history - 2026-12-01T22:03:15Z

Confirmed by Daniel: one official report per business per month, corrected in place from the user's perspective; retain monthly data over multiple years and compile yearly reports. Proposed key is (business_id, report_month), with a uniqueness constraint retained if using report_id. Annual outputs derive from monthly facts rather than independent editable totals. Preserve revisions and approval rules. Employee-count semantics/annual aggregation remain unresolved; never add monthly headcounts as unique yearly employees. [Evaluation details](database/normalization-discussion.md). This is business impact reporting, not payroll.

## Headcount and international accounting alignment - 2026-12-01T22:06:09Z

Confirmed: monthly headcount is at month end; annual headcount is at reporting-year end, never summed across months. Daniel requests applicable international accounting standards for financial reporting. Exact framework and applicability remain unresolved; internal impact reports are not full compliant financial statements. INPAS and IFRS are not interchangeable or assumed mandates. [Evidence, scope and next currency question](database/normalization-discussion.md). No full accounting/payroll subsystem added.

## Applicable accounting standards and scoped controls - 2026-12-01T22:08:31Z

Confirmed Daniel direction: research applicable accounting standards and align documentation. [Review](research/accounting-standards-review-2026-12-01.md) distinguishes international frameworks from local recordkeeping/tax/donor obligations. INPAS, IFRS/SMEs, U.S. nonprofit rules and IPSAS are conditional alternatives by entity, not cumulative mandates. No framework selected pending legal-registration and accountant confirmation. Document source reconciliation, currency/basis/period, retention and report-version requirements without expanding INTEX into a full accounting system. Published-year corrections must preserve prior issued versions. This qualifies earlier “derive annual totals” language: live views may update, issued reports remain reproducible. Compliance and enforcement remain unverified.

## Client compliance handoff - 2026-12-01T22:27:15Z

Confirmed Daniel direction: progress as far as feasible within assignment scope and document remaining compliance work for the client. [Handoff guide](handoffs/client-financial-reporting-compliance.md) separates completed documentation from required client policies, accounting review and implementation/test evidence. No framework assumed or certification claimed. Continue independent normalization questions while entity/currency/policy unknowns stay visible.

## USD/SBD support - 2026-12-01T22:31:28Z

Daniel requests an SBD/USD display toggle. Local SBD payments, predominantly USD funding and USD U.S. payments are his working assumptions, not verified entity policies. Preserve original amount/currency; conversion changes display only. Proposed dated/versioned rate references keep historical outputs reproducible, with missing conversions flagged. Business revenue currency, rate source and accounting policy remain open. [Normalization discussion](database/normalization-discussion.md). No payroll/FX execution added.

## Provisional reporting year - 2026-12-01T22:36:17Z

Confirmed Daniel working default: January–December; client confirmation required. Preserve monthly source periods and historical issued-report settings if later changed. December is the provisional annual headcount month. This is a temporary design assumption, not verified statutory/accounting policy.

## Business-to-project participation - 2026-12-01T22:39:04Z

Confirmed: each business may participate in several projects; no duplicate revenue/headcount in overall reports. Proposed separate participation links, with metrics remaining at business-month level. Reverse project-to-business cardinality still open. Participation is not financial attribution or proof of unique employees across businesses. [Evaluation](database/normalization-discussion.md).

## Many-to-many business/project relationship - 2026-12-01T22:41:11Z

Confirmed Daniel: multiple businesses per project and multiple projects per business, with simple entry and no duplicate overall metrics. Proposed BusinessProject junction has a unique business/project pair, while monthly financial/headcount facts stay with BusinessMonthlyReport. Minimum cardinality remains open. [Evaluation](database/normalization-discussion.md).

## Optional participation - 2026-12-01T22:44:46Z

Daniel confirms businesses and projects can be saved independently and linked later. ERD participation is zero-to-many on both sides, with each association referencing exactly one of each parent. Batch future normalization questions using the question interface. Historical links, report evidence multiplicity and archive behavior remain unanswered.

## Preserve participation, evidence and archive history - 2026-12-01T22:45:26Z

Confirmed Daniel: retain ended business/project connections with end dates; support multiple optional evidence documents per monthly report; archive closed businesses/projects and keep history. Recordkeeping and review obligations remain in effect. Rejoining and document reuse are the next unanswered relationship questions.

## Repeated participation and document reuse - 2026-12-01T22:46:48Z

Daniel's “go ahead” is interpreted as accepting the immediately preceding recommendations: separate periods for leaving/rejoining a project and upload-once evidence shared across reports. Proposed relationship/period separation supersedes a single business/project pair as the sole history-row key. Proposed ReportDocument joins shared evidence to reports. Overlap and corrected-document version rules remain pending.

## Participation overlap and evidence versions - 2026-12-01T22:49:00Z

Confirmed Daniel: prevent overlapping participation periods for a business/project pair; keep old supporting-document versions. Proposed report evidence references an exact immutable document version, not a moving latest-file pointer. Preserve easy data entry and enforce integrity in the future database. Date-boundary convention and final keys remain implementation details to evaluate.

## Business IDs and separate report measures - 2026-12-01T22:51:41Z

Confirmed Daniel: stable business IDs with nonunique display names; sales separate from donation/grant funding; paid/volunteer hours separate on one simple monthly form. Accounting recognition/currency policies remain pending. Keep each measure at business-month grain and avoid duplicate counting between individual logs and monthly totals. [Discussion](database/normalization-discussion.md).

## Monthly report population and lifecycle - 2026-12-01T22:54:01Z

Confirmed: paid-employee-only month-end headcount, late submissions with report/submission dates separate, incomplete drafts allowed with missing values distinct from zero and necessary fields required before approval. Deliver question batches directly in chat because the structured form is not visible to Daniel.

## Delegated database design resolutions - 2026-12-01T23:24:41Z

Daniel authorized a scrutinizer, decision-maker and ERD QA agent to resolve routine gaps and create assignment artifacts. Delegated engineering choices: allow employee/volunteer role overlap but classify each work session once; monthly hours use complete approved logs when available or an explicitly manual source, never both added together; participation uses inclusive start/exclusive end; exported employee references are immutable handoff snapshots. These are delegated model resolutions, not newly verified client legal facts.

Keep payroll execution external and proposed tax/noncash/expense/acknowledgment extensions deferred with a full PR13 crosswalk. Preserve legal recipient references without implying eligibility. Keep ownership/control, reporting framework/year/base currency, FX/recognition policies, restrictions and privacy/retention confirmations open. January–December remains provisional.

Reviewed assignment artifacts are available in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) and the [exact artifact commit](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/9fe648079de23e3d6348457f3ec690434d78c340/docs/database/submission-2026-12-01). This is a review candidate, not a merged database, deployed application or submitted assignment.

## 2026-12-01T23:44:24Z - database QA corrections under confirmed requirements

**Engineering interpretation, delegated by Daniel:** separate optional inquiry authentication from inquiry identity to remove a conditional account-to-person dependency while retaining guest inquiries. Preserve approved attribution and captured provenance rather than letting later parent edits silently rewrite history. Use native composite foreign keys for project/business pillar membership, including deletion protection. Do not add a payroll execution engine. These candidate changes are in PR 16, commit `ceacc14d338d7878b7b60aa715ddec88ce20597c`, pending team adoption. The five-round report records their evidence and scope: [report](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/ceacc14d338d7878b7b60aa715ddec88ce20597c/docs/database/submission-2026-12-01/deliverables/QA-REPORT.md).

**Verified limits:** local PostgreSQL 16.15 tests do not establish compatibility with the separately reported RDS 18.3 or production application authorization. Keep those release gates open. Existing client accounting and legal assumptions remain unconfirmed; the QA loop does not supersede them.

## 2026-12-02T00:02:58Z - human review confirmed; grading scope clarified

Daniel confirms human review of all AI-produced work. Record that statement in the disclosure while keeping unverified manual testing, app integration and client approval separate. Assignment-source review found no requirement drift; the public brief provides no official point weights. The 94/100 revised Excel/PDF estimate is an independent automated advisor assessment, not an earned instructor grade. Improve specific dependency reasoning instead of expanding schema scope. [Grading and evidence](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/review/assignment-grader-review.md); [remaining course steps](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/deliverables/SUBMISSION-READINESS.md).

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


## 2026-12-02T07:17:35Z - Daniel - AWS access scope and readiness limits

Confirmed request: inspect the existing AWS environment with the installed AWS plugin before later implementation, and explain permissions needed for full deployment. Verified identity is the project Intex-AppDeployer assumed role, not merely Daniel's source IAM user. The plugin already authenticates; service authorization remains limited.

Assistant proposal: separate inspection, release operation, infrastructure maintenance, pipeline service and application runtime permissions. Preserve MFA and narrow PassRole; PostgreSQL grants remain independent. A supplemental inspection JSON is documented for review, not installed or an approved infrastructure change. [Evidence, policy draft and capability checklist](handoffs/2026-12-02-aws-permissions-and-readiness.md). Existing architecture/course requirements are unchanged; no environment-wide readiness or successful release is asserted.


## 2026-12-02T07:39:23Z - Daniel - build locally and deploy from GitHub

Origin: Daniel asks how an overnight agent can make progress under restricted AWS access and requests memory. Confirmed target remains AWS hosting. [Working approach](handoffs/2026-12-02-overnight-development-plan.md): GitHub is the continuing source/review system, not a temporary runtime or database; deploy an identified tested release after cloud access and verification gates are satisfied.

Assistant proposal, not an approved overnight commitment: use local real PostgreSQL for complete flows, establish canonical shared schema first, prioritize durable inquiry/staff workflow then CMS, preserve review/merge boundaries and record local-versus-AWS evidence separately. Current task launches no agent/build, migration or deployment. Explicit memory request fulfilled; historical permission evidence must be rechecked later.


## 2026-12-02T18:07:29Z - Daniel - distinguish plugin routing from IAM

Verified result: reconnecting Core's existing Primary OAuth connection selected the INTEX role; adding another connected account had not changed the identity used by this chat. Seth's scoped grants now support tested release and maintenance actions in simulation. Intentional production DB deletion and role-trust editing denials remain. Data Analytics tool-registration errors are separate from AWS permissions.

Assistant proposal: no blanket administrator grant. A validated, unapplied one-action supplement is documented only for editing the existing CodePipeline definition. Resolve DNS ownership and SQL privileges separately. No new infrastructure or app scope is approved. [Access handoff](handoffs/2026-12-02-aws-core-reconnection-and-access.md).


## 2026-12-02T18:21:21Z - Daniel - publish existing GitHub source to AWS

Confirmed direction: publish from the repository to the existing AWS live site. Verified result: AWS Core created a release version and updated intex-web using a successfully built GitHub artifact, preserving a newer concurrent teammate change. This authorizes the publication performed, not broad schema/IAM redesign or a new feature scope.

Record exact source/version, HTTP/readiness checks and rollback separately from repository state. Documentation-only release receipt uses [skip ci] to avoid a redundant auto-deploy; the source artifact already passed its normal workflow. [Receipt](handoffs/2026-12-02-live-aws-publication.md).

## 2026-12-02T18:25:55Z - Ivy - staff authentication approach

Assistant proposal, not approved: server-side sessions (HttpOnly cookie, token stored hashed) rather than client-only login, scrypt password hashes, no public sign-up, Admin-only account and role management enforced on the server, seed credentials supplied by env at run time. Schema needs Daniel's review against the canonical ERD before any migration.


## 2026-12-02T19:32:49Z - Daniel - database access distinction

Verified through AWS Core as Intex-AppDeployer in account 754947719325, us-west-1: intex-db already exists and is available. Its master user is intex_admin, with an active RDS-managed secret. Live GetSecretValue against that exact master secret returned AccessDeniedException because no identity-based policy allows the action. No secret value was returned. The existing secrets grant covers intex/*, while the master secret name begins rds!db-.

Live policy inspection and exact-resource IAM simulations allow ModifyDBInstance on intex-db, CreateDBInstance within intex-restore-test-*, and Create/ModifyDBParameterGroup within intex-*. These are authorization checks, not executed infrastructure changes; additional creation dependencies still apply. The current default.postgres18 parameter group is in-sync.

Daniel reported password authentication failed for daniel_migrator against intex. The intended development database is intex_daniel_dev; switching databases alone does not change the role password. SQL CREATE DATABASE/schema/table and data import/update privileges require a working SQL login and must be checked in PostgreSQL. AWS management permissions are not proof of SQL privileges. No SQL migration, data write, password reset, IAM change or deployment occurred in this check.

Next: restore a working scoped migration login through the existing administrator, verify its actual grants from VPC CloudShell, reconcile the canonical schema, and apply/test reviewed migrations and synthetic data in development before production. An authorized admin-secret access grant is an alternative, not a change performed here. Do not recreate the working server to solve a forgotten SQL password.

## Team CRUD release path — 2026-12-02T23:10:00Z

**Confirmed Seth direction.** Teammates add feature-specific CRUD in the shared GitHub repository. Beanstalk performs parameterized SQL over its existing private RDS connection as `intex_app`. Schema and grant revisions are applied separately by the database owner. **Implementation submitted for review.** Publish the owner’s operational migration sources and catalog with a server transaction interface, shared staff role/CSRF checks, and disposable PostgreSQL 18 PR checks. The owner retains existing data, runtime grants and AWS settings. [Contributor guide](backend/aws-intex-db-integration.md).
## Work With Us intake cutover — 2026-12-02

**Confirmed direction.** Use the existing form, staff inbox, roles and normalized inquiry tables for the first real CRUD slice. The initial live update is workflow status, and archive preserves the submission and records the actor. Keep the other demo features separate and require HTTPS for all live inquiry data. [Release handoff](handoffs/2026-12-02-work-with-us-crud.md).



## Inquiry staff follow-up — 2026-12-03

**Implementation choice for review.** Extend the initial Work With Us status workflow with active Admin and Editor ownership, append-only dated notes and inquiry-specific contact links. Reuse the disabled domain identity for staff attribution, preserving existing staff permissions and the visitor’s original answers. Keep contact retirement reversible for administrators. Record a manual reply explicitly, independently of notes and workflow status. [Implementation and verification](handoffs/2026-12-02-work-with-us-crud.md#staff-follow-up)

## 2026-12-03T02:22:17Z — Drew — field connection implementation boundary

**Confirmed request:** Drew authorizes setting up the field connection and reports no known teammate building its submission/photo API. **Implemented local choice:** reuse the existing staff router, pool, schema and grants; begin with text-only visit delivery and private independent review. The server stays disabled until the owner supplies an explicit one-to-one staff/domain-account map and enables the test configuration. This mapping is an implementation proposal requiring owner verification before enablement, not a new approved identity schema or a claim of deployed support. Keep other capture types/media blocked until their contracts are mapped; preserve the original complete acceptance checklist. [Details](handoffs/2026-12-02-drew-field-database-connection.md).


## 2026-12-03T02:43:36Z — Drew — publish initial field connection

**Confirmed decision:** Drew authorizes publishing the task branch through PR checks to main. This supersedes the earlier local-only/publication pause for the field connection. Main's existing automatic deployment is expected; retain default-off feature configuration and do not infer permission to enable mappings, change database permissions, or publish field data.


## Field training access

**Confirmed request, December 2.** Dan authorized setting up recorder and reviewer access and documenting how to recover it. The course app uses an explicit Admin selection and a separate synthetic project. Staff use the existing login and password reset workflow. The public guide contains no reusable credentials. Real staff-to-project mappings still require operator review.

**Receipt display, 2026-12-03.** The field card and send control use the same stored receipt and saved capture comparison. A changed capture requires a separate delivery. Staff decisions remain in Field review.

## 2026-12-03T02:49:34Z — Field publication verified

**Verified result:** Drew's authorized publication completed through [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26), main `73561fb` and successful AWS code rollout. This supersedes the field task's prior local-only publication state. It does not approve or claim verified account mapping, field enablement, public data release or full field acceptance. [Release evidence](handoffs/2026-12-02-drew-field-database-connection.md).

## 2026-12-03T03:28:59Z - Daniel - publish HTTPS for staff sign-in

**Confirmed decision.** Daniel authorized publishing the course DNS validation record and enabling HTTPS for the live staff site. The deployment readiness check now uses the public HTTPS hostname. The DNS validation record stays in place for certificate renewal. [HTTPS and live sign-in evidence](handoffs/2026-12-02-aws-vertical-slice-validation.md#live-https-and-admin-sign-in).

## Staff queue counts and account navigation

**Implementation choice for review, December 2.** Use the same active inquiry rows, status and reply-deadline rules for queue links and counts. Show no estimated field count until that source is connected. Keep the existing direct sign-in destination and give My account its own settings view. CRM04 still needs team confirmation of the business calendar.

## 2026-12-03T03:39:21Z - Staff login destination

**Confirmed decision.** Daniel requested direct entry to the staff dashboard when the server recognizes the employee session. New logins through the public staff link use the same destination. Opening a protected bookmark while signed out presents the employee form there so the bookmark still works after sign-in.

## December 2, 2026 - Staff MFA release method

Daniel requested investigation and implementation. The course requires MFA for Admin, Editor and Viewer. Codex recommends Cognito Essentials with a staff password and authenticator code, building on Seth's PR 18. The shared allowance can cover staff user-pool fees and codes work offline. User-verified passkeys remain a future option. Production activation awaits staging enrollment and recovery evidence. [Decision details and cost assumptions](backend/staff-cognito-mfa.md)

## 2026-12-03T04:46:00Z — Website editor publication boundary

**Implementation choice for review.** The [hosted editor](handoffs/2026-12-03-hosted-page-publishing.md) uses immutable page revisions, an explicit publication event and the existing safe public view. Unverified photos require an editor's choice of approved replacements. Source-linked pages require the source-aware workflow. This keeps public readback independent of the staff canvas and preserves private revisions across reloads.

## 2026-12-03 — Website media grants

**Implementation choice for review.** Use the existing personal media consent grant for final, audited withdrawal by an Admin. The [scope and tests](handoffs/2026-12-03-media-consent.md) exclude field-linked grants, the operator-managed library and any inference about licensed or previously supplied photos. The public eligibility check must still apply when an old revision is restored.

**Follow-up for review.** Apply the hosted editor’s existing linked-history restriction to duplication. Saving a copy from a stored source requires a current, unlinked source revision. See [the combined check](handoffs/2026-12-03-media-consent.md#linked-page-copies).

### 2026-12-03T05:21:29Z · Field receipts after recovery

**Implementation decision for Daniel’s QA request.** Local queue membership changes on restore. Match a saved receipt against the record, operation and exact capture to distinguish a delivered copy from a new draft. Keep changed data eligible for a separate revision. [Recovery procedure](handoffs/field-training-access.md#recover-a-delivered-visit).

## December 3 hosted release scope

**Confirmed decision.** Dan authorized the five reviewed changes and the fixes found during QA. The [release record](handoffs/2026-12-03-five-round-hosted-qa.md#release-history-and-rollback) supersedes the review-only status of the editor, consent, staff, inquiry and field changes. The editor release included consent and the linked-copy fix together so duplicating a page cannot detach protected media history. Restoring an unchanged field capture preserves its receipt. A new inquiry keeps a separate conversation even when one eligible public contact matches.

**Verification boundary.** The [five rounds](handoffs/2026-12-03-five-round-hosted-qa.md#run-the-five-checks-again) used independent hosted readbacks and isolated SQL fixtures. The empty live grant list leaves real withdrawal untested. A browser receipt alone cannot establish the number of people stored in the hosted database. No requirement or infrastructure change was made.

## December 3 deployment continuity

**Implementation choice for review.** Use [one temporary additional instance](backend/rolling-releases.md) for each deployment batch on the existing load-balanced course environment. This keeps a healthy target available while the new application starts, with temporary compute cost and no permanent increase to the scaling limits. Have the default process check database readiness before routing traffic. Record failures during deployment even if the final health checks pass. This supersedes the earlier instruction to leave the health path at the site root.

**Release trigger.** Skip the automatic main push workflow for [documentation and standalone monitor changes](backend/rolling-releases.md#when-a-push-runs-the-release-workflow) that cannot affect the packaged application. Keep the normal checks on PRs, explicit manual runs and releases containing application changes. This reduces unnecessary restarts while the rollout policy remains pending.

## December 3 monitored release outcome

**Verified result.** The [hosted trial](handoffs/2026-12-03-consent-practice.md#hosted-result) completed the one-time course exercise. Keep its synthetic withdrawal history. The text-only check leaves storage, cache and real-media acceptance open. The [monitored rollout](handoffs/2026-12-03-monitored-consent-release.md) confirmed the need for overlapping capacity. The main push filter is merged. The additional batch remains proposed pending the [operator handoff](backend/rolling-releases.md#unblock-the-rolling-policy). The direct target group path needs a separate check after replacement.

## December 3 confirmed release checks

**Verified result.** The [monitored rollout](handoffs/2026-12-03-rolling-release-qa.md#release-availability) confirmed the bounded recovery check on the expected version. Five Red observations with successful HTTP probes preceded two Green rounds. Keep the HTTP, browser and AWS results separate in future handoffs. An HTTP response alone missed the earlier mixed-version script failure. The [website response](handoffs/2026-12-03-rolling-release-qa.md#browser-and-staff-checks) now supports compression without changing the public document or field assets.

## December 3 inquiry navigation and queue context

**Implementation choice for review.** Open both privacy links on the inquiry page in a separate tab with a visible explanation. This keeps unfinished text in the original form without storing contact information elsewhere. Clearing staff filters removes the search criteria and keeps the current active or archived queue. Preserve filters when returning from an inquiry detail. [Findings, checks and limitations](handoffs/2026-12-03-inquiry-interface-qa.md)

## December 3 Our work navigation

**Implementation choice for review.** Keep keyboard focus inside **Our work** while the panel covers the page. Provide a visible Close control and Escape. Closing returns focus to the opener or visible menu button and restores document scrolling. Choosing a destination moves focus to its main heading. These are separate paths because returning focus to the previous menu after navigation would hide the location change from a keyboard user. [Reproduction and acceptance checks](handoffs/2026-12-03-our-work-navigation-qa.md)

## December 3 checking version changes during rotation

**Verified result.** During the [inquiry release](handoffs/2026-12-03-inquiry-interface-qa.md#hosted-verification-on-ae09467), a check that required the new privacy behavior still received an older page while the previous instance drained. During rotation, check that each served version works. After the update completes, compare the decoded document with the approved package and require the new behavior. Report both results so a passing availability sample cannot conceal a stale version.

## December 3 fresh connections during releases

**Implementation choice for review.** Record failed connection attempts separately from HTTP responses. Keep browser and HTTP observations separate, with UTC timestamps, because a previously opened connection can stay usable while a new one fails. A later healthy sample cannot erase an earlier failure. [Incident timeline and limits](handoffs/2026-12-03-fresh-connection-monitoring.md)

## December 3 keyboard focus in an overlaid panel

**Implementation choice for review.** Keep the page header offset for ordinary content. Reset the top scroll margin only on the links inside the Our work dialog, which already covers the header. Check the visible action label as well as the focused element. A link could receive focus with its label still clipped by 16 pixels in landscape. [Measurements and regression](handoffs/2026-12-03-our-work-navigation-qa.md#landscape-keyboard-regression)

## December 3 landscape release verification

**Verified result.** [Release 76659a7](handoffs/2026-12-03-our-work-navigation-qa.md#hosted-verification-on-76659a7) confirmed that the scoped scroll margin kept focused labels visible in both keyboard directions. Record browser observations by served version during rotation. The 40 earlier-version rounds reproduced the existing defect and all 29 corrected-version rounds cleared it. Keep those checks separate from HTTP availability and the earlier connection incident.

## December 3 staff workflow priority

**Confirmed direction from Daniel.** Prioritize staff tasks and preserve Ivy’s public site design. Verify the homepage at phone and desktop sizes when a change touches a shared layout. Keep public content and presentation changes limited to the issue being addressed. The [workflow release](handoffs/2026-12-03-workflow-and-speed.md#hosted-verification-on-7c2d464) and [staff overview](handoffs/2026-12-03-admin-mobile.md) separate the public cleanup from admin-only work.

## December 3 interrupted delivery

Daniel requested dependable vertical workflows and fewer staff clicks. A missing reply is an unknown outcome. Preserve each pending operation until its own status can be confirmed. A later change cannot silently replace that payload. A definitive invalid-visit response can be corrected at the original destination. [Test evidence](handoffs/2026-12-03-inquiry-and-field-recovery.md) covers both paths. Device-only records, field review and public approval are separate steps.

## December 3 — Drew resumed field completion and requested three independent QA rounds

**Confirmed decision — Drew:** resume the paused low-bandwidth field app, follow existing requirements strictly, finish admin/database integration, test adversarially/fix failures and run three independent QA rounds. Supersedes the earlier pause, not owner/device/acceptance gates. **Verified local result:** all three AI rounds completed with reproducible vault/queue/recovery/filter/MFA/backup/logout fixes, separately exercised by parent database/native-browser tests. [Current handoff](handoffs/2026-12-03-drew-field-three-round-qa.md), [audit](verification/2026-12-03-field/independent-review.json), [acceptance](backend/field-acceptance.md). Existing trusted Cognito MFA may satisfy field MFA; password mode retains the seal-key-backed fallback. No production activation, owner migration or physical acceptance is inferred from these results.

## December 3 — Drew authorized field release integration

**Confirmed decision — Drew:** merge the reviewed field app into the AWS database/admin release. Supersedes the unanswered proceed/owner-availability question; authenticated owner access is still required, and physical/manual/independent-human gates are not waived. Follow the existing separate owner migration/snapshot path and current PR/deployment rules. **Verified starting state:** PR28 mergeable/all four CI jobs pass; public existing DB readiness healthy; owner console sign-in required. [Release/access handoff](handoffs/2026-12-03-drew-field-live-integration.md). No live state change is inferred from authorization or a readiness probe.

## December 3 — Retain the verified AWS field-release target

**Verified result / existing target retained:** after Drew completed sign-in, the visible account ends in2406; it is not project account754947719325 pinned by the release workflow and owner guide. Keep `intex-db`/`intex` in us-west-1 as the target. Do not infer approval to migrate to the other account or create replacement resources. The standard role-switch form is prepared with the project account only; an approved owner role or direct project login is still needed. [Access handoff](handoffs/2026-12-03-drew-field-live-integration.md#sign-in-follow-up--december-3-165522-utc). No live/source release change.

## December 3 — Field launch handed off while AWS work stays paused

**Confirmed decision — Drew:** use Daniel’s CloudShell; explicitly approve the described environment restart, then pause AWS work and request a ZIP for a teammate to launch. **Verified result:** correct project account reached, but credential retrieval returned500 and restart was denied for `cloudshell:StopEnvironment`; no restart or migration completed. This supersedes the account-mismatch blocker, not the separate owner migration controls. Package the exact existing source, shared dependencies, evidence and operator instructions; reconcile newer main/PR28 conflicts before release. [Transfer guide](handoffs/2026-12-03-drew-field-teammate-transfer.md), [access receipt](handoffs/2026-12-03-drew-field-live-integration.md#daniels-cloudshell-follow-up). No AWS actions resumed by packaging.

# December 3 AI privacy and activation

**Confirmed direction from Drew:** integrate OpenRouter into the existing AWS staff application with backend credentials, human review, source-linked donor figures, logged overrides and manual fallback. **Implementation choice for review:** transmit fixed selections and boolean inquiry signals only; keep raw personal text and field stories inside the app. This limits reply specificity and classification accuracy. Default automatic intake triage off until competing models, expected labels, privacy terms and budget are reviewed. The [handoff](handoffs/2026-12-03-ai-live-integration.md) records the 21/30 synthetic result and the remaining production gate; it does not approve a model or claim the $5 target is guaranteed.

# December 3 AI testing credential scope

**Confirmed decision from Drew:** permit the existing local OpenRouter key to be stored in Daniel's AWS app for staff-triggered testing, including account access and charges. Keep automatic triage off. This does not settle SR&C production account ownership, model acceptance, privacy terms or the competing-model evaluation. [Release and remaining setup](handoffs/2026-12-03-ai-live-integration.md#merged-release-and-approved-testing-key). The successful deployment contains no key or IAM change.

## AI setup permission boundary

**Verified AWS finding; owner action pending:** the project deployment role can submit an environment update but CloudFormation denied `UpdateStack` on the existing Beanstalk stack. Retain the approved testing settings and automatic-triage-off flag; do not broaden IAM access without explicit confirmation. The [handoff](handoffs/2026-12-03-ai-live-integration.md#testing-setup-returned-aws-configuration-deployment-denied) provides the exact observed stack and a one-action policy proposal. A different-account Switch back option is not authorization to operate there. No production model approval is inferred from successful manual workflow checks.

## AI retry authorization finding

**Verified result / proposal distinguished:** reapplying the approved four AI settings passed the former CloudFormation action denial but failed with generic S3 Access Denied. Ask Seth to identify the actual template object and effective principal, then scope the fix; `s3:GetObject` is a troubleshooting candidate, not a confirmed complete permission list. Preserve `AI_AUTO_TRIAGE=false`. [Evidence and guidance](handoffs/2026-12-03-ai-live-integration.md#retry-reached-an-s3-denial). No broad IAM grant is approved by this finding.

## December 3 canvas tools and responsive editing

**Confirmed direction from Daniel.** Refine the staff editor using [Claude Design's direct editing and contextual toolbar](https://support.claude.com/en/articles/14604416-get-started-with-claude-design) and [Framer's canvas controls](https://www.framer.com/help/articles/how-to-use-the-canvas/) as interaction references. Preserve Ivy’s public design. **Implementation choice.** Zoom scales the preview without rewriting device dimensions. Focus mode hides surrounding panels without dropping the selection. Page settings, consent review, publication and version recovery retain their existing contracts. This builds on [direct motion](ai-work-log.md#2026-12-03t195634z-daniel-direct-motion).

## December 3 partnership follow-up proposal

**Daniel/team idea.** Invite people who submit inquiries to add partnership details. **Assistant proposal for CRM03 and CRM04.** Send a fixed acknowledgment through Amazon SES with a private, optional form selected by inquiry type. Store answers on the same inquiry and keep AI drafts under staff review. The provider choice and mailbox connection await confirmation. See the [draft email and form questions](handoffs/2026-12-03-inquiry-email-plan.md).

## December 3 inquiry email implementation

**Daniel/team decision.** Build the confirmation and optional follow-up for all website inquiries, with a two-second send target and an editable suggestion of who the sender represents. This advances the [earlier proposal](#december-3-partnership-follow-up-proposal).

**Implementation choices for review.** Keep a single form and the original inquiry together. Start SES delivery after the database commit so the response never waits for AI. Use fixed, topic-specific wording and a seven-day invitation. Staff still review generated replies. [Local results and remaining launch decisions](handoffs/2026-12-03-inquiry-email-plan.md#local-implementation) include the unverified delivery target and sender setup. No production change was approved here.

## December 3 editor save and publication checks

**Confirmed direction from Daniel, CMS01.** Staff need assurance that edits survive reload and reach the actual website only when published. Preserve Ivy’s public design and the existing review rules.

**Implementation decision.** Check the saved page or shared settings after PostgreSQL commits, then separately verify publication through the same public read used by visitors. Match the document and version rather than trusting the response status. Never replay an uncertain write. A missing public confirmation permits a read-only check. If both the publish response and the private recovery read fail, reload before publishing again because the browser may hold an older revision. [Staff instructions](../prototype/EDITOR-GUIDE.md#verify-a-save-or-publication).

## December 3 published header links

Use the same published destination check for the header button and its menu entry. Keep the saved link in website settings so it can reappear when the destination is published again. In the editor, let the header scroll out of the way of selection handles. Preview keeps the visitor layout. [Verification](ai-work-log.md#2026-12-03t214140z-daniel-editor-header).

## December 3 staff email handoff

**Daniel/team request and implementation choices.** Daniel asked to begin integrating Drew’s handoff. Reuse the existing email queue and approved AI record. Keep Drew’s AI contract unchanged. Only a deliberate send of an approved version can become a staff reply, and the reminder stays active until provider acceptance. Admin sends donor updates to one eligible subscriber at a time. [Verification and remaining activation work](handoffs/2026-12-03-inquiry-email-plan.md#drews-handoff-and-reviewed-sends).

## December 3 uploaded logo sizing

Size only images within the editor's header logo slot. Preserve the original aspect ratio, cap width on phones and leave the built-in brand symbol alone. Test the actual image bounds within the header after loading a published response. A successful image download alone missed the regression. [Work log](ai-work-log.md#2026-12-03t221425z-daniel-editor-logo-fit).

## December 3, 2026 - Authenticator installation

**Daniel/team decision.** Offer a scannable [Google Authenticator download](backend/staff-cognito-mfa.md#first-time-installation) for each store. Keep the direct links for people already on their phones. Use the camera for installation and the app for account pairing. This changes the guide only.

## December 3, 2026 - Device-aware authenticator installation

**Confirmed decision from Daniel.** Simplify the [first design](#december-3-2026---authenticator-installation). Show only the selected store code on computers. Suggest the matching direct store link on phones and tablets, with a manual choice when using a different device. Browser detection guides the interface only. Private enrollment stays separate.

## December 3, 2026 - Pairing QR first

**Confirmed decision from Daniel.** Show the account QR immediately during enrollment on every device. This supersedes the key-first mobile layout. The setup key remains available. Keep [device-aware installation](#december-3-2026---device-aware-authenticator-installation) behind **Don’t have an authenticator app?** and show only one QR at a time.

## December 3, 2026 - Keep authenticator codes in view

**Implementation decision.** Preserve [pairing first](#december-3-2026---pairing-qr-first). On the login page let the logo scroll and show the cookie notice below the card. Keep both cookie choices, saved preferences and other public pages unchanged. Reveal an off-screen code or store link without taking keyboard focus. See the [first-visit evidence](handoffs/2026-12-03-authenticator-store-release.md#first-visit-retest).

## December 3 tailored partnership questions

**Daniel/team request.** Improve the confirmation and ask for details specific to each prospective partner. Daniel confirmed receiving the earlier samples.

**Assistant implementation for review.** Keep a single invitation, let the sender correct the suggested role and reuse the original affiliation, then ask optional questions from a [shared list](../prototype/src/data/partnershipFields.ts). The chosen topic takes priority for volunteering, giving and funding. The sender controls the answers. Preserve the label alongside each answer so later wording changes leave earlier submissions readable. This updates the original form proposal. See the [handoff and verification](handoffs/2026-12-03-inquiry-email-plan.md#tailored-partnership-form). Production wording and deployment remain pending.

## December 3 single-picture publication

**Implementation decision.** Let staff publish one saved logo or menu photo independently of other settings. The server reads the saved image and applies it to the public version in one transaction. When that version differs from the private draft, keep the draft as the newest revision. Removing the last override restores template defaults if all other public settings match. Confirm both the committed draft and the visitor result. [CMS01 evidence and limits](ai-work-log.md#2026-12-03t225800z-daniel-editor-picture-publication).

## December 3 no-reply confirmations

**Confirmed direction from Daniel.** Release the site with required email collection. Use a service-managed no-reply sender and exclude the organization’s Gmail account. This supersedes earlier monitored-reply copy. Use the private form for details. Staff alerts are optional when no suitable address is available. [Release controls](handoffs/2026-12-03-inquiry-email-plan.md#no-reply-release).

## Website photo approval and personal releases

December 3, 2026 · Daniel · CONS01. Daniel confirmed the SR&C origin of Ivy’s 11 imports and requested database monitoring. Track reported website approval separately from personal and guardian grants. Keep the owner import private, preserve public license credits and isolate fictional examples from publication. [Evidence and implementation](handoffs/2026-12-03-website-photo-register.md).

## December 3 INTEX connection and photo migration order

Daniel authorized reconnecting the INTEX-specific AWS Core link while leaving Primary unchanged. Verify the effective identity before each operation. Keep deployment access separate from database ownership. The unpublished photo register follows the merged ticker migration as 105. [Checks and owner handoff](handoffs/2026-12-03-website-photo-register.md#december-3-follow-up-on-aws-access-and-migration-order).

Daniel requested a retry and a private handoff to Seth if the installer still requires an owner. Keep the existing caller check and transfer the verified batch separately from the public PR. [Retry evidence](handoffs/2026-12-03-website-photo-register.md#owner-retry-and-transfer).

## December 3 photo register follows inquiry migrations

**Confirmed by Seth.** After PR 90 merged, keep its 105 and 106 files and append the unchanged photo migration as 107. This supersedes the earlier proposed photo slot. Verify the production ledger before a separate owner application. [Current owner rollout](handoffs/2026-12-03-website-photo-register.md#owner-rollout).

## December 3 sender domain authorization

**Confirmed decision.** Daniel explicitly authorized the website subdomain for SES verification, its signing records and the no-reply sender. Keep the organization’s Gmail account out of this workflow. [DNS and sender verification](handoffs/2026-12-03-inquiry-email-plan.md#dns-and-sender-verification) records the implementation and links it to the remaining activation steps.

## December 3 inquiry delivery monitoring

**Confirmed decision.** Daniel authorized the transactional SES production request and agreed to monitor bounces and complaints at his designated inbox. Keep the alert destination separate from the public sender. Send only requested messages and respect withdrawals and suppression. [Production checks and rollback](handoffs/2026-12-03-inquiry-email-plan.md#production-email-activation).

## December 3 website editor photo selection

**Daniel's request, CMS01.** Keep photos stationary when selecting layers above them. The [local implementation](../prototype/EDITOR-GUIDE.md#select-group-and-copy) uses the existing drag threshold to distinguish selecting items from clicking a photo. A touch swipe scrolls until the editor chooses Box select.

## December 3 publishing the active page

**Daniel's request, CMS01.** Save and publish the current page easily, then refresh open copies of that page. Daniel approved releasing this with the photo-selection change to Elastic Beanstalk.

**Implementation choice.** Keep the existing database revision and public readback as the source of truth. The hosted client revalidates the active public route using its ETag. A shared navigation or media change can affect several routes. Rebuild application assets on code releases only. No separate CDN distribution or per-edit deployment is needed for this website. Conditional reads still reach the server. Offer a before-and-after comparison for eligible template photos and require confirmation before replacing them.

## December 3 inquiry confirmation and staff reply

**Confirmed decision from Daniel.** Automatically acknowledge receipt and invite optional details. Triage both forms and prepare one current reply for staff to check in Email. Require separate approval, preview and Send to the original address. New answers supersede a pending approval. Preserve the privacy boundary and leave unverified details for staff. See the [workflow and release plan](handoffs/2026-12-03-inquiry-email-plan.md#two-emails-for-an-inquiry).

## December 3 publish toolbar

**Implementation choice for CMS01.** Give the actions their own row on tablets and split view controls from editing and publishing on narrow phones. Measure the complete button bounds because a partly hidden action can still pass a click test.

## December 3 Field review feedback

**Implementation choice for FLD06.** Show a status near the refresh control while the queue loads and when it succeeds, is empty, or fails. Move focus to the selected entry heading after a successful read so staff can proceed through photos and review controls. Reopening the same revision keeps the unsaved reason. The original review, consent and publication gates still apply. [Verification and release status](ai-work-log.md#2026-12-04t012323z-daniel-field-review-feedback)

### December 3 Field review queue organization

**Daniel's request.** Keep Field review manageable as entries accumulate. **Implementation choice for FLD06.** Use labeled native selectors, a separate Open entry action and the server's existing newest-first cursor pages. The default scope follows the staff route. Browsing queue pages leaves the open review and unsaved text in place. Refresh goes to the newest page in the current scope. [Evidence](ai-work-log.md#2026-12-04t013612z-daniel-field-review-picker)

## December 3 reply recovery

**Implementation choice from live QA.** Keep the failed generation in history. Give staff a clearly labeled, editable local template if the provider exhausts its retries. Require verified answers and a separate Send. See [test and rollback](handoffs/2026-12-03-inquiry-email-plan.md#live-review-and-recovery).

## December 3 university inquiry check

**Verified source change.** Main commits `194ed30` and `044bffc` label the university proposals as ideas for discussion. Test the current labels, discussion-only disclaimer, five distinct proposal titles, filters and university inquiry handoff. Keep the team’s public copy unchanged.

## December 3 confirmation timing

**Implementation choice.** Keep the two-second capture assertion and all mail checks. The final mail read experiment left little timing margin. Move the transaction-local PostgreSQL optimization to the intake source-page check. Keep provider acceptance and inbox time separate in [release evidence](handoffs/2026-12-03-inquiry-email-plan.md#receipt-timing-check).

## December 3 field reliability and public evidence

**Original client requirements.** The supplied project brief and the [authoritative PRD](INTEX_Team_1-06_PRD.html#requirements) require durable offline capture, resumed photo delivery, retained conflicts, independent review, dated public results and withdrawable consent.

**Implementation for review.** Keep a late GPS or image result attached to its original editor. Interrupting online sign-out after the queue has paused still locks the local view. Idle delivery checks stop before network authentication when there is no pending work, and background delivery honors the saved account preference. A portable backup is checked against its original secret before the local profile or records are installed. Staff clear a separate public photo description. The current observation date and latest included reporting month accompany their corresponding public measures. A missing measurement gets an empty state. Historical figures retain their existing values and historical labels. [QA and release limits](handoffs/2026-12-03-daniel-field-requirements-qa.md).

## December 3 direct Field review selection

**Confirmed decision from Daniel, FLD06.** Selecting an entry opens it immediately. This supersedes the [separate Open entry action](#december-3-field-review-queue-organization) and the [focus change on every selection](#december-3-field-review-feedback). **Implementation choice.** Show the first result automatically, keep focus on the picker for keyboard browsing, and offer Previous and Next within the page. Keep unfinished text in memory by revision while this workspace stays mounted. Review decisions and public release still require explicit actions. [Evidence](ai-work-log.md#2026-12-04t021854z-daniel-direct-field-review) · Daniel approved [deployment after preview](ai-work-log.md#2026-12-04t023900z-daniel-field-review-release).

## December 3, 2026 — Report-driven impact

**Daniel request, PUB03/PUB04.** Back the map and current results with released field reports. **Implementation choice for review.** Keep six November facts dated in PostgreSQL. Count each service observation once, including repeat help, and use the latest reported month per business for employment. Use labeled examples only until the first public province release. Keep fictional rows out of operational reports and review history. See the [release handoff](handoffs/2026-12-03-report-impact.md).

## December 3, 2026 — Accountability layout

**Confirmed by Daniel.** Restore [Ivy’s December 2 design](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/4fd5ed278d49e036259567c7fae3c1ebd8ea1a36). This supersedes the map-first layout of `cdb7edb` and retains the report calculations. **Implementation choice.** The [connected dashboard](handoffs/2026-12-03-report-impact.md#accountability-layout) filters by available program and report type. Fictional project statuses stay out of public results.

## December 3, 2026 — Current RDS release

**Daniel confirmed** deployment against existing RDS. This supersedes migration 107 as a prerequisite for report-driven impact. **Implementation choice.** Use a versioned PostgreSQL policy for verified editorial facts. Keep reviewed services, monthly employees, dated historical evidence and ledger amounts separate. [Field sources and rollout](handoffs/2026-12-03-report-impact.md#current-rds-release).

## December 3 — Field release authorization

**Confirmed decision.** Daniel authorized deploying the tested Field fixes with Settings and immediate review selection retained. [Release evidence](handoffs/2026-12-03-daniel-field-requirements-qa.md#production-verification-on-december-4-utc) supersedes the draft hold. Physical Android acceptance remains open.

## December 4 UTC — Field project list freshness

**Assistant implementation.** Reuse the verified project list at unlock and refresh it after reconnect or on request. Keep pillar choices tied to the selected record per the [entry contract](INTEX_Team_1-06_PRD.html#requirements). Never create synthetic live choices to fill a dropdown.

**Confirmed decision, December 4 UTC.** Daniel authorized deployment of the Field project list refresh. This supersedes the local-only release state. The release preserves existing assignments. See [release status](status.md#december-4-utc--field-dropdown-release).

## December 4 UTC — Startup profiles and public placement

Daniel requested independent controls for a startup’s stage and operating status. Ivy supplied the public design and content in [PR 112](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/112). The [integrated handoff](handoffs/2026-12-03-sr-c-startups.md) records the implementation choices. Preserve the Businesses explanation and link to one managed listing. Use paired private and public revisions with the existing photo checks and no database migration. Keep unknown counts distinct from zero and retain history on deletion.

## December 3 — Staff inquiry workflow

**Confirmed decision from Seth.** Expand Original submission first. Show Replied and the first recorded date in the inbox and refresh the open detail automatically. The first recorded staff reply advances New to Contacted. A note claims an unassigned open inquiry for its author and advances New to Contacted. Editors can view and edit unassigned inquiries and inquiries assigned to themselves. This supersedes the earlier unassigned-only interpretation. [Implementation and verification](handoffs/2026-12-03-inquiry-forms-workflow.md).

**Confirmed release authorization, December 4 UTC.** Seth authorized merging PR #113 and verifying the AWS deployment and live inquiry views. The [release receipt](handoffs/2026-12-03-inquiry-forms-workflow.md#december-4-utc--verified-aws-release) supersedes the earlier review-only status.

## December 4 UTC — Startups page layout

**Daniel/team refinement for PUB02.** Daniel requested a cleaner public page. Build on [Ivy’s design](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114) with a general business class photo in the introduction. Only photos assigned in the startup manager illustrate a specific project. Read pilot numbers from the saved status so reordering never mislabels a project. Keep the potential partnership visibly unconfirmed. The [existing publication rules](#december-4-utc--startup-profiles-and-public-placement) still apply.

## December 4 UTC — Restore the Startups layout

**Confirmed correction from Daniel for PUB02.** This supersedes the [photo-led layout](#december-4-utc--startups-page-layout). Use [Ivy’s PR 114](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114) as the visual baseline. Keep her copy, page order, numbered blue pilot cards, updates, arches and closing link. Refine spacing, readable text and phone fit. Staff can still assign project photos and move listings. See [verification](ai-work-log.md#2026-12-04t045046z-daniel-startups-restoration).

## December 4 UTC — Safe Field updates

**Daniel request.** Update the web and installed Field apps automatically while preserving records. **Assistant implementation.** Separate activation of the verified offline files from reloading the screen. A busy editor, sign-in, recovery or review stays open. The next safe Records screen uses the new version. Preserve the encrypted database and queue identities. Keep archived, training and unmapped projects out of operational choices. Show aggregate diagnostics only to an authorized Admin on manual refresh.

### Typed Field names

**Daniel/team idea.** Daniel suggested typing the project name and choosing Education, Basic human needs or Job creation. **Assistant implementation.** Keep the original dropdown and add a named project or business path. Create a missing active project or business on authenticated sync only. The UI discloses shared creation. Keep existing identities distinct and reject uncertain matches. No public release or assumed business metrics.


## December 3 — Staff form save hierarchy

**Confirmed decision, Daniel; CRM01/CRM02/CRM04.** Use one blue Save changes button at the bottom of the inquiry form. Save all pending fields together and use red outlined destructive actions across related staff screens. Keep archive confirmation, separate AI approval/sending, ownership rules and audit history. **Implementation choice.** Extend PATCH additively with a `changes` object, a whole-form idempotency receipt and atomic rollback. Explicit owner/status choices win over implicit note claiming. No schema migration. [Evidence and release limits](handoffs/2026-12-03-staff-form-save.md).
## December 3 Field review inbox

**Confirmed decision from Daniel, FLD06.** Replace the Pending only / All entries filter with Pending, Approved, Needs correction and Published. Keep [immediate selection](#december-3-direct-field-review-selection). After a confirmed decision show the entry number and destination, reload the filtered queue and open the next entry. **Implementation choice.** Keep the required reason, independent review, consent verification and separate Admin release. Published follows the live release even when another version is under review. See [verification](ai-work-log.md#2026-12-04t043300z-daniel-field-inbox).

## December 3 Field release controls

**Confirmed clarification.** Daniel meant the release button overlapped the text box. Preserve its wording and place actions below the inputs. **Implementation choice.** Separately, suggest an editable public province from the saved GPS fix. Never publish automatically or send private GPS to a geocoder. [Map and limitations](field-app-guide.md#gps-suggestions-for-public-release).

**December 4 UTC — Confirmed release.** Daniel approved deploying the [Field review inbox](#december-3-field-review-inbox) and [release controls](#december-3-field-release-controls). [AWS verification](ai-work-log.md#2026-12-04t045845z-daniel-field-inbox-live) records read-only production checks. Publishing an entry still requires explicit Admin action.

## December 4 UTC — Field review button colors

**Daniel/team decision.** Daniel requested blue for the main path and gray for secondary actions. Use the staff primary blue for verification, approval, public release and retry. Keep navigation, inspection, rejection and withdrawal neutral. The active tab has a pale blue fill and underline. The decision rules and explicit public release remain unchanged.

## December 4 UTC — Direct Field name entry

**Confirmed decision from Daniel.** Supersedes the saved-list-first layout in [Typed Field names](#typed-field-names). New entry opens the Project or Business name form immediately. Project is the initial kind. Preserve linked IDs and show matching references inline when available. No schema or server behavior changes.

**December 4 UTC — Confirmed release.** Daniel approved deploying the [Field review button colors](#december-4-utc--field-review-button-colors). [Release evidence](ai-work-log.md#2026-12-04t052012z-daniel-review-buttons-live) records the successor version and verification scope.


## December 3 — Database-backed KPI demonstration

**Confirmed decision, Daniel; ADM02 and team financial dashboard.** Show dummy KPI data from the database. Actual/projected funding share a line chart; net burn is a dollar total; runway uses months. Remove editable estimate inputs. This supersedes the manual scenario inputs on the KPI page. **Implementation choice.** Use one explicitly fictional, private and unpublished PostgreSQL CMS document, read by an Admin-only endpoint and seeded once at startup. Preserve real operational and public totals. No migration or grant change. [Data, calculations, tests and release limits](handoffs/2026-12-03-kpi-sample-charts.md).
## December 4 UTC — Website KPI controls

**Daniel request · CMS01, PUB03 and PUB04.** Staff need automatic public numbers, manual changes and simpler admin navigation. **Implementation choice for review.** Store dated staff figures in versioned website content and show the underlying KPI separately in Admin. Selecting Automatic follows the current released data again. Preserve report calculations, withdrawal rules and private planning inputs. [Procedure and evidence](handoffs/2026-12-03-report-impact.md#website-numbers-in-admin).

**Daniel correction.** All three Home columns need prominent numbers above their captions. **Implementation choice for review.** Replace empty field messages with [corresponding dated Impact figures](handoffs/2026-12-03-report-impact.md#homepage-figures) when available. Preserve the actual measure, source, date and minimum sign. Released zeroes take priority over dated figures. A failed request cannot establish an empty count.

**Confirmed decision.** Daniel authorized merging the controls and three homepage numbers into main and deploying to the existing AWS environment. Keep the current schema and verify the live page and Admin workflow.

**Verified result.** [Website numbers](handoffs/2026-12-03-report-impact.md#website-numbers-in-admin) replaces the old Manage public totals workflow for these figures. [Release verification](handoffs/2026-12-03-report-impact.md#homepage-numbers-release) supersedes the local-only status.

## White admin sidebar — December 3 Mountain time

**Confirmed decision from Daniel.** Transfer only the solid white sidebar presentation from the older local workspace. Keep all current live menu labels, destinations, grouping and role visibility. Other local admin improvements are outside this release. [Implementation and verification](handoffs/2026-12-03-white-admin-sidebar.md).


## Current-schema ERD scope - 2026-12-04T06:13:27Z

Confirmed Daniel direction: produce an accurate diagram of the installed RDS schema and keep production permissions unchanged. Migration 004 is stopped for this ERD task; proposed PR 129 tables are excluded. The [live RDS ERD](database/erd-2026-12-03/README.md) is a verified catalog snapshot, not authorization for DDL, IAM changes, deployment or employee actions.


## December 3 — Professional admin usability refinement

**Confirmed scope, Daniel.** Merge/deploy the staff forms and sample KPI charts, then use AI professional-role subagents to grade and refine the admin app. **Implementation choices.** Put one main Save at the end of editable fields; keep navigation, Copy/Preview and Sign-out secondary; use red for destructive photo confirmation. Preserve working drafts and active searches across normal tasks, lead Employees with its directory and hide unavailable role tools. Preserve authorization, audit, consent and explicit approval/send/publication rules. [Page scorecard and verification limits](handoffs/2026-12-03-admin-professional-review.md).
## ERD connector style - 2026-12-04T06:34:20Z

Confirmed Daniel preference: clean ERD connectors with sharp 90-degree bends. The verified [live RDS ERD](database/erd-2026-12-03/README.md) preserves the installed schema and exact key mapping while using obstacle-aware orthogonal routes. This is a presentation decision with no schema or production changes.


## Web app wording — December 3 Mountain time

Confirmed Daniel direction to remove “prototype” from the browser title and app copy. The title uses SR&C, and any practice screens retain clear limitations. [Implementation and checks](ai-work-log.md#2026-12-04t064600z-daniel-remove-prototype-wording).

Daniel authorized deployment to the existing AWS environment. The recovery preserves the newer phone logo behavior and makes its media-query check safe in environments without that API. [Release recovery](ai-work-log.md#2026-12-04t065914z-daniel-wording-release-recovery).

**Verified result.** The wording and compatibility fix shipped together to AWS. [Release verification](ai-work-log.md#2026-12-04t071357z-daniel-wording-live).

## ERD second-cleanup presentation - 2026-12-04T06:46:52Z

Confirmed Daniel request: another QA pass and cleaner lines. The [complete ERD](database/erd-2026-12-03/README.md) keeps every physical table, column and FK from the verified snapshot, organizes tables into eight subject areas, and traces exact relationships on demand. Sharp horizontal/vertical spines avoid table interiors; white breaks distinguish crossings from junctions. This supersedes the earlier full-canvas positions/routing while retaining its source capture and scope. Supporting overview/reference exports retain their previous layout. No schema or production change is authorized by this presentation decision.


## Website tab title — December 4 UTC

**Confirmed Daniel direction.** Use the exact browser title “Solomon Rise and Care” on initial load and throughout website navigation. This supersedes the earlier page-heading/SR&C browser-title convention. [Implementation and verification](ai-work-log.md#2026-12-04t071851z-daniel-website-tab-title).
## Impact map demonstration - 2026-12-04T07:26:36Z

**Confirmed Daniel direction.** Add dummy map data stored in PostgreSQL to demonstrate concentrations of activity. This supersedes the earlier report-release exclusion of a sample import for this specific map fixture. **Implementation choice:** use one independently published CMS policy through existing restricted runtime privileges; request it only on the Impact map and label every report as fictional. Keep operational field, business, finance and verified public figures separate. Retire the fixture after any historical public province release, including withdrawal. [Handoff](handoffs/2026-12-04-impact-map-samples.md). No owner DDL or permission change is required.


## Impact map release and card approval - 2026-12-04T08:04:57Z

**Verified result.** The requested database sample map shipped through reviewed PR #139 and the existing AWS pipeline without an owner migration or permission change. [Release receipt](handoffs/2026-12-04-impact-map-samples.md) records the live figures, sample isolation, final health and recovery version. **Confirmed Daniel approval:** move his impact-map Trello card from Sprint Backlog to In progress after automatic approval review required an explicit answer. The approved move and live-release note are saved and verified; earlier blocked status is historical.

## Compact work queues

**Confirmed Daniel request · December 4 UTC.** Replace the four large tiles and separate full-width field tile with a more compact group. **Implementation choice:** a divided strip on desktop and aligned rows on narrow containers, with shorter visible labels, preserved accessible names/filter destinations and independent refresh/error states. Local implementation awaits visual review and release. [Handoff](handoffs/2026-12-04-compact-work-queues.md).

## Accurate Home partner artwork — December 4

**Confirmed Daniel request.** Use accurate organization logos on Home. **Implementation choice for review.** Bundle the complete Church symbol as the default and preserve staff-published replacements. Daniel subsequently confirmed Orchard Charities has no official logo. Keep its plain written name as the final presentation; no artwork is required. Do not invent a logo or substitute another Orchard organization. The current two-partner list supersedes the older nine-organization research ribbon. No relationship copy or production publication changed. [Provenance and checks](handoffs/2026-12-04-home-partner-logos.md).


## Supplied Church wordmark — December 4

**Confirmed Daniel selection.** Replace the earlier Christus symbol with the exact wordmark image supplied in chat. Preserve the PNG bytes, dark lettering, transparency and aspect ratio; display on white for legibility. Orchard remains plain text. Staff image replacements and existing responsive motion behavior remain available. [Handoff and checks](handoffs/2026-12-04-home-partner-logos.md). Local only.


## White Church wordmark with transparency — December 4

**Confirmed Daniel correction.** The selected Church wordmark must be white text with a transparent background in the animated ribbon. Supersedes the earlier dark-on-white presentation. Preserve the supplied PNG bytes/alpha and render white through scoped CSS; remove its background box. Preserve existing desktop animation and phone/reduced-motion behavior. [Handoff and verification](handoffs/2026-12-04-home-partner-logos.md).


## Partner size balance — December 4

**Confirmed Daniel direction.** Make the Church and Orchard marks closer in size, with the Church larger. Enlarge Orchard’s existing plain text to 26px desktop / 24px phone, using a 200px slot, and enlarge the Church slot to 260px desktop / 246px phone. Keep the white transparent Church wordmark and current ribbon motion rules. [Checks](handoffs/2026-12-04-home-partner-logos.md).


## Compact work queues release — 2026-12-04T08:54:20Z

**Confirmed Daniel authorization / verified result.** Push the approved queue layout live through the existing PR/main-to-AWS workflow. PR #141 merged as `1bae5e6`; all five release jobs, stable exact-version health and authenticated live layout/count refresh passed. No schema, permission or authentication change. [Release receipt](handoffs/2026-12-04-compact-work-queues.md#verified-live-release).


## Home logo release — December 4

**Confirmed Daniel authorization / verified result.** Push the completed partner-logo design live. PR #143 merged and the existing AWS workflow deployed exact source `2385ce5` after all checks passed, with no schema, configuration or production data changes. The white transparent Church wordmark and larger Orchard text passed live viewport and artifact checks. [Release receipt and rollback](handoffs/2026-12-04-home-partner-logos.md). Earlier local-only statements are superseded; Trello posting remains unapproved and unsynced.


## Home hero framing

**Confirmed Daniel request / verified result · December 4 UTC.** Move the existing group photograph down enough to preserve headroom and publish it. Update the actual CMS photo framing rather than template CSS: its published rule has priority. Home revision 14 uses focal Y 70% (previously 100%), with X and zoom unchanged. Published through the existing editor and verified on the public page at desktop/phone widths. This changes presentation only. [Work log and rollback](ai-work-log.md#2026-12-04t091800z-daniel-home-hero-framing).

## Impact accountability publication · 2026-12-04T15:53:49Z

**Implementation for review.** Read approved period and pillar figures from a dedicated public content revision. Derive total spending from the published pillar amounts. Use the existing independent approval workflow for annual and governance files so publication and withdrawal apply to both the list and downloads. Production data remains pending. [Work log](ai-work-log.md#2026-12-04t155349z-seth-impact-accountability-cards).

## Labeled accountability sample · 2026-12-04T16:03:44Z

**Confirmed Seth request.** Include one clear “Sample data” note for the public section. Downloaded files include their context for readers who receive them separately. Keep course figures outside the financial ledger and require existing publication review. [Work log](ai-work-log.md#2026-12-04t160344z-seth-labeled-accountability).

## December4 — iPhone metadata cleanup before field-photo queueing

**Confirmed request — Drew:** fix failing iPhone photo delivery without disrupting existing logic. **Verified result:** screenshot150,043/150,043 uploaded bytes + `photo_metadata_not_allowed`; real WebKit encoder reproduces EXIF rejected by the existing server, while Chrome's comparable output passes. **Implementation choice:** strip the three already-forbidden metadata segment types from newly encoded client JPEGs before save/hash/queue; preserve compressed scan/color data,250KB/1280px bounds, immutable deliveries, server privacy enforcement and Admin review. No schema/dependency/queue change or extra conversion service. Existing rejected snapshots remain unchanged and need separate recovery/new test attachment after release. [Evidence/runbook](handoffs/2026-12-04-drew-iphone-photo-metadata.md). Local code preparation does not resume the earlier paused AWS actions or establish physical-iPhone/live acceptance.

## December4 — Do not equate the green photo-fix workflow with deployment

**Verified result:** PR145 merged333ed20 and its four merged-source test jobs passed, but the deployment job's freshness guard skipped AWS steps after newer photo-library source superseded it. That source a5a183e fails two required editor photo-permission/inventory tests, and public readback confirms the live field HTML still lacks the fix. Retain all guards, original queued evidence and teammate work; library owner/release operator resolves the separate issue and reruns the normal pipeline. No approval/provenance or stale-release bypass. [Exact receipts/blocker](handoffs/2026-12-04-drew-iphone-photo-metadata.md#final-source-and-live-release-receipt--december4170553-utc). No actual deployment/rollback of the fix is claimed.


## Mobile static Home logo

**Confirmed Daniel correction · December 4 UTC.** On mobile only (existing <=760px breakpoint), show the large hero wordmark in place and keep the small header logo visible, with no transition between them. Preserve the desktop morph. Disabling mobile animation must not remove either mark. [Implementation and verification](handoffs/2026-12-04-mobile-static-hero-logo.md).


## Photo-import release repair — December 4 UTC

**Confirmed Daniel authorization.** Repair the shared photo-register blocker and publish the mobile logo correction. Complete source attribution for the 32 existing Git-imported files in the staff API using exact-file metadata, retaining pending rights and prioritizing database overrides/withdrawals. Complete credits and keep the exact inventory/hash tests. No production migration, approval grant or visibility-policy change is needed. [Verification](handoffs/2026-12-04-mobile-static-hero-logo.md#authorized-photo-register-repair).


## Website tracker sample fixture - 2026-12-04T17:16:52Z

**Confirmed Daniel direction:** fill empty editor trackers with sample data. **Implementation choice, locally verified:** separate published CMS fixture using existing restricted privileges, reading real reports/history/facts first and preserving zero. This narrow labeled CMS fixture is authorized by the sample-data request; unrelated operational seeding remains excluded. No schema/finance/field/permission change. Remote publication remains unapproved by automatic review. [Handoff](handoffs/2026-12-04-website-tracker-samples.md).


## Explicit release authorization - 2026-12-04T17:20:18Z

Daniel confirmed: “Yes, push and deploy it so all the trackers show data on the live website.” This supersedes the earlier publication blocker for this exact tested tracker change and its project documentation. Proceed through the normal PR, required checks and AWS release; no unrelated draft, schema or permission change is authorized. Live results will be recorded after verification.

## December4 — Explicitly authorized iPhone fix is deployed

**Confirmed request — Drew:** deploy the focused fix. **Verified result:** the teammate's9fca095 registration/test correction cleared the release gate; run47383965581 passed all required tests plus actual AWS upload/version/Ready/Green/database/staff verification. Fresh Field HTML and worker match the checked ZIP, including metadata sanitization. This supersedes the17:05 blocked/not-live conclusion, without rewriting its evidence. Preserve earlier mixed-worker/Yellow/Red observations and final two Green checks. [Version, checks, rollback and retest](handoffs/2026-12-04-drew-iphone-photo-metadata.md#deployed-release--december4172320-utc). No owner DDL/manual secret/permission/configuration change. Existing rejected snapshot unchanged; actual fresh-photo iPhone/Admin acceptance remains pending.


## Mobile logo live release

**Confirmed Daniel authorization / verified result · December 4 UTC.** PR #146 and run 47384632434 completed the mobile-only logo correction and authorized photo-register repair. Keep the hero wordmark static on mobile and the small header mark independently visible; retain desktop morph. The release is live, with exact-version Green/database/staff checks, five-width live logo/scroll checks, resize verification and exact homepage ZIP comparison. Existing database source/withdrawal metadata takes priority over pending Git import provenance. No production owner migration or permission/approval changes. [Release evidence and rollback](handoffs/2026-12-04-mobile-static-hero-logo.md#verified-live-release).


## Tracker sample release verified - 2026-12-04T17:47:09Z

**Confirmed authorization / verified result.** Daniel explicitly approved push and deployment. PR #147 merged and shipped through the newer checked source `87e2b85`, preserving the deployment freshness safeguard and teammate editor changes. Live verification proved all 21 choices have data, samples are labeled, and protected existing figures stay unchanged. The requested fixture uses existing CMS privileges; no operational seeding or owner migration is included. Earlier publication/rollout blockers are resolved. [Release receipt](handoffs/2026-12-04-website-tracker-samples.md), [public evidence](verification/2026-12-04-trackers/live-release.json).
