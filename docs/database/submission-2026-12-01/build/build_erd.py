"""Generate editable schema sources and an optional reference packet, not the submission ERD."""
from __future__ import annotations
import json, hashlib, re, csv
from pathlib import Path
from collections import defaultdict
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A3, landscape
from reportlab.pdfbase.pdfmetrics import stringWidth
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'deliverables'
REVIEW = ROOT / 'review'
SCHEMA = ROOT / 'model/schema.json'
W, H = landscape(A3)
INK = colors.HexColor('#142b43')
BLUE = colors.HexColor('#245f86')
LIGHT = colors.HexColor('#edf3f6')

def wrap(text: str, width: float, size: float = 9, font: str = 'Helvetica') -> list[str]:
    """Wrap long identifiers as well as prose so nothing crosses card bounds."""
    result, line = [], ''
    for word in str(text).split():
        if stringWidth((line+' '+word).strip(), font, size) <= width:
            line = (line+' '+word).strip()
            continue
        if line: result.append(line)
        line = ''
        while stringWidth(word, font, size) > width:
            cut = max(1, int(len(word)*width/stringWidth(word,font,size)))
            while stringWidth(word[:cut],font,size)>width: cut-=1
            result.append(word[:cut]); word=word[cut:]
        line=word
    if line: result.append(line)
    return result or ['']

