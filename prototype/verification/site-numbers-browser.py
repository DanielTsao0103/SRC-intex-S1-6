"""Exercise a real Admin publication and an independent visitor on disposable loopback only."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import Browser, expect, sync_playwright


def check_publication(browser: Browser, base: str) -> None:
    """Change one shared value, wait for the ticker, check other pages, then restore it."""
    if urlsplit(base).hostname != '127.0.0.1' or os.environ.get('INTEX_DISPOSABLE_DB') != 'true':
        raise ValueError('Use a disposable local fixture only.')
    # The local staff fixture uses the project's separate test login build.
    staff_base = os.environ['INTEX_FIXTURE_STAFF_URL']
    if urlsplit(staff_base).hostname != '127.0.0.1':
        raise ValueError('The staff fixture must also be loopback.')
    visitor = browser.new_page(ignore_https_errors=True, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    staff = browser.new_page(ignore_https_errors=True, reduced_motion='reduce')
    staff.set_default_timeout(8000)
    staff.goto(staff_base + '/#/login')
    staff.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    staff.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    staff.get_by_role('button', name='Log in', exact=True).click()
    staff.get_by_role('link', name='View KPI dashboard').click()
    staff.get_by_role('link', name='Manage website numbers').click()
    expect(staff.locator('.website-numbers li')).to_have_count(37)
    search = staff.get_by_role('searchbox', name='Find a number or page')
    search.fill('job market')
    edit = staff.get_by_role('button', name='Edit Young people entering the job market each year')
    edit.click()
    field = staff.locator('input[name="entrants"]')
    original = int(field.input_value(timeout=8000))
    staff.keyboard.press('Escape')
    changed = original + 123
    visitor.goto(base + '/#/')
    expect(visitor.locator('.island-feature')).to_contain_text(f'{original:,}')
    initial = visitor.evaluate('performance.timeOrigin')

    def confirm() -> None:
        """Publish only the number in the open dialog."""
        staff.get_by_label('Source or approval reference').fill('Disposable browser test')
        with staff.expect_response('**/api/v1/metrics/tickers/site-numbers') as response:
            staff.get_by_role('button', name='Publish change').click()
        assert response.value.status == 200, response.value.status
        expect(staff.get_by_role('dialog')).to_have_count(0)

    def publish(amount: int) -> None:
        edit.click()
        field.fill(str(amount))
        confirm()
        expect(staff.locator('.number-value strong')).to_have_text(f'{amount:,}')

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
    search.fill('Education services')
    staff.set_viewport_size({'width': 320, 'height': 740})
    result = staff.get_by_role('button', name='Edit Education services')
    dialog = staff.get_by_role('dialog')
    try:
        result.click()
        dialog.get_by_role('button', name='Manual', exact=True).click()
        dialog.get_by_label('New value').fill('1234')
        dialog.get_by_label('Reporting month').fill('2025-10')
        assert dialog.evaluate('el => el.scrollWidth <= el.clientWidth')
        confirm()
        visitor.reload()
        expect(visitor.locator('.accountability-figure').first).to_contain_text('1,234')
        expect(visitor.locator('.accountability-figure time').first).to_have_attribute('datetime', '2025-10')
        expect(staff.locator('.website-numbers li')).to_contain_text('Manual')
    finally:
        if staff.locator('.website-numbers li .number-source').inner_text() == 'Manual':
            result.click()
            dialog.get_by_role('button', name='Automatic', exact=True).click()
            expect(dialog.locator('.number-preview > div').last).to_contain_text('school fees')
            confirm()
    visitor.reload()
    expect(staff.locator('.number-value strong')).to_have_text('977')
    figures = visitor.locator('.accountability-figure')
    expect(figures.locator('.accountability-value')).to_have_text(['977', '450+', '110'])
    expect(figures.locator('dt')).to_contain_text(['school fees', 'safe water', 'Local employees'])
    for width in (320, 390, 1440):
        visitor.set_viewport_size({'width': width, 'height': 900})
        assert figures.evaluate_all("""items => items.every(item => {
            const number = item.querySelector('.accountability-value').getBoundingClientRect()
            const caption = item.querySelector('dt').getBoundingClientRect()
            return number.height >= 48 && number.bottom <= caption.top &&
                number.left >= 0 && number.right <= innerWidth
        })""")
    # A released zero must replace the historical measure and its label together.
    visitor.route('**/public/field/program-figures?*', lambda route: route.fulfill(json={'data': {
        'educationServices': '0', 'basicNeedsServices': None, 'paidEmployees': '7',
        'totalServices': '0', 'sample': False, 'asOf': '2026-11-30',
    }}))
    visitor.reload()
    expect(figures.locator('.accountability-value')).to_have_text(['0', '450+', '7'])
    expect(figures.locator('dt')).to_contain_text(['education service', 'safe water', 'Paid employees'])
    print('PASS manual report, automatic results above captions, mixed measures and released zero')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel='chrome')
        check_publication(chrome, os.environ['STAFF_TEST_URL'])
        chrome.close()
