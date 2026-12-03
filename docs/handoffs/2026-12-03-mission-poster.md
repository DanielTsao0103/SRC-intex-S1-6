# Defer the Mission poster on phones

**Verified result.** [The motion workshop](2026-12-03-mission-studio.md) shipped in [PR #67](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/67). The [release receipt](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/67#issuecomment-7388178044) records successful deployment and the live archived draft check. The public homepage matched the previous release outside Mission at four sizes. All ten Mission playback checks passed in Chromium and WebKit.

**Follow-up to Daniel’s request for speed checks.** In a cold Chromium visit at 390 × 844 with 400 ms latency and 50 KB/s throughput, the new poster requested 76,508 bytes before scrolling. The largest paint took 12.76 seconds. The MP4 was never requested before Play. Normal visits did not show the same delay.

**Decision.** Use the existing DeferredPhoto component for the poster. It reserves the frame and starts loading when the picture is within 320 pixels of the viewport. Taller screens may correctly load it immediately. The poster, player, motion settings and homepage layout are unchanged. No migration, account change or new dependency is needed.

**Local comparison.** The previous package requested the poster immediately at 320 × 700 and 390 × 844. The revised build waited at both sizes and loaded the poster after scrolling. At 430 × 935 and 1440 × 900 the image was already near the viewport. All eight visits kept the video unloaded. The visitor speed check now verifies deferred loading, image decoding after scroll and no automatic MP4 request.

After deployment, run the standard and throttled public visitor checks, check the actual poster and Play behavior, and record the performance result in the release PR. Keep the existing AWS environment and workflow. Roll back to the verified [workshop release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47171768728) if required.
