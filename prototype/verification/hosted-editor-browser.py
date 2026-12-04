"""Create and publish one synthetic page on a disposable local HTTPS build."""
import os
from collections.abc import Callable
from secrets import token_hex
from urllib.parse import urlparse

from playwright.sync_api import Page, expect, sync_playwright


def confirm_exit(page: Page, action: Callable[[], object], *, discard: bool = False) -> None:
    """Each attempted exit should ask once, even if it also changes the hash."""
    with page.expect_event('dialog', timeout=3000) as confirmation:
        page.once('dialog', lambda dialog: dialog.accept() if discard else dialog.dismiss())
        action()
    assert confirmation.value.type == 'confirm'


def check_read_retry(page: Page, link: str, button: str, field: str) -> None:
    """An interrupted read must be recoverable by keyboard without reloading."""
    page.route('**/api/v1/pages', lambda route: route.abort(), times=2)
    page.get_by_role('link', name=link, exact=True).click()
    retry = page.get_by_role('button', name=button, exact=True)
    for _ in range(2):
        expect(page.get_by_role('alert')).to_contain_text('Could not load')
        expect(page.get_by_label(field, exact=True)).to_have_count(0)
        retry.press('Enter')
    expect(page.get_by_label(field, exact=True)).to_be_visible()
    expect(page.locator('main h1')).to_be_focused()


def check_editor(page: Page, base: str) -> None:
    """Verify a real reload, publication, mobile preview and cancellation of a draft exit."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    check_read_retry(page, 'Open website editor', 'Retry loading drafts', 'Page')

    label = 'Local story ' + token_hex(5)
    page.get_by_text('Manage pages', exact=True).click()
    page.get_by_label('New page name', exact=True).fill(label)
    page.get_by_role('button', name='Create page', exact=True).click()
    headline = page.locator('textarea[name="headline"]')
    expect(headline).to_have_value(label)
    save = page.get_by_role('button', name='Save draft', exact=True)
    save.click()
    expect(save).to_be_disabled()
    notice = page.locator('.editor-notice')
    expect(notice).to_contain_text('Draft saved privately')
    page.reload()
    expect(headline).to_have_value(label)
    expect(save).to_be_disabled()
    menu = page.locator('.editor-restore-menu summary')
    menu.click()
    expect(page.get_by_role('button', name='Restore original template')).to_have_count(0)
    expect(page.get_by_role('button', name='Restore published version')).to_be_disabled()
    menu.click()
    editor_url = page.url
    publish = page.get_by_role('button', name='Publish', exact=True)
    publish.click()
    expect(page.get_by_role('dialog')).to_contain_text(label)
    page.get_by_role('button', name='Back to editor', exact=True).click()
    expect(headline).to_have_value(label)
    publish.click()
    page.get_by_role('button', name='Confirm publish', exact=True).click()
    expect(page).to_have_url(base + '/#/')
    page.go_back()
    expect(page).to_have_url(editor_url)
    page.reload()
    state = page.locator('.editor-save-state')
    expect(state).to_contain_text('Published version 1')
    expect(state).not_to_contain_text('Saved privately')

    headline.fill('Private local revision')
    expect(notice).not_to_contain_text('Published to the website')
    expect(save).to_be_enabled()
    page.set_viewport_size({'width': 320, 'height': 844})
    with page.expect_popup() as public:
        page.get_by_role('link', name='View public page in a new tab').click()
    expect(public.value.get_by_role('heading', name=label, exact=True)).to_be_visible()
    public.value.close()
    page.set_viewport_size({'width': 1440, 'height': 960})
    confirm_exit(page, page.get_by_role('link', name='Back to workspace', exact=True).click)
    expect(headline).to_have_value('Private local revision')

    # Hash history leaves this document open, so beforeunload cannot protect these edits.
    editor_url = page.url
    confirm_exit(page, page.go_back)
    expect(page).to_have_url(editor_url)
    expect(headline).to_have_value('Private local revision')
    confirm_exit(page, page.go_back, discard=True)
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()
    page.go_forward()
    expect(headline).to_have_value(label)

    # Archived custom pages must keep their own history and never offer a
    # built-in template or tell the author that this revision is visible.
    page.get_by_text('Manage pages', exact=True).click()
    page.get_by_role('button', name='Archive page in draft', exact=True).click()
    save.click()
    expect(state).to_contain_text('Saved privately')
    expect(state).to_contain_text('Published version 1')
    publish.click()
    expect(page.get_by_role('dialog')).to_contain_text('will be hidden from visitors')
    page.get_by_role('button', name='Confirm publish', exact=True).click()
    expect(page).to_have_url(base + '/#/')
    page.go_back()
    page.reload()
    expect(state).to_contain_text('Archived version 2')
    expect(state).not_to_contain_text('Published')
    expect(page.get_by_role('link', name='View public page in a new tab')).to_have_count(0)
    page.locator('.editor-history summary').click()
    expect(page.locator('.revision-row strong').first).to_have_text('Version 2 · Archived')
    menu.click()
    expect(page.get_by_role('button', name='Restore archived version')).to_be_disabled()
    expect(page.get_by_role('button', name='Restore original template')).to_have_count(0)
    menu.click()

    check_read_retry(page, 'Navigation and footer', 'Retry loading settings', 'Short tagline')
    tagline = page.get_by_label('Short tagline', exact=True)
    expect(tagline).to_be_visible()
    settings_url = page.url
    original = tagline.input_value()
    tagline.fill('Uncommitted local tagline')
    confirm_exit(page, page.go_back)
    expect(page).to_have_url(settings_url)
    expect(tagline).to_have_value('Uncommitted local tagline')
    confirm_exit(page, page.go_back, discard=True)
    expect(headline).to_have_value(label)

    headline.fill('Retained on Forward')
    confirm_exit(page, page.go_forward)
    expect(page).to_have_url(editor_url)
    expect(headline).to_have_value('Retained on Forward')
    confirm_exit(page, page.go_forward, discard=True)
    expect(tagline).to_have_value(original)

    # An approved link must not prompt a second time when its hashchange arrives.
    tagline.fill('Draft discarded through the public website link')
    visit = page.get_by_role('link', name='View website ↗', exact=True)
    confirm_exit(page, visit.click)
    expect(tagline).to_have_value('Draft discarded through the public website link')
    confirm_exit(page, visit.click, discard=True)
    expect(page).to_have_url(base + '/#/')
    page.locator('footer a[href="#/privacy"]').first.click()
    expect(page).to_have_url(base + '/#/privacy')
    expect(page.locator('main h1')).to_contain_text('information')

    page.go_back()
    page.go_back()
    tagline.fill('Keep while deciding whether to sign out')
    sign_out = page.get_by_role('button', name='Sign out', exact=True)
    sign_out_requests = []
    page.on('request', lambda r: sign_out_requests.append(r.method) if r.url.endswith('/session/logout') else None)
    confirm_exit(page, sign_out.click)
    expect(tagline).to_have_value('Keep while deciding whether to sign out')
    assert not sign_out_requests
    confirm_exit(page, sign_out.click, discard=True)
    username = page.get_by_label('Username', exact=True)
    expect(username).to_be_visible()
    assert sign_out_requests == ['POST']

    # A new, clean workspace should no longer have a draft warning registered.
    username.fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    sign_out.click()
    expect(username).to_be_visible()
    assert sign_out_requests == ['POST', 'POST']


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 960})
        check_editor(context.new_page(), url)
        browser.close()
    print('PASS editor and settings read recovery, draft reload, publication, mobile public view, Back, Forward, links and sign-out')
