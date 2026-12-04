"""Exercise lost replies on a disposable loopback HTTPS editor and PostgreSQL fixture.

Use the same STAFF_TEST_URL, STAFF_TEST_USERNAME and STAFF_TEST_PASSWORD as
hosted-editor-browser.py. This creates and publishes synthetic content locally.
"""
import os
from secrets import token_hex
from urllib.parse import urlparse

from playwright.sync_api import Page, Route, expect, sync_playwright


def check_receipts(page: Page, base: str) -> None:
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    with page.expect_response('**/api/v1/pages') as workspace:
        page.get_by_role('link', name='Open website editor', exact=True).click()
    # The page is new, but previous fixture runs may have existing site settings.
    site = workspace.value.json()['site']
    initial_version = site['version'] if site else 0
    label = 'Local receipt ' + token_hex(4)
    page.get_by_text('Manage pages', exact=True).click()
    page.get_by_label('New page name', exact=True).fill(label)
    page.get_by_role('button', name='Create page', exact=True).click()
    headline = page.locator('textarea[name="headline"]')
    expect(headline).to_have_value(label)
    history = page.locator('.editor-history summary').filter(has_text='Version history')
    expect(history).to_contain_text('0')
    expect(page.locator('.revision-row')).to_have_count(0)
    path = '**/api/v1/pages/*/*'
    committed = []
    writes = []
    reads = []
    page.on('request', lambda req: reads.append(req.url) if req.url.endswith('/api/v1/pages') else None)
    page.on('request', lambda req: writes.append(req.url) if req.method == 'POST' and '/api/v1/pages/' in req.url else None)

    def lose_reply(route: Route) -> None:
        # Forward the request once and wait for the real transaction to commit.
        response = route.fetch()
        assert response.status == 200, response.status
        committed.append(response.json()['version'])
        route.abort()

    def lost(button: str, message: str | None = None) -> None:
        before = len(writes)
        before_reads = len(reads)
        page.route(path, lose_reply, times=1)
        page.get_by_role('button', name=button, exact=True).click()
        if message:
            expect(page.get_by_role('status').filter(has_text=message)).to_be_visible()
        else:
            page.get_by_role('button', name='Confirm publish', exact=True).click()
            expect(page).to_have_url(base + '/#/')
        assert len(writes) == before + 1, 'Never automatically replay an uncertain write'
        assert len(reads) == before_reads + 1, 'Read back exactly once'
        if message is None:
            page.go_back()

    lost('Save draft', 'Draft saved privately')
    expect(history).to_contain_text('1')
    lost('Publish')
    headline.fill('Second local revision')
    lost('Save draft', 'Draft saved privately')
    lost('Publish')

    page.locator('.editor-history summary').filter(has_text='Version history').click()
    page.get_by_role('button', name='Restore revision 1 to draft').click()
    expect(headline).to_have_value(label)
    lost('Save draft', 'Draft saved privately')
    page.reload()
    expect(headline).to_have_value(label)
    public_link = page.get_by_role('link', name='View public page in a new tab')
    with page.expect_popup() as public:
        public_link.click()
    expect(public.value.get_by_role('heading', name='Second local revision', exact=True)).to_be_visible()
    public.value.close()
    lost('Publish')
    with page.expect_popup() as public:
        public_link.click()
    expect(public.value.get_by_role('heading', name=label, exact=True)).to_be_visible()
    public.value.close()

    page.get_by_role('link', name='Navigation and footer', exact=True).click()
    tagline = page.get_by_label('Short tagline', exact=True)
    tagline.fill(label)
    lost('Save website settings', 'Website settings saved privately')
    lost('Publish website settings')
    assert committed == [1, 2, 3, 4, 5, 6, initial_version + 1, initial_version + 2], committed
    page.reload()
    expect(tagline).to_have_value(label)
    expect(page.get_by_role('button', name='Publish website settings', exact=True)).to_be_disabled()

    # If the POST never arrives, the old saved settings are not evidence of success.
    page.route(path, lambda route: route.abort(), times=1)
    tagline.fill('Keep this unsaved change')
    page.get_by_role('button', name='Save website settings', exact=True).click()
    expect(page.get_by_role('status').filter(has_text='Could not confirm')).to_be_visible()
    expect(tagline).to_have_value('Keep this unsaved change')
    expect(page.get_by_role('button', name='Save website settings', exact=True)).to_be_enabled()
    assert len(writes) == 9

    # A second tab can produce the expected version number with different work.
    other = page.context.new_page()
    other.goto(page.url)
    other.get_by_label('Short tagline', exact=True).fill('Saved by another tab')
    other.get_by_role('button', name='Save website settings', exact=True).click()
    expect(other.get_by_role('status').filter(has_text='Website settings saved privately')).to_be_visible()
    other.close()
    before_reads = len(reads)
    page.route(path, lambda route: route.abort(), times=1)
    tagline.fill('Different work in this tab')
    save = page.get_by_role('button', name='Save website settings', exact=True)
    save.click()
    expect(page.get_by_role('status').filter(has_text='Could not confirm')).to_be_visible()
    expect(tagline).to_have_value('Different work in this tab')
    expect(save).to_be_enabled()
    assert len(reads) == before_reads + 1
    save.click()
    expect(page.get_by_role('status').filter(has_text='Another change was saved')).to_be_visible()
    expect(tagline).to_have_value('Different work in this tab')
    assert len(reads) == before_reads + 1, 'Known conflicts need no recovery fetch'
    assert len(writes) == 11

    # Saving and publishing are distinct transactions. If publication fails, the
    # saved draft must still be recoverable without adding a second revision.
    page.once('dialog', lambda dialog: dialog.accept())
    page.reload()
    expect(tagline).to_have_value('Saved by another tab')
    tagline.fill('Saved first, published separately')
    page.route('**/api/v1/pages/_website/publish', lambda route: route.abort(), times=1)
    page.get_by_role('button', name='Save & publish', exact=True).click()
    page.get_by_role('button', name='Confirm save and publish', exact=True).click()
    expect(page.get_by_role('status').filter(has_text='Could not confirm')).to_be_visible()
    page.reload()
    expect(tagline).to_have_value('Saved first, published separately')
    expect(page.get_by_role('button', name='Save website settings', exact=True)).to_be_disabled()

    # Even a successful POST cannot confirm the public website if its readback fails.
    page.route('**/api/v1/public/pages?*', lambda route: route.abort(), times=1)
    page.get_by_role('button', name='Publish website settings', exact=True).click()
    page.get_by_role('button', name='Confirm publish', exact=True).click()
    expect(page.get_by_role('status').filter(has_text='live version could not be verified')).to_be_visible()
    expect(page.locator('.settings-save-state')).to_have_text('Live status unknown')
    before = len(writes)
    recheck = page.get_by_role('button', name='Check live version', exact=True)
    recheck.click()
    expect(page).to_have_url(base + '/#/')
    expect(recheck).to_have_count(0)
    assert len(writes) == before, 'Checking settings must never publish twice'
    visitor = page.context.new_page()
    visitor.goto(base + '/#/')
    expect(visitor.locator('footer')).to_contain_text('Saved first, published separately')
    visitor.close()
    print('PASS interrupted two-step publish preserves draft and failed visitor readback warns staff')

    page.goto(base + '/#/admin/content')
    chooser = page.get_by_label('Page', exact=True)
    chooser.select_option(label=label)
    before = len(writes)
    history.click()
    recheck.click()
    expect(page.locator('.editor-notice')).to_contain_text('Verified live version 3')
    assert len(writes) == before
    history.click()
    title = 'Check the exact visitor document'
    headline.fill(title)
    # A plausible HTTP 200 with the wrong document must not mark an edit saved.
    def wrong_receipt(route: Route) -> None:
        route.fulfill(json={'version': 7, 'revisions': [{'id': 4, 'document': {}}]})

    page.route('**/api/v1/pages/*/draft', wrong_receipt, times=1)
    page.get_by_role('button', name='Save draft', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Could not confirm')
    state = page.locator('.editor-save-state')
    expect(state).to_contain_text('Unsaved changes')
    expect(headline).to_have_value(title)

    def stale_visitor(route: Route) -> None:
        response = route.fetch()
        data = response.json()
        assert data['page']['document']['sections'][0]['title'] == title
        data['page']['document']['sections'][0]['title'] = 'Previous version'
        route.fulfill(response=response, json=data)

    page.route('**/api/v1/public/pages?*', stale_visitor, times=1)
    page.get_by_role('button', name='Save & publish', exact=True).click()
    page.get_by_role('button', name='Confirm save and publish', exact=True).click()
    expect(state).to_have_text('Live status unknown')
    expect(state).not_to_contain_text('Published')
    expect(page.locator('.editor-notice')).to_contain_text('live version could not be verified')
    before = len(writes)
    chooser.select_option(label='Home')
    expect(recheck).to_have_count(0)
    chooser.select_option(label=label)
    expect(recheck).to_be_visible()
    headline.fill('A later private change')
    recheck.click()
    expect(page.locator('.editor-notice')).to_contain_text('Verified live version 4')
    expect(headline).to_have_value('A later private change')
    expect(state).to_contain_text('Unsaved changes')
    assert len(writes) == before, 'Checking must leave the current edit private'
    visitor = page.context.browser.new_page(ignore_https_errors=True)
    visitor.goto(base + '/' + public_link.get_attribute('href'))
    expect(visitor.get_by_role('heading', name=title, exact=True)).to_be_visible()
    visitor.close()
    print('PASS wrong receipts, stale visitor data, read-only recovery and independent visitor')

    # Both the publish response and the fallback workspace read can be lost.
    # Never claim a committed change is still private, or offer to post it twice.
    page.route('**/api/v1/pages/*/publish', lose_reply, times=1)
    page.route('**/api/v1/pages', lambda route: route.abort(), times=1)
    before = len(writes)
    page.get_by_role('button', name='Save & publish', exact=True).click()
    page.get_by_role('button', name='Confirm save and publish', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Draft saved. Could not confirm publication')
    expect(state).to_have_text('Live status unknown')
    expect(page.get_by_role('button', name='Publish', exact=True)).to_be_disabled()
    page.get_by_role('button', name='Reload editor', exact=True).click()
    expect(state).to_have_text('Published version 5')
    expect(headline).to_have_value('A later private change')
    assert len(writes) == before + 2
    print('PASS lost publish and recovery read are never labeled private or replayed')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 960})
        check_receipts(context.new_page(), url)
        browser.close()
    print('PASS lost page, restore and settings replies, reload, explicit publication and unsaved failure')
