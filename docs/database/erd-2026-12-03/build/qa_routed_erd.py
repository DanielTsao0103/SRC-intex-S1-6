"""Verify unchanged schema coverage, obstacle clearance and viewer interaction."""
from pathlib import Path
import json
import xml.etree.ElementTree as ET
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'line-cleanup'
x=json.loads((OUT/'review/routed-layout.json').read_text())
model=json.loads((ROOT/'model/schema.json').read_text())
raw=json.loads((ROOT/'live-schema.json').read_text())
manifest=json.loads((ROOT/'review/erd-poster-manifest.json').read_text())
ns={'s':'http://www.w3.org/2000/svg'}
svg=ET.parse(OUT/'deliverables/src-erd.svg')
nodes=svg.findall('.//s:g[@class="node"]',ns)
edges=svg.findall('.//s:g[@class="edge"]',ns)
assert len(nodes)==132 and len(edges)==235
assert sum(len(t['columns']) for t in model['tables'])==805
assert {b['name'] for b in x['boxes']}=={t['name'] for t in model['tables']}
# Compare each unchanged table's visible artwork (includes every type/key marker).
old=ET.parse(ROOT/'deliverables/src-erd.svg')
def node_text(tree):
 return {g.find('s:title',ns).text:[e.text for e in g.findall('.//s:text',ns)] for g in tree.findall('.//s:g[@class="node"]',ns)}
assert node_text(svg)==node_text(old)
def key(r): return (r['child'],tuple(r['child_columns']),r['parent'],tuple(r['parent_columns']),r['parent_min'],r['child_min'],r['child_max'])
assert Counter(map(key,x['routes']))==Counter(map(key,manifest['relationships']))
# Independent raw catalog FK pairs, including composite column ordering.
def table_name(i): return '.'.join(raw['tables'][i][:2])
def fields(i,cols): return tuple(raw['tables'][i][2][j][0] for j in cols)
actual=Counter((table_name(k[1]),fields(k[1],k[2]),table_name(k[3]),fields(k[3],k[4])) for k in raw['keys'] if k[0]=='f')
assert actual==Counter(key(r)[:4] for r in x['routes'])
issues=[]
for i,a in enumerate(x['boxes']):
 for b in x['boxes'][i+1:]:
  if max(a['x'],b['x'])<min(a['x']+a['w'],b['x']+b['w']) and max(a['y'],b['y'])<min(a['y']+a['h'],b['y']+b['h']): issues.append(('box',a['name'],b['name']))
for r in x['routes']:
 for a,b in zip(r['points'],r['points'][1:]):
  assert a[0]==b[0] or a[1]==b[1],(r['id'],'diagonal')
  for t in x['boxes']:
   eps=.02;left,top,right,bottom=t['x']+eps,t['y']+eps,t['x']+t['w']-eps,t['y']+t['h']-eps
   hit=(a[0]==b[0] and left<a[0]<right and max(min(a[1],b[1]),top)<min(max(a[1],b[1]),bottom)) or (a[1]==b[1] and top<a[1]<bottom and max(min(a[0],b[0]),left)<min(max(a[0],b[0]),right))
   if hit: issues.append(('line',r['id'],t['name']))
labels=svg.findall('.//s:g[@class="relationship-label"]',ns)
assert Counter(i for g in labels for i in g.attrib['data-relations'].split())==Counter(r['id'] for r in x['routes'])
rects=[g.find('s:rect',ns) for g in labels]
for i,a in enumerate(rects):
 ax,ay,aw,ah=[float(a.attrib[k]) for k in ['x','y','width','height']]
 for b in x['boxes']:
  if max(ax,b['x'])<min(ax+aw,b['x']+b['w']) and max(ay,b['y'])<min(ay+ah,b['y']+b['h']): issues.append(('label/table',labels[i].attrib['data-relations'],b['name']))
assert not issues,issues[:20]
receipt={'tables':132,'columns':805,'foreign_keys':235,'exact_raw_fk_pairs':True,'table_artwork_unchanged':True,'table_overlaps':0,'diagonal_segments':0,'connector_table_intersections':0,'label_table_intersections':0,'source_capture':raw['source'],'canvas':[x['width'],x['height']]}
(OUT/'review/qa-schema-geometry.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps({k:v for k,v in receipt.items() if k!='source_capture'}))
