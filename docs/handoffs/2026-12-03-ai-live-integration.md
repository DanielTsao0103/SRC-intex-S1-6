# AI integration into the connected staff app

Owner/requester: Drew. Branch: `codex/ai-live-integration`. Codex implementation dated December 3, 2026.

## Requirement basis and implementation

**Original client / project brief:** inquiry classification, possible-spam detection, suggested staff routing, editable email drafts and donor updates from approved field records. See the [authoritative PRD](../INTEX_Team_1-06_PRD.html). **Confirmed direction from Drew:** OpenRouter cloud models, backend-only credentials, beneficiary personal information removed, human approval, logged corrections, manual fallback and a target of about $5/month subject to usage and the approved budget. Evaluate competing models on at least 30 realistic inquiries before production activation. These are project decisions, not additional course rules.

**Implemented candidate:** the real inquiry detail has an AI assistance panel for Admin/Editor. The live Email page offers Admin donor drafts by month. Generation, edits, reasons and approvals persist through the existing restricted PostgreSQL pool using `ai_run`, `ai_override`, `ai_source`, `ai_public_source` and `audit_event`. No migration, new dependency, separate database or locally loaded model is required. Viewer access is denied. Session, CSRF, current source revision and version checks apply. Staff select the actual owner through existing inquiry controls. The application does not send email: staff copy an approved draft, choose the recipient and send through their email tool. No automatic publishing is added.

**Privacy tradeoff:** only fixed vocabulary selections and boolean message signals leave the backend. Names, emails, phones, raw messages, photos and private field stories are excluded. The model has no tools or database access. Reply drafts are deliberately generic first acknowledgements; the model cannot fully answer a raw inquiry it has never seen. Donor prose is a generic introduction. Exact figures and citations come from the existing SQL view and immutable source snapshots; numbers and links are rejected in the generated introduction. Copy checks approval and source clearance again. An already sent email cannot be recalled if a source is later withdrawn; the public verification link stops serving it.

**Activation gate:** no key was present in the inspected AWS environment. Manual mode works without one. Automatic post-intake triage requires both a configured key and `AI_AUTO_TRIAGE=true`; default is off. Intake commits before optional generation, so a provider failure cannot lose it. This best-effort hook is not a durable background queue: an interrupted generation remains pending and staff can generate a new draft. Review required before external use is enforced at the copy workflow; any staff member can still manually copy visible text outside that workflow.

## Configuration and budget

Use the existing Daniel project environment: account `754947719325`, region `us-west-1`, Elastic Beanstalk `intex-web`, application `intex`. Store `OPENROUTER_API_KEY` through an approved AWS secret/environment reference, never in a Vite variable, browser or Git. Reuse the existing application role only if it already has the required secret access; permission expansion needs separate approval.

Optional backend settings: `OPENROUTER_MODEL` (default `anthropic/claude-haiku-5.5`), `OPENROUTER_PROVIDERS` (default `google-vertex`; comma-separated explicit allowlist), `AI_AUTO_TRIAGE` (default off). The provider request requires supported structured output, no provider fallback, denied data collection and zero data retention. SR&C must verify the provider/account terms and ownership; a request setting alone does not establish contractual compliance.

The service allows 300 nonmanual generations per database calendar month, including failed reservations, with two concurrent requests per process, a 20-second provider timeout and a 1,000-token output limit. This request cap is **not a dollar guarantee**: prices, inputs and token use vary. Set the OpenRouter key/account spend limit to the approved budget and monitor reported costs. Manual drafts bypass inference and its quota. No extra AWS resource was provisioned for this candidate.

## Verification and model readiness

**Verified locally:** all 26 frontend verification suites and production public/field builds passed. The real PostgreSQL 18 restricted-runtime suite passed 21 existing checks, followed by all four new AI unit/integration checks. Coverage includes authentication, CSRF, omitted personal text, repeat requests, correction audit, stale version conflicts, immutable approval, provider failure, quota, manual fallback, approved donor sources, and withdrawal blocking copy and public verification. A JSDOM interaction check covers request contents, correction-before-approval and approved-copy behavior. This is not physical-device, manual accessibility or hosted staff acceptance testing. The disposable database was stopped to release memory.

