"""Exercise filtered CSV downloads on a disposable HTTPS inbox with one new donor inquiry.

Use the usual STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD fixture.
The positive case uses the running local database. Only errors are intercepted.
"""
import csv
import os
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import Page, expect, sync_playwright


def check(page: Page, base: str) -> None:
    """Check keyboard export, private-field exclusion, failure feedback and response to filters."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    page.get_by_role('link', name='New donor / funder inquiries', exact=True).click()
    row = page.locator('.live-inbox tbody th a')
    expect(row).to_have_count(1)
    ref = row.get_attribute('href').split('?')[0].split('/')[-1]
    export = page.get_by_role('button', name='Export CSV', exact=True)
    expect(export).to_be_enabled()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    endpoint = '**/api/v1/exports/inquiries*'
    with page.expect_request(endpoint) as request, page.expect_download() as download:
        export.press('Enter')
    assert parse_qs(urlsplit(request.value.url).query) == {'status': ['New'], 'type': ['donor-funder']}
    assert download.value.suggested_filename == 'inquiries.csv'
    with download.value.path().open(encoding='utf-8-sig', newline='') as data:
        rows = list(csv.reader(data))
    assert len(rows) == 2 and len(rows[0]) == len(rows[1]) == 9
    assert ref in rows[1] and 'New' in rows[1]
    assert not any(field.lower() in {'name', 'email', 'phone', 'message', 'notes'} for field in rows[0])
    assert not any('@' in cell or 'Synthetic reporting test' in cell for cell in rows[1])
    expect(page.get_by_text('CSV download started for all matches.')).to_be_visible()

    downloads = []
    page.on('download', lambda item: downloads.append(item))
    page.route(endpoint, lambda r: r.fulfill(status=413, json={'code': 'export_too_large'}), times=1)
    export.click()
    expect(page.get_by_text('More than 5,000 matches.', exact=False)).to_be_visible()
    page.route(endpoint, lambda r: r.fulfill(status=200, content_type='text/html', body='<p>Offline</p>'), times=1)
    export.click()
    expect(page.get_by_text('Could not download the CSV.', exact=False)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    # The same button cancels without changing the queue or losing keyboard focus.
    paused = []
    page.route(endpoint, lambda route: paused.append(route))
    with page.expect_request(endpoint):
        export.press('Enter')
    cancel = page.get_by_role('button', name='Cancel download', exact=True)
    expect(cancel).to_be_focused()
    cancel.press('Enter')
    expect(page.get_by_text('CSV download cancelled.')).to_be_visible()
    expect(export).to_be_focused()
    paused[0].fulfill(status=200, content_type='text/csv', body='cancelled,selection')
    assert not downloads

    # Navigating or changing a filter must cancel a slow download for the previous selection.
    with page.expect_request(endpoint):
        export.click()
    expect(cancel).to_be_enabled()
    page.get_by_label('Search inquiries').fill('No matching inquiry here')
    expect(page.get_by_text('No inquiries match these filters.', exact=False)).to_be_visible()
    expect(export).to_have_count(0)
    assert len(paused) == 2, len(paused)
    paused[1].fulfill(status=200, content_type='text/csv', body='wrong,selection')
    page.get_by_role('button', name='Clear filters').click()
    expect(export).to_be_enabled()
    assert not downloads


if __name__ == '__main__':
    origin = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlsplit(origin).scheme != 'https' or urlsplit(origin).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable HTTPS loopback inbox.')
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (320, 1280):
            tab = browser.new_page(ignore_https_errors=True, viewport={'width': width, 'height': 800})
            tab.set_default_timeout(8000)
            check(tab, origin)
            tab.close()
            print(f'PASS {width}px Admin export, filters, file, error recovery and cancellation')
        browser.close()
