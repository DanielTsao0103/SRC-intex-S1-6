# Cirro-inspired local redesign

Daniel authorized applying the reference theme and animations locally, with different imagery, and explicitly requested no GitHub push. All changes remain uncommitted in the existing checkout. No deployment, dependency change or backend work occurred.

## Implemented

- Full public homepage sequence inspired by https://cirro-ai.framer.website/: floating translucent navigation, large image hero and SR&C wordmark, centered introduction, three photo pillars, full-width landscape feature, interactive support selector, dark accountability band, support cards, native FAQ disclosures, closing image call to action and oversized footer.
- Shared public-page styling for About, Work With Us, Volunteer, inquiry and remaining public routes. Operational screens retain their existing design tokens and workflows.
- One-time scroll reveals, staggered cards, hero entrance, photo hover, pill feedback and support-content fade. CSS transform/opacity with existing easing; no animation dependency. Reduced-motion CSS, observer fallback and reveal-on-focus preserve access.
- Three optimized locally served WebP stock landscapes with visible preview labeling and source/license links in prototype/public/images/credits.txt. These are not SR&C photographs or evidence of Solomon Islands locations. Approved client photographs remain a content dependency.
- Proposed headline changed to “Care today. Possibility tomorrow.” and remains editable through the existing draft/save/publish demo. Existing test assertions updated only for the new default headline.

## Verification

- TypeScript and production Vite build PASS.
- All six existing DOM regression suites PASS: dom-checks, admin-checks, field-checks, fix2-checks, fix3-checks and polish-checks. These cover route focus, inquiry validation/prefill/submission/reset, staff role demonstrations, content publication, review, field queue/retry and simulated state. They are not browser accessibility certification.
- Browser inspection: desktop hero; narrow layout at actual CSS viewport 480 (450 content width); tablet inner page at CSS viewport 858 (828 content width); desktop geometry at CSS viewport 1280 (1250 content width). Browser viewport control clamps small widths and scales requested sizes; 320/375 rendered layouts were not verified.
- Fixed an observed tablet photo overflow; document width then matched client width (828). Home narrow document width matched client width (450); hero text and wordmark had a 65 px separation.
- Verified menu opens and Escape closes, university selector updates the panel and its link prefills University, donation FAQ expands, and sticky header remains 16 px from the top after scrolling. Scroll observer revealed sections; no failed loaded images or browser console errors observed.
- Complete build including all three images is approximately 732 KB uncompressed. This is an artifact total, not measured cold-cache transfer or slow-3G timing.
- Diff whitespace and generated/edited prose checked. No fresh Lighthouse/axe, physical-device, screen-reader, full keyboard audit, or WCAG conformance claim. Reduced motion implemented and source-reviewed; OS preference behavior not exercised.

## Local preview

http://127.0.0.1:5173/ (Vite process started for review).
Restart from prototype with `npm run dev -- --host 127.0.0.1 --port 5173`.

## Main files

- prototype/src/routes/public/Home.tsx
- prototype/src/styles/cirro.css
- prototype/src/app/Layout.tsx
- prototype/src/components/Reveal.tsx and Landscape.tsx
- prototype/src/components/PhotoPlaceholder.tsx
- prototype/src/routes/public/Pages.tsx, fixtures/admin.ts, main.tsx, vite-env.d.ts
- prototype/public/images/ and verification/admin-checks.mjs

Next: Daniel reviews the local visual direction; replace stock previews with approved SR&C media when supplied. GitHub publication remains explicitly deferred by Daniel. Existing production requirements and traceability completion states are unchanged.

## Source-measured refinement and naming correction — 2026-11-30 (Mountain)

**Confirmed decision / owner:** Daniel requested the closest practical local recreation of Cirro, using its existing palette for now. All public branding and project prose must say **SR&C**. Every photograph must depict the Solomon Islands. No commit, push or deployment is authorized.

**Verified reference evidence:** Downloaded the published HTML, extracted CSS, compiled React homepage and public source maps to temporary files. Source maps expose generated JavaScript modules, not a complete original TypeScript project. Measured rendered DOM in the browser: Figtree body/headings; M PLUS Rounded 1c 800 wordmark; navy #0a1a33, blue #3b9bff/#1f6bff; 1152px content; 820px desktop hero; 44/52/64px heading scales; 520px image cards; 720px rounded image band; 540px use-case stage; 900ms entrance motion with 40/60px travel and 100/200ms staggering. Reference: https://cirro-ai.framer.website/ . Published entry: https://framerusercontent.com/sites/1dOAazoIw69Gm4tyORXvUI/script_main.b1pKJ0fR.mjs . Homepage module: VsfoJ7ZhaZseU6oIu1P4o98ZNffyPQbnMLKBKx_hD-8.DPYXdwDj.mjs at the same site base, with .map source map.

**Implemented locally:** Replaced the initial approximate typography and teal palette with measured fonts and colors. Rebuilt the scalable wordmark, translucent navigation, full-image glass-caption cards, rounded wide image feature, four-option gradient support stage, centered photographic dark section, three involvement cards (blue middle card), rounded FAQ and left-aligned closing section. Entrances match the published travel/timing; floating bubbles/clouds approximate the reference's ambient movement. Native scrolling remains; the Framer runtime, analytics, cursor-trail component and Lenis scroll hijacking are not embedded. Copy, photo composition and charity workflows necessarily differ from the AI product template; this is a close reconstruction, not a pixel-identical exported Framer project.

**Photo correction:** Replaced every generic landscape asset with verified Solomon Islands photography: Uepi (Yvonne Green / DFAT, CC BY 2.0), Marovo Lagoon (Xplore Dive, CC BY 2.0), Nggatokae (Alex DeCiccio, CC BY-SA 4.0). All local images have source/author/license/adaptation records in prototype/public/images/credits.txt, visible location captions, and footer credits. The photos are landscape context, not evidence of SR&C programs. No Cirro photographs reused.

**Naming / memory:** Normalized the visible UI, titles, source comments, project notes, requirement inventory, HTML PRD and readable PRD to SR&C. The PRD explicitly labels this as Daniel's naming correction, not a change to source requirements. Existing lowercase repository paths and URLs remain stable. Saved the explicit correction through the Codex memory extension note; generated historical memory files were not overwritten. Added project AGENTS lessons.

**Verification:** TypeScript/Vite build passed. All six existing DOM suites passed after adapting the three-card decorative-arrow assertion and fixing the QA environment identifier to SRC_QA_MODULES. Verified real browser Figtree and rounded font loading, 820px desktop hero, local photo decoding, mobile menu/Escape, university selection and inquiry prefill, and expanding photo FAQ. At actual browser viewport 480px, document/client widths matched (455px with scrollbar), including the inquiry route. No browser console errors observed. Desktop screenshot compared against Cirro, and narrow hero/pillar layout inspected. Viewport override reset, local preview retained.

**Limits:** No new Lighthouse/axe, full keyboard/screen-reader audit, physical-phone or slow-3G run; no claim of formal WCAG or performance acceptance. Synthetic-width DOM tests do not establish actual 320px device rendering. Current source and docs are local and unsynced. Approved project photographs and organization details are still needed for production.