**Verified live provider, synthetic inputs only:** [recorded evaluation](../verification/ai-private-signals-2026-12-03.json), [historical v1 fixtures](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/fe8f98219c50e23f5df26597fe18879a7090bade/docs/verification/ai-synthetic-fixtures.mjs). Haiku via Google returned valid structured output on 30/30, but matched all four proposed expected labels on **21/30 (70%)** with deliberately empty declared form fields. These labels are proposed expectations, not client-reviewed ground truth. Most misses involve university/business routing and ambiguous pillars after information reduction. One reply and one donor introduction also passed output validation. Total reported provider cost for the 32 calls was approximately **$0.006748**. This does not establish monthly cost or sufficient accuracy. The older raw-text harness results do not validate this privacy-filtered integration.

To repeat with another approved model/provider, load the key through a local ignored environment file, set `OPENROUTER_MODEL` and `OPENROUTER_PROVIDERS`, then run `node --env-file=/absolute/path/to/ignored.env docs/verification/evaluate-ai.mjs /absolute/path/to/new-results.json`. The original evaluator made 32 paid requests. The current evaluator makes 30 paid triage requests. See the [v3 report](2026-12-03-ai-triage-briefing-verification.md). Never pass the key on the command line. Keep independent result files; the script refuses to overwrite one.

**Open before activation:** compare competing available models under approved privacy routes on at least these 30 cases; review expected labels and actual intake field coverage; agree an acceptance threshold; verify provider terms, SR&C account ownership and budget. Do not enable automatic triage based on the 70% result. No real production contact or beneficiary data was sent for evaluation.

## Release record

Prepared against main `5dc0b74`; subsequent team commits must be retained before merge. AWS read-only inspection observed Daniel's assumed `Intex-AppDeployer/student-admin` session and the successful `gh-8b47ca8014d052b6bd63459f9757321260fc9540-47174976782-1` rollout. CloudShell previously could not retrieve credentials. No AWS credential, IAM or database setting was changed during that inspection. Source publication, CI, deployment version, health and hosted acceptance must be recorded separately below when verified.

Rollback: redeploy the previous successful application version through the established release workflow. No schema rollback is needed. Existing AI records remain private and retained. For an inference outage, remove/disable the backend key and leave `AI_AUTO_TRIAGE` off; staff can continue manual intake, assignment and draft review.

### Merged release and approved testing key

