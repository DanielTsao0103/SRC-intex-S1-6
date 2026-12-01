# Task handoff — prototype QA loop summary

**Date:** November 30, 2026 (Mountain Time); December 1 UTC.
**Author:** Claude Code (orchestrator, Opus 5.5) for Daniel Tsao.
**Trello card:** none yet.
**Branch:** `daniel/prototype-lofi`; each round's commit is in git log.
**PR:** opened against main for teammate review (link in the work log). Not merged, not deployed.

**Goal:** Build the low-fidelity, frontend-only SRCA prototype from the team's paper sketches. Every requirement in [requirements-inventory.md](../prototype/requirements-inventory.md) is traced in `prototype/TRACEABILITY.csv`.

## How it was built

Daniel asked for an orchestrated loop: Codex builds, Claude runs QA, then Codex fixes.

- **Builder:** OpenAI Codex CLI on `gpt-6-astra`.
  - Daniel asked for `gpt-6.2-astra`, but the ChatGPT-account Codex login rejected it (`model_not_in_accessible_catalog`).
  - The Codex sandbox cannot write `.git` or launch Chromium. The orchestrator therefore committed each round after reviewing it, and every browser check came from Claude QA.
- **Design pass** used these audited skills from `~/.agents/skills`: design-taste-frontend, emil-design-eng, web-design-guidelines and mobile-native. "Impeccable" is not installed and was not used.
- **QA:** an independent Claude agent each round. It re-ran the build and size checks, safety greps, Playwright journeys at 320–1280 px, axe and Lighthouse (mobile, simulated throttling), and checked every inventory ID against the trace file.

## Rounds

| Round | Build commit | QA verdict | Findings |
| --- | --- | --- | --- |
| Slice 1 + design pass | 3d683a4, 38954ed | FAIL | 3 major, 7 minor (focus on toggle, focus hidden at 400% zoom, heading focus box) |
| Fix 1 + slice 2 (admin) | df84c03, 8e86a46 | FAIL | Round-1 fixes verified; 2 major (admin focus loss, field traceability overclaim), 6 minor |
| Fix 2 + slice 3 (field) | ee350a3 | FAIL | 1 major (mobile admin menu left the heading off-screen), 8 minor |
| Fix 3 | 1e7b165 | **PASS — GO for PR** | 0 blocker or major; 6 minor known issues (below) |

## Final QA evidence (round 4, HEAD 1e7b165)

- **Build:** `npm ci`, typecheck and build pass. First-load transfer is 89,355 bytes, about 9% of 1 MB. No external requests and no storage APIs.
- **Routes:** 34 routes at 320, 360, 375, 640 and 1280 px. No page overflow, exactly one h1 per page, and focus moves on navigation.
- **axe:** 0 violations, apart from known issue 1.
- **Lighthouse (mobile):** Performance, Accessibility and Best Practices all 100 on 8 routes. FCP and LCP were about 1.4 s simulated.
- **Inquiry form:** all 6 types, conditional fields, error summary, the simulated confirmation and Reset all verified.
- **Field app:** the full journey (queue, offline, sync, failure and retry, admin review) was verified at 360×740 and over a plain-http LAN origin.

## Known minor issues (open)

1. The admin detail "Back to inquiries" link scrolls under the sticky banner (axe flags the target as partially obscured).
2. Admin navigation scrolls the h1 into view even on desktop, where it was already visible.
3. Seeded admin field entries use a UTC date.
4. Admin review chip labels are lowercase ("? pending"), unlike the field app's "Review: Pending".
5. Toggling the field network announces twice, because two polite live regions are present.
6. Each fix round has no dated handoff file of its own; this summary covers them.

## What remains unverified

- Physical Android or iOS devices.
- Screen readers.
- Real slow-3G timing.
- Full WCAG 2.2 AA conformance. A Lighthouse score and an axe pass are not conformance.
- Course and client acceptance.
- The production requirements: database, auth/MFA, email, sync, AWS and the others. These are recorded as Deferred to production, not met.

## Decisions and provenance