def run() -> None:
    raw=SCHEMA.read_bytes(); model=json.loads(raw); tables=model['tables']
    if isinstance(tables,dict): tables=[dict(v,name=k) for k,v in tables.items()]
    byname={t['name']:t for t in tables}
    groups=defaultdict(list)
    relations=[]
    for t in tables:
        groups[t.get('group','Database')].append(t)
        cols={c['name']:c for c in t['columns']}
        assert all(not cols[n].get('nullable',True) for n in t['primary_key']),t['name']
        for fk in t.get('foreign_keys',[]):
            rid=f'R{len(relations)+1:03}'
            fk['_id']=rid
            target=byname[fk['ref_table']]
            targetcols={col['name']:col for col in target['columns']}
            targetkeys=[target['primary_key']]+target.get('unique_keys',[])
            targetkeys=[k.get('columns',[]) if isinstance(k,dict) else k for k in targetkeys]
            assert fk['ref_columns'] in targetkeys,(t['name'],fk)
            assert len(fk['columns'])==len(fk['ref_columns'])
            assert all(cols[a]['type']==targetcols[b]['type'] for a,b in zip(fk['columns'],fk['ref_columns'])),(t['name'],fk)
            optional=any(cols[n].get('nullable',True) for n in fk['columns'])
            keys=[t['primary_key']]+t.get('unique_keys',[])
            keys=[k.get('columns',[]) if isinstance(k,dict) else k for k in keys]
            single=any(set(k).issubset(fk['columns']) for k in keys if k)
            relations.append(dict(id=rid,child=t['name'],fk=fk,parent_min=0 if optional else 1,child_min=fk.get('parent_child_min',0),child_max='1' if single else 'many'))
    # Editable sources preserve all column types and all references.
    mermaid=['erDiagram']
    dbml=['// SR&C canonical database design. Refer to the PDF for conditional constraints.']
    for t in tables:
        pk=t['primary_key']; fcols={n for f in t.get('foreign_keys',[]) for n in f['columns']}
        mermaid.append('  '+t['name']+' {')
        dbml.append('Table '+t['name']+' {')
        for col in t['columns']:
            n=col['name']; typ=col['type']; flags=[]
            if n in pk: flags.append('PK')
            if n in fcols: flags.append('FK')
            keys=(' '+','.join(flags)) if flags else ''
            mermaid.append(f'    {re.sub(r"[^A-Za-z0-9_]","_",typ)} {n}{keys} "'+typ+'; '+('NULL' if col.get('nullable',True) else 'NOT NULL')+'"')
            opts=['null' if col.get('nullable',True) else 'not null']
            if len(pk)==1 and n in pk: opts.append('pk')
            dbml.append(f'  {n} "{typ}" ['+', '.join(opts)+']')
        mermaid.append('  }')
        if len(pk)>1 or t.get('unique_keys'):
            dbml.append('  indexes {')
            if len(pk)>1: dbml.append('    ('+', '.join(pk)+') [pk]')
            for k in t.get('unique_keys',[]):
                k=k.get('columns',[]) if isinstance(k,dict) else k
                dbml.append('    ('+', '.join(k)+') [unique]')
            dbml.append('  }')
        dbml.append('}')
        for idx in t.get('partial_unique_indexes',[]):
            dbml.append('// Conditional unique index on '+t['name']+' ('+', '.join(idx['columns'])+') WHERE '+idx['where']+'. Enforced in PostgreSQL SQL artifact.')
    for r in relations:
        f=r['fk']; p=f['ref_table']; par='o|' if not r['parent_min'] else '||'; ch=('|' if r['child_min'] else 'o')+('|' if r['child_max']=='1' else '{')
        mermaid.append(f'  {p} {par}--{ch} {r["child"]} : "{r["id"]} '+', '.join(f['columns'])+'"')
        # In a DBML one-to-one reference, the second endpoint owns the FK.
        child=f'{r["child"]}.('+', '.join(f['columns'])+')'
        parent=p+'.('+', '.join(f['ref_columns'])+')'
        dbml.append('Ref: '+(parent+' - '+child if r['child_max']=='1' else child+' > '+parent))
        dbml.append(f'// {r["id"]}: children per parent {r["child_min"]}..{r["child_max"]}; parents per child '+('1' if r['parent_min'] else '0..1'))
    (OUT/'src-erd.mmd').write_text('\n'.join(mermaid)+'\n')
    (OUT/'src-erd.dbml').write_text('\n'.join(dbml)+'\n')
    with (OUT/'src-erd-relationships.csv').open('w',newline='') as stream:
        writer=csv.writer(stream)
        writer.writerow(['Relationship','Child table','Foreign key','Parent table','Referenced key','Parents per child','Children per parent'])
        for r in relations:
            f=r['fk']
            writer.writerow([r['id'],r['child'],', '.join(f['columns']),f['ref_table'],', '.join(f['ref_columns']),'1' if r['parent_min'] else '0..1',str(r['child_min'])+'..'+r['child_max']])
    pdf=REVIEW/'erd-reference-packet.pdf'; c=canvas.Canvas(str(pdf),pagesize=(W,H))
    c.setTitle('SR&C database relationship diagram'); c.setAuthor('SR&C - Team 1-06')
    page=0; coverage=[]; relcoverage=[]; placements=[]
    def text(x,y,s,size=9,bold=False,color=INK):
        c.setFillColor(color); c.setFont('Helvetica-Bold' if bold else 'Helvetica',size); c.drawString(x,y,str(s))
    def lines(x,y,s,width,size=9,bold=False):
        for line in wrap(s,width,size,'Helvetica-Bold' if bold else 'Helvetica'):
            text(x,y,line,size,bold); y-=size+3
        return y
    def start(title,subtitle):
        nonlocal page
        page+=1
        text(36,H-38,'SR&C  /  DATABASE DESIGN',10,True,BLUE)
        text(36,H-65,title,21,True)
        lines(36,H-86,subtitle,W-72,9)
        c.setStrokeColor(colors.HexColor('#b7c8d2')); c.line(36,42,W-36,42)
        text(36,26,'PostgreSQL design | 1 December 2026 | Local review artifact',8)
        text(W-100,26,f'Page {page}',8)
    def end(): c.showPage()
    # The index remains compact, while individual diagrams keep readable field text.
    start('Entity and relationship index',f'{len(tables)} tables | {sum(len(t["columns"]) for t in tables)} fields | {len(relations)} foreign-key relationships')
    y=H-125
    notes=[
      'Reading a diagram: the full table is at left; arrows run from its foreign-key fields to referenced key stubs at right. Each R-number has an exact cardinality statement beneath the table.',
      'PK = primary-key field. FK = foreign-key field. N = NOT NULL; Y = nullable. Composite keys are listed together. A key stub is a reference, not another stored copy.',
      'The relationship register states minimum and maximum participation. A parent normally has 0..many children, or 0..1 when the child foreign key is unique. Required child collections explicitly use 1..many. Required foreign keys reference 1 parent; nullable foreign keys reference 0..1.',
      'Nullable composite references use the SQL MATCH behavior and checks in the SQL artifact. Conditional approval, sum, date-overlap and revision rules are not implied by a line; read the constraints and SQL tests.',
      'This packet describes the proposed final schema. It does not assert that the app is connected, deployed, or accounting-compliant. Editable Mermaid and DBML files accompany the PDF.'
    ]
    for s in notes: y=lines(36,y,s,W-72,10)-10
    y-=8; p=2; index=[]
    tablepages={}
    for group,ts in groups.items():
        chunks=[ts[i:i+2] for i in range(0,len(ts),2)]
        for i,chunk in enumerate(chunks):
            for t in chunk:tablepages[t['name']]=p+i
        index.append((group,p,p+len(chunks)-1)); p+=len(chunks)
    for group,a,b in index:
        y=lines(36,y,f'{group}  |  pages {a}'+(f'-{b}' if b!=a else '')+'  |  '+', '.join(t['name'] for t in groups[group]),W-72,9)-10
    y-=8
    text(36,y,'Relationship overview',12,True);y-=18
    y=lines(36,y,'Rows contain the foreign key; columns contain the referenced parent. Counts include all relationships, including within each subject area. A dash means no direct foreign key.',W-72,9)-12
    labels=list(groups); cell=(W-72-140)/len(labels); mx=176
    for j,g in enumerate(labels):text(mx+j*cell,y,g,9,True)
    y-=23
    for i,g in enumerate(labels):
        text(36,y,g,9,True)
        for j,target in enumerate(labels):
            count=sum(1 for r in relations if byname[r['child']].get('group','Database')==g and byname[r['fk']['ref_table']].get('group','Database')==target)
            c.setFillColor(LIGHT if count else colors.white);c.rect(mx+j*cell-4,y-6,cell-4,21,fill=1,stroke=0)
            text(mx+j*cell+cell/2-10,y,str(count) if count else '-',9)
        y-=23
    assert y>50,('index overflow',y)
    end()
    for group,ts in groups.items():
        for offset in range(0,len(ts),2):
            start(str(group),'Full-field diagrams with referenced key stubs. Every relationship is identified and defined below its table.')
            for slot,t in enumerate(ts[offset:offset+2]):
                x=36+slot*(W-72+24)/2; cw=(W-72-24)/2; tw=cw*0.67; sx=x+tw+27; sw=cw-tw-27
                top=H-120; y=top
                text(x,y,t['name'],13,True); y-=18
                y=lines(x,y,t.get('purpose',''),cw,9)-5
                c.setFillColor(LIGHT); c.rect(x,y-17,tw,19,fill=1,stroke=0)
                text(x+5,y-11,'Field',8,True);text(x+tw*.52,y-11,'Type',8,True);text(x+tw-53,y-11,'Key',8,True);text(x+tw-13,y-11,'Null',7,True)
                y-=22; centers={}; pk=t['primary_key']; fcols={n for f in t.get('foreign_keys',[]) for n in f['columns']}
                for col in t['columns']:
                    n=col['name']; marks=('/'.join(z for z,b in [('PK',n in pk),('FK',n in fcols)] if b))
                    names=wrap(n,tw*.5-10,8); types=wrap(col['type'],tw*.29-10,8); rh=max(len(names),len(types))*11+5
                    centers[n]=y-4
                    for j,s in enumerate(names):text(x+5,y-j*11,s,8)
                    for j,s in enumerate(types):text(x+tw*.52,y-j*11,s,8)
                    text(x+tw-53,y,marks,7);text(x+tw-10,y,'Y' if col.get('nullable',True) else 'N',8)
                    c.setStrokeColor(colors.HexColor('#dae3e9'));c.line(x,y-rh+7,x+tw,y-rh+7)
                    coverage.append((t['name'],n));y-=rh
                text(sx,top-22,'Referenced keys',8,True)
                fy=top-40
                outgoing=[r for r in relations if r['child']==t['name']]
                for r in outgoing:
                    f=r['fk']; label=r['id']+'  '+f['ref_table']; content=', '.join(f['ref_columns'])+' (p. '+str(tablepages[f['ref_table']])+')'
                    ls=wrap(label,sw-10,8,'Helvetica-Bold'); vs=wrap(content,sw-10,8); h=(len(ls)+len(vs))*11+12
                    c.setStrokeColor(colors.HexColor('#a4b8c6'));c.setFillColor(LIGHT);c.rect(sx,fy-h,sw,h,fill=1,stroke=1)
                    c.linkRect('',f['ref_table'],(sx,fy-h,sx+sw,fy),relative=0,thickness=0)
                    yy=fy-12
                    for s in ls:text(sx+5,yy,s,8,True);yy-=11
                    for s in vs:text(sx+5,yy,s,8);yy-=11
                    origin=sum(centers[n] for n in f['columns'])/len(f['columns']);dest=fy-h/2
                    c.setStrokeColor(BLUE);c.setLineWidth(.65);c.line(x+tw,origin,sx,dest)
                    c.line(sx-5,dest+2,sx,dest);c.line(sx-5,dest-2,sx,dest)
                    fy-=h+9
                y=min(y,fy)-16
                y=lines(x,y,'Primary key: '+', '.join(pk),cw,8)-4
                uks=t.get('unique_keys',[])
                if uks:y=lines(x,y,'Unique: '+'; '.join(', '.join(k.get('columns',[]) if isinstance(k,dict) else k) for k in uks),cw,8)-4
                for idx in t.get('partial_unique_indexes',[]):
                    y=lines(x,y,'Conditional unique: ('+', '.join(idx['columns'])+') WHERE '+idx['where'],cw,8)-4
                for r in outgoing:
                    f=r['fk']; s=f'{r["id"]}: ({", ".join(f["columns"])}) -> {f["ref_table"]} ({", ".join(f["ref_columns"])}). Per child: '+('1 parent' if r['parent_min'] else '0..1 parent')+f'. Per parent: {r["child_min"]}..{r["child_max"]} children.'
                    if len(f['columns'])>1 and not r['parent_min']:
                        s+=' MATCH SIMPLE: no parent is required when any component is NULL; otherwise the complete key must match one parent row.'
                    y=lines(x,y,s,cw,8)-4;relcoverage.append(r['id'])
                checks=t.get('checks',[])
                if checks:
                    y=lines(x,y,'Checks: '+'; '.join(str(z) for z in checks),cw,8)-4
                    for check in checks:
                        xor_fields=re.findall(r'\((\w+) IS NOT NULL\)::integer',str(check))
                        if len(xor_fields)>1 and str(check).rstrip().endswith('= 1'):
                            y=lines(x,y,'Conditional participation: exactly one of '+', '.join(xor_fields)+' must be present. Each individual target relationship is optional; leaving all targets empty is invalid.',cw,8)-4
                lifecycle={
                    'inquiry_revision':'Submitted revisions require at least one pillar selection and at least one support selection. These independent lists do not create a pillar/support pairing.',
                    'work_revision':'A draft may have no allocations. Approval requires positive allocation minutes totaling the actual duration; this implies at least one allocation at approval.',
                    'donation_revision':'Zero allocations is allowed, including for a verified gift. Unallocated funds are not automatically unrestricted funds.',
                    'report_revision':'Nullable metrics support incomplete drafts. Approval requires complete, sourced metrics; missing values are not zero.',
                    'field_revision':'Nullable coordinates represent unresolved location before approval. A captured location requires both coordinates; review policy governs resolution.',
                    'annual_issue':'An issued snapshot requires at least one approved monthly input. Missing months remain explicit; the relationship does not assert twelve complete months.',
                }
                if t['name'] in lifecycle:y=lines(x,y,'Lifecycle rule: '+lifecycle[t['name']],cw,8)-4
                placements.append(dict(table=t['name'],page=page,bottom=y))
                c.bookmarkPage(t['name'])
                assert y>52,(t['name'],'diagram exceeds page',y)
            end()
    c.save()
    reader=PdfReader(pdf); extracted='\n'.join(p.extract_text() or '' for p in reader.pages)
    expected={(t['name'],col['name']) for t in tables for col in t['columns']}
    assert set(coverage)==expected and len(coverage)==len(expected)
    assert len(relcoverage)==len(relations) and len(set(relcoverage))==len(relations)
    assert all(t['name'] in extracted for t in tables)
    result=dict(schema_sha256=hashlib.sha256(raw).hexdigest(),tables=len(tables),fields=len(coverage),relationships=len(relations),pages=len(reader.pages),placements=placements,checks=['Every canonical field rendered once in its owning table','Every canonical FK has a diagram edge and exact cardinality statement','Every page layout above footer','Every table name present in saved PDF text'],visual_review='Pending rendered-page inspection')
    (REVIEW/'erd-reference-coverage.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items() if k!='placements'}))

if __name__=='__main__': run()
