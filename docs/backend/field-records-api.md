# Connected field API, version 2

Implemented locally; [owner activation and acceptance are pending](../handoffs/2026-12-02-drew-field-completion.md). The production client uses `/api/v1/field/records`, extending the text-only legacy connection without dropping unsupported facts. Existing staff cookie sessions, mapped active Admin/Editor roles and current second factor protect private reads. Writes additionally require Origin, session CSRF and exact `X-Field-Staff-Id`. Viewer/self-review are rejected. `FIELD_CONNECTION_ENABLED` defaults off; `FIELD_STAFF_ACCOUNT_MAP` requires a verified one-to-one staff/domain link; server-verified Cognito MFA is reused when configured; password mode requires secret-backed `FIELD_MFA_SEAL_KEY`, which never reaches capture storage.

| Route after `/api/v1` | Contract |
| --- | --- |
| GET `/field/security`, POST `/field/security/enroll`, POST `/field/security/verify` | Session-bound pending enrollment, replay-checked authenticator or single-use recovery,15-minute proof. No password-only reset of an enrolled factor. |
| GET `/field/records/options` | Real eligible project/business/pillar references and authenticated recorder. An Admin requesting `?catalog=summary` also receives project and business counts (total, eligible, archived, unassigned), excluding the training project. No additional names are returned. |
| POST `/field/records/sync` | Stable client/operation UUID, base revision and strict four-type snapshot. Transactional private facts/evidence/photo reservations; identical replay returns original receipt. Stale base preserves both revisions. |
| POST `/field/records/retire` | Idempotently retire an unaccepted operation for correction; preserve an audit/tombstone and return the original receipt if already accepted. Old retired operations return 410; corrected data keeps the client UUID with a new operation UUID. |
| GET `/field/records/:revision/recovery` | Owner-only server-confirmed conflict resolution and chosen new base; original captures/files remain retained. |
| GET `/field/records/:revision/photos/:media` | Server-confirmed offset/hash/size/completion. |
| POST same | Expected offset and base64 chunk, decoded maximum32768bytes; exact replay accepted, conflicting bytes/offset rejected. |
| POST same + `/complete` | Whole JPEG/hash/dimensions/metadata checks before sealing. |
| GET same + `/bytes` | Authenticated private bytes; current withdrawal checked. |
| POST `/field/records/:revision/delivered` | Durable delivery ACK after all photos complete; not review approval. |
| GET `/field/records` |Up to 20 results with a `before` cursor and optional `scope=mine`. Omit `review` or use `all` for latest revisions. Use `pending`, `approved` (latest approved and not live) or `rejected` for latest revision queues. Use `published` for the actual current release, including when a newer revision exists. Filtering precedes pagination. Upload receipt is separate. |
| GET `/field/records/:revision` | Private canonical capture, consent proof/decisions, photos, history/conflicts. |
| POST same + `/consents/:consent/verify` | Independent immutable verified/rejected decision and reason. |
| POST same + `/review` | Independent entry/report approval/rejection atomically; incomplete uploads/conflicts/unverified consent block approval. |
| POST same + `/resolve` | Explicit server/incoming choice with reason; new pending revision retaining both photo-bearing originals. |
| POST same + `/release` | Admin approved-revision clearance of title, summary, province and optional photo with a separately cleared public description, operation UUID; database guards remain authoritative. |
| POST same + `/withdraw` | Admin reasoned consent or release withdrawal, audit/history retained. |
| GET `/public/field/results` | Current public releases with optional `pillar` list, `province` and `entryType` filters. Server groups program codes and totals by province before limiting details. Employee snapshots and monthly rows apply only to views including business reports. See [API contract](api-contract.md) for preview rules. Includes measure dates, separate currencies and bases, and cleared photo descriptions. No private names or GPS. |
| GET `/public/field/photos/:release` | Current release eligibility rechecked on every direct request. |

Private/public responses are no-store. Public endpoints require enabled service but no staff session. Full capture/receipt types are in `prototype/src/field/complete/model.ts`, strictly enforced by server `fieldPayload.mjs`. Four types: visit, people_served, business_metrics, story. Four JPEGs maximum,250KB/1280px each; at most20 complete consent grants. Metadata is bounded to1MB to accommodate a multilingual full roster, separately from the static first-load budget. Exact private GPS acquisition facts remain in immutable receipts/core observations; public location is separately cleared coarse province.

Retry the same saved operation after renewing the same account’s session/MFA. Never invent a new client UUID to hide an error. Foreground/manual retry works without Background Sync; browser force-stop may suspend background delivery. Lock removes auxiliary background material while retaining passphrase-encrypted snapshots. [User/recovery guide](../field-app-guide.md).

The existing teammate training service is separate. `FIELD_TRAINING_ENABLED` alone permits only its paired, generated text visit/review and never enables any version2 or public endpoint above. Operational mapping takes priority, requires MFA and excludes the reserved training project. `/field/?training=1` has no real GPS/camera form.

### Typed targets

The existing write-gated sync accepts a numeric targetId as before. Alternatively send targetId equal to the string new, a targetName (1–120 characters, no control characters), targetKind and one pillar code EDU, BASIC or JOB. The existing capture transaction checks replay before resolving a name, locks the normalized kind and name, and returns a numeric ID in the accepted snapshot. One unique same-kind match must already have the selected pillar. Ambiguous, archived, training or incompatible names cannot create another record or change assignments. New names create a staff project (active) or business (ownership unknown) and a pillar link in that transaction. The normal review and public release gates still apply.
