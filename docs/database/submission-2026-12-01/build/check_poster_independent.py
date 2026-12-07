"""Independently compare saved diagram geometry and semantics to canonical schema."""
from pathlib import Path
import json,xml.etree.ElementTree as E,itertools,hashlib
from pypdf import PdfReader
from PIL import Image
B=Path(__file__).resolve().parents[1]; schema=json.loads((B/'model/schema.json').read_text()); layout=json.loads((B/'review/erd-poster-layout.json').read_text()); manifest=json.loads((B/'review/erd-poster-manifest.json').read_text());svg=E.parse(B/'deliverables/src-erd.svg').getroot();ns={'s':'http://www.w3.org/2000/svg'}
objects={o['name']:o for o in layout['objects'] if o.get('id','').startswith('table_')};edges={e['id']:e for e in layout['edges'] if e.get('id','').startswith('R')};nodes={g.attrib['id'].removeprefix('table_'):g for g in svg.findall('.//s:g',ns) if g.attrib.get('class')=='node'};svgedges={g.attrib['id']:g for g in svg.findall('.//s:g',ns) if g.attrib.get('class')=='edge'}
assert set(objects)==set(nodes)=={t['name'] for t in schema['tables']};assert len(edges)==len(svgedges)==125
byid={o['_gvid']:o['name'] for o in layout['objects']};n=0;fields=0;composite=[]
for t in schema['tables']:
 o=objects[t['name']]; table=E.fromstring(o['label']);rows=table.findall('TR')[1:];assert len(rows)==len(t['columns'])
 actualsvg=''.join(nodes[t['name']].itertext())
 for row,c in zip(rows,t['columns']):
  cells=row.findall('TD');assert cells[0].attrib['PORT']==c['name'];assert ''.join(cells[1].itertext())==c['type'];txt=''.join(cells[0].itertext());assert ('?' in txt)==c['nullable'];assert c['name'] in actualsvg and c['type'] in actualsvg
  prefix=''.join(cells[0].find('FONT').itertext()) if cells[0].find('FONT') is not None else ''
  assert ('PK' in prefix)==(c['name'] in t['primary_key']);assert ('FK' in prefix)==any(c['name'] in f['columns'] for f in t['foreign_keys']);fields+=1
 for fk in t['foreign_keys']:
  n+=1;rid=f'R{n:03}';e=edges[rid];m=manifest['relationships'][n-1];assert byid[e['tail']]==fk['ref_table'] and byid[e['head']]==t['name'];assert e['tailport']==fk['ref_columns'][0] and e['headport']==fk['columns'][0]
  optional=any(c['nullable'] for c in t['columns'] if c['name'] in fk['columns']);single=any(set(k)<=set(fk['columns']) for k in [t['primary_key']]+t['unique_keys']);minimum=fk.get('parent_child_min',0)
  assert e['arrowtail']==('teeodot' if optional else 'teetee');assert e['arrowhead']==('tee' if single else 'crow')+('tee' if minimum else 'odot')
  assert m['parent_columns']==fk['ref_columns'] and m['child_columns']==fk['columns'];assert m['parent_min']==(0 if optional else 1) and m['child_min']==minimum and str(m['child_max'])==('1' if single else 'many')
  assert svgedges[rid].find('.//s:path',ns) is not None
  if len(fk['columns'])>1:
   composite.append(rid)
   for col in fk['columns']:
    cell=next(row.findall('TD')[0] for row in rows if row.findall('TD')[0].attrib['PORT']==col);assert rid in ''.join(cell.itertext())
   assert rid in ''.join(svgedges[rid].itertext())
boxes={name:(float(o['pos'].split(',')[0]),float(o['pos'].split(',')[1]),float(o['width'])*72,float(o['height'])*72) for name,o in objects.items()}
overlaps=[]
for (a,(x,y,w,h)),(b,(xx,yy,ww,hh)) in itertools.combinations(boxes.items(),2):
 if abs(x-xx)<(w+ww)/2-.1 and abs(y-yy)<(h+hh)/2-.1:overlaps.append([a,b])
assert not overlaps
pdf=PdfReader(B/'deliverables/src-erd.pdf');assert len(pdf.pages)==1
text=pdf.pages[0].extract_text();assert all(t['name'] in text for t in schema['tables'])
img=Image.open(B/'deliverables/src-erd.png');assert img.width==10000
# Small readable crops from the full exported PNG, not a reconstructed preview.
scale=img.width/float(svg.attrib['viewBox'].split()[2]);
for name in ['field_entry','work_allocation','inquiry_revision','account']:
 x,y,w,h=boxes[name];left=(x-w/2+43.2-25)*scale;top=(125+2368.4-(y+h/2)-25)*scale
 img.crop((int(left),int(top),int(left+(w+50)*scale),int(top+(h+50)*scale))).save(B/f'review/erd-poster-{name}-crop.png')
result={'status':'PASS','tables':len(nodes),'fields':fields,'connectors':n,'pdf_pages':1,'png_size':img.size,'node_overlaps':overlaps,'composite_relationships':composite,'checks':'Every canonical row field/type/nullability/PK/FK; every connector endpoint tuple, optionality/minimum/max and crow-foot symbol; all composite field labels; actual SVG nodes/edges; saved PDF names and page count; bounding-box node overlap.','hashes':{f:hashlib.sha256((B/'deliverables'/f).read_bytes()).hexdigest() for f in ['src-erd.svg','src-erd.pdf','src-erd.png']}}
(B/'review/erd-poster-independent-checks.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
