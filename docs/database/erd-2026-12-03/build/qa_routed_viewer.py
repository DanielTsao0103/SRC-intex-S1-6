"""Exercise the offline viewer and export its complete vector canvas with Chromium."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'line-cleanup'
b=OUT/'deliverables'
layout=json.loads((OUT/'review/routed-layout.json').read_text())
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True)
 page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((b/'index.html').as_uri())
 assert page.locator('#viewport svg').count()==1
 assert page.locator('#table option').count()==133
 assert page.locator('#relationship option').count()==236
 assert page.locator('g.node').count()==132 and page.locator('g.edge').count()==235
 page.locator('#search').fill('staff_auth.staff_account')
 page.locator('#search').press('Enter')
 assert page.locator('#table').input_value()=='staff_auth.staff_account'
 assert page.locator('g.node.selected').count()==1
 page.screenshot(path=str(OUT/'review/viewer-staff-table.png'))
 composite=next(r for r in layout['routes'] if len(r['child_columns'])>1)
 page.locator('#relationship').select_option(composite['id'])
 assert page.locator('.edge.active').count()==1
 for column in composite['child_columns']: assert column in page.locator('#detail').inner_text()
 page.screenshot(path=str(OUT/'review/viewer-exact-relationship.png'))
 page.locator('#reset').click()
 assert page.locator('.faded').count()==0
 before=page.locator('#zoom').inner_text();page.locator('#plus').click()
 assert page.locator('#zoom').inner_text()!=before
 page.locator('#minus').click();page.locator('#fit').click()
 page.locator('#search').fill('not-a-table')
 assert 'No matching' in page.locator('#empty').inner_text()
 page.locator('#reset').click()
 edge=page.locator('g.edge').first
 edge.focus();edge.press('Enter')
 assert page.locator('.edge.active').count()==1
 page.locator('#reset').click()
 page.screenshot(path=str(OUT/'review/viewer-desktop.png'))
 for width in [390,320]:
  page.set_viewport_size({'width':width,'height':844})
  page.locator('#fit').click()
  assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),width
  page.screenshot(path=str(OUT/f'review/viewer-mobile-{width}.png'),full_page=True)
 for href in page.locator('.export-links a').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))'):
  if href!='src-erd-full.pdf': assert (b/href).exists(),href
 assert not errors,errors
 page.goto((b/'src-erd.svg').as_uri())
 page.pdf(path=str(b/'src-erd-full.pdf'),width='92in',height='72in',margin={k:'0' for k in ['top','bottom','left','right']},print_background=True,scale=4/3)
 browser.close()
receipt={'desktop':[1440,1000],'mobile_widths':[390,320],'tables':132,'relationship_options':235,'search':True,'single_relation_trace':True,'composite_key_detail':composite['id'],'keyboard_trace':True,'zoom_and_reset':True,'export_links':True,'page_errors':errors}
(OUT/'review/qa-viewer.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt))
