// Manual paid check. Uses the deployed adapter, synthetic cases and exactly 30 triage requests.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createAiProvider, inquirySignals, aiQueues, AI_PROMPT_VERSION } from '../../deploy/beanstalk/ai-provider.mjs';
import { fixtures } from './ai-synthetic-fixtures.mjs';

const outputPath = process.argv[2];
if (!outputPath) throw Error('Pass a new output JSON path and load the key through the environment.');
const provider = createAiProvider();
if (!provider.configured) throw Error('OPENROUTER_API_KEY is required.');
if (fixtures.length !== 30) throw Error('The frozen evaluation must contain 30 cases.');
await writeFile(outputPath, '', {flag:'wx', mode:0o600});

async function keyUsage() {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/key', {
      headers:{ Authorization:'Bearer '+process.env.OPENROUTER_API_KEY },
      signal:AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;
    const {data} = await response.json();
    return Number.isFinite(data?.usage_monthly) ? data.usage_monthly : null;
  } catch {
    return null;
  }
}

const report = {
  startedAt:new Date().toISOString(),
  promptVersion:AI_PROMPT_VERSION,
  sourceHash:createHash('sha256').update(await readFile(new URL('../../deploy/beanstalk/ai-provider.mjs',import.meta.url))).digest('hex'),
  fixturesHash:createHash('sha256').update(JSON.stringify(fixtures)).digest('hex'),
  synthetic:true,
  keyMonthlyUsageBeforeUsd:await keyUsage(),
  rows:[],
};

for (const sample of fixtures) {
  const projection = inquirySignals(sample.inquiry);
  const result = await provider.generate('triage', projection);
  const actual = result.ok ? {
    ...result.output,
    suggestedOwnerQueue:result.output.potentialSpam ? 'general' : aiQueues[result.output.inquiryType],
  } : null;
  report.rows.push({
    id:sample.id, expected:sample.expected, projection, result, actual,
    mismatches:Object.keys(sample.expected).filter(key => actual?.[key] !== sample.expected[key]),
  });
  await writeFile(outputPath, JSON.stringify(report,null,2)+'\n');
}

const costs = report.rows.map(row => row.result.costUsd).filter(Number.isFinite);
const spam = report.rows.filter(row => row.expected.potentialSpam);
const legitimate = report.rows.filter(row => !row.expected.potentialSpam);
const summary = {
  attempted:fixtures.length,
  valid:report.rows.filter(row => row.result.ok).length,
  matched:report.rows.filter(row => !row.mismatches.length).length,
  perField:Object.fromEntries(Object.keys(fixtures[0].expected).map(field =>
    [field, report.rows.filter(row => !row.mismatches.includes(field)).length])),
  spamDetected:spam.filter(row => row.actual?.potentialSpam === true).length,
  spamCases:spam.length,
  legitimateFlagged:legitimate.filter(row => row.actual?.potentialSpam === true).length,
  legitimateCases:legitimate.length,
  costCoverage:costs.length,
  reportedCostUsd:costs.reduce((sum, cost) => sum+cost,0),
};
report.completedAt = new Date().toISOString();
report.keyMonthlyUsageAfterUsd = await keyUsage();
report.summary = summary;
await writeFile(outputPath, JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...summary, keyMonthlyUsageBeforeUsd:report.keyMonthlyUsageBeforeUsd,
  keyMonthlyUsageAfterUsd:report.keyMonthlyUsageAfterUsd}));
