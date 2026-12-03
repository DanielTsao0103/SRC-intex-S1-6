"""Run against a local HTTPS hosted build with a synthetic staff login and one active New inquiry.

Use the same STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD as staff-task-browser.py.
The fixture needs an empty archive. This check reads inquiries without editing them.
"""
import os
import re
from urllib.parse import urlparse

from playwright.sync_api import Page, expect, sync_playwright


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
    inquiry_id = row.inner_text()
    search.fill(inquiry_id)
    expect(page.locator('.admin-workspace tbody tr')).to_have_count(1)
    for use_browser_back in (False, True):
        row.press('Enter')
        expect(page.get_by_role('heading', name='Inquiry ' + inquiry_id, exact=True)).to_be_visible()
        if use_browser_back:
            page.go_back()
        else:
            page.get_by_role('link', name='Back to inquiries').press('Enter')
        expect(search).to_have_value(inquiry_id)
        expect(status).to_be_visible()
        expect(status).to_have_value('New')
        expect(row).to_have_text(inquiry_id)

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
        check_queue(browser.new_page(ignore_https_errors=True, reduced_motion='reduce'), url)
        browser.close()
    print('PASS hosted inquiry filters, both return paths, keyboard reset and mobile archive')
