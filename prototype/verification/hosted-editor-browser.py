"""Create and publish one synthetic page on a disposable local HTTPS build."""
import os
from secrets import token_hex
from urllib.parse import urlparse

from playwright.sync_api import Page, expect, sync_playwright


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
    with page.expect_event('dialog') as confirmation:
        page.once('dialog', lambda dialog: dialog.dismiss())
        page.get_by_role('link', name='Back to workspace', exact=True).click()
    assert confirmation.value.type == 'confirm'
    expect(headline).to_have_value('Private local revision')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 960})
        check_editor(context.new_page(), url)
        browser.close()
    print('PASS hosted editor draft reload, publication, mobile public view and exit warning')
