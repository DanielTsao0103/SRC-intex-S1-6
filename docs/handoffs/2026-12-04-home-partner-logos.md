# Home partner logos — December 4, 2026

Confirmed Daniel request: use accurate organization logos on the Home landing page. The refreshed main source lists the Church and Orchard Charities; the older nine-organization prospective ribbon is superseded.

The Church entry now defaults to the complete full-color Christus symbol, with unmodified file provenance in [sources.json](../../prototype/public/images/organizations/sources.json). Staff-published images still take priority through the existing `partner-church` and `partner-orchard` slots. The shared image style gives portrait artwork enough height and preserves original colors. Desktop keeps the continuous ribbon; phone, reduced-motion and editor views show each organization once.

Daniel confirmed on December 4 that Orchard Charities has no official logo. Its plain written name is intentional and complete; no logo upload is needed. This supersedes the earlier missing-artwork dependency; similarly named charities are not substitutes. Church symbol identity is verified against Church publications; publication permission has not been established by this task.

Verification: production frontend/Field build passed; all 31 existing verification suites passed before the final CSS refinement. Final headless Chromium checks passed at 1440, 390 and 320 CSS pixels, plus desktop reduced motion and editor CSS mode: image decoded, aspect preserved, no recoloring, no sideways page scroll, correct duplicate hiding, no page errors. Screenshots and JSON: `/Users/danieltsao/Documents/ChatGPT/Intex/output/home-organization-logos/`. No production content, database, staff upload, deployment or physical-phone check.

Branch: `codex/home-organization-logos`, based on refreshed `origin/main` (`52d5127`). Local only pending code review and a separately authorized release. No push/merge/deployment claim.

## Trello — unsynced

Daniel ownership verified on [Apply site styles and write photo rules](https://trello.com/c/KLFPO4Nd). Automatic approval review rejected posting the progress note because it would share project status and branch details externally. No workaround was attempted. The existing Accepted by Product Owner state was preserved.

Exact pending update:

> Home partner-logo follow-up, December 4: Dan requested accurate organization logos. The current page lists the Church and Orchard Charities. The Church symbol is prepared locally with source attribution; staff logo replacement remains available. Original logo colors are preserved. Dan confirmed Orchard Charities has no official logo, so its plain name is intentional. Build, 31 frontend suites and desktop/phone checks passed; no deployment has occurred. Branch: codex/home-organization-logos.

Posting remains pending Dan’s approval; no Trello retry was made for this clarification.
