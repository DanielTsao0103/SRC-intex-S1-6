import fs from 'node:fs/promises';
import path from 'node:path';
import {Workbook, SpreadsheetFile} from '@oai/artifact-tool';

// One source model feeds the workbook, ERD and executable SQL.
const base=path.resolve(import.meta.dirname,'..');
const schema=JSON.parse(await fs.readFile(path.join(base,'model/schema.json'),'utf8'));
const input=JSON.parse(await fs.readFile(path.join(base,'model/source_families.json'),'utf8'));
const families=Array.isArray(input)?input:input.families;
const catalog=JSON.parse(await fs.readFile(path.join(base,'model/stage_catalog.json'),'utf8')).relations;
const out=path.resolve(base,'../..','outputs/01a2336f-8001-7073-a252-889c6d3b1bd1');
await fs.mkdir(out,{recursive:true});
await fs.mkdir(path.join(base,'review/workbook-previews'),{recursive:true});
const wb=Workbook.create();
const names=['Read me','Original','1NF','2NF','3NF','Surrogate keys','Field dictionary','Decisions','Checks'];
const sheets=Object.fromEntries(names.map(n=>[n,wb.worksheets.add(n)]));
const ends={}; const anchors={};
function col(n){let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;}
function cell(v){if(v===null||v===undefined)return null;if(typeof v==='object')return JSON.stringify(v);return v;}
function init(name,subtitle){const s=sheets[name];s.showGridLines=false;s.freezePanes.freezeRows(4);s.getRange('A:A').format.columnWidth=2.83203125;s.getRange('B:Q').format.columnWidth=23;s.getRange('B2').values=[['SR&C database design']];s.getRange('B3').values=[[name]];s.getRange('B2').format.font={name:'Helvetica Neue',size:14,bold:true,color:'#233B50'};s.getRange('B3').format.font={name:'Helvetica Neue',size:11,color:'#336B87'};ends[name]=5;anchors[name]=[];if(subtitle)note(name,subtitle);}
function block(name,rows,width){if(!rows.length)return;const s=sheets[name],r=ends[name];width??=Math.max(...rows.map(x=>x.length));const padded=rows.map(row=>Array.from({length:width},(_,i)=>cell(row[i])));const range=s.getRange(`B${r}:${col(width+1)}${r+rows.length-1}`);range.values=padded;range.format.font={name:'Helvetica Neue',size:10,color:'#222222'};range.format.wrapText=true;range.format.verticalAlignment='center';rows.forEach((row,i)=>{const lines=Math.max(...row.map(v=>String(cell(v)??'').split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil(l.length/24)),0)));s.getRange(`B${r+i}:${col(width+1)}${r+i}`).format.rowHeight=Math.max(23,lines*13+9);});ends[name]+=rows.length;return r;}
function note(name,text){const r=ends[name],s=sheets[name];block(name,[[text]],1);s.getRange(`B${r}:I${r}`).merge();s.getRange(`B${r}:I${r}`).format.rowHeight=Math.max(30,Math.ceil(String(text).length/170)*15+12);ends[name]++;}
function title(name,text){let r=block(name,[[text]],1);sheets[name].getRange(`B${r}:I${r}`).merge();sheets[name].getRange(`B${r}:I${r}`).format.fill='#E7EDF1';sheets[name].getRange(`B${r}:I${r}`).format.font={name:'Helvetica Neue',size:11,bold:true,color:'#233B50'};sheets[name].getRange(`B${r}:I${r}`).format.rowHeight=30;anchors[name].push(r);}
function table(name,headers,rows){const r=block(name,[headers,...rows],headers.length);const h=sheets[name].getRange(`B${r}:${col(headers.length+1)}${r}`);h.format.fill='#F2F2F2';h.format.font={name:'Helvetica Neue',size:10,bold:true,color:'#222222'};h.format.horizontalAlignment='center';h.format.borders={bottom:{style:'thin',color:'#AAB7C0'}};if(name==='Read me'||name==='Decisions'){const last=col(headers.length+1);[headers,...rows].forEach((row,i)=>{sheets[name].getRange(`${last}${r+i}:I${r+i}`).merge();const lines=Math.max(Math.ceil(String(row.at(-1)).length/(name==='Read me'?150:130)),...row.slice(0,-1).map(v=>Math.ceil(String(v).length/24)));sheets[name].getRange(`B${r+i}:I${r+i}`).format.rowHeight=Math.max(28,lines*14+10);});}ends[name]++;return r;}
function deps(value){if(typeof value==='string')return value;if(Array.isArray(value))return value.map(deps).join('; ');if(value?.determinant)return `${value.determinant.join(' + ')} → ${(value.dependent??[]).join(', ')}${value.reason?' — '+value.reason:''}`;return JSON.stringify(value??'');}
for(const n of names){init(n,n==='Original'?'Synthetic records reconstructed from documented forms and confirmed decisions. These are teaching examples, not client data.':null);sheets[n].getRange('B2:I2').format.borders={bottom:{style:'thin',color:'#AAB7C0'}};}
title('Read me','How to read this workbook');
table('Read me',['Tab','What it demonstrates'],[
 ['Original','Nested and repeating source records, before decomposition.'],['1NF','Atomic values and explicit source-stage candidate keys.'],['2NF','Removal of dependencies on only part of a composite key.'],['3NF','Removal of non-key determinants; unchanged relations are identified.'],['Surrogate keys','Physical IDs added after normalization; alternate uniqueness remains.'],['Field dictionary','Every final column, type, nullability and relationship.'],['Decisions','Confirmed rules, delegated choices and client confirmations.'],['Checks','Small numerical checks and the limits of normalization evidence.']]);
