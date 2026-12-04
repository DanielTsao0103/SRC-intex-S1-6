"""Run against a local HTTPS hosted build with a synthetic staff login and one active New inquiry.

Use the same STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD as staff-task-browser.py.
Use an empty archive and an Editor or Admin. Intercept the failed update locally before it reaches the fixture.
"""
import os
import re
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import Page, Route, expect, sync_playwright


def check_giving(page: Page, base: str) -> None:
    """Giving defaults to discussion and offers past-gift review. Contact still requires consent."""
    page.goto(base + '/#/inquiry?type=donor')
    for kind in ('donor', 'other', 'funder'):
        page.locator('#type').select_option(kind)
        if kind == 'other':
            expect(page.locator('#range')).to_have_count(0)
        else:
            expect(page.locator('#range')).to_have_value('discuss')
            page.locator('#range').select_option('receipt')
            expect(page.locator('#range')).to_have_value('receipt')
    page.get_by_role('button', name='Submit inquiry').click()
    expect(page.locator('#consent-error')).to_be_visible()
    expect(page.locator('#range-error')).to_have_count(0)


def check_deep_return(page: Page, base: str) -> None:
    """Use a real final record and two pages of disposable list rows. Never submit changes."""
    template = page.request.get(base + '/api/v1/inquiries?status=New').json()['data']['items'][0]
    cursors = []
    pattern = '**/api/v1/inquiries?*'

    def three_pages(route: Route) -> None:
        query = parse_qs(urlparse(route.request.url).query)
        if query.get('status') != ['New'] or query.get('archived') == ['true']:
            route.continue_()
            return
        start = int(query.get('cursor', ['0'])[0])
        cursors.append(start)
        visit = cursors.count(0)
        if (visit == 2 and start == 0) or (start == 50 and cursors.count(50) == 2):
            route.abort()
            return
        # A changed sort position must not transfer focus to another record.
        selected_index = 74 if visit == 4 else 100
        total = 100 if visit >= 5 else 101
        end = min(start + 50, total)
        items = [template if i == selected_index else dict(template, id=f'INQ-page-{i}', name=f'Visit {visit} row {i}')
                 for i in range(start, end)]
        route.fulfill(json={'data': {'items': items, 'nextCursor': str(end) if end < total else None}})

    page.route(pattern, three_pages)
    page.goto(base + '/#/admin/inquiries?status=New')
    rows = page.locator('tbody th a')
    more = page.get_by_role('button', name='Load more inquiries')
    back = page.get_by_role('link', name='Back to inquiries')
    for count in (50, 100):
        expect(rows).to_have_count(count)
        more.press('Enter')
    expect(rows).to_have_count(101)
    rows.last.press('Enter')
    back.press('Enter')
    first_retry = page.get_by_role('button', name='Retry', exact=True)
    expect(first_retry).to_be_focused()
    first_retry.press('Enter')
    retry = page.get_by_role('button', name='Retry loading more inquiries')
    expect(retry).to_be_focused()
    expect(rows).to_have_count(50)
    expect(rows.first).to_contain_text('Visit 3 row 0')
    retry.press('Enter')
    expect(rows).to_have_count(101)
    expect(rows.last).to_be_focused()
    expect(rows.last).to_be_in_viewport()
    assert cursors == [0, 50, 100, 0, 0, 50, 50, 100]
    rows.last.press('Enter')
    expect(back).to_be_visible()
    page.go_back()
    expect(rows).to_have_count(101)
    expect(rows.nth(74)).to_be_focused()
    expect(rows.first).to_contain_text('Visit 4 row 0')
    rows.nth(74).press('Enter')
    # The inquiry now falls outside the filter. Focus the nearest matching row.
    back.press('Enter')
    expect(rows).to_have_count(100)
    expect(rows.nth(74)).to_be_focused()
    expect(rows.nth(74)).to_contain_text('Visit 5 row 74')
    expect(page.get_by_role('status')).to_contain_text('previous inquiry')
    expect(more).to_have_count(0)
    page.get_by_role('button', name='Clear filters').press('Enter')
    expect(page.get_by_label('Search inquiries')).to_be_focused()
    expect(page.get_by_role('status')).not_to_contain_text('previous inquiry')
    page.unroute(pattern, three_pages)


