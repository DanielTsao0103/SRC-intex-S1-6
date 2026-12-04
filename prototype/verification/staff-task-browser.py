"""Check common staff journeys against a disposable loopback build with real account endpoints.

Set STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD for a seeded test
administrator. Each run creates three uniquely named synthetic employees in that fixture.
"""
from __future__ import annotations

import os
from secrets import token_hex, token_urlsafe
from urllib.parse import urlparse
from playwright.sync_api import Browser, Page, expect, sync_playwright


def sign_in(page: Page, base: str, username: str, password: str) -> None:
    """Use the public sign-in form and the staff entry the employee actually sees."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(username)
    page.locator('input[autocomplete="current-password"]').fill(password)
    page.get_by_role('button', name='Log in', exact=True).click()
    expect(page).to_have_url(base + '/#/admin')
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()


def check_tasks(browser: Browser, base: str, username: str, password: str) -> None:
    """Exercise an administrator, an editor following up inquiries, and a read-only viewer."""
    admin_context = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    admin = admin_context.new_page()
    sign_in(admin, base, username, password)
    # A fresh tab must restore the HttpOnly cookie and skip the login screen.
    returning = admin_context.new_page()
    returning.goto(base + '/#/')
    lookups = []
    returning.route('**/api/v1/session', lambda route: lookups.append(route), times=1)
    with returning.expect_request('**/api/v1/session'):
        returning.get_by_role('banner').get_by_role('link', name='SR&C log in', exact=True).click()
    expect(returning.get_by_text('Checking your sign-in…')).to_be_visible()
    expect(returning.get_by_label('Username', exact=True)).to_have_count(0)
    lookups[0].continue_()
    expect(returning).to_have_url(base + '/#/admin')
    expect(returning.get_by_role('heading', name='Staff overview')).to_be_visible()
    returning.go_back()
    expect(returning).to_have_url(base + '/#/')
    returning.close()
    # Check account navigation on a phone without relying on the collapsed sidebar.
    admin.locator('.workspace-settings-shortcut').click()
    admin.get_by_role('link', name='My account', exact=False).click()
    expect(admin.get_by_role('heading', name='My account')).to_be_visible()
    expect(admin.locator('dd')).to_contain_text([username, 'Admin'])
    admin.reload()
    expect(admin.get_by_role('button', name='Sign out of this account')).to_be_visible()
    admin.goto(base + '/#/admin/home')
    admin.get_by_role('link', name='Add staff member').click()
    form = admin.get_by_role('form', name='Create employee account')
    name = form.get_by_label('Username', exact=True)
    expect(name).to_be_focused()
    submit = form.get_by_role('button', name='Create account')
    submit.click()
    expect(name).to_be_focused()
    expect(name).to_have_attribute('aria-invalid', 'true')
    expect(name).to_have_accessible_description('Enter a username. 3–32 characters. Use letters, numbers, dots, dashes or underscores.')

    secret = token_urlsafe(20)
    accounts = {role: f'qa.{role.lower()}.{token_hex(4)}' for role in ('Editor', 'Viewer', 'Admin')}
    for role, handle in accounts.items():
        name.fill(handle)
        form.get_by_label('Role', exact=True).select_option(role)
        form.get_by_label('Temporary password').fill(secret)
        submit.click()
        expect(admin.get_by_role('rowheader', name=handle, exact=True)).to_be_visible()
    admin.get_by_role('link', name='Settings', exact=True).click()
    admin.get_by_role('link', name='Staff directory').click()
    search = admin.get_by_label('Search staff')
    expect(search).to_be_focused()
    search.fill(accounts['Editor'])
    expect(admin.locator('.account-table tbody tr')).to_have_count(1)
    role_picker = admin.get_by_label('Role for ' + accounts['Editor'], exact=True)
    changes: list[str] = []
    admin.on('request', lambda r: changes.append(r.url) if r.method == 'PATCH' else None)
    role_picker.select_option('Viewer')
    expect(admin.get_by_role('button', name='Apply role for ' + accounts['Editor'])).to_be_visible()
    assert not changes, 'Choosing a role must not change the account or end its session.'
    apply_role = admin.get_by_role('button', name='Apply role for ' + accounts['Editor'])
    apply_role.click()
    expect(admin.locator('.account-status')).to_contain_text('changed to Viewer')
    expect(role_picker).to_have_value('Viewer')
    role_picker.select_option('Editor')
    apply_role.click()
    expect(admin.locator('.account-status')).to_contain_text('changed to Editor')
    assert len(changes) == 2
    admin_context.close()

    # Only demote the throwaway administrator this test created.
    second_admin = browser.new_page()
    sign_in(second_admin, base, accounts['Admin'], secret)
    second_admin.get_by_role('link', name='Add staff member').click()
    second_admin.get_by_label('Role for ' + accounts['Admin'], exact=True).select_option('Editor')
    second_admin.get_by_role('button', name='Apply role for ' + accounts['Admin']).click()
    expect(second_admin.get_by_role('heading', name='Employee log in')).to_be_visible()
    expect(second_admin.get_by_role('button', name='Create account')).to_have_count(0)
    second_admin.close()

    editor = browser.new_page(viewport={'width': 1280, 'height': 844})
    sign_in(editor, base, accounts['Editor'], secret)
    expect(editor.get_by_role('link', name='Add staff member')).to_have_count(0)
    for queue in ('New donor / funder inquiries', 'New volunteer / mentor inquiries'):
        editor.get_by_role('link', name=queue, exact=True).click()
        expect(editor.get_by_role('heading', name='Inquiries (Forms)', exact=True)).to_be_visible()
        expect(editor.locator('tbody tr').first).to_be_visible()
        editor.locator('tbody th a').first.click()
        expect(editor.get_by_role('heading', name='Status and owner', exact=True)).to_be_visible()
        expect(editor.get_by_label('Status', exact=True)).to_be_enabled()
        expect(editor.get_by_label('New note', exact=True)).to_be_visible()
        editor.get_by_role('link', name='Back to inquiries').click()
        editor.get_by_role('navigation', name='Admin navigation').get_by_role('link', name='Home').click()
    editor.get_by_role('link', name='Open inbox', exact=True).click()
    editor.get_by_label('Search inquiries').fill('inq-b')
    expect(editor.locator('tbody tr')).to_have_count(1)
    editor.get_by_role('link', name='INQ-B', exact=True).click()
    editor.get_by_role('link', name='Back to inquiries').click()
    expect(editor.get_by_label('Search inquiries')).to_have_value('inq-b')
    editor.get_by_role('button', name='Clear filters').click()
    expect(editor.get_by_label('Search inquiries')).to_be_focused()
    editor.locator('.inbox-advanced > summary').click()
    editor.get_by_label('Filter by type', exact=True).select_option('funder')
    editor.locator('tbody th a').first.click()
    editor.go_back()
    expect(editor.get_by_label('Filter by type', exact=True)).to_be_visible()
    expect(editor.get_by_label('Filter by type', exact=True)).to_have_value('funder')
    editor.get_by_role('navigation', name='Admin navigation').get_by_role('link', name='Settings').click()
    editor.get_by_role('link', name='Website settings').click()
    brand = editor.get_by_label('Website name')
    expect(brand).to_be_visible()
    brand.fill('Test staff preview')
    editor.get_by_role('button', name='Save website settings').click()
    expect(editor.get_by_role('button', name='Publish website settings')).to_have_count(0)
    editor.get_by_role('button', name='Sign out', exact=True).click()
    expect(editor).to_have_url(base + '/#/login')
    expect(editor.get_by_label('Username', exact=True)).to_be_visible()
    editor.goto(base + '/#/admin/dashboard')
    editor.get_by_label('Username', exact=True).fill(accounts['Editor'])
    editor.locator('input[autocomplete="current-password"]').fill(secret)
    editor.get_by_role('button', name='Log in', exact=True).click()
    expect(editor.get_by_role('heading', name='KPI dashboard')).to_be_visible()
    expect(editor).to_have_url(base + '/#/admin/dashboard')
    editor.close()

    viewer = browser.new_page(viewport={'width': 320, 'height': 700})
    sign_in(viewer, base, accounts['Viewer'], secret)
    viewer.get_by_role('link', name='View KPI dashboard').click()
    skip = viewer.get_by_role('link', name='Skip to main content')
    skip.focus()
    viewer.keyboard.press('Enter')
    expect(viewer.get_by_role('heading', name='KPI dashboard')).to_be_focused()
    viewer.get_by_role('link', name='Settings', exact=True).click()
    expect(viewer.get_by_role('link', name='Staff directory')).to_have_count(0)
    viewer.get_by_role('link', name='Website settings').click()
    expect(viewer.get_by_label('Website name')).to_be_enabled()
    expect(viewer.get_by_role('button', name='Publish website settings')).to_have_count(0)
    for path in ('employees', 'inquiries/INQ-B'):
        viewer.goto(base + '/#/admin/' + path)
        expect(viewer.locator('.admin-workspace h1')).to_be_visible()
        expect(viewer.get_by_role('button', name='Create account')).to_have_count(0)
        expect(viewer.get_by_role('button', name='Add note (demo)')).to_have_count(0)
        expect(viewer.get_by_label('View as')).to_have_count(0)
        assert viewer.evaluate('document.documentElement.scrollWidth <= innerWidth')
    viewer.close()


if __name__ == '__main__':
    base_url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(base_url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback fixture.')
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(channel='chrome')
        check_tasks(chromium, base_url, os.environ['STAFF_TEST_USERNAME'], os.environ['STAFF_TEST_PASSWORD'])
        chromium.close()
    print('PASS admin, editor and viewer staff tasks')