D014 (prototype defaults) is **Proposed — pending Daniel and team confirmation**. Its ID is provisional because open PR #3 also needs a renumber. The defaults are:

- Vite + React + TypeScript in an isolated `prototype/`.
- "Work With Us".
- PRD §1 pillar names.
- About is a separate page, with a preview on Home.
- Daniel as owner.

## Next steps

1. A teammate reviews the PR.
2. Daniel confirms or changes the D014 defaults.
3. Optional: one polish round for known issues 1–5.
4. A manual device and screen-reader pass before any demo.


## Polish round handoff — 2026-12-01T04:17:39Z

- **Requester / owner / tool:** Daniel Tsao / Daniel / OpenAI Codex CLI via Claude orchestrator; P1–P5 authorized November 30 Mountain Time. No new product/default decisions.
- **Publication baseline:** Committed by the Claude orchestrator on daniel/prototype-lofi and pushed to PR #5 for teammate review; not merged, not deployed. This polish patch remains uncommitted/local/unsynced at base `feefb9b`; orchestrator owns its subsequent commit/push. No merge, deployment, Pages or workflow changes.
- **Implemented:** P1/P2 share a visibility-gated focus helper and align the workspace below banner clearance; P3 reuses `localFieldDate()`; P4 matches field Review: labels including pending revisions; P5 keeps the compact line visible and uses only the persistent notice for live announcements.
- **Verified result:** Build/typecheck, all five existing DOM suites, targeted polish checks and static checks pass. Artifacts total 294,628 raw / 87,797 gzip bytes. Existing test expectations were updated only for the requested scroll/live-region/label changes; new tests cover timezone boundaries and synthetic geometry. [Exact checks/limits](../../prototype/verification/polish-results.md).
- **Evidence boundary:** Claude QA round 4 is historical headless Chromium + axe + Lighthouse simulated evidence, not WCAG conformance or production evidence. Current browser checks **not run**: Chromium launch denied before pages. Issues 1–5 above are implemented locally, pending rendered/screen-reader QA; issue 6 is addressed for this round by this dated handoff. Earlier entries remain unchanged.
- **Next / owner:** Claude QA runs the [polish browser handoff](../../prototype/verification/polish-browser-checks.py), existing regressions, axe/Lighthouse and checks each P1–P5 result; orchestrator reviews diff, commits and pushes PR #5. Teammate review remains required. [Work log](../ai-work-log.md#2026-12-01t041739z--daniel--prototype-polish).

## Update — QA round 5 (polish), November 30, 2026 Mountain Time

The polish commit fc886f4 (P1–P5) was verified by Claude QA round 5: **PASS, GO**. It is committed and pushed to PR #5 by the orchestrator. Not merged, not deployed. This QA supersedes the polish entries' earlier "uncommitted/local" and "browser checks not run" wording.

**Evidence:**
- Build: `npm ci`, typecheck and build pass. First-load transfer is 89,488 bytes.
- 19 regression scripts re-run with no regressions.
- axe: 0 violations on all 34 routes at 375 and 1280, including the previous target-size finding.
- Lighthouse (mobile, simulated): Performance, Accessibility and Best Practices all 100 on 9 routes.
- P1–P5 verified in a browser:
  - P3: dates checked in four timezones.
  - P5: one live-region update per toggle, observed with a MutationObserver.
  - F1 still holds after mobile admin menu navigation.

These are headless Chromium results only, not WCAG conformance.

**Known minor issues now open (replace items 1–5 above, which are fixed):**
1. **P1 leftover.** Clicking an inquiry row while the list is scrolled within a ~50 px band (1280×900 at y≈190–230; 767×1024 at y≈380–420) leaves "Back to inquiries" under the sticky banner. The h1 is visible, so no scroll happens. Keyboard focus is not obscured, thanks to scroll-padding. Fix idea: also scroll when the workspace or back link top is above the banner clearance.
2. **Admin entry from a scrolled public page** keeps the previous scroll position, so the site header is off-screen on /admin and /admin/home. The h1 and notice stay visible. Fix idea: `scrollTo(0, 0)` when entering /admin from a non-admin route.