def check_recovery(page: Page, base: str) -> None:
    """Split a synthetic queue into short pages to exercise retry with just one seeded record."""
    cursors = []

    def short_pages(route: Route) -> None:
        cursor = parse_qs(urlparse(route.request.url).query).get('cursor', [None])[0]
        cursors.append(cursor)
        if cursor == '1' and cursors.count('1') == 1:
            route.abort()
            return
        # Read the original fixture row for the final detail link. Other rows only test pagination.
        row = route.fetch(url=base + '/api/v1/inquiries?status=New').json()['data']['items'][0]
        if cursor != '1':
            row['id'] = 'INQ-page-' + (cursor or '3')
        next_cursor = {None: '2', '2': '1', '1': None}[cursor]
        route.fulfill(json={'data': {'items': [row], 'nextCursor': next_cursor}})

    pattern = '**/api/v1/inquiries?*'
    page.route(pattern, short_pages)
    page.goto(base + '/#/admin/inquiries?status=New')
    # This reopens the same bookmarked filter immediately after Clear filters.
    expect(page.get_by_label('Filter by status', exact=True)).to_have_value('New')
    more = page.get_by_role('button', name='Load more inquiries')
    more.click()
    rows = page.locator('tbody th a')
    expect(rows).to_have_count(2)
    more.click()
    page.get_by_role('button', name='Retry loading more inquiries').click()
    expect(rows).to_have_count(3)
    expect(page.get_by_role('alert')).to_have_count(0)
    assert cursors == [None, '2', '1', '1']
    page.unroute(pattern, short_pages)

    rows.last.click()
    status = page.get_by_label('Status', exact=True)
    owner = page.get_by_label('Owner', exact=True)
    status.select_option('Contacted')
    current = owner.input_value()
    choices = owner.locator('option:enabled').evaluate_all('options => options.map(option => option.value)')
    other = next(value for value in choices if value != current)
    owner.select_option(other)
    page.route('**/api/v1/inquiries/*', lambda route: route.fulfill(status=412), times=1)
    page.get_by_role('button', name='Update status').click()
    with page.expect_response(lambda response: '/api/v1/inquiries/' in response.url):
        page.get_by_role('button', name='Reload inquiry').click()
    expect(page.get_by_role('button', name='Update status')).to_be_enabled()
    expect(status).to_have_value('Contacted')
    expect(owner).to_have_value(other)


def check_queue(page: Page, base: str) -> None:
    """Open a dashboard shortcut, clear its filters, then return from a real detail page."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    page.get_by_role('link', name='New donor / funder inquiries', exact=True).press('Enter')

    search = page.get_by_label('Search inquiries', exact=True)
    kind = page.get_by_label('Filter by type', exact=True)
    status = page.get_by_label('Filter by status', exact=True)
    clear = page.get_by_role('button', name='Clear filters', exact=True)
    summary = page.locator('.inbox-advanced > summary')
    expect(kind).to_be_visible()
    expect(kind).to_have_value('donor-funder')
    expect(status).to_have_value('New')
    summary.press('Enter')
    expect(kind).to_be_hidden()
    expect(summary).to_have_text('More filters (2)')
    clear.press('Enter')
    expect(search).to_be_focused()
    expect(page).to_have_url(base + '/#/admin/inquiries')
    page.reload()
    expect(clear).to_have_count(0)
    expect(kind).to_have_value('')
    summary.press('Enter')
    status.select_option('New')
    row = page.locator('.admin-workspace tbody th a').first
    expect(row).to_have_attribute('href', re.compile(r'\?status=New$'))
    inquiry_id = row.get_attribute('href').split('?')[0].split('/')[-1]
    name = row.locator('.inquiry-name').text_content()
    assert name and name != inquiry_id
    expect(row).to_contain_text(inquiry_id[:12])
    page.set_viewport_size({'width': 320, 'height': 740})
    assert page.locator('.admin-table-scroll').evaluate('el => el.scrollWidth <= el.clientWidth')
    # Keep clipboard verification isolated to the test page.
    page.evaluate('''Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: {writeText: async value => {window.testCopy = value}}
    })''')
    search.fill(inquiry_id)
    expect(page.locator('.admin-workspace tbody tr')).to_have_count(1)
    for use_browser_back in (False, True):
        row.press('Enter')
        expect(page.locator('main h1')).to_have_text(name)
        expect(page.locator('.inquiry-reference code')).to_have_text(inquiry_id)
        expect(page.get_by_label('Status', exact=True)).to_have_value('New')
        page.get_by_role('button', name='Copy ID').press('Enter')
        expect(page.get_by_text('ID copied.', exact=True)).to_be_visible()
        assert page.evaluate('window.testCopy') == inquiry_id
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if use_browser_back:
            page.go_back()
        else:
            page.get_by_role('link', name='Back to inquiries').press('Enter')
        expect(search).to_have_value(inquiry_id)
        expect(status).to_be_visible()
        expect(status).to_have_value('New')
        expect(row.locator('.inquiry-name')).to_have_text(name)
        expect(row).to_be_focused()

    page.set_viewport_size({'width': 360, 'height': 800})
    page.get_by_label('Archived inquiries', exact=True).press('Space')
    expect(page.get_by_role('status')).to_contain_text('No inquiries match these filters.')
    expect(page.locator('.admin-workspace table')).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    clear.press('Enter')
    expect(search).to_be_focused()
    expect(page).to_have_url(base + '/#/admin/inquiries?archived=true')
    page.reload()
    expect(page.get_by_label('Archived inquiries', exact=True)).to_be_checked()
    expect(page.get_by_role('status')).to_have_text('There are no archived inquiries.')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        tab = browser.new_page(ignore_https_errors=True, reduced_motion='reduce')
        tab.set_default_timeout(8000)
        check_giving(tab, url)
        check_queue(tab, url)
        check_deep_return(tab, url)
        check_recovery(tab, url)
        browser.close()
    print('PASS hosted giving, queue filters, 101-row return, keyboard reset, mobile archive and retries')
