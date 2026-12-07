"""Add domain panels and export the single-sheet ERD as a vector PDF."""
from pathlib import Path
import sys, json, xml.etree.ElementTree as ET, hashlib
sys.path.insert(0,'/private/tmp/src-erd-python')
from svglib.svglib import svg2rlg
from reportlab.graphics import renderPDF
from pypdf import PdfReader
B=Path(__file__).resolve().parents[1];O=B/'deliverables';R=B/'review'
ns='http://www.w3.org/2000/svg';ET.register_namespace('',ns);q=lambda n:f'{{{ns}}}{n}'
root=ET.parse(O/'src-erd.svg').getroot();g=root.find(q('g'))
model=json.loads((B/'model/schema.json').read_text());pal={'Identity':'#365D87','Programs':'#24786C','CRM':'#A16D25','Field':'#467746','Reporting':'#665296','Contributions':'#9A525A','Publication':'#357A91','Operations':'#626D7C'}
# Graphviz's fixed-position router omits cluster frames; draw them behind edges.
nodes={e.get('id','')[6:]:e for e in g.findall(q('g')) if e.get('class')=='node'}
panels=ET.Element(q('g'),{'id':'domains'})
for group,color in pal.items():
 pts=[]
 for t in model['tables']:
  if t['group']==group:
   for poly in nodes[t['name']].findall(q('polygon')):
    pts.extend(tuple(map(float,p.split(','))) for p in poly.get('points').split())
 xs,ys=zip(*pts);x,y=min(xs)-22,min(ys)-52;w,h=max(xs)-x+22,max(ys)-y+22
 ET.SubElement(panels,q('rect'),{'x':str(x),'y':str(y),'width':str(w),'height':str(h),'rx':'12','fill':color,'fill-opacity':'0.035','stroke':color,'stroke-opacity':'0.23','stroke-width':'1'})
 text=ET.SubElement(panels,q('text'),{'x':str(x+18),'y':str(y+30),'font-family':'Helvetica','font-size':'22','font-weight':'bold','fill':color});text.text=group.upper()
g.insert(list(g).index(g.find(q('polygon')))+1,panels)
# Preserve graph geometry and provide a clear top-level title, subtitle and legend.
for t in list(g.findall(q('text'))):g.remove(t)
x,y,w,h=map(float,root.get('viewBox').split());root.set('viewBox',f'{x} {y} {w} {h+125}');root.set('height',f'{h+125}pt');g.set('transform','translate(0 125) '+g.get('transform',''))
root.insert(0,ET.Element(q('rect'),{'x':'0','y':'0','width':str(w),'height':str(h+125),'fill':'white'}))
for y,text,size,bold in [(45,'SR&C  /  COMPLETE DATABASE ERD',38,True),(80,'67 TABLES   /   408 FIELDS   /   125 RELATIONSHIPS',18,False),(112,'PK  primary key     FK  foreign key     U  unique-key member     ?  nullable     |  one     o  zero / optional     crow foot  many',15,False),(138,'All tables shown once. Composite FK fields share [Rxxx] with their connector. Conditional rules and exact key pairs are in the SQL and relationship register.',13,False)]:
 t=ET.SubElement(root,q('text'),{'x':'48','y':str(y),'font-family':'Helvetica','font-size':str(size),'font-weight':'bold' if bold else 'normal','fill':'#17344D' if bold else '#60748A'});t.text=text
ET.ElementTree(root).write(O/'src-erd.svg',encoding='utf-8',xml_declaration=True)
d=svg2rlg(str(O/'src-erd.svg'));renderPDF.drawToFile(d,str(O/'src-erd.pdf'))
p=PdfReader(O/'src-erd.pdf');assert len(p.pages)==1
text=p.pages[0].extract_text();assert all(t['name'] in text for t in model['tables'])
assert len(nodes)==67
edges=[e for e in g.findall(q('g')) if e.get('class')=='edge'];assert len(edges)==125
out={'pages':1,'tables':len(nodes),'fields':sum(len(t['columns']) for t in model['tables']),'connectors':len(edges),'svg_viewbox':root.get('viewBox'),'pdf_sha256':hashlib.sha256((O/'src-erd.pdf').read_bytes()).hexdigest(),'svg_sha256':hashlib.sha256((O/'src-erd.svg').read_bytes()).hexdigest(),'schema_sha256':hashlib.sha256((B/'model/schema.json').read_bytes()).hexdigest()}
(R/'erd-poster-checks.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out))
