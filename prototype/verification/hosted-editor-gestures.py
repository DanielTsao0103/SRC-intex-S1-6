"""Local hosted editor gestures. Run with STAFF_TEST_URL, STAFF_TEST_USERNAME
and STAFF_TEST_PASSWORD from the disposable hosted editor fixture.

Use Python Playwright with Chromium and WebKit installed. Changes are undone in
the editor and all writes except the synthetic sign-in are blocked.
"""
import argparse
import os
from urllib.parse import urlsplit

from playwright.sync_api import FrameLocator, Locator, Page, Route, expect, sync_playwright


def open_editor(page: Page, origin: str, errors: list[str]) -> None:
    def guard(route: Route) -> None:
        request = route.request
        # WebKit routes the preview's in-memory images through this handler.
        local_image = request.resource_type == 'image' and request.url.startswith('blob:' + origin + '/')
        read = request.method == 'GET' and (request.url.startswith(origin + '/') or local_image)
        login = request.method == 'POST' and request.url == origin + '/api/v1/session/login'
        if read or login:
            route.continue_()
        else:
            errors.append('Unexpected request: ' + request.method + ' ' + urlsplit(request.url).path)
            route.abort()

    page.route('**/*', guard)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    page.wait_for_load_state('networkidle')
    page.evaluate('document.fonts.ready')


def center(locator: Locator) -> tuple[float, float]:
    # Point at the rendered position. WebKit receives gestures above the iframe.
    locator.scroll_into_view_if_needed()
    box = locator.bounding_box()
    assert box, 'Missing gesture target'
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def drag(page: Page, target: Locator, dx: int, dy: int) -> None:
    x, y = center(target)
    page.keyboard.down('Alt')  # bypass snapping
    try:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=10)
        page.mouse.up()
    finally:
        page.keyboard.up('Alt')
    page.evaluate('() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')


def jump(page: Page, name: str, section: str, mobile: bool = False) -> None:
    tabs = page.locator('.editor-panel-tabs')
    if mobile:
        tabs.get_by_text('pages', exact=True).click()
    page.locator('.section-outline').get_by_text(name, exact=True).click()
    if mobile:
        tabs.get_by_text('canvas', exact=True).click()
    check_anchor(page, section)


def check_anchor(page: Page, section: str) -> None:
    # About has a header above its hero, so only the outer offset must be zero.
    page.wait_for_function("""id => {
        const pane = document.querySelector('.editor-preview-host');
        const node = pane.querySelector('iframe').contentDocument.querySelector('[data-section-id=' + id + ']');
        return node && pane.scrollTop === 0 && Math.abs(node.getBoundingClientRect().top) < 12;
    }""", arg=section)


def selection_keys(page: Page, frame: FrameLocator, mast: Locator) -> None:
    """Use real keyboard focus after picking a title, including WebKit's pointer overlay."""
    page.mouse.click(*center(mast))
    x = page.get_by_label('Element x offset', exact=True)
    y = page.get_by_label('Element y offset', exact=True)
    before_x, before_y = x.input_value(), y.input_value()
    page.keyboard.press('ArrowRight')
    expect(x).to_have_value(str(int(before_x or 0) + 1))
    expect(y).to_have_value(before_y)
    page.keyboard.press('Shift+ArrowDown')
    expect(y).to_have_value(str(int(before_y or 0) + 10))
    page.keyboard.press('Control+z')
    expect(y).to_have_value(before_y)
    page.keyboard.press('Control+z')
    expect(x).to_have_value(before_x)

    # Cancelling a drag must restore the provisional style before mouse-up can commit.
    for shortcut in ('Escape', 'Control+z'):
        start_x, start_y = center(mast)
        page.mouse.move(start_x, start_y)
        page.mouse.down()
        page.mouse.move(start_x + 30, start_y + 20, steps=6)
        page.keyboard.press(shortcut)
        page.mouse.up()
        expect(x).to_have_value(before_x)
        expect(y).to_have_value(before_y)
        assert abs(center(mast)[0] - start_x) < 1

    page.keyboard.press('Enter')
    host = page if page.locator('.canvas-input').count() else frame
    dialog = host.locator('dialog.canvas-text-edit[open]')
    expect(dialog.locator('textarea')).to_be_focused()
    page.keyboard.press('Escape')
    expect(dialog).to_have_count(0)
    expect(x).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_label('Elements', exact=True)).to_have_value('')

    page.mouse.click(*center(mast))
    label = page.get_by_label('Element text', exact=True)
    label.focus()
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Escape')
    expect(label).to_be_focused()
    expect(x).to_have_value(before_x)