**Verified source publication:** [PR #69](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/69) merged as `9f37af1c7f03a3d497de51e31a29fcce6d39b720` on December 3 at 18:51:52 UTC after all four PR CI jobs passed. The [main release workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47178592786) also passed database, frontend, ZIP and packaged-runtime checks before deploying. Expected application version: `gh-9f37af1c7f03a3d497de51e31a29fcce6d39b720-47178592786-1`. Rollback version: `gh-8b47ca8014d052b6bd63459f9757321260fc9540-47174976782-1`.

**Verified live HTTP at 18:59:09 UTC:** liveness and database readiness returned 200; both inquiry AI history and donor drafts returned 401 signed out; an unknown public source returned 404; the public frontend bundle contains the new protected-source review UI. **Verified AWS deployment:** the main workflow completed successfully for the expected application version. Seven temporary Red observations had successful database/staff checks; Green with database/staff checks passed consecutively at 18:59:28 and 18:59:40 UTC. These probes do not establish signed-in workflow acceptance or provider configuration.

**Confirmed testing authorization:** Drew explicitly approved storing the existing local OpenRouter key in Daniel's AWS application for staff-triggered testing, acknowledging account access and charges. This is not approval of automatic triage, provider privacy terms or SR&C account ownership for production. The key has **not** been saved in AWS. CloudShell's credential metadata service returned 500. Browser file upload requires the ChatGPT extension's file URL permission, which was not changed. A private temporary import file contains only the four AI backend settings, including `AI_AUTO_TRIAGE=false`; it is outside Git and must be deleted after import. Preserve all existing DB secret references and other environment properties. No IAM, production data or schema changes were made. Staff sign-in is also needed for hosted acceptance. Never paste the API key into chat or a PR.

### Testing setup returned; AWS configuration deployment denied

**Verified result, December 3 at 19:36 UTC:** Drew returned browser control with upload enabled and an Admin staff session. The approved four-setting import succeeded and preserved the six existing environment properties, including DB secret references. AWS retained `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_PROVIDERS` and `AI_AUTO_TRIAGE=false` in its configuration. This supersedes the previous pending-upload state. The private temporary import file was removed; the key was never printed or committed.

**Actual activation blocker:** the configuration deployment failed at 19:17:59 UTC. AWS explicitly denied `cloudformation:UpdateStack` to `arn:aws:sts::754947719325:assumed-role/Intex-AppDeployer/student-admin` for stack `arn:aws:cloudformation:us-west-1:754947719325:stack/awseb-e-n9hkzu7pfg-stack/83714dd0-edcf-11f1-80bf-026587bbd3e9`. The running app still reports AI unconfigured. AWS health recovered to Ok. Running teammate application version remained `gh-012427eff9505ea9954ea69d7883d8e96c9fe2d8-47181259125-1` (PR #71); its source retains the AI integration. No IAM changes were attempted. The console's Switch back action targets a different account, so it was not used.

**Verified hosted manual workflow:** created one clearly labeled synthetic inquiry `INQ-7330c29f-a633-4d28-adfc-149886c530fe` with an `example.invalid` address; created a manual reply, saved a correction with a reason, approved it and reloaded. The approved text was immutable, the correction history survived, and Copy approved draft confirmed a fresh approval/source check. The synthetic inquiry was archived with history retained. No email, public content, donor figure or real contact was changed. Hosted inference and donor generation remain unverified because the key has not reached the running backend. Automatic triage remains off.

**Owner handoff / proposal, not applied:** Daniel or an AWS IAM administrator can grant the following narrowly scoped statement to `Intex-AppDeployer`, or use an already authorized identity to retry the configuration deployment. This is the observed missing permission; AWS may reveal additional requirements after it is resolved. Do not add broad administrator access or change the instance role. Any agent-applied IAM expansion requires action-time confirmation.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "UpdateExistingIntexEnvironmentStack",
    "Effect": "Allow",
    "Action": "cloudformation:UpdateStack",
    "Resource": "arn:aws:cloudformation:us-west-1:754947719325:stack/awseb-e-n9hkzu7pfg-stack/83714dd0-edcf-11f1-80bf-026587bbd3e9"
  }]
}
```

After authorization, retry only the four AI settings, retain `AI_AUTO_TRIAGE=false`, verify stable health and staff-triggered generation on a fresh synthetic inquiry, then archive that test. Keep production model, privacy, ownership and budget acceptance separate.

### Retry reached an S3 denial

**Verified December 3, 2026:** Drew reported the settings absent; the console confirmed only the six original properties. The previous transient post-failure configuration view was not proof of durable storage. Reimported the four approved AI settings with `AI_AUTO_TRIAGE=false`; review showed exactly four changes. The first apply was rejected because teammate release `61c3e00` was in progress. After workflow `47189618364` succeeded, the retry started at 20:01:05 UTC and failed at 20:01:14 with `Service:AmazonCloudFormation, Message:S3 error: Access Denied`. The old `cloudformation:UpdateStack` denial did not recur. Readiness remained HTTP 200. No IAM change or inference was performed; the temporary credential import file was removed.

CloudTrail [UpdateStack event e3270e03-8bcb-425a-8c8a-bfc4a1c8d1fd](https://us-west-1.console.aws.amazon.com/cloudtrailv2/home?region=us-west-1#/events/e3270e03-8bcb-425a-8c8a-bfc4a1c8d1fd), request ID `8d3a2f14-db60-40fe-a69b-64f556429a77`, confirms `ValidationException` and the same S3 error; request/response parameters are null. The denied S3 object, operation and effective principal were not identified. **Proposal for Seth/admin investigation:** check `s3:GetObject` access to the CloudFormation template used by this Beanstalk environment, including identity and bucket policies. The established deployment bucket is `elasticbeanstalk-us-west-1-754947719325`; confirm the actual template bucket/key before granting access. AWS's [specific troubleshooting guidance](https://repost.aws/knowledge-center/cfn-s3-access-denied-error) also covers missing objects and conditional KMS/ownership causes. Do not infer a need for S3 FullAccess, bucket-wide access or KMS changes from the generic error. Seth owns identifying/scoping the S3 authorization fix, then Codex can retry. Automatic triage remains off and live inference remains unverified.
