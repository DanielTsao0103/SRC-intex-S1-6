"""Exercise admin navigation and draft protection with synthetic browser-only API replies.

Use a normal hosted frontend on a loopback address. Every API request is intercepted;
no staff account, field decision, publication or other server record is changed.
"""
from __future__ import annotations
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('STAFF_TEST_URL', 'http://127.0.0.1:55769').rstrip('/')
if urlsplit(BASE).hostname not in {'localhost', '127.0.0.1', '::1'}:
    raise ValueError('Use a disposable loopback frontend.')
OUTPUT = Path(os.environ.get('STAFF_TEST_OUTPUT', '/tmp/admin-refinement-qa/admin'))
OUTPUT.mkdir(parents=True, exist_ok=True)


def check_admin(browser, width: int) -> None:
    """Keep directory management close and preserve unfinished field review text."""
    page = browser.new_page(ignore_https_errors=True, viewport={'width': width, 'height': 900})
    page.set_default_timeout(8000)
    staff = {'id': '100', 'username': 'audit.admin', 'displayName': 'Operations manager', 'role': 'Admin'}
    account = dict(staff, active=True, identityLinked=True, createdAt='2026-12-03T12:00:00Z', lastLoginAt=None)
    held = []
    holding, fail_directory, empty_directory = True, False, False
    pending = [{'entryId': str(index), 'revisionId': str(index+10), 'entryType': 'visit', 'date': '2026-12-03',
                'target': 'School fee support with a deliberately descriptive project name', 'pillar': 'EDU',
                'reviewStatus': 'pending', 'delivered': True, 'photoCount': 0} for index in [27, 28]]
    writes = []

    def respond(route) -> None:
        """Use local synthetic responses for state transitions; never call a real API."""
        path = urlsplit(route.request.url).path.removeprefix('/api/v1')
        if path == '/staff-accounts':
            if holding:
                held.append(route)
                return
            if fail_directory:
                route.fulfill(status=503, json={'code': 'unavailable'})
                return
            route.fulfill(json={'accounts': [] if empty_directory else [account]})
            return
        if path.startswith('/field/records/') and path.endswith('/review'):
            writes.append(route.request.post_data_json)
            revision = path.split('/')[-2]
            pending[:] = [entry for entry in pending if entry['revisionId'] != revision]
            route.fulfill(json={'revisionId': revision, 'reviewStatus': 'approved'})
            return
        if path.startswith('/field/records/') and path.split('/')[-1].isdigit():
            revision = path.split('/')[-1]
            route.fulfill(json={
                'entry': {'id': str(int(revision)-10), 'owner': '101', 'author': '101', 'type': 'visit'},
                'capture': {'entryId': str(int(revision)-10), 'revisionId': revision, 'version': 1,
                            'snapshot': {'entryType': 'visit', 'date': '2026-12-03', 'note': 'Fictional audit evidence',
                                         'location': {'latitude': -9.443, 'longitude': 159.999, 'accuracy': 10,
                                                      'capturedAt': '2026-12-03T12:00:00Z'}, 'metrics': {'minutes': 120}}},
                'photos': [], 'grants': [], 'reviews': [], 'history': [], 'conflicts': [],
            })
            return
        data = {
            '/session': {'authenticated': True, 'user': staff, 'csrfToken': 'synthetic',
                         'signInMethod': 'cognito-app', 'canInviteStaff': True},
            '/field/records/options': {'staffId': '100', 'actorId': '100', 'role': 'Admin'},
            '/field/records': {'entries': pending, 'next': None},
        }
        route.fulfill(json=data.get(path, {}))

    page.route('**/api/v1/**', respond)
    page.goto(BASE + '/#/admin/employees')
    expect(page.get_by_text('Loading staff directory…', exact=True)).to_be_visible()
    expect(page.get_by_text('No staff accounts are available.', exact=True)).to_have_count(0)
    holding = False
    for route in held:
        route.fulfill(json={'accounts': [account]})
    expect(page.get_by_text('Loading staff directory…', exact=True)).to_have_count(0)
    search = page.get_by_label('Search staff', exact=True)
    expect(search).to_be_in_viewport()
    form = page.get_by_role('form', name='Create employee account')
    expect(form).to_be_hidden()
    invite = page.get_by_role('button', name='Invite staff member', exact=True)
    expect(invite).to_have_attribute('aria-expanded', 'false')
    invite.click()
    username = form.get_by_label('Username', exact=True)
    expect(username).to_be_focused()
    username.fill('unfinished.invitation')
    page.get_by_role('button', name='Close staff form', exact=True).click()
    expect(search).to_be_focused()
    page.get_by_role('button', name='Invite staff member', exact=True).click()
    expect(username).to_have_value('unfinished.invitation')
    username.fill('')
    page.get_by_role('button', name='Close staff form', exact=True).click()
    page.screenshot(path=str(OUTPUT/f'after-employees-{width}.png'), full_page=True)
    page.goto(BASE + '/#/admin/employees?task=add')
    expect(form).to_be_visible()
    expect(username).to_be_focused()
    page.goto(BASE + '/#/admin/settings')
    fail_directory = True
    page.goto(BASE + '/#/admin/employees')
    retry = page.get_by_role('button', name='Retry loading staff', exact=True)
    expect(retry).to_be_visible()
    expect(page.get_by_text('No staff accounts are available.', exact=True)).to_have_count(0)
    fail_directory = False
    retry.click()
    expect(retry).to_have_count(0)
    expect(page.locator('.account-table tbody tr')).to_have_count(1)
    page.goto(BASE + '/#/admin/settings')
    empty_directory = True
    page.goto(BASE + '/#/admin/employees')
    expect(page.get_by_text('No staff accounts are available.', exact=True)).to_be_visible()
    page.goto(BASE + '/#/admin/field-review')
    target = 'Project or business: School fee support with a deliberately descriptive project name'
    expect(page.get_by_text(target, exact=True)).to_be_visible()
    reason = page.locator('.review-reason textarea')
    reason.fill('Reviewed synthetic evidence; retain this unfinished reason.')
    picker = page.locator('.field-review-picker select')
    picker.select_option('38')
    expect(reason).to_have_value('')
    picker.select_option('37')
    page.wait_for_load_state('networkidle')
    expect(reason).to_have_value('Reviewed synthetic evidence; retain this unfinished reason.')
    warnings = []
    allow = False

    def answer(dialog) -> None:
        warnings.append(dialog.message)
        dialog.accept() if allow else dialog.dismiss()

    page.on('dialog', answer)
    settings = page.locator('a[href="#/admin/settings"]:visible').first
    settings.click()
    expect(page).to_have_url(BASE + '/#/admin/field-review')
    expect(reason).to_have_value('Reviewed synthetic evidence; retain this unfinished reason.')
    assert warnings == ['Leave and discard unsaved field review changes? Cancel to keep editing.']
    page.screenshot(path=str(OUTPUT/f'after-field-review-{width}.png'), full_page=True)
    allow = True
    settings.click()
    expect(page).to_have_url(BASE + '/#/admin/settings')
    expect(page.locator('.admin-workspace h1')).to_have_text('Settings')
    page.goto(BASE + '/#/admin/field-review')
    expect(reason).to_have_value('')
    reason.fill('Synthetic approval used only by this browser test.')
    page.get_by_role('button', name='Approve entry', exact=True).click()
    expect(page.get_by_text('Entry 27 approved. View it in Approved before publishing.', exact=True)).to_be_visible()
    expect(page.get_by_role('heading', name='Entry 28, revision 1', exact=True)).to_be_visible()
    settings.click()
    expect(page).to_have_url(BASE + '/#/admin/settings')
    assert len(warnings) == 2, 'A saved review must no longer warn about discarded work'
    assert len(writes) == 1 and writes[0]['reason'] == 'Synthetic approval used only by this browser test.'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            for width in [1440, 390, 320]:
                check_admin(browser, width)
                print(f'PASS {width}px staff directory access/loading/retry, invitation draft, field target and navigation draft protection')
        finally:
            browser.close()
