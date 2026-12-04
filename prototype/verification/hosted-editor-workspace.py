"""Check canvas navigation against an isolated hosted build. Never publish or change content."""
from os import environ
from pathlib import Path
from runpy import run_path
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, expect, sync_playwright

gestures = run_path(str(Path(__file__).with_name('hosted-editor-gestures.py')))


def check(browser: Browser, origin: str) -> None:
    """Exercise real controls and ensure viewport changes never become a draft edit."""
    page = browser.new_page(ignore_https_errors=True, service_workers='block',
                            viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(5000)
    errors: list[str] = []
    gestures['open_editor'](page, origin, errors)

    def button(label: str) -> Locator:
        return page.get_by_role('button', name=label, exact=True)

    button('Advanced').click()
    frame = page.locator('iframe[title="Website preview"]')
    header = page.frame_locator('iframe[title="Website preview"]').locator('.public-site > header')
    expect(header).to_have_css('position', 'relative')
    host = page.locator('.editor-preview-host')
    zoom = page.locator('.canvas-percent')
    inspector = page.locator('.editor-inspector')
    layers = page.locator('.section-layers')
    toggle = button('Toggle layers in Welcome hero')
    toggle.click()
    expect(layers).to_have_count(0)
    toggle.click()
    layer = layers.get_by_role('button', name='Solomon Rise and Care', exact=True)
    layer.press('Enter')
    expect(layer).to_have_attribute('aria-pressed', 'true')
    expect(inspector.get_by_label('Elements', exact=True)).to_have_value('hero-wordmark')
    button('Edit text').click()
    dialog = page.frame_locator('iframe').get_by_role('dialog') if browser.browser_type.name == 'chromium' else page.get_by_role('dialog')
    expect(dialog.get_by_role('textbox')).to_be_focused()
    dialog.get_by_role('button', name='Cancel').click()
    print('PASS layer disclosure, keyboard selection and direct text editing')

    original = zoom.inner_text()
    button('Zoom out').click()
    assert int(zoom.inner_text().rstrip('%')) < int(original.rstrip('%'))
    zoom.click()
    expect(zoom).to_have_text('100%')
    expect(frame).to_have_css('width', '1280px')
    assert host.evaluate('e => e.scrollLeft > 0 && e.scrollWidth > e.clientWidth')
    button('Zoom in').click()
    expect(zoom).to_have_text('110%')
    button('Animate').click()
    host.evaluate('e => { e.scrollLeft = e.scrollWidth }')
    expect(page.locator('.motion-bar')).to_be_in_viewport(ratio=0.99)
    button('Done').click()
    button('Zoom out').click()
    expect(zoom).to_have_text('100%')
    assert host.evaluate('e => Math.abs(e.scrollWidth - e.clientWidth - e.scrollLeft) < 2')
    button('Edit text').click()
    enlarged = page.get_by_role('dialog', name='Edit selected text')
    expect(enlarged).to_be_in_viewport(ratio=0.99)
    enlarged.get_by_role('button', name='Cancel').click()
    button('Fit to width').click()
    expect(zoom).to_have_text(original)
    button('Hide side panels').click()
    expect(inspector).to_be_hidden()
    expect(zoom).not_to_have_text(original)
    assert int(zoom.inner_text().rstrip('%')) > int(original.rstrip('%'))
    button('Show side panels').click()
    expect(zoom).to_have_text(original)
    expect(layer).to_have_attribute('aria-pressed', 'true')
    button('Box select').click()
    button('Select').click()
    expect(button('Box select')).to_have_attribute('aria-pressed', 'false')
    button('Preview mode').click()
    expect(button('Box select')).to_have_count(0)
    expect(header).to_have_css('position', 'sticky')
    button('Back to editing').click()
    expect(header).to_have_css('position', 'relative')
    expect(button('Undo')).to_be_disabled()
    print('PASS zoom, scrolling, fit, focus and preview leave responsive width and history intact')
    button('Simple').click()

    for width, height in [(1280, 720), (1024, 768), (901, 730), (768, 1024), (390, 844), (320, 667)]:
        page.set_viewport_size({'width': width, 'height': height})
        if width <= 900:
            page.locator('.editor-panel-tabs').get_by_text('canvas', exact=True).click()
            button('Mobile').click()
        settings = page.locator('.canvas-options summary')
        settings.press('Enter')
        expect(page.get_by_label('Preview width', exact=True)).to_be_visible()
        settings.press('Escape')
        expect(settings).to_be_focused()
        for selector in ('.workspace-bar', '.canvas-toolbar', '.canvas-dock', '.editor-layout'):
            assert page.locator(selector).evaluate(
                'n => n.scrollWidth <= n.clientWidth + 1 && n.getBoundingClientRect().right <= innerWidth + 1'
            ), (width, selector)
        if width <= 390:
            assert frame.bounding_box()['y'] < 245, (width, frame.bounding_box(), host.bounding_box())
            expect(page.locator('.editor-review')).to_have_count(0)
            page.locator('.editor-panel-tabs').get_by_text('pages', exact=True).click()
            expect(page.get_by_role('link', name='Logos and menu photos')).to_be_visible()
            expect(page.get_by_role('link', name='Navigation and footer')).to_be_visible()
            page.locator('.editor-panel-tabs').get_by_text('canvas', exact=True).click()
            button('Hide side panels').click()
            expect(page.locator('.editor-panel-tabs')).to_be_hidden()
            button('Show side panels').click()
    expect(button('Undo')).to_be_disabled()
    assert not errors, errors
    print('PASS six widths, compact phone review, header, site tools and keyboard settings')
    # The caller closes the browser and its isolated context together.


if __name__ == '__main__':
    base = environ['STAFF_TEST_URL'].rstrip('/')
    url = urlsplit(base)
    if (url.scheme != 'https' or url.hostname not in {'localhost', '127.0.0.1', '::1'}
            or url.username or url.password or url.path or url.query or url.fragment):
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    with sync_playwright() as playwright:
        instance = playwright.chromium.launch()
        try:
            check(instance, base)
        finally:
            instance.close()
