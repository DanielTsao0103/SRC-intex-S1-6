# How to run a private SR&C field practice visit

Use the [staff sign-in](https://solomonriseandcare.1-06.is404.net/#/login). You do not need an AWS login, database connection or GitHub password to use the app. Use fictional information only. The private practice project uses a generated note and simulated coordinates at (0, 0). A review does not publish a visit or update public totals.

## Get access or recover it

1. A current site Admin opens [Field review](https://solomonriseandcare.1-06.is404.net/#/admin/field-review) and reads **Field training**. The saved panel identifies the recorder and reviewer usernames, including whether either employee is disabled. This is the authoritative list for this environment.
2. In [Employees & roles](https://solomonriseandcare.1-06.is404.net/#/admin/employees?task=directory), find those exact usernames. Use **Reset password** for each tester who needs a new password. Use different generated passwords. Share each one privately with its assigned tester through a password manager. Enable the accounts only while supervised testing is underway. Both use the Editor role, which also grants ordinary Editor access elsewhere in the app.
3. Sign in to the two accounts in separate browser profiles or on different devices. Two tabs in the same profile normally share one login. The main Admin can stay signed in separately.
4. After testing, disable both training accounts in the directory. Reload and check for **Disabled**. The pairing and review history remain available for the next exercise. Repeat step 2 for the next session.

A site Admin can issue a new password without knowing the old one. The existing login system stores a salted password verifier. Keep passwords, recovery codes, cookies, access keys and database credentials out of this public repository, task cards and screenshots. If no Admin can sign in, contact the designated course environment owner for account recovery. Never share a personal AWS login.

## First setup only

If a pair is already displayed, reuse it. Otherwise the Admin creates two dedicated Editor employees in **Employees & roles**. Give each a unique username starting with `training.` and a clear display name indicating recorder or reviewer. In **Field review**, select the two roles, verify the names, check the confirmation and choose **Set up field training**. Reload and verify both names. The pair is fixed for this course environment. Reset credentials or re-enable these same accounts if a tester changes.

## Send and review

1. The recorder opens the [field app](https://solomonriseandcare.1-06.is404.net/field/?training=1), then **Review & send** and **Check database connection**. Use **Queue training visit** once. This saves a fictional record on that browser. It uses no personal GPS or camera.
2. Choose **Send training visit** while online. Wait for a server receipt. If the response is lost, use **Retry pending visit** on the same device. Check **Delivered for staff review** and the receipt revision on the saved card. Both Records and Review & send show this receipt after an offline reload. The queue count excludes delivered versions.
3. The reviewer chooses **Field entries pending review** on the staff overview. Visits load automatically. Use **Load older visits** at the bottom if the visit is beyond the newest 100. Match the entry and revision, enter a review reason and approve or reject the saved visit. Ignore the separate simulated example.
4. The recorder opens **Field review** with all statuses and verifies the same revision, decision and reason. A device-local queue alone does not establish delivery.

## If a step is missing

- **Wrong screen or account** — sign out and check the selected username. Reopen the field app while online after closing other field tabs so an older offline version can finish updating. Preserve browser data while any drafts remain unsent.
- **No setup panel** — confirm the site Admin is signed in and the course release is active. The package enables `FIELD_TRAINING_ENABLED`. Explicit environment overrides take precedence. The separately configured operational service, `FIELD_CONNECTION_ENABLED`, takes priority over practice mode.
- **Unable to connect** — the Admin checks that both selected accounts are active Editors. A Viewer, an unlinked employee or the setup Admin cannot send or decide a practice visit. Do not guess database identifiers.
- **Real program data** — this exercise covers private text visits only. General operations need [separate approved identity links and project assignments](2026-12-02-drew-field-database-connection.md). Use the separate encrypted operational recorder for photos, stories, people counts and business metrics after its owner-approved activation. They are unavailable in this fictional text exercise.

## Maintainer notes

The Admin setup uses `GET` and `POST /api/v1/field-training`. The transaction creates two dedicated project identities and a planned Education project. It records the explicit pair and setup actor once. There is no separate login credential on those project identities. Retries reuse the saved pairing. The deployment performs no enrollment on startup.

The standard bootstrap, queue, receipt, visit and review services keep practice entries separate from operational work. Training is restricted to this project, generated test coordinates and one assigned recorder and reviewer. For a temporary pause disable the two directory accounts. To turn off the training feature across the environment, the environment owner can set `FIELD_TRAINING_ENABLED=false` and verify that setup disappears. Preserve existing records and local drafts.

## Recover a delivered visit

Moving a record to Trash affects this browser only. Open **Records**, expand **Trash** and choose **Restore entry**. When the saved contents match a delivery receipt, the card shows the delivered revision even offline. You do not need to queue it again. Check the latest decision in **Field review** while online. A changed or previously unsent capture still needs review before sending. Keep the browser data until you have verified delivery.
Full field continuation: the explicit `?training=1` entry retains this generated text-only exercise. It has no GPS/camera form and is separate from the passphrase-encrypted operational recorder. Operational legacy/full APIs require MFA; the existing synthetic-only training gates retain their restricted pair/project policy. A training feature flag never enables version2 capture/public APIs.

