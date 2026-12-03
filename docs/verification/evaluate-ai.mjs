// Manual, paid evaluation using synthetic fixtures only; never run in CI.
import { createHash } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
import { createAiProvider,inquirySignals,aiQueues,AI_PROMPT_VERSION } from '../../deploy/beanstalk/ai-provider.mjs';
import { fixtures } from './ai-synthetic-fixtures.mjs';
if(!process.argv[2])throw Error('Pass a new output JSON path; load credentials through the environment.');
const provider=createAiProvider();
if(!provider.configured)throw Error('OPENROUTER_API_KEY is required.');
const report={startedAt:new Date().toISOString(),promptVersion:AI_PROMPT_VERSION,
  sourceHash:createHash('sha256').update(await readFile(new URL('../../deploy/beanstalk/ai-provider.mjs',import.meta.url))).digest('hex'),synthetic:true,rows:[]};
for(const sample of fixtures){
  const projection=inquirySignals({message:sample.text,inquiry_type_code:'other',pillars:[],support:[]});
  const result=await provider.generate('triage',projection);
  const actual=result.ok?{...result.output,suggestedOwnerQueue:result.output.potentialSpam?'general':aiQueues[result.output.inquiryType]}:null;
  report.rows.push({id:sample.id,expected:sample.expected,projection,result,actual,mismatches:Object.keys(sample.expected).filter(key=>actual?.[key]!==sample.expected[key])});
}
report.reply_draft=await provider.generate('reply_draft',report.rows[0].projection);
report.donor_update=await provider.generate('donor_update',{approvedFigureCount:1,pillars:['education']});
report.completedAt=new Date().toISOString();
report.matched=report.rows.filter(row=>!row.mismatches.length).length;
report.reportedCostUsd=[...report.rows.map(row=>row.result),report.reply_draft,report.donor_update].reduce((sum,row)=>sum+(row.costUsd??0),0);
await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({attempted:fixtures.length,matched:report.matched,reportedCostUsd:report.reportedCostUsd}));