def desktop(page: Page, frame: FrameLocator, mast: Locator) -> None:
    undo = page.get_by_role('button', name='Undo', exact=True)
    original = mast.inner_text()
    selection_keys(page, frame, mast)
    label = page.get_by_label('Element text', exact=True)
    assert label.input_value() == original
    label.fill('Temporary masthead')
    undo.click()
    assert label.input_value() == original
    start = mast.bounding_box()
    drag(page, mast, 18, 22)
    moved = mast.bounding_box()
    assert abs(moved['x'] - start['x'] - 18) < 3 and abs(moved['y'] - start['y'] - 22) < 3, moved
    undo.click()
    drag(page, frame.locator('.canvas-resize-handle.handle-se'), -36, 20)
    resized = mast.bounding_box()
    assert abs(resized['width'] - start['width'] + 36) < 4 and abs(resized['height'] - start['height'] - 20) < 4, resized
    undo.click()
    page.mouse.dblclick(*center(mast))
    host = page if page.locator('.canvas-input').count() else frame
    dialog = host.locator('dialog.canvas-text-edit[open]')
    dialog.locator('textarea').fill('Temporary inline edit')
    dialog.get_by_role('button', name='Apply').click()
    assert mast.inner_text() == 'Temporary inline edit'
    undo.click()
    assert mast.inner_text() == original
    jump(page, 'Our purpose', 'intro')
    page.mouse.move(*center(page.locator('iframe[title="Website preview"]')))
    page.mouse.wheel(0, 155)
    intro = frame.locator('[data-section-id=intro]')
    page.wait_for_function("""() => document.querySelector('iframe').contentDocument
        .querySelector('[data-section-id=intro]').getBoundingClientRect().top < -50""")
    assert intro.evaluate('node => node.getBoundingClientRect().top') > -400, 'Wheel scrolled twice'
    jump(page, 'Questions and answers', 'faq')


def mobile_check(page: Page, mast: Locator, touch: bool) -> None:
    pane = page.locator('.editor-preview-host')
    editor = page.locator('.visual-editor')
    tabs = page.locator('.editor-panel-tabs')
    if touch:
        x, y = center(mast)
        before = page.evaluate("document.querySelector('iframe').contentWindow.scrollY")
        session = page.context.new_cdp_session(page)
        for i in range(9):
            session.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if i else 'touchStart', 'touchPoints': [{'x': x, 'y': y - 16 * i}],
            })
        session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        session.detach()
        page.wait_for_function("start => document.querySelector('iframe').contentWindow.scrollY > start + 30", arg=before)
        assert not page.locator('.editor-save-state .dirty-dot').count(), 'Swipe edited the page'
        assert editor.get_attribute('data-panel') == 'canvas'
        jump(page, 'Welcome hero', 'hero', mobile=True)
    select = page.touchscreen.tap if touch else page.mouse.click
    select(*center(mast))
    expect(editor).to_have_attribute('data-panel', 'canvas')
    edit = page.get_by_role('button', name='Edit', exact=True)
    select(*center(edit))
    page.locator('.visual-editor[data-panel=inspector]').wait_for()
    expect(page.locator('.inspector-heading h2')).to_be_focused()
    assert page.get_by_label('Element text', exact=True).input_value() == mast.text_content()
    tabs.get_by_text('canvas', exact=True).click()

    # A scaled 390 × 844 preview is taller than the available 320px-wide pane.
    def clip_preview() -> None:
        offset = pane.evaluate('n => { n.scrollTop = n.scrollHeight; return n.scrollTop }')
        assert offset > 50, 'Fixture should clip the outer pane'

    clip_preview()
    jump(page, 'Our purpose', 'intro', mobile=True)
    clip_preview()
    tabs.get_by_text('pages', exact=True).click()
    page.get_by_label('Page', exact=True).select_option('about')
    page.locator('.visual-editor[data-panel=canvas]').wait_for()
    page.frame_locator('iframe').locator('[data-edit-id=about-heading]').wait_for()
    check_anchor(page, 'hero')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser', choices=['chromium', 'webkit'])
    engine = parser.parse_args().browser
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    url = urlsplit(base)
    if (url.scheme != 'https' or url.hostname not in {'127.0.0.1', 'localhost', '::1'}
            or url.username or url.password or url.path or url.query or url.fragment):
        raise ValueError('Only use a disposable HTTPS loopback origin.')
    with sync_playwright() as pw:
        for name in ([engine] if engine else ['chromium', 'webkit']):
            browser = getattr(pw, name).launch(headless=True)
            try:
                for width, height in [(1280, 844), (320, 640)]:
                    touch = width == 320 and name == 'chromium'
                    page = browser.new_page(viewport={'width': width, 'height': height}, service_workers='block',
                                            ignore_https_errors=True, has_touch=touch, is_mobile=touch)
                    page.set_default_timeout(6000)
                    errors = []
                    open_editor(page, base, errors)
                    frame = page.frame_locator('iframe[title="Website preview"]')
                    mast = frame.locator('[data-edit-id=hero-wordmark]')
                    mast.wait_for()
                    if width == 320:
                        mobile_check(page, mast, touch)
                    else:
                        desktop(page, frame, mast)
                    assert not page.locator('.editor-save-state .dirty-dot').count(), 'Unexpected draft change'
                    assert not errors, errors
                    print(f'PASS {name} {browser.version} at {width}px', flush=True)
                    page.close()
            finally:
                browser.close()
