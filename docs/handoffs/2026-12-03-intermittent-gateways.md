# Intermittent 502 responses outside release checks

## Verified observations

On December 3 UTC, after the [inquiry release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47087124398) and before the next scheduled release, three independent monitors on the same machine recorded real HTTP 502 responses. This table counts observations through 15:44 UTC. It cannot estimate a site-wide error rate.

| Monitor | Home | Ready | Public page API | UTC minutes with 502 |
| --- | ---: | ---: | ---: | --- |
| Original Node client | 7 | 3 | 0 | 12:06, 12:10, 12:25, 13:22, 14:09, 14:27, 14:57, 15:21 |
| Fresh HTTPS | 0 | 2 | 2 | 13:16, 13:44, 15:17, 15:21 |
| HTTP/2 via curl | 2 | 0 | 0 | 13:20, 15:26 |

The 16 failures occurred in 14 separate rounds. Each round included a successful response on another route. The six failed fresh HTTPS and HTTP/2 samples each had a 200 from the same route one minute before and after. Treat transport failures with no response as a separate category. Replacing the sampling client alone cannot fix a gateway failure.

The readiness handler in `server.mjs` returns 200 or 503. None of these three handlers explicitly returns a 502. The observations alone cannot tell whether the gateway lost a target connection, received an invalid response, or forwarded a proxy error. They do not prove a database outage or a particular idle timeout issue.

## Operational follow-up

The release monitor now adds a fixed `gatewayHint` only for 502 responses. A recognized Server header yields `load-balancer` or `web-proxy`. All other values yield `unknown`. Raw headers, body content and software versions stay out of the record. A hint alone cannot establish the root cause. Previous samples lack this field and cannot be retrospectively attributed.

For each affected minute, compare the load balancer's HTTPCode_ELB_502_Count, HTTPCode_Target_5XX_Count and TargetConnectionErrorCount with the minimum HealthyHostCount. Check the corresponding Beanstalk events, instance restarts and existing proxy error records. Use the same UTC minute and the adjacent minutes. Correlate target and load balancer status separately when access logs are available. Do not tune a timeout until the failing connection and its two effective settings are known. Compare both sustained and sparse traffic after a change.

Run `node --test deploy/beanstalk/monitor-release.test.mjs`. Nine tests passed using synthetic data. The new loopback test covers two recognized server families, a misleading prefix, an absent header, an ordinary readiness failure and a success. It confirms one request per observation and no raw header or body data. This change runs outside the packaged application. No runtime, AWS or notification setting changed.
