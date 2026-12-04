"""Check one-click publishing on a fresh disposable HTTPS fixture with PostgreSQL."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, expect, sync_playwright


def verify(browser: Browser, origin: str) -> None:
    """Keep a visitor in a separate browser context to exclude cross-tab signals."""
    context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 920})
    editor = context.new_page()
    editor.set_default_timeout(7000)
    editor.goto(origin + '/#/login')
    editor.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    editor.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    editor.get_by_role('button', name='Log in', exact=True).click()
    editor.get_by_role('link', name='Open website editor', exact=True).click()
    title = editor.get_by_label('Visible title', exact=True)
    expect(title).to_have_value('Solomon Rise and Care')
    visitor = browser.new_page(ignore_https_errors=True)
    other = browser.new_page(ignore_https_errors=True)
    same_browser = editor.context.new_page()
    loads = []
    visitor.on('framenavigated', lambda frame: loads.append(frame.url) if frame == visitor.main_frame else None)
    hero = '[data-edit-id="hero-wordmark"]'
    visitor.goto(origin + '/#/')
    same_browser.goto(origin + '/#/')
    other.goto(origin + '/#/about')
    logo = visitor.locator('.hero-logo-fly .hero-logo-word')
    expect(logo).to_be_visible()
    expect(logo).to_have_attribute('alt', title.input_value())
    expect(other.locator('main h1')).to_be_visible()
    other_heading = other.locator('main h1').inner_text()
    other_checks = []
    other.on('response', lambda reply: other_checks.append(reply.status) if '/public/pages?' in reply.url else None)
    writes = []
    context.on('request', lambda req: writes.append(req.url) if req.method == 'POST' and '/pages/' in req.url else None)

    def button(name: str) -> Locator:
        return editor.get_by_role('button', name=name, exact=True)

    notice = editor.locator('.editor-notice')
    title.fill('Private homepage draft')
    button('Save draft').click()
    expect(notice).to_contain_text('Draft saved privately')
    # Enter through the login route so the local fixture also restores staff state.
    editor.close()
    editor = context.new_page()
    editor.goto(origin + '/#/login')
    editor.get_by_role('link', name='Open website editor', exact=True).click()
    title = editor.get_by_label('Visible title', exact=True)
    notice = editor.locator('.editor-notice')
    expect(title).to_have_value('Private homepage draft')
    for width in [320, 365, 375, 640, 641, 760, 768, 808, 900, 1024, 1200, 1201, 1440, 390]:
        editor.set_viewport_size({'width': width, 'height': 844})
        # A clipped button can still pass Playwright's click and visibility checks.
        bounds = button('Review & publish').bounding_box()
        assert bounds and bounds['x'] + bounds['width'] <= width, (width, bounds)
        assert editor.locator('.editor-toolbar-actions').evaluate(
            'bar => bar.scrollWidth <= bar.clientWidth + 1'), width
    button('Review & publish').click()
    dialog = editor.get_by_role('dialog')
    expect(dialog).to_be_visible()
    expect(dialog.locator('figure')).to_have_count(4)
    assert dialog.evaluate('node => node.scrollWidth <= node.clientWidth + 1')
    editor.keyboard.press('Escape')
    expect(dialog).not_to_be_visible()
    editor.set_viewport_size({'width': 1440, 'height': 920})
    assert len(writes) == 1
    expect(logo).to_be_visible()
    expect(visitor.locator(hero)).to_have_count(0)
    print('PASS private save, reload and cancellation before photo replacement')
    title.fill('Published homepage')
    button('Review & publish').click()
    button('Replace photos & publish').click()
    expect(notice).to_contain_text('Live page verified')
    expect(same_browser.locator(hero)).to_have_text('Published homepage', timeout=4000)
    expect(visitor.locator(hero)).to_have_text('Published homepage', timeout=16000)
    expect(visitor.locator('.hero-landscape')).to_have_attribute('data-photo-key', 'island-coast')
    assert [url.split('/')[-1] for url in writes] == ['draft', 'draft', 'publish']
    print('PASS explicit replacement, one save and one publication, open visitor update')
    title.fill('Second publication')
    button('Save & publish').click()
    expect(notice).to_contain_text('Live page verified')
    expect(visitor.locator(hero)).to_have_text('Second publication', timeout=16000)
    assert len(loads) == 1, loads
    assert other_checks and all(status == 304 for status in other_checks), other_checks
    expect(other.locator('main h1')).to_have_text(other_heading)
    assert [url.split('/')[-1] for url in writes] == ['draft', 'draft', 'publish', 'draft', 'publish']
    visitor.reload()
    expect(visitor.locator(hero)).to_have_text('Second publication')
    editor.reload()
    expect(title).to_have_value('Second publication')
    expect(editor.locator('.editor-save-state')).to_contain_text('Published version 3')
    print('PASS one-click republish, unchanged route revalidated, visitor and editor reload')


if __name__ == '__main__':
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlsplit(base)
    if (parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}
            or parsed.username or parsed.password or parsed.path or parsed.query or parsed.fragment):
        raise ValueError('Use a fresh disposable HTTPS fixture on loopback.')
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        try:
            verify(chromium, base)
        finally:
            chromium.close()
