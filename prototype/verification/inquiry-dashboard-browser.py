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
    staff.get_by_role('button', name='Save changes').click()
    expect(staff.get_by_text('All inquiry changes saved.')).to_be_visible()
    staff.close()

    phone = sign_in(browser, base, 320)
    phone.get_by_role('link', name='View KPI dashboard').press('Enter')
    expect(phone.get_by_text('Sample data · fictional figures for demonstration.',exact=True)).to_be_visible()
    expect(phone.locator('.kpi-totals strong')).to_have_text(['150','42','24','9'])
    expect(phone.locator('.kpi-financials dd:first-of-type')).to_have_text(['$7,000','6 months'])
    expect(phone.locator('.kpi-funding-line-chart')).to_be_visible()
    assert phone.locator('.kpi-inputs').count()==0
    assert phone.locator('.kpi-totals a[href], .kpi-status a[href]').count()==0
    assert phone.evaluate('document.documentElement.scrollWidth <= innerWidth')
    phone.close()


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(channel='chrome')
        check_dashboard(chromium, url)
        chromium.close()
    print('PASS empty inbox, public intake, new queue, saved status, second session, database sample dashboard')
