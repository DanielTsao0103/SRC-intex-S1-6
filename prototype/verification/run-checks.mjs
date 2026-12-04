// Run suites sequentially to avoid timing contention between simulated React apps.
import { spawnSync } from 'node:child_process';
const suites = ['dom', 'admin', 'field', 'fix2', 'fix3', 'polish', 'journey', 'editor', 'builder', 'direct-manipulation', 'site-polish', 'kpi', 'alignment', 'editor-recovery', 'persona-refinement', 'api-readiness'];
const scripts = [...suites.map(name => `prototype/verification/${name}-checks.mjs`), 'prototype/scripts/editor-automation.test.mjs', 'prototype/scripts/editor-mcp.test.mjs', ...['shell', 'storage', 'validation', 'capture', 'capture-ui', 'connection'].map(name => `prototype/verification/field-${name}-checks.mjs`)];
scripts.push('prototype/verification/employee-filter-checks.mjs');
scripts.push('prototype/verification/staff-request-checks.mjs', 'prototype/verification/ai-review-checks.mjs');
scripts.push('prototype/verification/field-staff-session-checks.mjs');
scripts.push('prototype/verification/hosted-editor-layout.mjs', 'prototype/verification/hosted-site-picture.mjs');
scripts.push('prototype/verification/photo-register-checks.mjs', 'prototype/verification/field-province-checks.mjs');
for (const script of scripts) {
  console.log(`\nRunning ${script}`);
  const result = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`\nPASS all ${scripts.length} verification suites`);
