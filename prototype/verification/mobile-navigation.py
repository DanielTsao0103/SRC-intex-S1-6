"""Check mobile menu layering, touch targets, scrolling and keyboard dismissal.

Run against a local frontend with QA_ORIGIN and QA_OUTPUT set. Optionally set
QA_PUBLIC_ORIGIN to route GET-only visitor requests to published content.
QA_ENGINES selects the comma-separated Playwright browser engines.
"""
import json
import os
import tempfile
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import Locator, Page, Route, sync_playwright, expect

ORIGIN = os.environ.get('QA_ORIGIN', 'http://127.0.0.1:5186')
LIVE = os.environ.get('QA_PUBLIC_ORIGIN', 'https://solomonriseandcare.1-06.is404.net')
OUT = Path(os.environ.get('QA_OUTPUT', str(Path(tempfile.gettempdir()) / 'src-mobile-navigation')))
OUT.mkdir(parents=True, exist_ok=True)
SIZES = [(320, 568), (360, 640), (375, 667), (390, 844), (430, 932), (768, 1024), (844, 390), (1280, 800)]


def hit(page: Page, locator: Locator) -> bool:
    """Check painted hit targets, including edges that a centered logo can cover."""
    return locator.evaluate('''el => {
      const r = el.getBoundingClientRect();
      return [.15, .5, .85].every(x => el.contains(document.elementFromPoint(r.left + r.width*x, r.top+r.height/2)));
    }''')


def run() -> None:
    """Exercise real published content through GET-only local request routing."""
    results = []
    snapshots = {}
    with sync_playwright() as p:
        for engine in os.environ.get('QA_ENGINES', 'chromium,webkit').split(','):
            browser = getattr(p, engine).launch(headless=True)
            for width, height in SIZES:
                context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=width < 900)
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                if os.environ.get('QA_PUBLIC_ORIGIN') and ORIGIN != LIVE:
                    def public_data(route: Route) -> None:
                        request = route.request
                        assert request.method == 'GET', request.method
                        path = urlsplit(request.url)
                        # Only public visitor endpoints are requested by this QA.
                        assert '/public/' in path.path or path.path.endswith('/session'), path.path
                        url = LIVE + path.path + ('?' + path.query if path.query else '')
                        if url not in snapshots:
                            response = context.request.get(url)
                            snapshots[url] = {'status': response.status, 'headers': {k:v for k,v in response.headers.items() if k not in ['content-encoding', 'content-length']}, 'body': response.body()}
                        route.fulfill(**snapshots[url])
                    page.route('**/api/**', public_data)
                page.goto(ORIGIN + '/#/', wait_until='networkidle')
                expect(page.locator('.hero-logo-fly')).to_be_visible()
                for scroll in [0, 80, 200, 800]:
                    page.evaluate('(y)=>scrollTo(0,y)', scroll)
                    page.wait_for_timeout(150)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (engine,width,'horizontal overflow')
                    header_links = page.locator('.bar-left a')
                    for link in header_links.all():
                        assert hit(page, link), (engine,width,scroll,'header action covered',link.inner_text())
                    toggle = page.get_by_role('button', name='Open menu', exact=True)
                    toggle.click()
                    nav = page.locator('#public-navigation')
                    expect(nav).to_be_visible()
                    assert nav.evaluate('el=>el.getBoundingClientRect().bottom <= innerHeight'), (engine,width,height,'menu below viewport')
                    for item in nav.locator(':scope > a, :scope > button').all():
                        item.scroll_into_view_if_needed()
                        assert item.bounding_box()['height'] >= 44, (engine,width,'small menu target', item.inner_text())
                        assert hit(page,item), (engine,width,scroll,'menu item covered',item.inner_text())
                    if width == 390 and scroll == 0:
                        page.screenshot(path=str(OUT / f'{engine}-menu-390.png'))
                    page.get_by_role('button',name='Close menu',exact=True).press('Escape')
                    expect(nav).to_be_hidden()
                    expect(page.get_by_role('button',name='Open menu',exact=True)).to_be_focused()
                page.get_by_role('button',name='Open menu',exact=True).click()
                page.locator('#public-navigation').get_by_role('button',name='Our work').click()
                expect(page.get_by_role('dialog',name='Our work')).to_be_visible()
                page.keyboard.press('Escape')
                expect(page.get_by_role('dialog',name='Our work')).to_have_count(0)
                page.get_by_role('button',name='Open menu',exact=True).click()
                page.locator('#public-navigation').get_by_role('link',name='About',exact=True).click()
                expect(page.locator('#public-navigation')).to_be_hidden()
                page.wait_for_load_state('networkidle')
                expect(page.locator('main')).to_contain_text('Corey')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                assert not errors, errors
                results.append({'browser':engine,'width':width,'height':height,'scrolls':[0,80,200,800],'passed':True})
                (OUT / 'results.json').write_text(json.dumps(results,indent=2)+'\n')
                print(json.dumps(results[-1]), flush=True)
                page.unroute_all(behavior='wait')
                context.close()
            browser.close()
    (OUT / 'results.json').write_text(json.dumps(results,indent=2)+'\n')


if __name__ == '__main__':
    run()
