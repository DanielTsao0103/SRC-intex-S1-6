"""Claude QA handoff: real Chromium layout/focus checks; no production conformance claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright


def main() -> None:
    """Use the local preview server and existing Playwright installation only."""
    shots = Path(__file__).parent / 'screenshots' / 'slice3'
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        shots.mkdir(parents=True, exist_ok=True)
        for width in (360, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 900})
            for route in ('/field', '/field/new', '/field/queue', '/admin/inquiries'):
                page.goto(f'http://127.0.0.1:4173/#{route}')
                page.locator('main h1').wait_for()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (route, width)
                page.screenshot(path=str(shots / f'{route.strip("/").replace("/", "-")}-{width}.png'), full_page=True)
            page.goto('http://127.0.0.1:4173/#/field/new')
            page.get_by_role('button', name='Push to Queue', exact=True).click()
            assert page.locator('.error-summary').evaluate('(e) => e === document.activeElement')
            page.locator('#field-project').select_option('Fictional project A')
            page.locator('#field-pillar').select_option('Education')
            page.get_by_role('button', name='Push to Queue', exact=True).click()
            page.wait_for_url('**/#/field')
            assert page.locator('main h1').evaluate('(e) => e === document.activeElement')
            page.get_by_role('link', name='Review & send', exact=False).click()
            page.get_by_role('button', name='Send queued records', exact=True).click()
            page.wait_for_timeout(1200)
            assert 'Synced (simulated)' in page.locator('.field-notice').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.close()
        browser.close()
    print('PASS Chromium 360/1280 reflow/screenshots; focused form errors/route h1; simulated queue/send.')
    print('LIMIT: no physical Android, screen reader, axe/Lighthouse or WCAG conformance claim.')


if __name__ == '__main__':
    main()
