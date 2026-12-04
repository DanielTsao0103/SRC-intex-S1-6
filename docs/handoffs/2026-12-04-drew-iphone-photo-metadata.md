# iPhone field-photo delivery: JPEG metadata fix

**Requester/owner:** Drew Ferguson. **Tool:** Codex. **Branch:** `codex/field-iphone-photo`, based on refreshed main971d4c2. **Confirmed request:** troubleshoot iPhone photos failing delivery, fix photo preparation without changing existing capture/queue/admin logic. Drew reports Android camera/compression/queue/admin delivery worked December3; this is user-reported physical-device evidence, not a new automated certification.

## Verified cause

Drew supplied the live `/field/` URL and an iPhone screenshot of a fictional visit. All150,043 photo bytes were confirmed uploaded, then the server returned `photo_metadata_not_allowed`. This is not a file-size rejection or proof that compression never ran. The existing photo-completion route calls `inspectJpeg`, which rejects APP1(EXIF/XMP), APP13(IPTC) and COM(comment) header segments. It intentionally protects private metadata.

A generated red canvas image reproduced the engine difference before changes: desktop WebKit27.2 emitted a5,805-byte JPEG containing EXIF and the unchanged production validator rejected it with the same code; desktop Chrome158 emitted a2,561-byte JPEG accepted by that validator. No private photograph or live submission was used. Existing pixel re-encoding alone did not guarantee absence of encoder-added metadata.

## Narrow correction

`prototype/src/field/capture.ts` now removes exactly those forbidden JPEG header segments from the browser's newly encoded JPEG **before it is saved, hashed or queued**. It retains dimensions, color-profile/other encoding segments and every byte from the scan onward; it does not interpret entropy bytes as markers. Malformed/truncated output rejects without committing a new photo. Already-clean JPEGs retain the same Blob.

Unchanged: existing resizing/quality loop, maximum1280px/250,000 bytes/four photos, accepted input formats/limits, photo IDs and original size accounting, GPS, consent, draft transactions, immutable queue operations/receipts/checksums/chunks/retry, auth/MFA, database schema, server validation and admin review. No added dependency, new image-service upload, HEIC converter, server exception or private-data permission change. The screenshot already shows adequate compression; reducing the byte cap would not fix this rejection.

