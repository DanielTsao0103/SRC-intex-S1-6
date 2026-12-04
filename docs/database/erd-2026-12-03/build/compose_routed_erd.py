"""Assemble a complete single-canvas ERD from unchanged table artwork and routed FKs."""
from __future__ import annotations
from pathlib import Path
import json
import xml.etree.ElementTree as ET
from collections import defaultdict
from copy import deepcopy

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'line-cleanup' / 'deliverables'
OUT.mkdir(parents=True, exist_ok=True)
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')

def element(tag: str, attrs: dict | None = None, text: str | None = None) -> ET.Element:
    """Keep every generated drawing element in the SVG namespace."""
    node = ET.Element(f'{{{NS}}}{tag}', {k:str(v) for k,v in (attrs or {}).items()})
    node.text = text
    return node

layout = json.loads((ROOT / 'line-cleanup/review/routed-layout.json').read_text())
old_layout = json.loads((ROOT / 'review/erd-poster-layout.json').read_text())
old_nodes = {n['name']: n for n in old_layout['objects'] if 'pos' in n}
svg_old = ET.parse(ROOT / 'deliverables/src-erd.svg')
artwork = {g.find(f'{{{NS}}}title').text:g for g in svg_old.findall(f'.//{{{NS}}}g') if g.get('class') == 'node'}
colors = {'Identity':'#365D87','Programs':'#24786C','CRM':'#A16D25','Field':'#467746',
          'Reporting':'#665296','Contributions':'#9A525A','Publication':'#357A91','Operations':'#626D7C'}
boxes = {b['name']:b for b in layout['boxes']}
svg = element('svg', {'width':layout['width'], 'height':layout['height'],
                     'viewBox':f"0 0 {layout['width']} {layout['height']}", 'role':'img',
                     'aria-labelledby':'erd-title erd-description'})
svg.append(element('title', {'id':'erd-title'}, 'SR&C complete live RDS ERD - orthogonal routing'))
svg.append(element('desc', {'id':'erd-description'}, '132 physical tables, 805 fields, 235 foreign keys. All relationships are preserved. White breaks distinguish crossing lines; crossings are not junctions.'))
svg.append(element('rect', {'width':'100%','height':'100%','fill':'white'}))
for area in layout['areas']:
    svg.append(element('rect', {'x':area['x'],'y':area['y'],'width':area['w'],'height':area['h'],
                               'rx':14,'fill':colors[area['name']],'fill-opacity':'.035',
                               'stroke':colors[area['name']],'stroke-opacity':'.22','stroke-width':1.2}))

routes_group = element('g', {'id':'relationship-lines'})
svg.append(routes_group)

def multiplicity(port: dict, minimum: int, maximum: int | str, color: str, kind: str) -> ET.Element:
    """Orient standard crow-foot symbols outward from the same physical field."""
    angle = 0 if port['side'] == 'right' else 180
    g = element('g', {'class':kind,'transform':f"translate({port['x']} {port['y']}) rotate({angle})",
                      'stroke':color,'stroke-width':1.3,'fill':'none'})
    if maximum == 'many':
        g.append(element('path', {'d':'M2,-5 L11,0 L2,5 M2,0 L11,0'}))
    else:
        g.append(element('path', {'d':'M5,-5 L5,5'}))
    if minimum == 0:
        g.append(element('circle', {'cx':18 if maximum == 'many' else 13,'cy':0,'r':3.3,'fill':'white'}))
    else:
        g.append(element('path', {'d':f"M{18 if maximum == 'many' else 13},-5 L{18 if maximum == 'many' else 13},5"}))
    return g

for route in layout['routes']:
    color = colors[boxes[route['child']]['group']]
    group = element('g', {'id':route['id'], 'class':'edge', 'data-parent':route['parent'], 'data-child':route['child'],
                          'tabindex':'0', 'role':'button', 'aria-label':f"Inspect relationship {route['id']}"})
    group.append(element('title', text=f"{route['id']}: {route['child']} ({', '.join(route['child_columns'])}) references {route['parent']} ({', '.join(route['parent_columns'])})"))
    d = ' '.join(('M' if i == 0 else 'L') + f'{x:.3f},{y:.3f}' for i,(x,y) in enumerate(route['points']))
    group.append(element('path', {'d':d,'fill':'none','stroke':'white','stroke-width':5,'stroke-linejoin':'miter','class':'line-halo'}))
    group.append(element('path', {'d':d,'fill':'none','stroke':color,'stroke-width':1.25,'stroke-opacity':'.72',
                                  'stroke-linejoin':'miter','class':'connector'}))
    group.append(multiplicity(route['start'],route['parent_min'],1,color,'parent-cardinality'))
    group.append(multiplicity(route['end'],route['child_min'],route['child_max'],color,'child-cardinality'))
    routes_group.append(group)

# Reuse every original table/column/type/nullability/key flag, changing only its position.
for box in layout['boxes']:
    g = deepcopy(artwork[box['name']]); ox,oy = map(float,old_nodes[box['name']]['pos'].split(','))
    g.set('transform',f"translate({box['x']+box['w']/2-ox:.4f} {box['y']+box['h']/2+oy:.4f})")
    svg.append(g)

# IDs at the child field make even overlapping hub references unambiguous in the register.
labels = defaultdict(list)
for route in layout['routes']:
    labels[(route['child'],route['child_columns'][0],route['end']['side'])].append(route)
for values in labels.values():
    r = values[0];p = r['end']; right = p['side'] == 'right'
    g = element('g', {'class':'relationship-label','data-relations':' '.join(x['id'] for x in values)})
    label = ', '.join(x['id'] for x in values)
    width = len(label)*5.3+7; x = p['x']+29 if right else p['x']-29-width
    g.append(element('rect', {'x':x,'y':p['y']-15,'width':width,'height':13,'rx':2,'fill':'white','fill-opacity':'.94'}))
    g.append(element('text', {'x':x+3,'y':p['y']-5,'font-family':'Helvetica,Arial,sans-serif','font-size':9,'fill':'#405268'},label))
    svg.append(g)

for area in layout['areas']:
    count = sum(b['group']==area['name'] for b in layout['boxes'])
    svg.append(element('text', {'x':area['x']+22,'y':area['y']+30,'font-family':'Helvetica,Arial,sans-serif',
                                'font-size':19,'font-weight':'bold','fill':colors[area['name']]},f"{area['name'].upper()}  /  {count} tables"))
for y,size,text in [(36,24,'SR&C / COMPLETE LIVE DATABASE ERD'),
                    (63,16,'132 tables  /  805 fields  /  235 foreign-key relationships  /  3 schemas'),
                    (88,12,'intex-db / PostgreSQL 18.3 / captured 3 Dec 2026 at 10:57 PM Mountain / no database changes'),
                    (112,12,'PK primary key    FK foreign key    U unique-key member    ? nullable    | one    o optional    crow foot many'),
                    (136,12,'Connectors meet actual key fields. White breaks mark crossings, not junctions. R IDs identify exact/composite key pairs.'),
                    (157,12,'Full schema on one canvas. In the viewer, select a table or an R ID to trace a single relationship.')]:
    svg.append(element('text', {'x':84,'y':y,'font-family':'Helvetica,Arial,sans-serif','font-size':size,'fill':'#19364E'},text))
ET.ElementTree(svg).write(OUT / 'src-erd.svg',encoding='unicode',xml_declaration=True)
print(f'Assembled {len(layout["boxes"])} tables and {len(layout["routes"])} right-angle connectors on {layout["width"]} x {layout["height"]} canvas')
