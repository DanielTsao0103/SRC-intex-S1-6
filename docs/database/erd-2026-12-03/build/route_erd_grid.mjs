/** Route every captured FK on an obstacle-aware orthogonal grid; schema stays unchanged. */
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
await fs.mkdir(root+'/line-cleanup/review',{recursive:true});
const model=JSON.parse(await fs.readFile(root+'/model/schema.json','utf8'));
const old=JSON.parse(await fs.readFile(root+'/review/erd-poster-layout.json','utf8'));
const manifest=JSON.parse(await fs.readFile(root+'/review/erd-poster-manifest.json','utf8'));
const groups=[...new Set(model.tables.map(t=>t.group))];
const byName=new Map(model.tables.map(t=>[t.name,t]));
const degree=new Map(model.tables.map(t=>[t.name,t.foreign_keys.length]));
for(const r of manifest.relationships)degree.set(r.parent,degree.get(r.parent)+1);
const original=new Map(old.objects.filter(o=>o.pos).map(o=>[o.name,o]));
const layouts={};const gap=176,pad=64,head=66;
for(const group of groups){
 const tables=model.tables.filter(t=>t.group===group).sort((a,b)=>degree.get(b.name)-degree.get(a.name)||a.name.localeCompare(b.name));
 const cw=Math.max(280,...tables.map(t=>Number(original.get(t.name).width)*72));
 const heights=[0,0,0],positions={};
 for(const t of tables){
  const o=original.get(t.name),w=Number(o.width)*72,h=Number(o.height)*72;
  let column=0,score=Infinity;
  for(const c of [1,0,2]){
   if(heights[c]>Math.min(...heights)+280)continue;
   const x=pad+c*(cw+gap)+(cw-w)/2,y=head+heights[c];
   const adjacent=manifest.relationships.filter(r=>(r.parent===t.name&&positions[r.child])||(r.child===t.name&&positions[r.parent]));
   const distance=adjacent.reduce((n,r)=>{const p=positions[r.parent===t.name?r.child:r.parent];return n+Math.abs(x-p.x)+Math.abs(y-p.y);},0)/Math.max(1,adjacent.length);
   const s=heights[c]+distance*.24;if(s<score){score=s;column=c;}
  }
  positions[t.name]={x:pad+column*(cw+gap)+(cw-w)/2,y:head+heights[column],w,h};
  heights[column]+=h+96;
 }
 layouts[group]={w:pad*2+cw*3+gap*2,h:head+Math.max(...heights)-96+pad,nodes:positions};
}
// Place highly connected subject areas close to one another on the same complete canvas.
const weights=groups.map(()=>groups.map(()=>0));
for(const r of manifest.relationships){const a=groups.indexOf(byName.get(r.parent).group),b=groups.indexOf(byName.get(r.child).group);weights[a][b]++;weights[b][a]++;}
let best=null,bestCost=Infinity;
function permute(a,left){if(!left.length){let cost=0;for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const x=a.indexOf(i),y=a.indexOf(j);cost+=weights[i][j]*(Math.abs(x%4-y%4)+Math.abs(Math.floor(x/4)-Math.floor(y/4)));}if(cost<bestCost){bestCost=cost;best=[...a];}return;}for(const x of left)permute([...a,x],left.filter(y=>y!==x));}
permute([],groups.map((_,i)=>i));
const order=best.map(i=>groups[i]),colWidths=[0,0,0,0],rowHeights=[0,0];
order.forEach((g,i)=>{colWidths[i%4]=Math.max(colWidths[i%4],layouts[g].w);rowHeights[Math.floor(i/4)]=Math.max(rowHeights[Math.floor(i/4)],layouts[g].h);});
const margin=84,corridor=264,header=170;let W=margin*2+colWidths.reduce((a,b)=>a+b,0)+corridor*3,H=header+margin*2+rowHeights[0]+rowHeights[1]+corridor;
const boxes=[],areas=[];
order.forEach((g,i)=>{const c=i%4,r=Math.floor(i/4),x=margin+colWidths.slice(0,c).reduce((a,b)=>a+b,0)+c*corridor,y=header+margin+rowHeights.slice(0,r).reduce((a,b)=>a+b,0)+r*corridor;areas.push({name:g,x,y,w:colWidths[c],h:rowHeights[r]});for(const [name,n]of Object.entries(layouts[g].nodes))boxes.push({name,group:g,x:x+n.x,y:y+n.y,w:n.w,h:n.h});});
const boxByName=new Map(boxes.map(b=>[b.name,b]));
const step=12,nx=Math.ceil(W/step)+1,ny=Math.ceil(H/step)+1,N=nx*ny;
W=(nx-1)*step;H=(ny-1)*step;
const blocked=new Uint8Array(N),hu=new Uint16Array(N),vu=new Uint16Array(N),hc=new Uint16Array(N),vc=new Uint16Array(N);
function block(x0,y0,x1,y1){for(let y=Math.max(0,Math.ceil(y0/step));y<=Math.min(ny-1,Math.floor(y1/step));y++)for(let x=Math.max(0,Math.ceil(x0/step));x<=Math.min(nx-1,Math.floor(x1/step));x++)blocked[y*nx+x]=1;}
for(const b of boxes)block(b.x-10,b.y-10,b.x+b.w+10,b.y+b.h+10);
block(0,0,W,header-12);for(const a of areas)block(a.x,a.y,a.x+a.w,a.y+45);
function fieldY(box,column){const o=original.get(box.name),cy=Number(o.pos.split(',')[1]);const t=o._ldraw_.find(t=>t.op==='T'&&(t.text===column||t.text.startsWith(column+' ')));if(!t)throw Error('Missing field '+box.name+'.'+column);return box.y+box.h/2+cy-t.pt[1]-4;}
function port(box,column,right){const y=fieldY(box,column),x=right?box.x+box.w:box.x,gx=right?Math.ceil((x+28)/step):Math.floor((x-28)/step),gy=Math.round(y/step),index=gy*nx+gx;if(blocked[index])throw Error('Blocked endpoint '+box.name);return {x,y,side:right?'right':'left',gx,gy,index};}
class Heap{constructor(){this.a=[];}push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p][0]<=v[0])break;a[i]=a[p];i=p;}a[i]=v;}pop(){const a=this.a,first=a[0],last=a.pop();if(a.length){let i=0;while(true){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=last[0])break;a[i]=a[c];i=c;}a[i]=last;}return first;}}
const dist=new Float64Array(N*2),stamp=new Uint32Array(N*2),previous=new Int32Array(N*2);let generation=0,visits=0;
function route(start,end){generation++;const target=end.index,tx=target%nx,ty=Math.floor(target/nx),heap=new Heap();const heuristic=i=>Math.abs(i%nx-tx)+Math.abs(Math.floor(i/nx)-ty);
 for(let d=0;d<2;d++){const s=start.index*2+d;stamp[s]=generation;dist[s]=0;previous[s]=-1;heap.push([heuristic(start.index),0,s]);}
 let finish=-1;
 while(heap.a.length){const [,g,s]=heap.pop();if(stamp[s]!==generation||g!==dist[s])continue;visits++;const i=s>>1,d=s&1;if(i===target){finish=s;break;}const x=i%nx,y=Math.floor(i/nx);
  for(const [j,nd]of [[x>0?i-1:-1,0],[x<nx-1?i+1:-1,0],[y>0?i-nx:-1,1],[y<ny-1?i+nx:-1,1]]){if(j<0||blocked[j])continue;const usage=nd===0?hu:vu,cross=nd===0?vc:hc;const ng=g+1+(nd!==d?2.5:0)+usage[Math.min(i,j)]*35+Math.min(8,cross[j])*2;const ns=j*2+nd;if(stamp[ns]!==generation||ng<dist[ns]){stamp[ns]=generation;dist[ns]=ng;previous[ns]=s;heap.push([ng+heuristic(j),ng,ns]);}}
 }
 if(finish<0)throw Error('No orthogonal route');const cells=[];for(let s=finish;s!==-1;s=previous[s])cells.push(s>>1);cells.reverse();for(let k=1;k<cells.length;k++){const a=cells[k-1],b=cells[k],h=Math.abs(a-b)===1;(h?hu:vu)[Math.min(a,b)]++;(h?hc:vc)[b]++;}
 const points=[[start.x,start.y],[start.gx*step,start.y],...cells.map(i=>[(i%nx)*step,Math.floor(i/nx)*step]),[end.gx*step,end.y],[end.x,end.y]];
 const clean=[];for(const p of points){if(clean.length&&p[0]===clean.at(-1)[0]&&p[1]===clean.at(-1)[1])continue;while(clean.length>1&&((clean.at(-2)[0]===clean.at(-1)[0]&&clean.at(-1)[0]===p[0])||(clean.at(-2)[1]===clean.at(-1)[1]&&clean.at(-1)[1]===p[1])))clean.pop();clean.push(p);}return clean;
}
const work=manifest.relationships.map(r=>{const a=boxByName.get(r.parent),b=boxByName.get(r.child);let pair=null,cost=Infinity;for(const ar of [true,false])for(const br of [false,true]){const ap=port(a,r.parent_columns[0],ar),bp=port(b,r.child_columns[0],br);const c=Math.abs(ap.x-bp.x)+Math.abs(ap.y-bp.y)+(a===b&&ar===br?500:0);if(c<cost){cost=c;pair=[ap,bp];}}return {...r,start:pair[0],end:pair[1],distance:cost};}).sort((a,b)=>a.distance-b.distance);
const routes=[];for(let i=0;i<work.length;i++){const r=work[i];routes.push({...r,points:route(r.start,r.end)});if(i%25===0)console.log('Routed',i+1,'of',work.length);}
await fs.writeFile(root+'/line-cleanup/review/routed-layout.json',JSON.stringify({width:W,height:H,areas,boxes,routes,stats:{grid:[nx,ny],visitedStates:visits,sharedGridArcs:[...hu,...vu].filter(n=>n>1).length,groupOrder:order}}));
console.log(JSON.stringify({width:W,height:H,tables:boxes.length,relationships:routes.length,visits}));
