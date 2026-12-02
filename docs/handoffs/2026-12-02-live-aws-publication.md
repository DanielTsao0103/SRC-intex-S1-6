# Live AWS publication receipt - 2026-12-02T18:21:21Z

Requester/owner: Daniel. Tool: Codex and AWS Core. Confirmed request: publish something from the GitHub repository to the existing live AWS site.

## Published release

- Repository: DanielTsao0103/SRC-intex-S1-6
- Source commit: 1e8e4c79fb506cccbab943e549f0f5311ec447ba
- Change in this commit: remove the underline from the header Log in button; existing website/runtime retained.
- Environment: intex / intex-web, account754947719325, us-west-1.
- Version created and deployed through AWS Core: intex-publish-1e8e4c7-20261202T181955Z
- Previously deployed rollback version: gh-1e8e4c79fb506cccbab943e549f0f5311ec447ba-46937376096-1
- Source artifact: s3://elasticbeanstalk-us-west-1-754947719325/intex/gh-1e8e4c79fb506cccbab943e549f0f5311ec447ba-46937376096-1.zip
- ZIP size: 2186580 bytes. S3 ETag: "127e1abef5b91ab88604497574782470". ETag is recorded as metadata, not asserted to be SHA-256.
- Artifact provenance: existing successful [GitHub Actions build/deploy](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46937376096), attempt1, exact source commit above. Packager runs npm ci, TypeScript typecheck and Vite production build.
- Site: http://intex-web-754947719325.us-west-1.elasticbeanstalk.com/

## Verified after publication

AWS DescribeEnvironments returned this exact new version with Ready / Green / Ok and DateUpdated 2026-12-02T18:20:23.549Z.

Public HTTP checks:
- / returned HTTP200, title SR&C prototype, JS asset ./assets/index-CAcuI6IF.js.
- CSS ./assets/index-nADJ6MMu.css returned HTTP200 and contained the Log in text-decoration:none rule from the published commit.
- /health/live returned HTTP200 and {"status":"ok"}.
- /health/ready returned HTTP200 and {"status":"ready"}.

Readiness verifies the existing runtime's cached read-only PostgreSQL/TLS connection probe; it does not prove application CRUD, schema adoption, migration permissions or persistence of all user flows. The site remains HTTP; DNS validation and HTTPS work are still separate.

## Execution and concurrency record

The initially selected main commit9503197 was already auto-deployed. Codex requested a rerun of workflow46935951265; it waited in the runner queue, then was canceled before any deploy job. Attempt2 is confirmed completed/cancelled; its build job was canceled. Attempt1 was the earlier successful build/deploy.

Meanwhile a teammate committed1e8e4c7 and its own workflow46937376096 succeeded. An exact-version guard stopped the older direct-release attempt before any AWS mutation. Codex inspected the one-file CSS diff, confirmed the newer successful workflow, and reused that newer artifact instead of rolling it back.

Authorized AWS mutations actually completed: CreateApplicationVersion, then UpdateEnvironment with VersionLabel only. No new source edits, environment option changes, IAM grant, secret-value retrieval, database migration or schema/data write. Existing app, roles, networking and database were retained.

## Rollback

If needed, update intex-web to the previously deployed version gh-1e8e4c79fb506cccbab943e549f0f5311ec447ba-46937376096-1, then wait for Ready/Green and repeat /health/live and /health/ready. This receipt records the recovery target; no rollback was performed.

## Follow-up

The access check is now backed by a real AWS Core publication, not just IAM simulation. Core can run the current deployment path. Data Analytics plugin registration remains a separate issue. Keep future app feature work and database migrations in their reviewed vertical-slice workflow.

This documentation-only receipt is committed with [skip ci] to prevent a second automatic deployment solely to record this already verified release. It does not skip the source artifact's completed build/typecheck/deployment checks.
