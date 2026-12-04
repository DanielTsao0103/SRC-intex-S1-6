# Home partner logos — December 4, 2026

Confirmed Daniel request: use accurate organization logos on the Home landing page. The refreshed main source lists the Church and Orchard Charities; the older nine-organization prospective ribbon is superseded.

Daniel subsequently supplied and selected the exact Church wordmark PNG in chat. It replaces the earlier Christus symbol, with unmodified file provenance in [sources.json](../../prototype/public/images/organizations/sources.json). Staff-published images still take priority through the existing `partner-church` and `partner-orchard` slots. Daniel clarified that the selected wordmark must appear as white text on a transparent background. A CSS filter makes the lettering white while retaining the original PNG alpha channel; the background box is removed. This supersedes the earlier dark-on-white presentation. The complete wordmark keeps its proportions. Desktop keeps the continuous ribbon; phone, reduced-motion and editor views show each organization once.

Daniel confirmed on December 4 that Orchard Charities has no official logo. Its plain written name is intentional and complete; no logo upload is needed. This supersedes the earlier missing-artwork dependency; similarly named charities are not substitutes. The replacement artwork was selected directly by Daniel; no independent publication-permission claim is made.

Earlier symbol verification: production frontend/Field build passed; all 31 existing verification suites passed before the final CSS refinement. Final headless Chromium checks passed at 1440, 390 and 320 CSS pixels, plus desktop reduced motion and editor CSS mode: image decoded, aspect preserved, no recoloring, no sideways page scroll, correct duplicate hiding, no page errors. Screenshots and JSON: `/Users/danieltsao/Documents/ChatGPT/Intex/output/home-organization-logos/`. No production content, database, staff upload, deployment or physical-phone check.

Replacement wordmark verification: production frontend/Field build passed. Headless Chromium at 1440, 390 and 320 CSS pixels plus desktop reduced motion and editor CSS mode passed: selected 1280px-wide file decoded, full image contained, no filter, correct duplicate hiding, no page errors or sideways overflow. The 390px screenshot was visually inspected. Replacement evidence: `/Users/danieltsao/Documents/ChatGPT/Intex/output/home-organization-wordmark/`. The previously passed 31 suites were not rerun for this asset/style replacement.

White transparent presentation verification: production frontend/Field build passed. Chromium at 1440, 390 and 320px and desktop reduced motion confirmed the white-lettering filter, fully transparent logo container, image containment, expected motion/duplicate handling, and no errors or sideways overflow. Desktop screenshot inspected. The original image has alpha values from 0 to 255 and remains unmodified. Evidence: `/Users/danieltsao/Documents/ChatGPT/Intex/output/home-organization-wordmark-white/`. Scoped CSS was checked against the shared upload style to prevent its filter reset from winning.

Branch: `codex/home-organization-logos`, based on refreshed `origin/main` (`52d5127`). Local only pending code review and a separately authorized release. No push/merge/deployment claim.

## Trello — unsynced

Daniel ownership verified on [Apply site styles and write photo rules](https://trello.com/c/KLFPO4Nd). Automatic approval review rejected posting the progress note because it would share project status and branch details externally. No workaround was attempted. The existing Accepted by Product Owner state was preserved.

Exact pending update:

> Home partner-logo follow-up, December 4: Dan requested accurate organization logos. The current page lists the Church and Orchard Charities. The Church wordmark supplied by Dan is prepared locally with source attribution; staff logo replacement remains available. The supplied Church wordmark is displayed in white with a transparent background. Dan confirmed Orchard Charities has no official logo, so its plain name is intentional. The replacement build and desktop/phone checks passed; no deployment has occurred. Branch: codex/home-organization-logos.

Posting remains pending Dan’s approval; no Trello retry was made for this clarification.
