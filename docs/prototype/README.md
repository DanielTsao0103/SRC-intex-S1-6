# SR&C paper sketches and prototype brief

Source: Team 1-06 paper mockups supplied by Daniel on November 30, 2026 (Mountain Time). These are design inputs, with alternatives and illustrative content. The [authoritative PRD](../INTEX_Team_1-06_PRD.html), course sources and [decision register](../decisions.md) still govern requirements and scope. See the [Claude orchestration prompt](claude-orchestrator-prompt.md) for the handoff.

| Original photo | Contents |
| --- | --- |
| [01: Core screen sketches](sketches/01-core-screen-sketches.png) | Admin welcome, forms inbox, employee roles, donation inquiry detail, low-bandwidth records, landing, volunteer and donation pages. |
| [02: Screen and layout variants](sketches/02-screen-layout-variants.png) | Alternate admin inbox and overview, financial KPI concept, multiple home layouts, donor/partner and volunteer paths, records list and new record/queue views. |

The PNGs are reference material for the team, separate from the prototype's runtime assets.

## Current authorization

Capture and plan only. Claude coordinates and prepares the task for Codex; Daniel authorizes the build separately. No application code, framework scaffolding, deployment configuration, or publishing as part of this handoff.

The eventual deliverable for this stage is a clickable, low-fidelity **frontend-only** prototype. Use simple layouts, obvious navigation, accessible controls and synthetic demo data. Model useful user journeys and visible states with local fixtures and in-memory state; reset is acceptable. No backend, database, API, remote form handling, authentication or authorization service, real payments, email, queues/sync, file uploads, analytics, or cloud infrastructure. Do not ask visitors for real credentials, donor/contact information or field records. Label demo actions clearly and never report a real submission, donation, send or sync. A demo role switch illustrates visibility; it does not secure a page.

Commit prototype work to the repo when authorized. A static GitHub Pages (`.github.io`) preview is a possible **later** sharing option; leave Pages, workflows and repo visibility alone now. Confirm preview access and contents before any later publishing decision. A static preview does not satisfy the final AWS requirement.

## Sketch to screen map

| Area | Use from paper sketches | Deliverable for the future prototype |
| --- | --- | --- |
| Home / public landing | Mission headline, approved-photo slot, “What we do” and three pillar cards: education, sanitation and job creation. Alternate split entry for donor/partner and volunteer; optional About preview. | Compare variants and recommend one hierarchy. Preserve clear ways to learn and get involved. Use labeled photo placeholders until assets and consent are available. Confirm the Home/About split and final labels against decisions. |
| Volunteer | “What you would do,” visual slot, “Want to join us?” and form CTA. | Explain the role and show a clickable path to a volunteer inquiry or the correct intake variant. |
| Donor / partner | Thank-you copy, “what each $ does,” and inquiry CTA. Some sketches call this Donate. | Show transparent impact explanation placeholders and donor/partner inquiries. Reconcile Donate versus Work With Us with the latest decision. Don’t invent impact amounts, enable checkout, or imply a completed donation. |
| Admin overview and inbox | Post-login summary with sample new volunteer/donation counts and “Take me there”; forms list includes name/status; alternative overview and stats navigation. | Mock welcome → forms list → synthetic inquiry details. Numbers from paper are illustrative. Include a visible status and demonstrate a local status change only. |
| Admin inquiry detail and employees | Donation form number, status, contact/amount slots, form responses; employee table with Admin/Editor/Viewer. | Use fake records. Preserve Admin/Editor/Viewer as the working baseline; Reviewer is a separate clarification. Show role differences as a demo, never as working permission enforcement. |
| Admin related areas | Frontend editing, image consent and email in sidebar; separate financial KPI tiles for donations, projected/actual, runway, burn, wages and expenses. | Use labeled placeholders for UI outside the selected slice. Treat financial KPI and editor depth as concepts subject to scope; no real figures, consent changes or sending. |
| Low-bandwidth field flow | Records, “+ New,” short form, “Push to Queue,” and “Review/send.” | Show local demo record creation → queued → review, with clearly simulated offline, pending and review states. No actual background sync, server queue, or direct public publication. |

## Planning and acceptance for the future build

- Start by mapping screens and states to the original PRD and marking each as **represented in UI**, **simulated**, **deferred**, or **needs clarification**. Use the PRD for fields and behaviors, such as conditional inquiry inputs and review before publish, rather than inferring them from scribbles. Bring any conflicting sketch interpretations to Claude and Daniel.
- Suggested order for Claude to assess: public mission → donor/partner or volunteer inquiry → simulated confirmation; then admin welcome → inbox → detail; then mobile field record → queue → review. These are planning suggestions, not assignments or permission to start. Include the alternate public layouts and supplemental admin ideas in the plan without assuming all alternatives should be built.
- Choose a small frontend approach consistent with the repo. React/TypeScript is a prior preference, not an approved new dependency decision. Show demo data and actions plainly. Prefer plain typography, simple components, relative navigation/assets where practicable, and lightweight placeholders instead of heavy media.
- Retain the original targets for applicable screens: under 1 MB cold first load and readable within five seconds on slow 3G for in-country screens; WCAG 2.2 AA target and Lighthouse Accessibility at least 90. Check mobile and desktop, keyboard order, focus, labels, errors and contrast. Record checks actually run; a mockup or score alone is not compliance evidence.
- Any builder handoff must include a route/screen map, links to sketch and PRD coverage, checks and their limits, unresolved decisions, and the chronological update required by [AGENTS.md](../../AGENTS.md).

## Requirement traceability

Use the [requirements inventory](requirements-inventory.md) as the checklist for prototype coverage. Each prototype PR maps every inventory ID to Represented, Simulated, Planned slice, Deferred to production, or Needs clarification. The authoritative PRD still governs.


## Authorized slice 1 update — December 1, 2026 UTC

Daniel's November 30 Mountain Time dispatch authorized Codex to build the shell/public slice using the supplied defaults. This supersedes the capture-only restriction above for slice 1; defaults remain proposed pending Daniel/team confirmation as recorded in [D014](../decisions.md#d014--prototype-slice-1-defaults-provisional-id). [Local prototype and behavioral checklist](../../prototype/README.md), [screen coverage](../../prototype/COVERAGE.md), and [402-item trace](../../prototype/TRACEABILITY.csv) are available. Build/typecheck/DOM checks passed; subsequent orchestrator commits and Claude QA rounds 1–2 supersede the historical builder restrictions. No push, PR, merge or deployment occurred. [Handoff](../handoffs/2026-12-01-daniel-prototype-lofi.md) records exact next steps.


## Authorized fix round 2 and slice 3 — December 1 UTC

Daniel authorized both parts on November 30 Mountain Time via Claude orchestrator; A1–A9 were implemented and checked before field work. All three frontend slices now exist as synthetic in-memory journeys. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. [Current handoff](../handoffs/2026-12-01-daniel-fix2-slice3.md), [field coverage](../../prototype/COVERAGE.md#slice-3-field-states-and-fix-round-2) and [checks](../../prototype/verification/fix2-slice3-results.md). No production requirement or interpretation of the unlabeled sketch panel is silently approved.
