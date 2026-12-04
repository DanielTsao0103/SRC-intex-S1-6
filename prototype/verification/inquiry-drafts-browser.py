"""Exercise draft protection in a disposable local HTTPS inbox with a synthetic Admin.

Use the same STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD as the dashboard
browser check. Run just after it, with one synthetic active inquiry. This check
adds a note and archives that inquiry. Never use a shared database.
"""
import os
from urllib.parse import urlparse

from playwright.sync_api import Browser, Dialog, Page, expect, sync_playwright


def open_inquiry(browser: Browser, base: str) -> Page:
    """Open the sole synthetic record in a fresh staff session."""
    page = browser.new_page(ignore_https_errors=True, reduced_motion='reduce', viewport={'width': 320, 'height': 740})
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open inbox').click()
    row = page.locator('.live-inbox tbody th a')
    expect(row).to_have_count(1)
    row.click()
    expect(page.get_by_role('button', name='Archive inquiry', exact=True)).to_be_visible()
    return page


def check_drafts(browser: Browser, base: str) -> None:
    """Cancel and approve navigation, then compare two sessions during archive."""
    staff = open_inquiry(browser, base)
    back = staff.get_by_role('link', name='Back to inquiries')
    note = staff.get_by_label('New note', exact=True)
    messages: list[str] = []
    leave = False

    def answer(dialog: Dialog) -> None:
        messages.append(dialog.message)
        if leave:
            dialog.accept()
        else:
            dialog.dismiss()

    staff.on('dialog', answer)
    note.fill('Unsent follow-up')
    back.press('Enter')
    assert len(messages) == 1 and 'unsaved inquiry' in messages[0], 'Leaving silently discarded the note'
    expect(note).to_have_value('Unsent follow-up')
    leave = True
    back.click()
    expect(staff.locator('.live-inbox')).to_be_visible()
    assert len(messages) == 2
    staff.locator('.live-inbox tbody th a').click()
    expect(note).to_have_value('')

    note.fill('Saved follow-up')
    staff.get_by_role('button', name='Save changes').click()
    expect(staff.get_by_text('All inquiry changes saved.', exact=True)).to_be_visible()
    leave = False
    back.click()
    expect(staff.locator('.live-inbox')).to_be_visible()
    assert len(messages) == 2, 'A clean form should not prompt on exit'
    staff.locator('.live-inbox tbody th a').click()
    expect(staff.get_by_text('Saved follow-up', exact=True)).to_be_visible()

    # Browser Back changes the hash within this document. Cancelling must keep
    # both the saved record and the pending status, without a second prompt.
    detail_url = staff.url
    status = staff.get_by_label('Status', exact=True)
    saved_status = status.input_value()
    status.select_option('Contacted')
    with staff.expect_event('dialog', timeout=5000):
        staff.go_back()
    expect(staff).to_have_url(detail_url)
    expect(status).to_have_value('Contacted')
    assert len(messages) == 3
    status.select_option(saved_status)

    # A concurrent archive must not hide text the second session has yet to save.
    second = open_inquiry(browser, base)
    second.get_by_label('New note', exact=True).fill('Copy before leaving')
    contact = staff.get_by_label('Additional contact name (required)')
    contact.fill('Pending contact')
    archive = staff.get_by_role('button', name='Archive inquiry', exact=True)
    archive.click()
    discard = staff.get_by_role('button', name='Discard changes and archive')
    expect(discard).to_be_visible()
    staff.get_by_role('button', name='Cancel', exact=True).click()
    expect(contact).to_have_value('Pending contact')
    archive.click()
    discard.click()
    expect(staff.get_by_text('Inquiry archived. Its submission and history are retained.')).to_be_visible()
    back.click()
    expect(staff.locator('.live-inbox')).to_be_visible()
    assert len(messages) == 3, 'An explicit discard should clear the exit warning'

    second.get_by_role('button', name='Save changes').click()
    second.get_by_role('button', name='Reload inquiry').click()
    expect(second.get_by_text('Copy before leaving', exact=True)).to_be_visible()
    expect(second.get_by_role('button', name='Save changes')).to_have_count(0)
    assert second.evaluate('document.documentElement.scrollWidth <= innerWidth')
    second.close()
    staff.close()


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch()
        try:
            check_drafts(chromium, url)
        finally:
            chromium.close()
    print('PASS inquiry exit, saved note, archive cancellation, explicit discard and concurrent archive recovery')
