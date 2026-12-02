/** Draw the complete physical schema on a single vector canvas. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {instance} from '@viz-js/viz';
import sharp from 'sharp';
const base=path.resolve(import.meta.dirname,'..');
const model=JSON.parse(await fs.readFile(path.join(base,'model/schema.json'),'utf8'));
const colors={Identity:'#365D87',Programs:'#24786C',CRM:'#A16D25',Field:'#467746',Reporting:'#665296',Contributions:'#9A525A',Publication:'#357A91',Operations:'#626D7C'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const groups=Object.keys(colors);
const fkIds=new Map();let seq=0;for(const t of model.tables)for(const f of t.foreign_keys)fkIds.set(f,`R${String(++seq).padStart(3,'0')}`);
const lines=['digraph ERD {', 'graph [rankdir=LR, bgcolor="#FFFFFF", pad=0.6, nodesep=0.45, ranksep=1.0, splines=spline,  outputorder=edgesfirst, fontname="Helvetica", fontsize=20, labelloc=t, labeljust=l, label="SR&C  |  COMPLETE DATABASE MODEL\\n67 tables   /   408 fields   /   125 relationships\\n\\nPK primary key    FK foreign key    U unique key member    ? nullable field\\nCrow foot = many   | = one   o = optional   || = exactly one\\nConnectors run from referenced key (parent) to foreign key (child). Composite references share a relationship ID."];', 'node [shape=plain, fontname="Helvetica", fontsize=11];','edge [penwidth=1.4, arrowsize=0.8, fontname="Helvetica", fontsize=9, dir=both];'];
for(const group of groups){
 lines.push(`subgraph cluster_${group} { label="${group.toUpperCase()}"; color="${colors[group]}50"; fillcolor="${colors[group]}07"; style="rounded,filled"; margin=24; fontsize=20; fontcolor="${colors[group]}";`);
 for(const t of model.tables.filter(t=>t.group===group)){
  const fks=new Set(t.foreign_keys.flatMap(f=>f.columns));
  const unique=new Set(t.unique_keys.flatMap(k=>Array.isArray(k)?k:k.columns));
  const rows=t.columns.map((c,i)=>`<TR><TD PORT="${c.name}" ALIGN="LEFT" BGCOLOR="${i%2?'#F4F7FA':'#FFFFFF'}"><FONT COLOR="#8290A1">${t.primary_key.includes(c.name)?'PK ':''}${fks.has(c.name)?'FK ':''}${unique.has(c.name)?'U ':''}</FONT>${esc(c.name)}${c.nullable?' ?':''}${t.foreign_keys.filter(f=>f.columns.length>1&&f.columns.includes(c.name)).map(f=>` <FONT POINT-SIZE="9" COLOR="#718096">[${fkIds.get(f)}]</FONT>`).join('')}</TD><TD ALIGN="LEFT" BGCOLOR="${i%2?'#F4F7FA':'#FFFFFF'}"><FONT COLOR="#687789">${esc(c.type)}</FONT></TD></TR>`).join('');
  lines.push(`"${t.name}" [id="table_${t.name}",label=<<TABLE BORDER="1" COLOR="#CCD5DF" CELLBORDER="0" CELLSPACING="0" CELLPADDING="5"><TR><TD COLSPAN="2" BGCOLOR="${colors[group]}" ALIGN="LEFT"><FONT COLOR="white" POINT-SIZE="14"><B>${t.name}</B></FONT></TD></TR>${rows}</TABLE>>];`);
 }
 lines.push('}');
}
let n=0;const manifest=[];
for(const t of model.tables)for(const fk of t.foreign_keys){
 const id=`R${String(++n).padStart(3,'0')}`;
 const optional=fk.columns.some(n=>t.columns.find(c=>c.name===n).nullable);
 const single=[t.primary_key,...t.unique_keys.map(k=>Array.isArray(k)?k:k.columns)].some(k=>k.length&&k.every(n=>fk.columns.includes(n)));
 const tail=optional?'teeodot':'teetee';const head=single?(fk.parent_child_min?'teetee':'teeodot'):(fk.parent_child_min?'crowtee':'crowodot');
 const tip=`${id}: ${fk.ref_table}(${fk.ref_columns.join(', ')}) to ${t.name}(${fk.columns.join(', ')})`;
 lines.push(`"${fk.ref_table}":"${fk.ref_columns[0]}" -> "${t.name}":"${fk.columns[0]}" [id="${id}", color="${colors[t.group]}99", arrowtail="${tail}", arrowhead="${head}", tooltip="${tip}"${fk.columns.length>1?`, headlabel="${id}", labeldistance=2, labelangle=25`:""}];`);
 manifest.push({id,parent:fk.ref_table,parent_columns:fk.ref_columns,child:t.name,child_columns:fk.columns,parent_min:optional?0:1,child_min:fk.parent_child_min??0,child_max:single?1:'many'});
}
lines.push('}');
const viz=await instance();
const clean=s=>s.replaceAll('<FONT COLOR="#8290A1"></FONT>','');
const local={};
for(const group of groups){
 const names=model.tables.filter(t=>t.group===group).map(t=>t.name);
 const defs=lines.filter(l=>names.some(n=>l.startsWith(`"${n}" [`)));
 const edges=lines.filter(l=>l.includes(' -> ')&&names.some(n=>l.startsWith(`"${n}":`))&&names.some(n=>l.includes(`-> "${n}":`)));
 const d=clean(['digraph G {','graph [rankdir=TB,nodesep=0.45,ranksep=0.8];','node [shape=plain,fontname="Helvetica",fontsize=11];',...defs,...edges,'}'].join('\n'));
 const j=viz.renderJSON(d);local[group]={j,w:parseFloat(j.bb.split(',')[2]),h:parseFloat(j.bb.split(',')[3])};
}
const grid=[['CRM','Identity','Contributions','Reporting'],['Operations','Publication','Field','Programs']];
const widths=[0,0,0,0],heights=[0,0];grid.forEach((r,y)=>r.forEach((g,x)=>{if(g){widths[x]=Math.max(widths[x],local[g].w);heights[y]=Math.max(heights[y],local[g].h)}}));
const positions={};let yy=0;
for(let y=grid.length-1;y>=0;y--){let xx=0;for(let x=0;x<4;x++){const g=grid[y][x];if(g){for(const n of local[g].j.objects??[]){if(n.pos){const [nx,ny]=n.pos.split(',').map(Number);positions[n.name]=[nx+xx+60,ny+yy+60];}}}xx+=widths[x]+260;}yy+=heights[y]+220;}
let dot=clean(lines.map(l=>{const m=l.match(/^"([^" ]+)" \[/);return m&&positions[m[1]]?l.replace('[',`[pos="${positions[m[1]].join(',')}!", `):l;}).join('\n'));
dot=dot.replace('rankdir=LR','rankdir=TB');
const result=viz.render(dot,{format:'svg',engine:'nop2'});if(result.status!=='success'||result.errors.some(e=>e.level==='error'))throw Error(JSON.stringify(result.errors));
await fs.writeFile(path.join(base,'review/erd-poster-layout.json'),JSON.stringify(viz.renderJSON(dot,{engine:'nop2'})));
await fs.writeFile(path.join(base,'deliverables/src-erd.dot'),dot);
await fs.writeFile(path.join(base,'deliverables/src-erd.svg'),result.output);
await sharp(Buffer.from(result.output),{limitInputPixels:false}).resize({width:2600}).png().toFile(path.join(base,'review/erd-poster-preview.png'));
await fs.writeFile(path.join(base,'review/erd-poster-manifest.json'),JSON.stringify({tables:model.tables.map(t=>({name:t.name,columns:t.columns})),relationships:manifest,warnings:result.errors},null,2));
console.log(JSON.stringify({relationships:n,svg:result.output.match(/viewBox="([^"]+)"/)[1],warnings:result.errors}));
