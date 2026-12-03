// Verification suites drive the synthetic staff pages, so build with the staff login gate off,
// then rebuild the normal (gate on) dist so a verified dist is never left gate-off.
import { spawnSync } from 'node:child_process';
const run = (cmd, args, env = {}, cwd) => spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' && cmd === 'npx', env: { ...process.env, ...env }, cwd });
const must = r => { if (r.status !== 0) process.exit(r.status ?? 1); };
must(run('npx', ['tsc', '--noEmit']));
must(run('npx', ['vite', 'build'], { VITE_REQUIRE_STAFF_LOGIN: 'false', VITE_SHOW_DEMO_BANNER: 'true' }));
must(run('npx', ['vite', 'build', '--config', 'vite.field.config.ts'], { VITE_FIELD_PRACTICE: 'true' }));
const result = run(process.execPath, ['prototype/verification/run-checks.mjs'], {}, '..');
must(run('npx', ['vite', 'build'], { VITE_REQUIRE_STAFF_LOGIN: 'true' }));
must(run('npx', ['vite', 'build', '--config', 'vite.field.config.ts'], { VITE_FIELD_PRACTICE: 'false' }));
process.exit(result.status ?? 1);
