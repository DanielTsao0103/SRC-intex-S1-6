# Field design: Solomon Islands connectivity, costs and power

Desk research checked December 2, 2026. Primary operator, regulator, government and UNDP sources only. This is not an on-site coverage/speed/charging survey. Site-specific carrier, device, language, charging and budget confirmation with SR&C remains open. Publication/review dates are distinguished from event dates; stale evidence does not establish current field conditions.

## Connectivity: Honiara versus provinces

Our Telekom's [November 27, 2025 capacity-upgrade notice](https://www.ourtelekom.com.sb/our-telekom-accelerates-4g-lte-capacity-upgrade-across-10-additional-key-sites-in-honiara/) describes congestion and planned work at ten Honiara sites. It establishes that city service can have capacity constraints; it does not prove the upgrades are now completed or a particular office's speed.

The government's [SINBIP handover report](https://solomons.gov.sb/from-vision-to-reality-161-telecommunications-towers-delivered-nationwide/) is displayed with a 10/08/2026 publication date and describes a July 31, 2026 handover. It reports 161 towers across nine provinces, including Guadalcanal, Western, Malaita and Temotu. Its stated coverage expansion is an official infrastructure claim, not measured uptime or usable bandwidth at SR&C worksites. Do not translate population coverage into a guarantee for every village or use headline tower counts as slow-3G evidence.

The regulator's [downloadable coverage-map register](https://tcsi.org.sb/market/coverage/maps) distinguishes Honiara-specific maps from national technology/backhaul maps. The page says reviewed August 4, 2026, but the listed maps are dated July 31, 2020. They are historical context and cannot resolve present coverage after newer towers. Operator/site confirmation remains required. Maps are not embedded in the field app or mandatory downloads.

**Design response (implementation/proposal):** cached field shell and explicit local saves are implemented, with no dependency on a live map/video. Treat the device connection indicator as a hint, never proof an API request succeeded. Local queue exists; acknowledged delivery, retry/backoff and persisted resumable photo uploads remain required future implementation. Keep low-bandwidth/reconnect tests even in Honiara.

## Data costs and expiry

The operator's [current Personal Mobile page](https://www.ourtelekom.com.sb/personal/personal-mobile/) displays these GIGA plan examples at the check date:

| Allowance | Displayed price | Validity |
| --- | --- | --- |
| 1 GB | $6 | 1 day |
| 4 GB | $10 | 1 day |
| 35 GB | $200 | 30 days |

The extracted GIGA text does not explicitly establish currency or tax treatment; prices above reproduce its dollar symbol and are not USD conversions. Verify SBD/tax/current availability with the operator before budgeting. The 16-GB entry has an inconsistent subsidiary label, so it is excluded. The page also lists older-looking mixed bundles with different tax-inclusive figures; those are not silently reconciled. Bmobile's official data page could not be retrieved; no second-carrier price comparison is claimed.

**Design response (implementation/proposal):** small first-load assets, local font cache and compressed photos reduce repeated transfers; short expiry makes completed transfer useful, not just low theoretical per-MB cost. Current provisional photo limit is 250,000 bytes per compressed image, at most four images per record. These client limits need backend/product agreement. Metadata/photo acknowledgments must be separate and retries must avoid retransmitting completed chunks. No billing savings claim or budget approval.

## Power: Honiara versus provinces

UNDP's [March 16, 2026 analysis](https://www.undp.org/pacific/blog/energy-access-and-affordability-solomon-islands-how-much-power-enough) reports a pronounced geographic access gap: urban Honiara is close to universal access in its survey, while Makira-Ulawa, Temotu and parts of Western Province have roughly half or more households without electricity. It also describes affordability pressures. Electricity access here is not a measurement of continuous power or a field worker's available charging hours; do not mix this definition with older grid-only census statistics.

**Design response (implementation/proposal):** retain committed drafts/photos across closure and interrupted work; no video requirement, animations or continuous high-accuracy tracking. GPS requests are discrete with timeouts. Photo processing is sequential and images are resized. Native desktop compression/retention has been checked, but battery use, peak decode memory, GPS cold-start and low-cost Android stability remain unverified. Pending resumable upload/backoff must avoid wasteful repeated radio activity. Ask staff about real shared phones, storage pressure and charging routines before acceptance.

## Evidence and remaining field work

Implemented/tested locally: isolated shell, offline reopening, compressed photo-file storage, local queue, explicit storage failure and local conflict preservation. Desktop checks do not substitute for Android hardware or real slow-3G transfer/readability measurements. Still collect staff device/browser versions, locations/carrier signal, current bundle currency/tax/expiry, charging availability, language needs and observed task timings. No personal beneficiary information is needed for these checks.
