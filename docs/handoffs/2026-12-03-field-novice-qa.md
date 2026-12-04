# SR&C Field • Three first-time user tests

December 3, 2026 in Denver · [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96)

Daniel requested three rounds with a novice tester and a separate reviewer. One AI agent used the visible interface in touch-emulated desktop Chrome on the [starting build](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/4c2a603). Another evaluated the findings and implemented changes. All records and accounts were synthetic. These observations describe the tested workflows. They cannot predict a real staff member’s completion time.

## Round 1 • Record a visit and save it for later

**Observed at 320 × 568.** After the local test login, the page was scrolled 823 pixels down. New entry was 406 pixels above the viewport. GPS created a draft and switched the title to Edit before the tester typed. The explicit save confirmation worked with zero uploads, but the link to Records was nearly 2,000 pixels above the confirmation.

**Reviewer decision.** Focus the heading and start at the top after unlock. Hold automatic GPS in memory until an edit or explicit save. Keep Save to edit later available for unfinished work and place Back to Records beside its confirmation. Retain visible offline setup so staff can prepare before leaving coverage.

## Round 2 • Correct a count and check it before sending

**Observed at 390 × 844.** The tester reopened a visit and changed it to People served. The missing count and source correctly blocked queueing. The checklist was over 1,350 pixels below those fields and used different terms. Monthly business reporting used hours on the form and minutes in errors. After saving a count of 7, the details showed the technical identifier but omitted the count and source.

**Reviewer decision.** Turn each problem into a control that focuses its field. Match the form labels. Show the named pillar, count, source and relevant business figures, time units and currency before the technical record ID. Keep the conditional fields and consent rules.

## Round 3 • Queue offline, edit a copy and reconnect

**Observed at 360 × 740.** The tester queued a count of 7 offline, then saved 8 for later. The phone showed the new value beside the old version’s delivery label. Check delivery now was active without a connection. Zero sync requests occurred offline and one occurred on reconnect. A second staff browser saw 7 pending review while the phone retained 8.

**Reviewer decision.** Separate the earlier submission, its receipt and its values from edits that remain on the phone. Prioritize the most recently queued entry. Explain offline delivery and disable checks that require signal. Keep background settings available in a disclosure. Preserve the original queued copy and independent staff approval.

## Verification and limits

The revised entry point transferred **142,451 bytes** with the username field visible at **2.376 seconds** in cold Chrome at 500 kbit/s and 400 ms request latency. All six [Lighthouse snapshots](../../prototype/verification/field-quality-complete.mjs) scored 100 for accessibility. The follow-up browser run confirmed a visible New entry button after employee sign-in at 320 × 568, no draft created by GPS alone, direct navigation to missing fields, visible count and source, and separate labels for previous submissions and current edits.

- [Browser checks](../../prototype/verification/field-login-browser.mjs) exercise the production employee component with synthetic responses, small screen navigation, automatic GPS, local saves, required-field links, metrics, reconnect and separate versions.
- [Ten-photo test](../../prototype/verification/field-native-complete.mjs) used Chrome, a virtual device authenticator and disposable local PostgreSQL. All ten photos reopened after an offline reload. One dropped metadata response and one dropped photo chunk response still resulted in exactly ten entries, ten revisions and ten photos. A separate reviewer saw the ten expected IDs on the admin screen and opened a photo. The fixture adapts the provider label for that synthetic reviewer after test MFA. No entry was published.
- [Queue checks](../../prototype/verification/field-queue-complete.mjs) cover required inputs, retry, conflicts, account changes and local retention. [Capture checks](../../prototype/verification/field-capture-checks.mjs) cover GPS failures and image handling.
- [Course brief](https://intex.schuetzler.net/projects/intex-f26#section-draft-database-fields) and [field guide](../field-app-guide.md) describe the required data and the local workflow. Real low-cost Android testing, full browser restart, manual accessibility review, real staff usability testing and hosted acceptance remain open.