Safari supports browser-specific image formats; this fix addresses the **observed JPEG metadata error**, not every possible iPhone camera/format issue. Sources used for API context: [WebKit Safari17 media notes](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/), [canvas serialization specification](https://html.spec.whatwg.org/multipage/canvas.html). The actual diagnosis rests on the screenshot and locally reproduced encoder/validator behavior.

## Verification

[Native codec receipt](../verification/2026-12-04-field/iphone-photo-codecs.json). Generated portrait and noisy images in real desktop WebKit27.2 and Chromium158 pass the unchanged production JPEG validator after `compressPhoto`. Actual decoder dimensions match declared output dimensions. Separately decoding encoded JPEGs before/after metadata stripping produces identical full-image pixel hashes.

| Codec | Generated input | Compressed output | Output dimensions |
| --- | ---: | ---: | --- |
| WebKit portrait |20,007 bytes|19,564 bytes|900×1200|
| WebKit noisy |3,307,537 bytes|166,926 bytes|540×405|
| Chromium portrait |7,935 bytes|7,773 bytes|900×1200|
| Chromium noisy |2,278,838 bytes|159,689 bytes|720×540|

Focused regressions cover EXIF/IPTC/comment removal, ICC and marker-like entropy preservation, clean-Blob identity, malformed segment rejection and prior compression/cleanup boundaries. Existing encoder doubles now produce structural JPEGs rather than arbitrary strings. Queue and encrypted-vault suites pass independently. Full frontend verification/shipping results and publication receipts are appended after completion below. No native browser result is mislabeled physical iPhone acceptance.

Reproduce: `node prototype/verification/field-capture-checks.mjs`; `npm run verify --prefix prototype`; queue/vault complete scripts. Optional native regression: install Playwright tools in a separate prefix, set `FIELD_BROWSER_TOOLS`, optional `FIELD_WEBKIT_PATH`/`FIELD_CHROME_PATH`, then run `node prototype/verification/field-photo-codecs.mjs`. It uses generated pixels and an ephemeral loopback page, never a staff account or live database.

## Existing blocked entry and release

This change prevents the error for newly prepared photos. It deliberately does **not** rewrite immutable photo bytes/checksums in an existing delivery snapshot or silently mutate uploaded evidence. Repeating the same retained snapshot cannot remove its existing metadata. Keep that record and browser data. After the fixed release is installed, use a fresh fictional test entry and attach/take the photo again; confirm server delivery and separate Admin readback. Repairing an already accepted metadata reservation is a distinct, reviewed recovery action, not an excuse to disable the privacy check or erase evidence.

Save/back up local work before closing tabs to activate an offline-shell update. Do not clear iPhone browser storage. Retest camera and photo-library input on the actual iPhone with a fictional/non-identifying image, including offline queue/reopen/reconnect and Admin readback. Existing consent/review/publication controls still apply.

No owner migration or AWS configuration is needed for this frontend fix. Use a focused reviewed PR and existing build/deployment pipeline. Earlier AWS work was paused; no CloudShell or infrastructure work is resumed by preparing the code. Main merge/deployment and real-device acceptance must be recorded separately, never inferred from a passing local test. Rollback is the prior reviewed app artifact; retain private queued evidence, database history and withdrawal decisions.

## Local check and source-integration receipt

All31 frontend verification suites pass on971d4c2 plus this fix, after updating both the synthetic encoder and its byte-preservation assertions to structural JPEG output. Initial sandbox-only loopback denial was resolved by the authorized local-test run; no application permission was changed. Focused capture and queue/vault suites pass. Connected shipping TypeScript/dual build, actual assembled release HTML and all3 release-page tests pass. An earlier assembly attempt during the verification script's temporary practice build correctly failed the shipping-mode guard; shipping was rebuilt and assembled sequentially after verification finished.

Implementation efb4b95 is published in [PR145](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/145). Main advanced to de5bc18 with an unrelated editor band-width fix. Integration preserves that source change and its exact shared-log follow-up plus Drew's record; no field delivery conflict. Latest package/CI results follow after readback. No merge to main or live deployment is implied by this branch integration.

All four [CI47380993759](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47380993759) jobs passed for1701c7f; PR deployment skipped. Main27b235a subsequently added an editor swatch and another append-only shared-log note. Preserved it, keeping Drew's dated task record before the existing undated tail to avoid repeated append conflicts. Removing only this task block exactly recovers the new main log. No photo/queue/server change from that integration. Latest head CI/release receipt follows.

## Final source and live release receipt — December4,17:05:53 UTC

**Merged, not deployed:** [PR145](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/145) squash-merged at333ed20bf34ef8fdba7daf4d69e551c7f079b442 after all four required [final PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47381617368) passed. The merged-source [run47382100660](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47382100660) also passed frontend/PostgreSQL/package/extracted-runtime. Its deployment job reports success **because the freshness step skipped the superseded bundle**: setup-node/download/readiness/AWS-auth/previous-version/upload/final-verification steps were all skipped. This is not an AWS release receipt. The earlier paused CloudShell repair was not resumed; the requested focused app fix was carried through the existing normal PR pipeline.

**Release blocker:** newer main a5a183e175d6b301abd6c30512a6bc2d206a2bb6 adds website-library photos and retains the field fix unchanged, but [its workflow47382275245](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47382275245) fails two `editor.integration.test.mjs` assertions: exact shipped-photo website-permission inventory (line327 test) and uploaded-photo/logo register count (line364 test,52 actual versus20 expected). These are from the separate photo-library change. Do not waive the inventory/privacy tests, invent permissions, overwrite that teammate's work, or bypass the freshness guard to deploy an older tree. Resolving the library registration/fixture/source-provenance issue belongs to that change's owner/release operator. Retest and use the normal pipeline after resolution; no photo-fix code rewrite is required.

**Independent public readback:** `/health/live` returned200/ok, `/health/ready`200/ready; fresh live `/field/` returned200 and436,312 decoded bytes, SHA256 `d5eb5d6f887c63ef722c147b39cb5b267c087be516a73649026a7b1ffc8d0549`. Its inline code does not contain the new JPEG sanitization error signature. Thus the fix is **not yet live**, despite the green merged workflow. No live photo/data change, database migration, cloud configuration, or rollback occurred. [Machine-readable receipt](../verification/2026-12-04-field/iphone-photo-release.json).

The fixed merged build's offline-shell root/subpath checks pass at499,421 raw installation bytes. After preserving de5bc18 editor work, shipping typecheck/build/actual release assembly plus capture/alignment checks passed; current main's field/server source remains byte-identical to333ed20. Physical iPhone fresh-photo/queue/reconnect/Admin verification stays pending until a real release. Keep the blocked local record/browser storage. The exact old rejected150,043-byte snapshot is intentionally unchanged.

## Deployed release — December4,17:23:20 UTC

**Confirmed authorization:** Drew explicitly requested “deploy it,” superseding the application-release hold for this focused fix. The earlier CloudShell/owner-repair work is separate. Teammate commit9fca095 corrected the library register/tests; the field capture/queue/JPEG validator source remains exactly the tested photo-fix version. No additional photo-fix code was required.

**Verified deployed:** [run47383965581](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47383965581) passed all four required checks and the actual AWS deploy/verification job for9fca095a8d7b836c4c14ff2322473bf145a74e36. Environment `intex-web`, app `intex`, account754947719325/us-west-1, version `gh-9fca095a8d7b836c4c14ff2322473bf145a74e36-47383965581-1`. Beanstalk reached Ready/Green with database/staff ready twice at17:21:57 and17:22:09 UTC. This supersedes the prior blocked/not-live receipt; the earlier skipped333ed20 run remains historical and is not relabeled deployed.

Downloaded the exact workflow artifact (ZIP SHA256 `dcdba726235a4979d4b980d395887b49229e720a41d87b2a08ab47c3bbdde704`). It includes the fix and its worker integrity matches the field HTML. Fresh public HTTP readback: three rounds at17:19:38 and another three rounds at17:23:20 matched both `/field/` and `/field/sw.js` byte-for-byte to that ZIP; all readiness responses200/ready. Final field SHA256 `6dac103d482091eadb1d04b8eaf59b47442bd2a71011495cf56e0b6d4d5bc8b8`; worker SHA256 `3bdd04ff2544b0372b869d257b74312bf64de2fd4b2230b8a8ce1cb6c4f06114`. Public staff setup also200/ready.

Preserved the [full rollout probes](../verification/2026-12-04-field/iphone-photo-live-probes.json): earlier requests mixed old/new workers during rotation; every recorded HTTP/readiness request returned200. AWS verification temporarily reported Yellow/Red while database/staff remained ready, then two Green observations; no cause is inferred or earlier observation erased. [Deployed receipt](../verification/2026-12-04-field/iphone-photo-deployed.json) records checks/version/artifact/rollback.

No manual database migration/DDL, mapping/secret/permission/configuration change or live capture test write was performed. New library migration109 remains separately operator-owned; its production installation is not established by this app deployment. Rollback label before this release: `gh-27b235a55f748b78c7928e3efde539916b9c04db-47381193855-1`; no rollback performed. Retain immutable evidence and current withdrawals through recovery.

**Drew can now retest:** save work, return to Records with signal and allow the app update to load, then close/reopen online if necessary. Do not clear browser data. Create a new fictional test entry and take/attach a fresh photo; verify queue, delivery and Admin receipt. Repeating the existing rejected snapshot still sends its original metadata-bearing bytes; keep that record rather than erase/rewrite evidence. Actual iPhone camera/library/offline/reconnect/Admin acceptance is still Drew's test, not claimed by the desktop-codec or public-release checks.
