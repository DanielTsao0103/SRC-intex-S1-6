"""Exercise staff recovery against a disposable HTTPS fixture with the two training Editors.

The first check intercepts only the training configuration, leaving the fixture pair intact.
The second delivers and reviews one synthetic visit through the local application.
"""
import os
from urllib.parse import urlparse

from playwright.sync_api import Browser, Page, Route, expect, sync_playwright


def login(browser: Browser, base: str, username: str) -> Page:
    """Open a separate, narrow browser profile for each fictional staff member."""
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 320, 'height': 740})
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(username)
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()
    return page


def training_choices(admin: Page) -> None:
    """No save on the first attempt. The second committed request loses its reply."""
    attempts = 0
    saved = {}

    def intercept(route: Route) -> None:
        nonlocal attempts
        if route.request.method == 'POST':
            attempts += 1
            if attempts == 2:
                saved.update(route.request.post_data_json)
            route.abort()
        else:
            route.fulfill(json={'enabled': True, 'configured': bool(saved), 'project': 'Test project', **saved})

    admin.route('**/api/v1/field-training', intercept)
    admin.get_by_role('link', name='Field entries pending review').click()
    a = admin.get_by_label('Training recorder', exact=True)
    b = admin.get_by_label('Training reviewer', exact=True)
    a.select_option(label='training.recorder')
    b.select_option(label='training.reviewer')
    previous = a.input_value(), b.input_value()
    form = admin.get_by_role('form', name='Set up field training')
    consent = form.get_by_role('checkbox')
    save = form.get_by_role('button', name='Set up field training')
    consent.check()
    save.press('Enter')
    expect(admin.get_by_text('The server has no saved pair.', exact=False)).to_be_visible()
    assert previous == (a.input_value(), b.input_value()), 'Lost training selections after a failed request'
    expect(consent).not_to_be_checked()
    expect(save).to_be_disabled()
    consent.check()
    save.click()
    expect(admin.get_by_text('The training pair is saved for Test project.')).to_be_visible()
    expect(form).to_have_count(0)
    assert attempts == 2


def reviewer_draft(browser: Browser, base: str) -> None:
    """Only the independent reviewer should see a form for the new visit."""
    sender = login(browser, base, 'training.recorder')
    sender.goto(base + '/field/#/field/queue')
    sender.get_by_role('button', name='Check database connection').click()
    sender.get_by_role('button', name='Queue training visit', exact=True).click()
    sender.get_by_role('button', name='Send training visit', exact=True).click()
    expect(sender.get_by_role('button', name='This saved version was delivered')).to_have_count(1)
    staff = login(browser, base, 'training.reviewer')
    staff.get_by_role('link', name='Field entries pending review').click()
    reason = staff.get_by_role('textbox', name='Review reason', exact=True)
    expect(reason).to_be_visible()
    dialogs = []
    allow_discard = False

    def respond(dialog) -> None:
        dialogs.append(dialog.message)
        if allow_discard and dialog.message == 'Discard this unsaved review reason?':
            dialog.accept()
        else:
            dialog.dismiss()

    staff.on('dialog', respond)
    reason.fill('Checked the fictional visit.')
    switch = staff.get_by_role('link', name='Switch to all visits')
    switch.press('Enter')
    assert len(dialogs) == 1, 'Switching filters dropped an unsaved review'
    expect(reason).to_have_value('Checked the fictional visit.')
    expect(reason).to_have_attribute('required', '')

    # A failed refresh can temporarily remove every row, including the unsaved one.
    refresh = staff.get_by_role('button', name='Refresh visits')
    staff.route('**/api/v1/field-entries?status=pending', lambda route: route.abort(), times=1)
    refresh.click()
    expect(staff.locator('#review-status')).to_contain_text('Could not load visits')
    switch.click()
    assert len(dialogs) == 2, 'A failed refresh disabled the draft warning'
    refresh.click()
    expect(reason).to_have_value('Checked the fictional visit.')

    # Simulate the edited row moving beyond page one after another recorder sends visits.
    def empty_first_page(route: Route) -> None:
        response = route.fetch()
        data = response.json()
        data.update(entries=[], nextBefore='100')
        route.fulfill(json=data)

    staff.route('**/api/v1/field-entries?status=pending', empty_first_page, times=1)
    refresh.click()
    recovery = staff.get_by_text('Unsaved review reasons outside this list')
    expect(recovery).to_be_visible()
    recovery.click()
    expect(staff.get_by_text('Checked the fictional visit.', exact=True)).to_be_visible()
    switch.click()
    assert len(dialogs) == 3, 'A page change disabled the draft warning'
    refresh.click()
    expect(reason).to_have_value('Checked the fictional visit.')
    expect(recovery).to_have_count(0)
    staff.route('**/api/v1/field-entries?status=pending', empty_first_page, times=1)
    refresh.click()
    recovery.click()
    discard = staff.get_by_role('button', name='Discard note for revision', exact=False)
    discard.click()
    expect(discard).to_be_visible()
    allow_discard = True
    discard.click()
    expect(recovery).to_have_count(0)
    assert dialogs[3:] == ['Discard this unsaved review reason?'] * 2
    refresh.click()
    expect(reason).to_have_value('')
    reason.fill('Checked the fictional visit.')
    staff.get_by_role('button', name='Approve saved visit').click()
    expect(reason).to_have_count(0)
    switch.click()
    expect(staff.get_by_text('Checked the fictional visit.', exact=True)).to_be_visible()
    assert len(dialogs) == 5, 'A saved review should not trigger another warning'
    staff.reload()
    expect(staff.get_by_text('Checked the fictional visit.', exact=True)).to_be_visible()


if __name__ == '__main__':
    origin = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlparse(origin)
    if parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable HTTPS loopback database.')
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        training_choices(login(chromium, origin, os.environ['STAFF_TEST_USERNAME']))
        reviewer_draft(chromium, origin)
        chromium.close()
    print('PASS retained training selections, readback, pending reason protection and durable decision')
