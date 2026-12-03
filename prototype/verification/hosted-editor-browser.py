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


def check_editor(page: Page, base: str) -> None:
    """Verify a real reload, publication, mobile preview and cancellation of a draft exit."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open website editor', exact=True).click()

    label = 'Local story ' + token_hex(5)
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
    page.get_by_role('button', name='Publish', exact=True).click()
    expect(notice).to_contain_text('Published to the website')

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

    page.get_by_role('link', name='Navigation and footer', exact=True).click()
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


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 960})
        check_editor(context.new_page(), url)
        browser.close()
    print('PASS hosted editor draft reload, publication, mobile public view, Back, Forward and link exits')
