"""Two synthetic submissions in an empty, disposable HTTPS inbox with an Admin.

Uses the same STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD
fixture as inquiry-dashboard-browser.py. Archives the first submission.
"""
import os
import re
from urllib.parse import urlsplit

from playwright.sync_api import Page, expect, sync_playwright


def submit(page: Page, base: str, name: str) -> None:
    """Send independent inquiries with a shared synthetic contact."""
    page.goto(base + '/#/inquiry?type=other')
    page.locator('#name').fill(name)
    page.locator('#email').fill('returning@example.invalid')
    page.locator('#country').select_option(label='Solomon Islands')
    page.get_by_role('checkbox', name='Education', exact=True).check()
    page.get_by_role('checkbox', name='expertise', exact=True).check()
    page.locator('#message').fill('Message from ' + name)
    page.locator('#consent').check()
    page.get_by_role('button', name='Submit inquiry').click()
    page.wait_for_url('**/#/inquiry/done')


def check(page: Page, base: str) -> None:
    """Follow an archived relationship outside the active filter without losing queue focus."""
    submit(page, base, 'First submission')
    submit(page, base, 'Second submission')
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    page.get_by_role('link', name='Open inbox', exact=True).press('Enter')

    row = page.locator('.live-inbox tbody th a')
    expect(row).to_have_count(2)
    row.filter(has_text='First submission').press('Enter')
    page.get_by_role('button', name='Archive inquiry', exact=True).press('Enter')
    page.get_by_role('button', name='Confirm archive').press('Enter')
    expect(page.locator('.live-inquiry > .status-badge')).to_have_text('Archived')
    back = page.get_by_role('link', name='Back to inquiries')
    back.press('Enter')
    search = page.get_by_label('Search inquiries', exact=True)
    search.fill('Second')
    expect(row).to_have_attribute('href', re.compile(r'\?q=Second$'))
    row.press('Enter')

    page.set_viewport_size({'width': 320, 'height': 760})
    related = page.locator('.related-inquiries a')
    expect(related).to_have_count(1)
    expect(related).to_contain_text('Archived')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    note = page.get_by_label('New note', exact=True)
    note.fill('Unsaved note')
    page.once('dialog', lambda dialog: dialog.dismiss())
    related.press('Enter')
    expect(note).to_have_value('Unsaved note')
    note.fill('')
    related.press('Enter')
    heading = page.locator('main h1')
    expect(heading).to_have_text('First submission')
    expect(note).to_have_count(0)
    expect(related).not_to_contain_text('Archived')
    page.go_back()
    expect(heading).to_have_text('Second submission')
    related.press('Enter')
    expect(heading).to_have_text('First submission')
    back.press('Enter')
    expect(search).to_have_value('Second')
    expect(row).to_be_focused()
    expect(row).to_contain_text('Second submission')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlsplit(url).scheme != 'https' or urlsplit(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        tab = browser.new_page(ignore_https_errors=True, reduced_motion='reduce')
        tab.set_default_timeout(7000)
        check(tab, url)
        browser.close()
    print('PASS related inquiries, archived label, draft warning, mobile layout, Back and filtered queue focus')
