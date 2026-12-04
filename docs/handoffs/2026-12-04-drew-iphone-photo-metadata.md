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
