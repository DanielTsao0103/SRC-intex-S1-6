# Logo-strip refinement

Date: 2026-12-01T08:49:06Z. Requester/owner: Daniel Tsao. Tool: Codex. Branch: `daniel/collaborator-strip-polish`, based on main `8a35f33`; remote refreshed before changes.

**Confirmed request:** remove the logo pause option, show the normal BYU logo without the Provo label, verify logo accuracy, remove or greatly subdue the organization dropdown, and make the section cleaner.

**Implemented:** removed pause/resume state and UI, hover-pausing CSS and the entire organization directory disclosure. Removed the Provo caption and other under-logo caption for consistent baselines; HXP's former HEFY name remains in its accessible image description. Kept the standard BYU asset unchanged. Tightened rhythm/spacing, normalized visual sizes and retained the soft edge fade and seamless 64-second loop. One subdued centered line preserves the explicitly prospective status; no partnership or endorsement is claimed. Editor-inspection and system reduced-motion static layouts remain.

**Asset verification:** all eight recorded official endpoints returned 200. HXP, BYU, BYU-Pathway, BYU-Hawaii, BYU-Idaho, World Vision and UNICEF match the local image bytes exactly. TalentStorehouse's SVG path data matches its official logo module; no executable code was imported. Sources/verification are recorded in [asset provenance](../../prototype/public/images/organizations/sources.json). Church remains a written name rather than an invented official symbol. Official BYU, BYU-Pathway, HXP and TalentStorehouse pages were also checked; HXP's history confirms HEFY/HXP are one organization. This confirms source fidelity, not endorsement or brand-use permission.

**Verification:** TypeScript/Vite build, site-polish (42 route states) and journey suites passed. Browser showed eight loaded primary images, no section buttons/details, no Provo caption, continuous motion even with the pointer over the strip, and identical repeated-group widths for the loop. Desktop visual review and 400px narrow viewport check passed; content width was 375px without document overflow. No new tests were written for this presentation-only change.

**Accessibility scope:** user expressly removed the on-page pause UI. System reduced-motion support remains, but this change does not establish WCAG Pause/Stop/Hide compliance or full accessibility acceptance.

**Publication:** reviewed source/context prepared together under the continuing push-after-review authorization; source receipt follows. No Pages/AWS deployment.


Publication receipt — 2026-12-01T08:50:24Z: [PR #8](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/8) merged at `1317a24ad353b63819520f462546b55be4e5f776`. The merged tree exactly matches tested `67d3588`; local main fast-forwarded. Source and verification notes are published; no Pages/AWS deployment.
