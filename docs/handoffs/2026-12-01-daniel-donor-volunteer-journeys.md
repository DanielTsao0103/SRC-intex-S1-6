# SR&C donor and volunteer journeys — local handoff

- Requester / owner: Daniel Tsao. AI: OpenAI Codex. Branch: `main`.
- Confirmed request: customize the Cirro replica into SR&C, preserve motion and hover details, add a full-screen donor/volunteer choice, separate destinations, mentor/volunteer/program paths and real Latter-day Saint service photography. Keep changes local; no commit, push or deployment authorized for this work.
- Source refresh: canonical GitHub repository `DanielTsao0103/SRC-intex-S1-6`, main `91f1cbef375b3a612fae11cffac6e5fa2d69641e`, compared with local HEAD `880957858d32a8613dc650900d7cd647a73cd70d`. The remote shared-brain mission document matches the local copy after normalizing the short-name correction. Newer remote changes cover branding, Pages publication and team/Trello status; those do not establish approved programs or outcomes. No Git merge/reset was performed over the existing local work.
- Remote state correction: the previous prototype is already on [GitHub Pages](https://danieltsao0103.github.io/SRC-intex-S1-6/#/) following [branding PR #6](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/6); this redesigned version remains local. Earlier local status saying the prototype was never deployed is superseded for that older baseline only.

## Implemented locally

- Homepage full-viewport, equally split clickable choice and dedicated `#/get-involved` route; keyboard links and stacked narrow-screen layout. Header and main homepage calls to action lead to the choice.
- Donor page at `#/work-with-us`: mission, locally led proposed hub, ongoing funding needs, separate projected/funded/delivered explanations and donor/funder/university/business inquiry links.
- Volunteer page at `#/volunteer`: volunteer interest, proposed mentor route, external HXP/JustServe options and international service gallery. The original in-memory inquiry flow and source/type prefill remain intact.
- Mentorship content remains gated by the existing admin toggle; off renders unavailable, on renders a concept, with no enrollment/matching/jobs promised. General volunteer/mentor inquiries are the original general-interest form, not hub intake.
- Two real archival photographs, credited with country/year and public-domain sources, optimized as local WebP assets. Solomon Islands landscape photography remains in the place/mission sections. International photos are explicitly not SR&C projects or endorsements.
- Cirro type/palette, 900ms reveals, staggered cards, floating hero details and pill controls retained; split-image zoom, arrows and program-card hover refinements added. Motion respects reduced-motion preferences.

## Verified sources and content limits

- [HXP about](https://hxp.org/about/): HEFY adopted the name HXP in 2021; do not present them as separate organizations. [Current HXP site](https://hxp.org/) links trip/participant options. No SR&C partnership or Solomon Islands placement asserted.
- [JustServe](https://www.justserve.org/) and [official overview](https://www.churchofjesuschrist.org/study/manual/justserve-community-service-guidebook/justserve-an-overview?lang=eng): independent service discovery resource, not a confirmed SR&C partner.
- Cambodia photo: Georgia Ferris / Latter-day Saint Charities, Sihanoukville, 23 June 2010; Eddie Harrison / U.S. Navy, ID 100623-N-4044H-075. Ecuador photo: Kristen Lee / Latter-day Saint Charities, Pacoche, 20 May 2011; Brian A. Goyak / U.S. Navy, ID 110520-N-QD416-200. Full source URLs and licenses in `prototype/public/images/credits.txt`, linked in footer and gallery. These are archival photographs, not current project reporting.
- Church Newsroom photos were not copied because its website-use terms require permission. Public-domain archive photos were used instead.
- Shared-brain proposed model: paid local mentors, outside volunteers supporting local work, training before a potential move to Honiara, consenting candidate connections, and realistic wages/operations/tools/maintenance/connectivity/reserves. No invented budgets, donor impact multipliers, testimonials, partnerships or results.

## Verification

- TypeScript and Vite build passed.
- Existing six DOM suites passed (public/admin/field/fix2/fix3/polish). New `journey-checks.mjs` exercises both complete paths, form prefills/source, program destinations, image files/credits, and mentorship off/on with no enrollment form.
- Browser: equal-width split at 1280 CSS px; donor navigation and donor form prefill; volunteer destination by keyboard Enter; donor/volunteer/choice pages without horizontal overflow at 480 CSS px. Volunteer hero inspected at desktop/narrow widths; gallery images loaded as scrolled/focused. Route heading focus and reveal opacity checked; sampled browser error log empty.
- Caught and fixed inherited CTA fit-content width that initially shrank each half. Asset-path assertion in the new DOM test was corrected to resolve Vite's relative base URL.
- Limits: no Lighthouse/slow-3G measurement, screen-reader audit, native phone test or production acceptance. Browser viewport scaling limited the narrow rendered sample to 480 CSS px; smaller widths were not claimed. Image public-domain status does not itself establish approval as client project imagery. No payment, backend, email, durable storage or external submission added.

## Next / owner

Daniel reviews local wording and visual direction; client-approved stories, program availability, costs, contact details and donation destination remain open. Implementation and documentation are uncommitted/unsynced, by Daniel's local-only instruction. No PR or new deployed version exists for this work.

Recorded: 2026-12-01T06:23:02Z
