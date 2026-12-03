"""Check staff directory drafts with throwaway accounts on a disposable, local HTTPS server.

Use the staff browser fixture's STAFF_TEST_URL, STAFF_TEST_USERNAME and
STAFF_TEST_PASSWORD. This changes the first synthetic Viewer’s role and resets only the second.
"""
import os
from secrets import token_hex, token_urlsafe
from urllib.parse import urlparse

from playwright.sync_api import Dialog, Page, expect, sync_playwright


def check_directory(page: Page, base: str) -> None:
    page.set_default_timeout(8000)
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Add staff member').click()
    form = page.get_by_role('form', name='Create employee account')
    username = form.get_by_label('Username', exact=True)
    first, second = ['fixture.' + token_hex(5) for _ in range(2)]
    alerts: list[str] = []
    allow = False

    def answer(dialog: Dialog) -> None:
        alerts.append(dialog.message)
        if allow:
            dialog.accept()
        else:
            dialog.dismiss()

    page.on('dialog', answer)
    settings = page.get_by_role('link', name='Settings', exact=True)
    username.fill(first)
    settings.click()
    assert len(alerts) == 1, 'An unfinished account was discarded without confirmation'
    expect(username).to_have_value(first)
    for handle in [first, second]:
        username.fill(handle)
        form.get_by_label('Role', exact=True).select_option('Viewer')
        form.get_by_label('Temporary password').fill(token_urlsafe(20))
        form.get_by_role('button', name='Create account').click()
        expect(page.get_by_role('rowheader', name=handle, exact=True)).to_be_visible()
        expect(username).to_have_value('')

    role = page.get_by_label('Role for ' + first, exact=True)
    role.select_option('Editor')
    settings.click()
    assert len(alerts) == 2
    expect(role).to_have_value('Editor')
    role.select_option('Viewer')

    one = page.get_by_role('row').filter(has_text=first)
    two = page.get_by_role('row').filter(has_text=second)
    one.get_by_role('button', name='Reset password').click()
    entry = one.get_by_label('New password for ' + first)
    expect(entry).to_be_focused()
    expect(entry).to_have_accessible_description('Use 8–128 characters.')
    entry.fill(token_urlsafe(20))
    other = two.get_by_role('button', name='Reset password')
    search = page.get_by_label('Search staff', exact=True)
    search.fill(second)
    expect(entry).to_have_count(0)
    other.click()
    assert len(alerts) == 3
    expect(search).to_have_value('')
    expect(entry).to_be_focused()
    assert entry.input_value(), 'Cancelling the switch must preserve the unfinished reset'
    allow = True
    other.click()
    assert len(alerts) == 4
    changed = two.get_by_label('New password for ' + second)
    expect(changed).to_be_focused()
    assert page.locator('.account-manager .admin-table-scroll').evaluate('el => el.scrollWidth <= el.clientWidth')
    assert not changed.input_value()
    two.get_by_role('button', name='Cancel reset').press('Enter')
    expect(other).to_be_focused()
    other.press('Enter')
    save = two.get_by_role('button', name='Save', exact=True)
    changed.fill(token_hex(2))
    expect(save).to_be_disabled()
    changed.fill(token_hex(65))
    expect(save).to_be_disabled()
    changed.fill(token_urlsafe(20))
    save.press('Enter')
    expect(page.locator('.account-status')).to_contain_text('Password reset for')
    expect(other).to_be_focused()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    # Updating the role can remove the row from a filtered directory.
    search.fill('Viewer')
    role.select_option('Editor')
    page.get_by_role('button', name='Apply role for ' + first).press('Enter')
    expect(one).to_have_count(0)
    expect(search).to_be_focused()
    settings.click()
    expect(page.get_by_role('heading', name='Settings', exact=True)).to_be_visible()
    assert len(alerts) == 4, 'Saved and reverted fields should not prompt'


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            phone = browser.new_page(ignore_https_errors=True, reduced_motion='reduce',
                                     viewport={'width': 320, 'height': 740})
            check_directory(phone, url)
        finally:
            browser.close()
    print('PASS staff directory drafts, reset switching, length guidance and keyboard focus')
