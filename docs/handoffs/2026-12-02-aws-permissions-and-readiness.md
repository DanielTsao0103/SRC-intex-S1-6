# INTEX AWS access and deployment readiness
Date: 2026-12-02. Requester: Daniel. Tool: Codex using the AWS Data Analytics plugin.
Status: partial live audit; permission proposal, not applied or approved configuration.

## What to grant, and where

The plugin successfully called STS as `arn:aws:sts::754947719325:assumed-role/Intex-AppDeployer/student-admin`. It is in the project account. Most missing service permissions belong on **Intex-AppDeployer in account 754947719325**, not on Daniel's original IAM user in account 455394301525. An assumed role uses its role/session permissions; adding service access only to the original user does not expand the assumed role.

| Principal | Access needed | Scope |
| --- | --- | --- |
| Daniel's source IAM user | `sts:AssumeRole`; preserve the existing MFA-based trust arrangement | `arn:aws:iam::754947719325:role/Intex-AppDeployer`, plus any separately approved infrastructure role |
| MCP sign-in identity | AWS-managed `AWSMCPSignInOAuthAccessPolicy` if OAuth authorization needs configuring | Sign-in to AWS MCP; this already works in the current session |
| Intex-AppDeployer | Configuration inspection and diagnostics; reviewed artifact upload; start/retry/stop and inspect the project pipeline; authorized VPC CloudShell access | Project deployment resources in us-west-1; broader read discovery for the requested environment audit |
| Infrastructure maintainer, proposed separate role | Configure the project's networking, Beanstalk, RDS, buckets, secrets, HTTPS/DNS, monitoring and selected identity/email services | Project resources and reviewed changes; narrowly scoped role passing; no unrestricted IAM administration |
| CodePipeline service role | Read source artifacts, read/write deployment artifacts, create Beanstalk application versions and update the target environment, and required dependent-service access | The existing pipeline role and its exact project buckets/environment |
| Beanstalk service/instance roles | Service health/deployment operations for the service role; application secret, media and diagnostics access for the instance role | Separate service and runtime responsibilities; do not give the running website infrastructure-admin privileges |
| PostgreSQL migrator and app logins | SQL grants for their actual database/schema/table operations | Database privileges are independent of AWS IAM; the runtime login should not be a database administrator |

AWS MCP uses downstream AWS service permissions; there is no blanket `aws-mcp:*` grant that makes deployment work. The OAuth sign-in policy is for authentication, not authorization to EC2/RDS/S3. [MCP IAM behavior](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/security_iam_service-with-iam.html), [OAuth policy](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSMCPSignInOAuthAccessPolicy.html).

## Immediate inspection policy

A complete draft appears in the appendix below; a standalone **intex-inspection-policy.draft.json** is also saved in Daniel's local output/aws-readiness-2026-12-02 folder. It is a supplemental inspection policy, not a full deployment policy. An authorized project administrator should review and validate it before attaching it to the target role.

Its statements:
1. **InspectConfigurationAndPermissions:** read configuration, IAM role/policy documents, health, metrics, deployment history, DNS/certificates, backups, audit events and budget configuration; permit policy validation. Account-wide read scope supports the requested audit and resources not yet discoverable.
2. **DiscoverStorageSecretsAndLogs:** list bucket/secret/log-group metadata; no object or secret-value retrieval.
3. **InspectProjectBucketConfiguration:** read policy, public-access blocking, encryption, versioning, ownership and lifecycle on the three known deployment buckets.
4. **InspectApplicationSecretMetadata:** read metadata, resource policy and version IDs for the exact app secret.
5. **ReadApplicationDiagnostics:** read Beanstalk logs only under `/aws/elasticbeanstalk/intex-web/`; no log unmasking.

Checked: JSON parsing, all 110 named actions against AWS's current programmatic service authorization references, and no action classified there as write or permission management. Compact JSON is 4,105 characters. No Secrets Manager value reads, S3 object downloads, KMS decryption, IAM changes or deployment rights are included. Configuration, templates and logs can still contain sensitive application information and are for authorized inspection.

AWS Access Analyzer validation was attempted but denied `access-analyzer:ValidatePolicy`. The policy has **not** passed AWS validation, simulation or a live allowed-access test. Service references have incomplete Beanstalk operation mappings and legacy budget mappings; corresponding current action definitions and the actual `budgets:ViewBudget` denial were used. This is explicitly a review draft.

New media buckets, additional secret references and nonstandard log-group paths may need a narrowly scoped extension after discovery. Organization policies, boundaries, session policies, resource policies and KMS key policies can still restrict allowed actions.

