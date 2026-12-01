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
