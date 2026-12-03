// Read-only post-deployment checks. The AWS action still waits for the update itself.
import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

function describe(operation, extra, query) {
  const output = execFileSync('aws', [
    'elasticbeanstalk', operation, '--application-name', 'intex', ...extra,
    '--query', query, '--output', 'json', '--cli-connect-timeout', '5', '--cli-read-timeout', '10',
  ], { timeout: 20_000, encoding: 'utf8' });
  return JSON.parse(output);
}

async function probe(url, staff, request) {
  try {
    const response = await request(url, {
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return false;
    const body = await response.json();
    return body?.status === 'ready' && (!staff || body.code === null);
  } catch {
    // DNS, HTTP timeouts and malformed bodies all break a healthy streak.
    return false;
  }
}

/** Allow five minutes for the old batch to leave. Never retry a deployment or an AWS failure. */
export async function verifyDeployment({ READY_URL, VERSION_LABEL, DEPLOY_STARTED }, {
  aws = describe, request = fetch, sleep = delay, now = () => performance.now(), log = console.log,
} = {}) {
  if (!VERSION_LABEL || !DEPLOY_STARTED || !READY_URL?.endsWith('/health/ready')) {
    throw Error('Missing release label, deployment start or readiness URL');
  }
  const staffUrl = READY_URL.replace(/\/health\/ready$/, '/api/v1/setup-status');
  const deadline = now() + 300_000;
  let streak = 0;
  while (now() < deadline) {
    const [database, staff] = await Promise.all([
      probe(READY_URL, false, request), probe(staffUrl, true, request),
    ]);
    // Recheck AWS after both HTTP responses so a rollback cannot pass on an older healthy site.
    const errors = aws('describe-events',
      ['--environment-name', 'intex-web', '--start-time', DEPLOY_STARTED, '--severity', 'ERROR'], 'Events[].Severity');
    if (!Array.isArray(errors) || errors.length) throw Error('Check Beanstalk events for an ERROR or FATAL during this release');
    const env = aws('describe-environments', ['--environment-names', 'intex-web', '--no-include-deleted'], 'Environments[0]');
    if (env?.ApplicationName !== 'intex' || env.EnvironmentName !== 'intex-web' || env.VersionLabel !== VERSION_LABEL) {
      throw Error('Unexpected Beanstalk application, environment or version. Check for rollback.');
    }
    if (env.Status !== 'Ready') throw Error('Beanstalk left Ready after the deployment completed');
    streak = env.Health === 'Green' && database && staff ? streak + 1 : 0;
    log(`Health=${env.Health} database=${database} staff=${staff} consecutive=${streak}`);
    if (now() >= deadline) break;
    if (streak === 2) return;
    await sleep(10_000);
  }
  throw Error('Release verification timed out before two consecutive healthy checks');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verifyDeployment(process.env);
}