## Full deployment permission checklist

The following is the intended capability scope to finalize after the read audit. It is not a claim that an exhaustive least-privilege write policy can be certified while the current policies and some resource IDs are hidden.

| Work | Required capability and scoping |
| --- | --- |
| Publish a website release | `s3:PutObject` on `arn:aws:s3:::intex-release-source-754947719325/intex-web.zip`; pipeline `StartPipelineExecution`, `RetryStageExecution`, `StopPipelineExecution` and read/status actions on `arn:aws:codepipeline:us-west-1:754947719325:intex-deploy`. Upload may trigger automation; treat it as a release action. |
| Maintain Beanstalk | Read configuration/health/events; create application versions, update environment and configuration, request deployment logs, and manage approved deployment settings. Scope to application `intex` and environment `intex-web`; inspect its generated CloudFormation, Auto Scaling, EC2 and load-balancer resources. |
| Networking and HTTPS | Configure project security groups/routes and selected subnets; ALB listeners, rules, target groups and health; scaling settings. Request/validate the project ACM certificate and change only the intended Route 53 zone/record names. Domain registration/account ownership is a separate dependency. |
| Database infrastructure | Describe/modify the project RDS instance, subnet/parameter groups and backup settings; create snapshots and a separate restore-test instance under agreed identifiers. SQL migrations need PostgreSQL grants and network access, not a blanket `rds:*` grant. |
| Secrets and encryption | Describe/manage the specific application secret and approved rotations; tightly scoped secret-value access only where the actual runtime/migration workflow needs it. Customer-managed KMS keys require matching key-policy and encrypt/decrypt permissions for the relevant actors. |
| File storage | Create/configure the chosen project media bucket, encryption, public-access block, versioning/lifecycle/CORS and its exact access policy. Runtime object reads/writes/deletes belong on intended prefixes, with public publication controlled by the app. |
| IAM and service roles | Read roles/policies; pass only explicit approved role ARNs to their intended services with `iam:PassedToService`. Seth can pre-create/fix roles; if delegated, restrict creation/policy changes to project roles with an enforced permissions boundary. Creating required service-linked roles is separate and service-constrained. No account-wide `iam:PassRole`, policy editing or access-key administration. |
| VPC CloudShell | Environment/session lifecycle permissions plus EC2 VPC/subnet/SG discovery, ENI creation, tags, ENI permissions and cleanup, scoped using AWS's VPC CloudShell model. Restrict to the designated project VPC, subnet and Daniel client SG. Preserve the working dev shell. |
| Logs, alarms, audit and spending | Read and configure project log groups/retention, alarms and notification targets; inspect CloudTrail and budgets. Budget alerts are not a spending cap. |
| Identity and email | If the team adopts Cognito and SES, manage the selected pool/client/domain/MFA configuration and email identity/configuration/DNS records. Sending access is a separate application permission. These services are not mandatory just because the plugin supports them. |
| Build automation | Current pipeline has S3 Source then Beanstalk Deploy, with no build/test stage. If adopting CodeBuild or GitHub Actions OIDC, add the corresponding project build role/artifacts or narrowly constrained OIDC trust as part of that reviewed change. No permanent developer access keys are needed. |

