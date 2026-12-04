# Staff authenticator setup release

Daniel authorized publishing the pairing-first setup on December 3, 2026. [PR #89](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/89) passed all four pre-deployment checks and merged as [78d9c4c](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/78d9c4ce46b81401195dd5870907bf3f3c876171). The merged tree matched the tested branch. [Its workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47224671708) skipped the AWS upload because a newer change had landed.

## Verified production release

[Run 47224989042](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47224989042) deployed descendant commit `2765753fc8e3fb6ffc22d14ffa094a9142903cf6` with the same login component, styles and store images. The Beanstalk application was `intex`, environment `intex-web`, region `us-west-1`, version `gh-2765753fc8e3fb6ffc22d14ffa094a9142903cf6-47224989042-1`. All five jobs passed. No production migration or identity configuration change was required for the guide.

One browser received the previous guide during rotation. Beanstalk health briefly showed Red and Yellow while both readiness checks remained successful. The deployment finished Ready and Green twice consecutively. At 23:21 UTC a fresh browser confirmed HTTP 200 and ready for both database readiness and staff setup. The [live login](https://solomonriseandcare.1-06.is404.net/#/login) showed one selected store code at a time. Both rendered codes decoded to the official links. Emulated iPhone, iPad, Pixel and Galaxy tablet browsers received the matching direct links.

The hosted frontend also showed the private QR first, hid it during installation and restored it afterward using a browser-local synthetic challenge. No real account was enrolled. Physical device installation remains unverified.

## Rollback

The deployment recorded `gh-0d97ede075f1bbc62233517144a28b7cec32c472-47223320026-1` as the prior version. For an isolated guide regression, prefer reverting the guide changes through a reviewed release. Restoring that entire version would also undo other team changes. Confirm the current version before any rollback and repeat the health, staff setup and browser checks afterward.

## First visit retest

Daniel requested testing and deployment completion. [Run 47226665513](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47226665513) deployed the combined build at `88a2cb0` after three superseded runs skipped upload. The database and staff setup were ready, and the signed-out guide and simulated pairing steps passed. With a fresh cookie preference at 1366 by 850, the fixed notice covered the download code in Chromium and WebKit. Scrolling the image into view before taking a screenshot could mask the issue.

**Verified locally.** The login page now keeps the cookie choices in the document flow. Both store URLs decoded directly from the visible browser pixels at 1366 by 850, 1280 by 720 and 1024 by 600 in both engines without dismissing the notice. Chromium retained the optional-cookie decline after reload. The build, [staff browser regression](../../prototype/verification/staff-mfa-browser.py) and isolated demo enrollment, returning sign-in, sign-out and replacement checks passed. The browser check includes five mobile and tablet profiles. No production account was changed. Physical app installation remains unverified. No database or identity migration is needed.

## First visit fix deployed

[PR #93](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/93) passed all four checks. Its tested tree matched the squash merge [7df5cb6](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/7df5cb6de244e0dd74a9d74c1648afa91fc056d8). The editor team’s separate Viewer check fix shipped in [run 47230188293](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47230188293), superseding the earlier failed editor builds. The login release kept that check unchanged.

**Verified result.** [Run 47231473694](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47231473694) passed all five jobs including 29 frontend suites, ZIP upload, deployment and stable health. Elastic Beanstalk application `intex`, environment `intex-web` in `us-west-1` reached version `gh-7df5cb6de244e0dd74a9d74c1648afa91fc056d8-47231473694-1`. Health was briefly Red during rotation while readiness probes succeeded. The release finished Ready and Green twice in succession at 00:04 UTC on December 4 (December 3 in Utah). No migration or identity configuration change was required.

**Live retest.** At 00:16 UTC both readiness endpoints returned HTTP 200 and ready. On the [live site](https://solomonriseandcare.1-06.is404.net/#/login), 12 of 12 first-visit scans decoded the expected public Google Authenticator store URL from actual viewport pixels before a cookie decision. Chromium and WebKit each covered both stores at 1366 by 850, 1280 by 720 and 1024 by 600. Chromium also retained the decline choice across reload. Emulated iPhone SE, iPhone 13, iPad Pro 11, Pixel 7 and Galaxy Tab S4 profiles showed the correct link. Browser-local synthetic pairing responses verified the account QR appears first, hides while installing and returns afterward. Real enrollment, physical camera scanning and native installation were outside this live test.

**Rollback.** The prior version was `gh-7996c5569d2562bd9b838d4c26f17db7f5fadb9d-47230188293-1`. If a regression appears, check the active version and later changes first. Prefer a reviewed revert of #93 when newer work has shipped. Repeat health and first-visit checks after rollback.