note('Read me','Read the worked families in order, then the complete relation map on 3NF. Source references used in early stages are documented identifiers; they are not proof that a business name or email is unique. An ID by itself never proves 2NF or 3NF.');
note('Read me',`Model: ${schema.version??'candidate'}; ${schema.tables.length} physical relations. Prepared December 1, 2026. This is a review candidate, not proof that the team application is integrated or deployed.`);
table('Read me',['Source','Evidence'],[['Original assignment','docs/sources/2026-12-01/brief.txt, lines 194–195 and 270–272'],['Confirmed business rules','docs/database/normalization-discussion.md'],['Main snapshot','11db0983280ebcf0a8f0efdcaa64013cd998d425'],['Drew candidate baseline','PR 13, commit 235f3d8cf88a661fc74dc3ba77cb1cab3fb20468'],['Submission format','Excel, SQL and ERD files; separate required AI disclosure.']]);
note('Original',input.notice);
for(const f of families){title('Original',`${f.id} · ${f.title}`);note('Original',f.source??'Documented form reconstruction');table('Original',f.unf.columns,f.unf.rows);for(const a of f.anomalies??[])note('Original',typeof a==='string'?a:JSON.stringify(a));
 for(const stage of ['1NF','2NF','3NF']){const st=f.stages[stage];title(stage,`${f.id} · ${f.title}`);note(stage,st.explanation);for(const rel of st.relations){title(stage,rel.name);note(stage,`Candidate key: ${Array.isArray(rel.key)?rel.key.join(' + '):rel.key}. Dependencies: ${deps(rel.dependencies)}`);table(stage,rel.columns,rel.rows);}}
}
for(const stage of ['Original','1NF','2NF','3NF']){
 title(stage,'Complete supporting relation and field lineage');
 note(stage,'Worked examples above show representative form fields. This register supplies every final relation before generated bigint IDs, with referenced keys expanded. Additional supporting relations are assumed atomic input records already in 3NF; no artificial decomposition is claimed for them. The family reference connects each to the worked case.');
 for(const c of catalog){title(stage,`${c.physical_table} · ${c.family}`);note(stage,`Source relation ${c.natural_relation}; candidate key: ${c.candidate_key.join(' + ')}. ${stage==='Original'?c.lineage:c.stage_status[stage]}`);table(stage,['Attribute before generated IDs','Role'],c.columns.map(v=>[v,c.candidate_key.includes(v)?'Candidate-key component':'Depends on the complete candidate key under the stated model']));note(stage,c.normalization_notes);}
}
table('Surrogate keys',['Relation','Source / alternate key','Final primary key','Retained uniqueness','Key decision'],schema.tables.map(t=>{const c=catalog.find(c=>c.physical_table===t.name);const generated=t.columns.some(v=>t.primary_key.includes(v.name)&&v.type==='bigint'&&!(t.foreign_keys??[]).some(f=>f.columns.includes(v.name)));return[t.name,(c?.candidate_key??t.natural_key??[]).join(' + '),t.primary_key.join(' + '),(t.unique_keys??[]).map(k=>k.join(' + ')).join('\n'),generated?'Generated ID shortens references; source uniqueness remains enforced.':'Retain the code or composite key; no extra generated ID is required.'];}));
for(const t of schema.tables){title('Field dictionary',`${t.name} · ${t.group}`);note('Field dictionary',t.purpose);table('Field dictionary',['Column','PostgreSQL type','Required?','Key / relationship','Meaning'],t.columns.map(c=>[c.name,c.type,c.nullable?'Optional':'Required',[t.primary_key.includes(c.name)?'PK':'',...(t.foreign_keys??[]).filter(f=>f.columns.includes(c.name)).map(f=>`${f.columns.join('+')} → ${f.ref_table}(${f.ref_columns.join('+')})`)].filter(Boolean).join('; '),c.description]));}
const decisions=Array.isArray(schema.decisions)?schema.decisions:Object.entries(schema.decisions??{}).map(([k,v])=>({title:k,detail:v}));
table('Decisions',['Decision','Basis / status','Detail'],decisions.map((d,i)=>typeof d==='string'?[i+1,'Model decision',d]:[d.id??d.title??i+1,d.status??d.source??'Delegated design choice',d.text??d.decision??d.detail??d.description??JSON.stringify(d)]));
note('Decisions','Client confirmation still needed: legal entity and ownership/control; reporting framework, base currency and financial year; funding restrictions; retention/privacy policy; payroll provider and accepted export format. January–December is provisional. Storage design does not certify accounting compliance.');
title('Checks','Allocation and reporting examples');
const cr=table('Checks',['Case','Source total','Part A','Part B','Calculated total','Result'],[['Split one worked hour',60,30,30,null,null],['Reject double-counting',60,60,60,null,null],['Gift split in original currency',100,60,40,null,null]]);
for(let r=cr+1;r<=cr+3;r++){sheets.Checks.getRange(`F${r}`).formulas=[[`=SUM(D${r}:E${r})`]];sheets.Checks.getRange(`G${r}`).formulas=[[`=IF(C${r}=F${r},"Matches","Reject")`]];}
note('Checks','These formulas illustrate reconciliation only. PostgreSQL test results are delivered separately. Annual revenue adds the included monthly report revisions once; headcount uses the final month, not a sum. Two different gifts of the same amount must both count, so SUM(DISTINCT amount) is not a duplicate-join fix.');
note('Checks','Normalization claims depend on documented candidate keys and business dependencies, not just sample rows. Small examples cannot prove all possible data is valid. Supporting constraints, rejection tests and review findings are part of the package.');
wb.recalculate();
await (await SpreadsheetFile.exportXlsx(wb)).save(path.join(out,'src-normalization.xlsx'));
await fs.copyFile(path.join(out,'src-normalization.xlsx'),path.join(base,'deliverables/src-normalization.xlsx'));
await fs.writeFile(path.join(base,'review/workbook-layout.json'),JSON.stringify({ends,anchors},null,2));
for(const name of names){const regions=[['top',`A1:J${Math.min(ends[name]-1,24)}`]];if(anchors[name].length>2){const r=anchors[name][Math.floor(anchors[name].length/2)];regions.push(['middle',`A${r}:J${Math.min(r+20,ends[name]-1)}`]);}for(const [label,range]of regions){const img=await wb.render({sheetName:name,range,scale:1,format:'png'});await fs.writeFile(path.join(base,'review/workbook-previews',`${name}-${label}.png`),new Uint8Array(await img.arrayBuffer()));}}
console.log(JSON.stringify({file:path.join(out,'src-normalization.xlsx'),sheets:ends}));
