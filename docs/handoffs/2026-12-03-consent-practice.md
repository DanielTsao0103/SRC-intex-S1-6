# Consent withdrawal course exercise

**Daniel’s request.** The [hosted audit](2026-12-03-five-round-hosted-qa.md) found no suitable website grant to withdraw. This exercise checks the public page portion of [CONS01](../prd-readable.md#story-and-photo-consent) without using anyone’s pictures or changing a real grant. It leaves one permanent synthetic record and its history.

## Hosted result

**Verified on December 3, 2026 UTC.** On [release 59481e8](2026-12-03-monitored-consent-release.md), the Admin created one `course-consent:v1` exercise. The training sign-ins stayed disabled. After reload the grant was active and an independent visitor could read the fictional text. Cancelling withdrawal kept the page visible after reload.

The Admin confirmed withdrawal at 05:49 UTC. Reload preserved the timestamp and administrator attribution. Neither reset nor another withdrawal was offered. The existing visitor after reload and a new visitor tab both showed **Page not found**. The anonymous API returned HTTP 200 before and after withdrawal. It returned the practice page before and `page: null` afterward. Both responses used `no-store`, and the page stayed out of the public navigation.

**The one-time exercise is complete on this environment.** The procedure below describes the original run. Reopening the record cannot reset it. No real person, image file or cache purge was involved. [Photo rules](https://trello.com/c/KLFPO4Nd) · [Publication](https://trello.com/c/LvknVM1o)

## Run once

1. In course mode, sign in as an Admin and open **Image consent**. Keep the [training accounts](field-training-access.md) disabled. The exercise reads the two synthetic database identities created by the earlier training enrollment. It requires no staff sign-in for either identity.
2. Select **Create or reopen the public practice page**. This explicitly publishes a fictional text page at `#/course-consent-exercise`. Anyone with the link can see it. The page is absent from the menu, footer, editor and page quota. A conflicting draft address or existing reference stops setup and rolls back the transaction.
3. Confirm the record reads **Course exercise · fictional adult** with reference `course-consent:v1`. In a separate signed-out browser, open that address and check for **Course exercise · fictional consent**. Reload the Admin screen to verify persistence.
4. Select **Withdraw practice consent** on that record. Cancel to check the page remains. Then select the same action and **Confirm withdrawal**. Reload both windows. The visitor should lose the page and the Admin should see the original withdrawal time. Repeat attempts cannot create a replacement or republish the page.

## How it works

Creation requires the ordinary Admin write checks, `FIELD_TRAINING_ENABLED=true`, and operational field mode off. The only accepted setup body is `{"confirmPractice":true}` on `POST /api/v1/consents/practice`. The server verifies both active synthetic domain identities and their editor roles against the fixed enrollment receipt. The simulated evidence uses distinct recorder and reviewer identities. The setup audit records the authorizing Admin’s staff ID. It is a simulation and provides no evidence of a human reviewing real consent.

The publication lock serializes setup, retries and the [ordinary withdrawal](2026-12-03-media-consent.md) in PostgreSQL. The public read uses the same `safe_public_content` view as the editor. Turning off course mode stops setup. Existing grants remain available for withdrawal. There are no startup writes, migrations, permission changes, new accounts, field submissions, email deliveries or file uploads.

## Evidence and limits

**Verified locally.** All 10 checks in the disposable PostgreSQL integration run passed with the restricted application login. Coverage includes role checks, missing enrollment, disabled course mode, conflicting draft rollback, concurrent setup, disabled training logins, one publication, one withdrawal audit and zero field links. Separate Chrome sessions over local HTTPS confirmed creation, reload, cancellation, withdrawal and a fresh visitor read. SQL retained one link and zero eligible public revisions after withdrawal.

This text-only simulation cannot establish file access revocation, external cache removal, field story consent, guardian evidence or a real independent review. Keep those [acceptance checks](../prd-readable.md#consent-withdrawal) open.
