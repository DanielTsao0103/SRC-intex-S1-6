"""Exercise the hosted UI with local build assets and synthetic publication responses.

From the repository root, run both commands in order.
    VITE_WEBSITE_API=true VITE_WORK_WITH_US_API=true npm run build --prefix prototype
    python3 prototype/verification/public-recovery-browser.py
"""

from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import Page, Route, expect, sync_playwright


DIST = Path(__file__).resolve().parents[1] / 'dist'
ORIGIN = 'https://preview.test/'


def check_page(page: Page, width: int) -> None:
    """Repeat a failed publication read, recover on the same route, then check hidden pages."""
    attempts = 0
    hide_education = True
    logo_id = 'upload-' + 'a' * 32
    site = {
        'brand': 'SR&C', 'tagline': 'Island communities', 'footer': 'SR&C',
        'actionLabel': 'Get involved', 'actionHref': '#/work-with-us',
        'navigation': [{'label': 'Work With Us', 'href': '#/work-with-us'}],
        'footerLinks': [], 'pictures': {'header-logo': logo_id},
    }
    logo = {'id': logo_id, 'name': 'Shell', 'alt': 'Uploaded shell', 'kind': 'logo', 'credit': 'SR&C'}
    education_results = {'asOf': None, 'entries': [], 'monthly': [], 'truncated': False}

    def serve(route: Route) -> None:
        nonlocal attempts
        url = urlsplit(route.request.url)
        if url.hostname != 'preview.test':
            route.abort()
        elif url.path == '/api/v1/public/pages':
            path = parse_qs(url.query)['slug'][0]
            if path == '/':
                attempts += 1
                if attempts < 3:
                    route.fulfill(status=503, json={'code': 'unavailable'})
                    return
            hidden = ['about', 'education'] if hide_education else ['about']
            route.fulfill(json={'page': None, 'hidden': hidden,
                                'site': site, 'uploads': [logo], 'destinations': ['/', '/work-with-us']})
        elif url.path == '/api/v1/public/images/' + logo_id:
            route.fulfill(path=DIST / 'brand/shell-black.png')
        elif url.path == '/api/v1/public/field/results':
            assert parse_qs(url.query)['pillar'] == ['EDU']
            route.fulfill(json=education_results)
        else:
            asset = DIST / (url.path.lstrip('/') or 'index.html')
            if asset.is_file() and DIST in asset.resolve().parents:
                route.fulfill(path=asset)
            else:
                route.fulfill(status=404)

    page.route('**/*', serve)
    page.goto(ORIGIN + '#/')
    heading = page.locator('main h1')
    retry = page.get_by_role('button', name='Try again')
    for expected in (1, 2):
        expect(heading).to_have_text('Page could not load')
        expect(heading).to_be_focused()
        assert page.title().startswith('Page could not load')
        assert heading.evaluate("""el => el.getBoundingClientRect().top >=
            document.querySelector('.public-site > header').getBoundingClientRect().bottom""")
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.keyboard.press('Tab')
        expect(retry).to_be_focused()
        assert attempts == expected
        # A repeated failure has identical text, so wait for the new response first.
        with page.expect_response('**/api/v1/public/pages?*'):
            page.keyboard.press('Enter')
        expect(heading).to_be_focused()
    expect(heading).to_contain_text('Rising Together')
    assert attempts == 3 and page.url == ORIGIN + '#/'
    # An uploaded logo can decode correctly yet cover the first section at its natural size.
    mark = page.get_by_alt_text('Uploaded shell', exact=True)
    expect(mark).to_be_visible()
    expect(mark).to_have_js_property('complete', True)
    assert mark.evaluate("""img => {
        const box = img.getBoundingClientRect()
        const bar = img.closest('header').getBoundingClientRect()
        return img.naturalWidth > 0 && box.top >= bar.top && box.bottom <= bar.bottom &&
            box.left >= 0 && box.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth
    }"""), f'Published logo does not fit the header at {width}px'
    print(f'PASS {width}px published logo fits the header')
    assert page.evaluate("performance.getEntriesByType('navigation').length") == 1
    assert page.locator('a[href="#/solomon-islands"]').count() == 0

    for slug, title in [('/about', 'Page not found'), ('/pillars/education', 'Page not found'),
                        ('/solomon-islands', 'Page unavailable'), ('/unknown', 'Page not found')]:
        page.goto(ORIGIN + '#' + slug)
        expect(heading).to_have_text(title)
        expect(page.locator('main .island-story')).to_have_count(0)
        expect(heading).to_be_focused()
        expect(page.locator('main').get_by_role('link', name='Return home')).to_be_visible()

    page.goto(ORIGIN + '#/mentorship')
    expect(heading).to_contain_text('Mentoring helps')
    hide_education = False
    page.goto(ORIGIN + '#/pillars/education')
    expect(heading).to_have_text('Keeping children in school.')
    expect(page.get_by_text('No released observations in this view.')).to_be_visible()
    expect(page.get_by_text('No released education service counts yet.')).to_be_visible()
    expect(page.get_by_text('977', exact=True)).to_have_count(0)
    expect(page.locator('main .sample-badge')).to_have_count(0)
    education_results = {
        'asOf': '2026-12-03', 'hasServiceObservations': True, 'serviceInstances': 0,
        'serviceDefinition': 'Service instances: repeat service may count again.',
        'entries': [{'id': 'demo-release', 'title': 'DEMO zero service count', 'summary': '',
                     'pillar': 'EDU', 'province': 'SB-GU', 'date': '2026-12-03',
                     'mediaId': None, 'entryType': 'people_served'}],
        'monthly': [], 'truncated': False,
    }
    page.get_by_label('Filter by public province').select_option('SB-GU')
    expect(page.get_by_text('Recorded education service instances')).to_be_visible()
    expect(page.locator('.field-public-results dd').first).to_have_text('0')
    expect(page.get_by_text('No released education service counts yet.')).to_have_count(0)
    print(f'PASS {width}px public recovery, hidden routes, mentorship, and Education service counts')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for width in (320, 390, 1280):
            tab = browser.new_page(viewport={'width': width, 'height': 840}, reduced_motion='reduce')
            check_page(tab, width)
            tab.close()
        browser.close()
