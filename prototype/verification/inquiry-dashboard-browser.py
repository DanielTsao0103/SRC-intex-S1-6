"""Check the hosted dashboard against a disposable, empty loopback HTTPS inbox.

Use STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD from the staff
browser fixture. This creates one synthetic inquiry and changes its status.
"""
import os
from urllib.parse import urlparse

from playwright.sync_api import Browser, Page, expect, sync_playwright


def sign_in(browser: Browser, base: str, width: int) -> Page:
    """Start a separate browser session through the staff login screen."""
    page = browser.new_page(ignore_https_errors=True, reduced_motion='reduce', viewport={'width': width, 'height': 800})
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()
    return page


def check_dashboard(browser: Browser, base: str) -> None:
    """Follow a public submission through staff counts, filtered rows and a second session."""
    staff = sign_in(browser, base, 1280)
    expect(staff.get_by_text('No unarchived inquiries yet.')).to_be_visible()
    visitor = browser.new_page(ignore_https_errors=True)
    visitor.goto(base + '/#/inquiry?type=other')
    visitor.locator('#name').fill('Synthetic reporting test')
    visitor.locator('#email').fill('report-check@example.invalid')
    visitor.locator('#country').select_option(label='Solomon Islands')
    visitor.get_by_role('checkbox', name='Education', exact=True).check()
    visitor.get_by_role('checkbox', name='expertise', exact=True).check()
    visitor.locator('#message').fill('Synthetic inquiry dashboard test')
    visitor.locator('#consent').check()
    visitor.get_by_role('button', name='Submit inquiry').click()
    visitor.wait_for_url('**/#/inquiry/done')
    visitor.close()

    staff.get_by_role('button', name='Refresh inquiry counts').click()
    new = staff.locator('.admin-metrics section').filter(has_text='All new inquiries')
    expect(new.locator('.admin-count')).to_have_text('1')
    new.get_by_role('link').press('Enter')
    expect(staff.get_by_label('Filter by status')).to_have_value('New')
    staff.locator('.admin-workspace tbody th a').press('Enter')
    staff.get_by_label('Status', exact=True).select_option('Partner/Donor')
    staff.get_by_role('button', name='Update status').click()
    expect(staff.get_by_text('Inquiry status saved.')).to_be_visible()
    staff.close()

    phone = sign_in(browser, base, 320)
    phone.get_by_role('link', name='View KPI dashboard').press('Enter')
    queues = phone.get_by_role('navigation', name='Inquiry queues')
    counts = queues.locator('a span')
    expect(counts).to_have_text(['0', '0', '0', '1', '0', '0'])
    expect(phone.locator('h1')).to_have_count(1)
    expect(phone.get_by_role('button', name='Staff navigation')).to_have_accessible_description('KPI dashboard')
    assert phone.locator('.workspace-settings-shortcut').evaluate('a => a.clientHeight <= 48')
    assert queues.locator('a').evaluate_all('links => links.every(a => a.clientHeight >= 44 && a.clientHeight <= 64)')
    assert phone.evaluate('document.documentElement.scrollWidth <= innerWidth')
    # A measured zero is useful. Unconnected reports must never show simulated totals or filters.
    expect(phone.get_by_role('heading', name='Funding and impact reports')).to_be_visible()
    expect(phone.get_by_text('Reports are unavailable', exact=False)).to_be_visible()
    expect(phone.locator('.kpi-funding, .kpi-impact, .kpi-period, .kpi-dashboard [download]')).to_have_count(0)
    phone.route('**/api/v1/inquiry-summary', lambda route: route.abort(), times=1)
    phone.get_by_role('button', name='Refresh inquiry counts').click()
    retry = phone.get_by_role('button', name='Retry inquiry counts')
    expect(retry).to_be_visible()
    expect(counts).to_have_text([''] * 6)
    retry.click()
    expect(counts).to_have_text(['0', '0', '0', '1', '0', '0'])
    queues.get_by_role('link', name='Overdue replies 0').press('Enter')
    expect(phone.get_by_role('checkbox', name='Overdue only')).to_be_checked()
    expect(phone.get_by_label('Filter by status')).to_have_value('')
    phone.go_back()
    queues.get_by_role('link', name='Partner/Donor 1').press('Enter')
    expect(phone.get_by_label('Filter by status')).to_have_value('Partner/Donor')
    expect(phone.get_by_role('checkbox', name='Overdue only')).not_to_be_checked()
    expect(phone.locator('.admin-workspace tbody tr')).to_have_count(1)
    phone.close()


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(channel='chrome')
        check_dashboard(chromium, url)
        chromium.close()
    print('PASS saved counts, unavailable reports, refresh recovery and separate overdue/status filters')