Beanstalk has dependent-service requirements; the pipeline, Beanstalk service role and EC2 instance role must each have the permissions required for their part. [Beanstalk deployment action](https://docs.aws.amazon.com/codepipeline/latest/userguide/action-reference-Beanstalk.html), [role passing](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html), [VPC CloudShell permissions](https://docs.aws.amazon.com/cloudshell/latest/userguide/aws-cloudshell-vpc-permissions-1.html).

## Verified live findings

- **Identity:** correct account and assumed role, verified through STS.
- **Network metadata:** project VPC `vpc-001a1acc3d6928eef`, CIDR `10.20.0.0/16`, four subnets across us-west-1a/us-west-1c. Subnet names do not prove their routes; routing could not be read.
- **Database security-group path:** DB SG `sg-0bf9982f2f48fa271` allows TCP5432 from the app SG and Daniel's dedicated client SG only. No public CIDR database ingress in that group's returned rules.
- **Daniel's client group:** `sg-068100b9e8b7e4915` has no inbound rules and only TCP5432 outbound to the DB group.
- **Web ingress:** app SG allows port80 from the ALB SG. Observed ALB SG `sg-0b0010b96a7da66b5` allows public port80 and has no443 ingress. This is a concrete HTTPS-readiness gap for that group, not proof that every HTTPS endpoint in the account is absent.
- **Pipeline:** `intex-deploy` exists, targets `intex/intex-web`, uses an S3 source ZIP, and has Source and Deploy stages.
- **Latest observed release:** source succeeded; Deploy failed at 2026-12-02T06:01:53Z with missing `s3:GetObjectAcl`. Execution `aa86012e-8e71-4064-ad95-8491f10cd6a5`, action `2acb7dc5-d89b-4f76-9b1a-92c995aca465`.
- **Environment visibility:** broad and exact Beanstalk environment queries returned empty arrays while environment-specific configuration/resource reads were denied. Current existence, deployment version and health remain unresolved; this is not proof that Seth's environment was deleted.

The existing pipeline role is `arn:aws:iam::754947719325:role/service-role/AWSCodePipelineServiceRole-us-west-1-intex-deploy`. The latest S3 error does not identify the denied principal or object. Inspect the deployment/audit trail and bucket policy first; grant `s3:GetObjectAcl` on the relevant **object ARN**, not merely the bucket ARN, to the actual responsible principal. Do not enable public ACLs to solve an authorization error.

Historical pipeline actions showed additional IAM/S3/CloudFormation/Auto Scaling errors; these are historical and may already have been fixed. No pipeline retry was started during this audit.

## Not yet verified

AWS denied region discovery and reads for RDS, routes, ALB, secret configuration, IAM policies/profile, S3 configuration, Cognito, ACM, Route 53, logs, alarms, SES, CloudFormation, CloudTrail and budgets. Exact project-resource retries confirmed several denials. Therefore the audit did not cover all regions or certify any of those systems as ready.

The earlier successful TLS dev login to `intex_daniel_dev` as `daniel_migrator` remains connection evidence recorded in the existing handoff. It does not prove schema migration grants, application persistence or deployment readiness, and was not repeated through this plugin audit.

Still required before declaring readiness: complete the read audit; resolve the release error; verify deployed version and health; confirm secret resolution and runtime role; verify routing/HTTPS/DNS; validate backup/restore and logging; review schema/grants and then demonstrate a synthetic application read/write through the real deployed URL. Building can proceed locally and in the authorized development database once its required grants are confirmed; production readiness is not established.

## Handoff

Proposed next owner: Seth or an authorized project administrator reviews the inspection draft and grants target-role read access. Codex then completes the blocked audit and prepares resource-scoped deployment changes for the agreed scope. No new infrastructure, IAM permission, secret value, database schema/data, application code or deployment was changed by this inspection.

This report is a context record. The proposed roles/capabilities do not change course requirements or approve infrastructure spending. Daniel's ownership of the existing AWS planning card was verified, its description updated with these findings and remaining work, and the saved text checked. Its existing completed/accepted planning status was preserved; the AWS setup was not marked complete.

## Appendix: supplemental inspection policy for review

This is a proposed policy document, not an applied IAM change. It does not grant deployment or infrastructure writes. Review and validate it in the project account before attachment.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "InspectConfigurationAndPermissions",
      "Effect": "Allow",
      "Action": [
        "access-analyzer:ValidatePolicy",
        "acm:DescribeCertificate",
        "acm:ListCertificates",
        "acm:ListTagsForCertificate",
        "autoscaling:DescribeAutoScalingGroups",
        "autoscaling:DescribePolicies",
        "autoscaling:DescribeScalingActivities",
        "budgets:ViewBudget",
        "cloudformation:DescribeStackEvents",
        "cloudformation:DescribeStackResources",
        "cloudformation:DescribeStacks",
        "cloudformation:GetTemplate",
        "cloudformation:ListStacks",
        "cloudtrail:DescribeTrails",
        "cloudtrail:GetEventSelectors",
        "cloudtrail:GetTrailStatus",
        "cloudtrail:LookupEvents",
        "cloudwatch:DescribeAlarms",
        "cloudwatch:GetMetricData",
        "cloudwatch:GetMetricStatistics",
        "cloudwatch:ListMetrics",
        "codepipeline:GetPipeline",
        "codepipeline:GetPipelineExecution",
        "codepipeline:GetPipelineState",
        "codepipeline:ListActionExecutions",
        "codepipeline:ListPipelineExecutions",
        "codepipeline:ListPipelines",
        "codepipeline:ListRuleExecutions",
        "cognito-idp:DescribeUserPool",
        "cognito-idp:GetUserPoolMfaConfig",
        "cognito-idp:ListUserPoolClients",
        "cognito-idp:ListUserPools",
        "ec2:DescribeDhcpOptions",
        "ec2:DescribeInstances",
        "ec2:DescribeInternetGateways",
        "ec2:DescribeNatGateways",
        "ec2:DescribeNetworkAcls",
        "ec2:DescribeNetworkInterfaces",
        "ec2:DescribeRegions",
        "ec2:DescribeRouteTables",
        "ec2:DescribeSecurityGroups",
        "ec2:DescribeSubnets",
        "ec2:DescribeVpcAttribute",
        "ec2:DescribeVpcEndpoints",
        "ec2:DescribeVpcs",
        "elasticbeanstalk:DescribeApplicationVersions",
        "elasticbeanstalk:DescribeApplications",
        "elasticbeanstalk:DescribeConfigurationSettings",
        "elasticbeanstalk:DescribeEnvironmentHealth",
        "elasticbeanstalk:DescribeEnvironmentResources",
        "elasticbeanstalk:DescribeEnvironments",
        "elasticbeanstalk:DescribeEvents",
        "elasticbeanstalk:DescribeInstancesHealth",
        "elasticbeanstalk:DescribePlatformVersion",
        "elasticbeanstalk:ListAvailableSolutionStacks",
        "elasticbeanstalk:ListPlatformVersions",
        "elasticloadbalancing:DescribeListeners",
        "elasticloadbalancing:DescribeLoadBalancerAttributes",
        "elasticloadbalancing:DescribeLoadBalancers",
        "elasticloadbalancing:DescribeRules",
        "elasticloadbalancing:DescribeTags",
        "elasticloadbalancing:DescribeTargetGroupAttributes",
        "elasticloadbalancing:DescribeTargetGroups",
        "elasticloadbalancing:DescribeTargetHealth",
        "events:DescribeRule",
        "events:ListRules",
        "events:ListTargetsByRule",
        "iam:GetInstanceProfile",
        "iam:GetPolicy",
        "iam:GetPolicyVersion",
        "iam:GetRole",
        "iam:GetRolePolicy",
        "iam:ListAttachedRolePolicies",
        "iam:ListInstanceProfiles",
        "iam:ListRolePolicies",
        "iam:ListRoles",
        "kms:DescribeKey",
        "kms:GetKeyPolicy",
        "kms:ListAliases",
        "kms:ListKeys",
        "rds:DescribeDBInstanceAutomatedBackups",
        "rds:DescribeDBInstances",
        "rds:DescribeDBParameterGroups",
        "rds:DescribeDBParameters",
        "rds:DescribeDBSnapshots",
        "rds:DescribeDBSubnetGroups",
        "rds:DescribeEvents",
        "rds:ListTagsForResource",
        "route53:GetHostedZone",
        "route53:ListHostedZones",
        "route53:ListResourceRecordSets",
        "ses:GetAccount",
        "ses:GetEmailIdentity",
        "ses:ListEmailIdentities"
      ],
      "Resource": "*"
    },
    {
      "Sid": "DiscoverStorageSecretsAndLogs",
      "Effect": "Allow",
      "Action": [
        "s3:ListAllMyBuckets",
        "secretsmanager:ListSecrets",
        "logs:DescribeLogGroups"
      ],
      "Resource": "*"
    },
    {
      "Sid": "InspectProjectBucketConfiguration",
      "Effect": "Allow",
      "Action": [
        "s3:GetBucketLocation",
        "s3:GetBucketOwnershipControls",
        "s3:GetBucketPolicy",
        "s3:GetBucketPublicAccessBlock",
        "s3:GetBucketVersioning",
        "s3:GetEncryptionConfiguration",
        "s3:GetLifecycleConfiguration"
      ],
      "Resource": [
        "arn:aws:s3:::intex-release-source-754947719325",
        "arn:aws:s3:::codepipeline-us-west-1-4cfbd3536cf4-436b-b05b-0c17fbba624c",
        "arn:aws:s3:::elasticbeanstalk-us-west-1-754947719325"
      ]
    },
    {
      "Sid": "InspectApplicationSecretMetadata",
      "Effect": "Allow",
      "Action": [
        "secretsmanager:DescribeSecret",
        "secretsmanager:GetResourcePolicy",
        "secretsmanager:ListSecretVersionIds"
      ],
      "Resource": "arn:aws:secretsmanager:us-west-1:754947719325:secret:intex/app/db-Zsx50r"
    },
    {
      "Sid": "ReadApplicationDiagnostics",
      "Effect": "Allow",
      "Action": [
        "logs:DescribeLogStreams",
        "logs:FilterLogEvents",
        "logs:GetLogEvents"
      ],
      "Resource": "arn:aws:logs:us-west-1:754947719325:log-group:/aws/elasticbeanstalk/intex-web/*"
    }
  ]
}
```
