# AWS Core and Data Analytics access recheck

Verified 2026-12-02T18:07:29Z. Requester/owner: Daniel. Tool: Codex with AWS Core, AWS Data Analytics and browser connection settings. Region inspected: us-west-1; not an all-region or full security audit.

## Connection results

- AWS Core now returns account 754947719325 and ARN arn:aws:sts::754947719325:assumed-role/Intex-AppDeployer/student-admin.
- Earlier today both plugins used student-admin in account 455394301525. Adding a second Core account named "AWS intex connection" left the old account Primary. Reconnecting the existing Primary account using the target role fixed the actual Core API identity.
- The AWS sign-in session chooser did expose Intex-AppDeployer/student-admin after switching the console role and pressing Refresh.
- AWS Data Analytics is installed with one connected OAuth account in settings, but its run_script calls currently fail with "Unknown tool" before an AWS API runs. This is a plugin/tool-registration blocker, not evidence of IAM denial or proof of the account behind that connection.
- Both plugins expose AWS API scripting and documentation tools; Core is sufficient for the current Beanstalk/RDS deployment inspection. Analytics supplies specialized Glue/Athena/data-lake workflows; its installation does not itself grant database SQL access.

## Verified permissions

Read all eight attached managed policies and both inline policies for Intex-AppDeployer, including managed policy default versions. MFA is required by the role trust. No permissions boundary was returned on this role. New managed policies: INTEX-Inspection, INTEX-Deployment, INTEX-Compute, INTEX-Network, INTEX-DatabaseStorage, INTEX-Operations, INTEX-RoleAdministration, plus AWSMCPSignInOAuthAccessPolicy.

Live reads succeeded for Beanstalk environment/resources, RDS configuration, route tables, load balancer/listeners, certificate/DNS inventory, log groups, app-secret metadata, instance profile, IAM policies, and pipeline configuration/status. GetBucketPolicy on the release bucket returned NoSuchBucketPolicy, not AccessDenied. The initial load-balancer check used an invalid SDK service name; retry with elbv2 succeeded.

IAM SimulatePrincipalPolicy returned allowed for 14 action/resource pairs:
- Start/retry the existing intex-deploy pipeline.
- Put/Get/GetObjectAcl for its source ZIP.
- Create an intex application version and update intex-web.
- Modify intex-db.
- Get/Put the intex/app/db secret value.
- Pass the runtime role to EC2 and the service role to Beanstalk.
- Edit inline policies on the existing runtime and pipeline roles.

These are permission simulations, not executed writes or a guarantee against every downstream/resource-policy/SCP restriction. No secret value was retrieved. The policy documents also provide scoped networking, storage, monitoring and infrastructure management. Those entire workflows were not executed or exhaustively simulated.

Intentional explicit denials were confirmed for deleting intex-db and changing the runtime role's trust policy. Retain these protections. PostgreSQL SQL grants and private network access remain separate from IAM; no new SQL/migration check was performed.

## Current infrastructure

- intex-web: Ready, Green/Ok. Observed version gh-60f895479b5ef08eb4a71beb89bda609239fa7c9-46934520831-1. This is live AWS control-plane evidence of a newer release, not a deployment performed by this audit or an end-to-end application test.
- intex-db: available, PostgreSQL 18.3, private, encrypted, seven-day backups, deletion protection enabled, Single-AZ.
- ALB: active, internet-facing, HTTP port 80 listener only.
- ACM certificate for solomonriseandcare.1-06.is404.net: PENDING_VALIDATION, not attached. DNS validation/HTTPS remain open.
- Route53 hosted-zone list is empty in this account. Determine the actual DNS owner/provider before requesting DNS write permissions.
- Public subnet route table has an internet-gateway default route; private DB subnet tables have only the local VPC route.
- The old CodePipeline Deploy action still records the 06:01:53Z s3:GetObjectAcl failure. It has not been rerun here. This historical failure does not contradict the newer healthy Beanstalk release or prove that current service-role permissions still fail.

## Conditional additional permission for Seth

Existing-release operations are now allowed in the tested identity-policy simulations. One specific maintenance gap is codepipeline:UpdatePipeline on the existing pipeline: simulation returned implicitDeny, and none of the inspected identity policies grants that action. The simulator also reported unrelated missing context keys; absence of an applicable allow was confirmed directly from the complete role policy set.

Only if Daniel should edit that pipeline's definition, Seth can apply this supplemental inline policy. It is not required just to start/retry the existing pipeline or deploy directly to Beanstalk. AWS Access Analyzer ValidatePolicy returned zero findings for this exact JSON. It has not been applied.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EditExistingIntexPipeline",
      "Effect": "Allow",
      "Action": "codepipeline:UpdatePipeline",
      "Resource": "arn:aws:codepipeline:us-west-1:754947719325:intex-deploy"
    }
  ]
}
```

Paste this complete block into Seth's AWS CloudShell in the project account:

```bash
(
  set -eu
  [ "$(aws sts get-caller-identity --query Account --output text)" = "754947719325" ] || { echo "Wrong AWS account; stop."; exit 1; }
  policy_file=$(mktemp)
  trap 'rm -f "$policy_file"' EXIT
  cat > "$policy_file" <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EditExistingIntexPipeline",
      "Effect": "Allow",
      "Action": "codepipeline:UpdatePipeline",
      "Resource": "arn:aws:codepipeline:us-west-1:754947719325:intex-deploy"
    }
  ]
}
JSON
  aws iam put-role-policy --role-name Intex-AppDeployer --policy-name IntexPipelineDefinitionEdit --policy-document "file://$policy_file"
)
```

Do not add broad analytics, IAM-admin or DNS permissions just to repair the Data Analytics plugin registration. Future Cognito/SES/analytics resources and deployment-service permissions require their own resource-specific review when those features are selected. Existing app hosting does not require provisioning a data lake.

## Next steps and scope

1. Core can now perform the authorized infrastructure inspection and prepare reviewed deployment work.
2. Repair/reload the Data Analytics connection/tool registration separately, then verify its STS identity before interpreting its results.
3. Finish the DNS validation and HTTPS setup through the actual domain owner; inspect current service/runtime grants before any release-specific fixes.
4. Keep application/schema adoption, dev SQL privileges, migration execution, deployed HTTP readiness and persistence tests as separate evidence gates.

This recheck supersedes earlier claims that the target role cannot inspect core infrastructure. It does not erase historical errors. No IAM grant, app deployment, database migration, infrastructure mutation or secret-value read was performed by this audit.

Sources: live AWS API results and IAM simulations; live plugin account settings; [AWS OAuth authentication](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/oauth-authentication.html); [AWS MCP OAuth policy](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/security-iam-awsmanpol.html).
