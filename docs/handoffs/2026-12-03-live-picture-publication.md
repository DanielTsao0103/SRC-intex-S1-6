# CMS01 live picture publication, December 3, 2026

## Release and rollback

[PR #87](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/87) merged as `6c25d53`. Its [workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47224067002) skipped deployment when newer builds arrived. The [#88 workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47224989042) passed all five jobs and deployed the same editor implementation to AWS Elastic Beanstalk `intex-web` at 23:19:11 UTC. No database migration was required.

- Deployed version `gh-2765753fc8e3fb6ffc22d14ffa094a9142903cf6-47224989042-1`.
- Previous stable version `gh-0d97ede075f1bbc62233517144a28b7cec32c472-47223320026-1`. For an application rollback, redeploy that [previous package](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47223320026) after checking for later releases. An application rollback does not undo content changes.
- Database and staff setup were ready on all 12 checks. After transient Red and Yellow readings, Beanstalk reported Green at 23:21:14 and 23:21:26 UTC. The live homepage, field entry and field service worker matched the #88 package by hash. Through 23:21:45 UTC, all 1,425 monitored HTTP requests returned 200 and 168 fresh browser rounds completed without errors.

## Live Editor check

1. An existing Editor session selected the approved SR&C dark wordmark, saved it privately and reloaded the draft. Visitors still saw the original header at 23:21:07 UTC.
2. Staff published only the header logo. Fresh signed-out browsers at 390 and 1280 px displayed the 900 × 263 image at 46 px high without horizontal overflow. Public settings matched the defaults except for the header logo.
3. Staff restored the original through the same control. By 23:21:46 UTC, all 44 draft fields matched the original on reload and anonymous site settings returned `null` again. The synthetic photo and animation page remained archived.

The updated synthetic MFA flow, picture picker and public recovery checks passed against the #88 package. The live employee form was reachable. A fresh main Admin sign-in with MFA remains for the account holder to complete privately.

[Staff instructions](../../prototype/EDITOR-GUIDE.md#replace-a-logo-or-picture) · [Work log](../ai-work-log.md#2026-12-03t232213z-daniel-live-picture-publication)
