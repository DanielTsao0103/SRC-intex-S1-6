# Field first-load checks · December 4 UTC

**Original course requirement.** Each in-country screen must transfer under 1,000,000 bytes on a cold load and display readable main content within five seconds on slow 3G. See the [source audit](../../research/course-source-audit-2026-12-01.md) and [PRD](../../INTEX_Team_1-06_PRD.html) under In-country performance and Bandwidth.

**Verified results.** Tested [Field](https://solomonriseandcare.1-06.is404.net/field/) using desktop Chrome 158 with a 390 × 844 viewport, fresh browser contexts, disabled HTTP cache and the team's 500 kbit/s down and up, 400 ms simulated page latency. Timings start before navigation and include two animation frames after the relevant content appeared. Screenshots link from the screen names. The timing target is for reading the screen. Background caching and later staff refreshes can continue.

| Screen | Test source | Cold page bytes | Readable in seconds | Visible content |
|---|---|---:|---|---|
| [Employee login](signin3.png) | Live AWS | 164,124 / 164,114 / 164,114 | 3.220 / 3.139 / 3.406 | Username control |
| [Public results](resultsA.png) | Live AWS | 164,501 / 164,509 / 164,500 | 3.188 / 3.159 / 3.166 | Loaded empty results |
| [Records](records.png) | Local release | 164,541 | 4.412 | Unlocked empty list |
| [New entry](new.png) | Local release | 164,541 | 4.518 | Form with Notes available after opening entry |
| [Review & send](queue.png) | Local release | 165,201 | 4.351 | Queue status |
| [Staff review](review.png) | Local release | 164,802 | 4.358 | Review workspace |

## Including the first offline installation

The page column sums Chrome Network.loadingFinished encoded lengths. To also count offline downloads, the live runs separately totaled inbound socket bytes from the site's HTTP/2 connections in Chrome NetLog, including TLS overhead. Those totals already include the page. Login received **315,500 / 349,225 / 315,564 bytes**. Results received **315,930 / 315,981 / 315,897 bytes**. The largest measured total used 34.9% of the budget. The eight unique offline files in the [release ZIP](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47281375620) total 497,111 bytes before transfer compression.

Each live run issued 15 requests. The largest run transferred these HTTP/2 response bodies, with repeated downloads and revalidation counted.

| Path relative to /field/ unless absolute | Requests | Total body bytes |
|---|---:|---:|
| /field/ and index.html | 2 | 256,838 |
| sw.js | 1 | 9,118 |
| assets/figtree-regular-Db5c5Xdg.woff2 | 2 | 33,416 |
| assets/figtree-semibold-CPSoL1uy.woff2 | 2 | 33,560 |
| icon.svg | 3 | 442 |
| icon-192.png and icon-512.png | 2 | 2,157 |
| manifest.webmanifest | 2 | 309 |
| /api/v1/session | 1 | 52 |
| **Total excluding transport overhead** | **15** | **335,892** |

Public results requested /api/v1/public/field/results instead of session and received 437 body bytes. Other runs reused both fonts on the second request. Public results has no “App cached” label, so those measurements used service worker control to observe setup after measuring readable content. Raw browser logs are excluded to avoid storing unrelated browser metadata.

**Scope.** Private screens used the packaged Field assets from [PR #132](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/132), the production compression middleware and synthetic local staff responses with an empty list. Chrome page throttling does not guarantee equal throttling of worker traffic. No live sign-in or data changes. Test a populated workspace on a physical low-cost Android phone and a real slow network before claiming full acceptance. Photo submissions are separate from first load. [Capture code](../../../prototype/src/field/capture.ts) automatically compresses accepted photos to at most 250,000 bytes each, up to four per entry.
