# Our work navigation QA

**Verified findings, December 3 UTC.** Visitors could open **Our work** and then lose their place. Tab moved behind the panel, Escape lost the opener, and touch users had no direct Close control. Some captions crossed bright areas of a photograph. The team reproduced the focus problem from the footer at widths of 320, 390 and 1280 CSS pixels and from the desktop header.

The revised panel uses a native modal dialog. It keeps Close visible while the panel scrolls and adds shading behind the captions. The [local browser regression](../../prototype/verification/work-panel-browser.py) exercises both openers and all destinations against a local build with the default navigation.

## Repeat the local checks

Use a production build at 320 × 658, 844 × 390 and 1280 × 820 CSS pixels. The short landscape view matters because the destinations can require scrolling.

1. Open **Our work** from the header or compact menu, then repeat from the footer. Press Tab five times and Shift+Tab five times. Check that focus stays visible inside the panel throughout.
2. Press Escape. Check that focus returns to the opener or to the menu button if the compact menu has closed. Confirm the page can scroll again.
3. Reopen the panel, scroll its contents, then tap the visible Close control. Check the same focus and scrolling behavior. Look for horizontal overflow and inspect the captions against the brightest photo areas.
4. Open **Education**, **Basic human needs** and **Job creation** at each size. Confirm the page title identifies the selected destination and its main heading receives focus.

## Results and limits

**Verified locally.** Both entry points passed the forward and reverse keyboard sequences at all three sizes. All six combinations of opener and viewport passed the keyboard and touch return checks. The first action was fully visible in the short landscape view. Escape and touch dismissal restored focus and page scrolling. No horizontal overflow was observed. All nine destination checks reached the expected title and focused heading.

**Scope limits.** The viewport tests do not establish physical-device, screen-reader or WCAG acceptance. The caption finding still needs visual review across images and crops. This navigation work adds no data collection. No penetration testing was performed and the checks provide no security guarantee.

## Hosted verification on a43180f

**Verified result, December 3 UTC.** [PR #48](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/48) passed [both checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47059181734). All 67 files in the [production package](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47059835929/job/144092662627) matched the reviewed package. The main HTML, JavaScript and CSS changed. There were no schema or infrastructure changes.

**Rollout.** Beanstalk began the update at 07:41:22. The two rolling batches finished at 07:44:41 and 07:47:24. While a target registered, Beanstalk reported degraded health on one of three instances from 07:45:41 to 07:46:41. This warning occurred after the [earlier fresh-browser interruption](2026-12-03-fresh-connection-monitoring.md#timeline). AWS removed the extra instance and reported completion at 07:47:48. The verifier saw nine Red readings followed by Green at 07:49:38 and 07:49:50. Database readiness and staff setup passed all 11 rounds.

**Live checks.** All six response encoding checks matched the package. Forty route and size checks, including hidden pages, and 22 source and type links matched expectations. The six inquiry types and privacy links worked in Chrome and WebKit. The earlier archived inquiry still appeared exactly once with its original details. The active queue was empty.

**Navigation.** All six panel return paths and nine destination checks passed. On WebKit, ordinary Tab could enter browser controls. Option+Tab followed panel links without moving focus to the page behind the dialog. Further keyboard inspection exposed clipping in landscape. The successful destination and return checks did not cover that visual condition.

The deployed `intex-web` version was `gh-a43180f82d5f105787bfd5710d6accc42d4ae7cf-47059835929-1`. The previous application was `gh-ae094670c1eace4a3da7e54ab7a81262c16a5691-47058328427-1`. A [rollback](../backend/rolling-releases.md#recover-safely) would restore the older panel behavior while retaining saved data.

## Landscape keyboard regression

**Verified defect.** In an 844 × 390 CSS pixel viewport, open **Our work** from the header or footer and press Tab through all three destinations. The second and third action labels extended to y = 406, leaving 16 pixels below the viewport. The full-page header offset also applied inside the overlaid dialog.

**Local fix and evidence.** Reset the top scroll margin only on links inside the dialog. On the repaired build, the three bottom edges measured 362, 356 and 362 pixels going forward and 362, 356 and 358 going backward. The check now requires each focused action label to be completely visible in both directions.

A local production-style Chrome build with disposable PostgreSQL passed at 320 × 760, 390 × 760, 844 × 390 and 1280 × 760. Both openers, three links and two directions at each size gave 48 successful visibility checks. The 12 destination checks confirmed the correct title and focused heading. Touch Close, Escape and scrolling also passed.

## Hosted verification on 76659a7

**Verified result, December 3 UTC.** [PR #50](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/50) fixed the 16-pixel clipping observed in the landscape keyboard check. A clean archive passed all 24 local verification suites. The [PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47061444993) and [production job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47061719336/job/144098873646) passed. The merged tree matched the reviewed tree. All 67 production ZIP entries matched their PR counterparts.

**Package.** Compared with #48, the only added content was a 62-byte rule in the stylesheet and inline HTML. The bundled JavaScript filename changed but its contents were identical. All six decoded document checks matched the 643,792-byte HTML with SHA-256 `ea5cde0b65c985a1da89039862b584c056b2615c879df6a88fbfc8705574aa11`. No field application, database schema or infrastructure settings changed.

**Rollout.** Beanstalk started the update at 07:54:38. The rolling batches completed at 07:58:09 and 08:00:53. AWS removed the extra instance at 08:01:59 and confirmed deployment at 08:02:02. The verifier recorded three Red and six Yellow readings before consecutive Green results at 08:03:57 and 08:04:09. Database readiness and staff setup passed all 11 rounds. GitHub completed the release at 08:04:13.

**Monitoring from 07:51:55 to 08:04:33 UTC.** The [updated tools](2026-12-03-fresh-connection-monitoring.md#final-counts-and-monitor-verification) sampled fresh connections during rotation. All 1,140 HTTP requests passed, including zero reported 502 responses. All 130 fresh donor journeys passed. Of 69 landscape rounds, 40 on the earlier version showed the known 16-pixel clipping and 29 on the corrected version showed none. There were no unexpected browser failures. The interrupted Chrome monitor printed 130 checks and zero failures on Ctrl+C. The counts refer to completed rounds and make no claim about the interrupted processes’ exit status. This later window leaves the earlier connection incident unresolved.

**After deployment.** All 24 forward and reverse keyboard positions were fully visible at 320 × 658, 667 × 375, 844 × 390 and 1280 × 820. The six return paths and nine destination checks passed. All 40 route and size checks, including hidden pages, and 22 inquiry prefills matched expectations. All six inquiry types worked in Chrome and WebKit. Both privacy links preserved entered text in the original form. Staff found the same synthetic receipt and original details exactly once in the archive. The active queue remained empty.

**Recovery.** The live `intex-web` version was `gh-76659a7e66f08d8d2257f2469dce922d6dacf1b5-47061719336-1`. The previous application was `gh-a43180f82d5f105787bfd5710d6accc42d4ae7cf-47059835929-1`. A [rollback](../backend/rolling-releases.md#recover-safely) would bring back the landscape clipping. It leaves saved records in place.
