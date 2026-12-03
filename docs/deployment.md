# GitHub collaboration and AWS deployment
Guidance verified against official documentation November 30, 2026.

## SR&C course environment

Follow the [rolling release and rollback guide](backend/rolling-releases.md) for the existing course site. The [release workflow](../.github/workflows/intex-beanstalk.yml) builds the reviewed application and verifies readiness. The early planning notes below are historical.

## They solve different problems
GitHub stores the team's source code, docs and revision history. AWS hosts the running application and its resources. Keep the GitHub repo when deploying to AWS: there is no requirement to move the shared brain out of GitHub.
AWS's EB CLI integrates with Git and can deploy a committed application version. Source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/eb3-cli-git.html
Repository basics: https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories

## Proposed release flow
Reviewed task branch → PR merged to main → build/test/package an identified commit → deploy release to AWS → verify health and critical flows → record version and rollback target.
Initially a designated developer can deploy manually with the EB CLI. Automation can be added later; creating a repository does not require configuring CI/CD immediately. Deployment commands, IAM permissions and target environment must be resolved for the actual app before execution.

## Scope of the AWS work
GitHub does not remove the ordinary deployment tasks: build React assets, start the backend, configure PORT/environment settings and health checks, DNS/HTTPS, network/ALB settings, database connections and migrations, secret resolution, media storage, backup and recovery. These are AWS/app tasks, not a penalty for using GitHub.
Use the full PRD for the exact assignment requirements: Beanstalk/multi-AZ-supported load-balanced configuration, allowed minimum instance count, non-overlapping VPC, RDS/Aurora PostgreSQL, Secrets Manager credentials, merged PR, HTTPS/custom domain and evidence/handoff requirements. Do not treat this summary as the complete deployment checklist or assume another host is acceptable.

## Keep deployment reproducible
Pin actual selected dependencies and runtime versions; commit lockfiles; define build/start commands and migrations; keep example environment-variable NAMES without real values. Store real credentials in the required secret system. Keep the deploy bundle scoped to required runtime/build output; no donor exports or raw photos.
Record the deployed commit, build/release ID, migration version, environment and health-check evidence, known limitations and rollback steps. A build need not contain all planning documents.

## Later hosting changes
A different host usually needs changes to provisioning, runtime/configuration, storage and deployment tooling. Portable app code helps; zero-change migration is not guaranteed. For this course, use the specified AWS target unless an instructor explicitly authorizes an alternative. Staying on GitHub remains compatible.


## Refined AWS recommendation — December 1, 2026

Use the [architecture review and setup/build checklist](backend/architecture-review.md) as the current technical recommendation, together with the authoritative PRD. It specifies a modular Beanstalk app, external RDS PostgreSQL, explicit demo versus real-service profiles, public/staff identity separation, required operational controls and deferred services. It also incorporates Drew’s new public-account/affiliation scope. No AWS infrastructure has been provisioned; region, budget, schema and identity choices still need team resolution.
