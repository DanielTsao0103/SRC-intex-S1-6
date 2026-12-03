# Fresh connections during release monitoring

**Verified observation, December 3 UTC.** During the [Our work release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47059835929), the HTTP monitor kept receiving 200 responses over existing connections. Fresh browser sessions on the same Mac failed 16 donor-route rounds and seven Our work rounds between 07:41:34 and 07:42:51. A separate Chrome attempt reported `ERR_CONNECTION_CLOSED`.

## Timeline

| UTC | Observation |
| --- | --- |
| 07:41:14–15 | The GitHub runner passed its HTTPS preflight before the observed interruption. |
| 07:41:34–07:42:51 | New browser sessions failed on both routes. The original HTTP sampler stayed green. CloudWatch recorded requests and new connections in both minutes. |
| 07:42:24 and 07:42:33 | Name resolution on the test Mac failed. |
| 07:42:52 | Google and Cloudflare public resolvers returned the expected Beanstalk alias and two addresses. |
| 07:42:54 and 07:42:56 | Fresh browser checks succeeded again. |
| 07:42:57 | New HTTP/2 requests returned 200 on the home page, readiness endpoint and public page API. |

**Cause unresolved.** The later public DNS answers cannot establish what those resolvers returned during the failure. Aggregate CloudWatch counts show that connections reached the load balancer during both minutes, but cannot identify the affected browser requests. The interruption cleared without a configuration change or a second deployment. A browser connection failure alone does not establish an HTTP 502 response.

## Monitor changes and limits

Use the [release runbook](../backend/rolling-releases.md#check-new-connections) to record fresh HTTP and browser attempts alongside the AWS event window. The revised tools separate name lookup failures, connection failures, timeouts and explicit HTTP errors. A new connection can still use cached DNS. If results disagree, record the observation point and timestamps and preserve the failure counts.

Four local Node tests passed. Three loopback requests used three different sockets. The fixture preserved the first lost connection without a retry. A Chrome fixture distinguished DNS and connection errors from an HTTP 502, kept query strings and raw exceptions out of the report, and finished the active round cleanly on an interrupt. A short follow-up on the public site passed all 48 HTTP requests and six Chrome rounds. Those later results cover the monitor smoke test only. They leave the earlier failed rounds in the record. The standalone monitoring files and documentation are outside the website package.

## Final counts and monitor verification

From 07:39:40 to 07:50:04 UTC, the original HTTP monitor passed 939 of 939 samples. On the test Mac, 16 of 108 donor-route rounds and seven of 58 panel rounds failed in the window above. After recovery, 64 fresh readiness checks passed. The runner preflight preceded the observed failures and the [final AWS checks](2026-12-03-our-work-navigation-qa.md#hosted-verification-on-a43180f) followed them. Neither sampled the affected interval. The cause remains unknown.

[PR #49](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/49) merged as [c0012c1](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/c0012c19b73d28633f6d96df05d7941445acf255). The [validation build](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47060853173) matched all 67 production files from #48. The three monitoring files and documentation matched existing push exclusions. The merge started no deployment. A second smoke test on the committed tools passed all 90 HTTP samples and 11 Chrome rounds.
