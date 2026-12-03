import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyDeployment } from './verify-deployment.mjs';

const release = {
  READY_URL: 'https://example.invalid/health/ready', VERSION_LABEL: 'expected', DEPLOY_STARTED: '2026-12-03T06:51:00Z',
};
const ready = { status: 'ready', code: null };

// Each round represents two HTTP results followed by the AWS event and version reads.
function run(rounds) {
  let index = 0;
  let time = 0;
  const current = () => rounds[Math.min(index, rounds.length - 1)];
  const calls = [];
  const result = verifyDeployment(release, {
    now: () => time, log() {},
    sleep(ms) { time += ms; index++; },
    async request(url, options) {
      const endpoint = url === release.READY_URL ? 'database' : 'staff';
      if (endpoint === 'staff') assert.equal(url, 'https://example.invalid/api/v1/setup-status');
      assert.equal(options.redirect, 'error');
      calls.push(endpoint);
      const value = current()[endpoint] ?? ready;
      if (value instanceof Error) throw value;
      return value instanceof Response ? value.clone() : Response.json(value);
    },
    aws(operation, args) {
      calls.push(operation);
      const round = current();
      if (operation === 'describe-events') {
        assert.deepEqual(args, ['--environment-name', 'intex-web', '--start-time', release.DEPLOY_STARTED, '--severity', 'ERROR']);
        return round.events ?? [];
      }
      assert.equal(operation, 'describe-environments');
      assert.deepEqual(args, ['--environment-names', 'intex-web', '--no-include-deleted']);
      if (round.error) throw round.error;
      time += round.duration ?? 0;
      return { ApplicationName: 'intex', EnvironmentName: 'intex-web', VersionLabel: 'expected',
        Status: 'Ready', Health: 'Green', ...round.env };
    },
  });
  return { result, calls };
}

test('temporary Red during rotation recovers only after two complete Green rounds', async () => {
  const { result, calls } = run([{ env: { Health: 'Red' } }, {}, { staff: { status: 'pending' } }, {}, {}]);
  await result;
  const order = ['database', 'staff', 'describe-events', 'describe-environments'];
  assert.deepEqual(calls, Array(5).fill(order).flat());
});

test('an AWS error, wrong target, rollback or new update after HTTP success fails immediately', async () => {
  for (const round of [
    { error: Error('AWS read failed') }, { events: ['ERROR'] }, { events: ['FATAL'] },
    { env: { VersionLabel: 'prior' } }, { env: { Status: 'Aborting' } },
    { env: { ApplicationName: 'another' } }, { env: { EnvironmentName: 'another' } },
  ]) {
    const { result, calls } = run([{}, round, {}]);
    await assert.rejects(result, /AWS read failed|ERROR or FATAL|Unexpected Beanstalk|left Ready/);
    assert.equal(calls.filter(x => x === 'database').length, 2);
  }
});

test('unhealthy, incomplete and invalid responses never become success, even after one good round', async () => {
  for (const round of [
    { env: { Health: 'Yellow' } }, { env: { Health: 'Red' } }, { env: { Health: 'Grey' } },
    { database: { status: 'unavailable' } }, { database: Response.json(ready, { status: 503 }) },
    { database: Error('timeout') }, { database: new Response('not JSON') }, { staff: { status: 'ready' } },
    { staff: { status: 'ready', code: 'staff_admin_missing' } }, { staff: { status: 'failed', code: null } },
  ]) {
    const { result, calls } = run([{}, round]);
    await assert.rejects(result, /timed out/);
    assert.equal(calls.filter(x => x === 'database').length, 30);
  }
});

test('even a passing final AWS response past the deadline fails', async () => {
  await assert.rejects(run([{}, { duration: 290_000 }]).result, /timed out/);
});
