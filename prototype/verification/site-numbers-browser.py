"""Exercise a real Admin publication and an independent visitor on disposable loopback only."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import Browser, expect, sync_playwright


def check_publication(browser: Browser, base: str) -> None:
    """Change one shared value, wait for the ticker, check other pages, then restore it."""
    if urlsplit(base).hostname != '127.0.0.1' or os.environ.get('INTEX_DISPOSABLE_DB') != 'true':
        raise ValueError('Use a disposable local fixture only.')
    visitor = browser.new_page(reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    staff = browser.new_page(reduced_motion='reduce')
    # The local staff fixture uses the project's separate test login build.
    staff_base = os.environ['INTEX_FIXTURE_STAFF_URL']
    if urlsplit(staff_base).hostname != '127.0.0.1':
        raise ValueError('The staff fixture must also be loopback.')
    staff.set_default_timeout(8000)
    staff.goto(staff_base + '/#/login')
    staff.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    staff.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    staff.get_by_role('button', name='Log in', exact=True).click()
    staff.get_by_role('link', name='View KPI dashboard').click()
    staff.get_by_text('Manage public totals', exact=True).click()
    field = staff.locator('input[name="entrants"]')
    original = int(field.input_value(timeout=8000))
    changed = original + 123
    visitor.goto(base + '/#/')
    expect(visitor.locator('.island-feature')).to_contain_text(f'{original:,}')
    initial = visitor.evaluate('performance.timeOrigin')

    def publish(amount: int) -> None:
        field.fill(str(amount))
        staff.get_by_label('Source or approval reference').fill('Disposable browser test')
        with staff.expect_response('**/api/v1/metrics/tickers/site-numbers') as response:
            staff.get_by_role('button', name='Publish website numbers').click()
        assert response.value.status == 200, response.value.status
        expect(field).to_have_value(str(amount))

    try:
        publish(changed)
        expect(visitor.locator('.island-feature')).to_contain_text(f'{changed:,}', timeout=38000)
        assert visitor.evaluate('performance.timeOrigin') == initial
        for route in ['work-with-us', 'pillars/job-creation']:
            visitor.goto(base + '/#/' + route)
            expect(visitor.locator('main')).to_contain_text(f'{changed:,}')
            assert visitor.evaluate('document.documentElement.scrollWidth <= innerWidth')
        visitor.goto(base + '/#/impact')
        expect(visitor.locator('.story-results strong')).to_have_count(5)
        expect(visitor.locator('.idash-kpis strong').first).to_have_text('0')
        print('PASS open tab refresh, shared facts, dated cards and empty approved totals')
    finally:
        publish(original)
    visitor.goto(base + '/#/')
    visitor.reload()
    expect(visitor.locator('.island-feature')).to_contain_text(f'{original:,}')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel='chrome')
        check_publication(chrome, os.environ['STAFF_TEST_URL'])
        chrome.close()
