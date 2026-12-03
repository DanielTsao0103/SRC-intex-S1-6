"""Exercise direct motion editing on a disposable HTTPS canvas without saving a page."""
import os
from argparse import ArgumentParser
from math import floor
from pathlib import Path
from runpy import run_path
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, Page, expect, sync_playwright

# Reuse the gesture suite's guarded staff login and scaled iframe coordinates.
gestures = run_path(str(Path(__file__).with_name('hosted-editor-gestures.py')))


def check(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, service_workers='block',
                            viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(7000)
    errors = []
    gestures['open_editor'](page, origin, errors)
    iframe = page.locator('iframe[title="Website preview"]')
    frame = page.frame_locator('iframe[title="Website preview"]')
    title = frame.locator('[data-edit-id="hero-wordmark"]')
    panel = page.locator('.motion-inspector')

    def button(name: str) -> Locator:
        return page.get_by_role('button', name=name, exact=True)

    def coordinates(endpoint: str, x: int, y: int) -> None:
        expect(panel.get_by_label(endpoint + ' X', exact=True)).to_have_value(str(x))
        expect(panel.get_by_label(endpoint + ' Y', exact=True)).to_have_value(str(y))

    def position() -> tuple[float, float]:
        box = title.bounding_box()
        assert box
        return box['x'], box['y']

    def at_offset(dx: int, dy: int) -> None:
        x, y = position()
        assert abs(x - rest_x - dx) < 2 and abs(y - rest_y - dy) < 2, (x - rest_x, y - rest_y, dx, dy)

    def drag(endpoint: str, dx: int, dy: int, cancel: bool = False) -> tuple[int, int]:
        # Grab the wordmark away from the center pins. Move in screen pixels,
        # then check the inspector in CSS pixels before releasing the pointer.
        box = title.bounding_box()
        assert box
        x = round(box['x'] + box['width'] * .3)
        y = round(box['y'] + box['height'] / 2)
        offset = (floor(dx / scale + .5), floor(dy / scale + .5))
        page.mouse.move(x, y)
        page.mouse.down()
        try:
            page.mouse.move(x + dx, y + dy, steps=10)
            coordinates(endpoint, *offset)
            at_offset(dx, dy)
            if cancel:
                page.keyboard.press('Escape')
                coordinates(endpoint, 0, 0)
                at_offset(0, 0)
        finally:
            page.mouse.up()
        expected = (0, 0) if cancel else offset
        coordinates(endpoint, *expected)
        return expected

    page.mouse.click(*gestures['center'](title))
    button('Animate').click()
    button('Done').click()
    assert not page.locator('.editor-save-state .dirty-dot').count(), 'Opening the controls created an edit'
    button('Animate').click()
    start, end = button('Move path start'), button('Move path end')
    start.click()
    expect(start).to_have_attribute('aria-pressed', 'true')
    coordinates('Start', 0, 0)
    coordinates('End', 0, 0)
    scale = iframe.evaluate('frame => frame.getBoundingClientRect().width / frame.clientWidth')
    assert 0 < scale < 1, f'Expected a scaled desktop preview, got {scale}'
    rest_x, rest_y = position()
    first = drag('Start', 48, 21)
    coordinates('End', 0, 0)
    print(f'PASS direct Start drag and live inspector at {scale:.2f}× preview scale')

    end.click()
    expect(end).to_have_attribute('aria-pressed', 'true')
    at_offset(0, 0)
    expect(panel.get_by_label('Path progress')).to_have_value('100')
    drag('End', 24, -17, cancel=True)
    expect(end).to_have_attribute('aria-pressed', 'true')
    coordinates('Start', *first)
    last = drag('End', -36, 30)
    start.click()
    at_offset(48, 21)
    end.click()
    at_offset(-36, 30)
    print('PASS Escape cancels a held drag, then both committed endpoints can be revisited')

    end.press('Shift+ArrowRight')
    coordinates('End', last[0] + 10, last[1])
    button('Done').click()
    expect(end).to_have_count(0)
    at_offset(0, 0)
    handles = frame.locator('.canvas-transform')
    expect(handles).to_be_visible()
    bounds, selection = title.bounding_box(), handles.bounding_box()
    assert bounds and selection
    for edge in ('x', 'y', 'width', 'height'):
        assert abs(bounds[edge] - selection[edge]) < 2, (edge, bounds, selection)
    expect(frame.locator('.canvas-gap,.canvas-size-label')).to_have_count(0)
    button('Undo').click()
    coordinates('End', *last)
    button('Undo').click()
    coordinates('End', 0, 0)
    coordinates('Start', *first)
    button('Redo').click()
    coordinates('End', *last)
    coordinates('Start', *first)
    print('PASS keyboard nudge, Done, undo, redo and handles aligned at rest')

    x, y = gestures['center'](title)
    page.mouse.move(x, y)
    page.mouse.down()
    try:
        page.mouse.move(x + 12, y + 17, steps=6)
        expect(frame.locator('.canvas-size-label')).to_be_visible()
        expect(frame.locator('.canvas-gap').first).to_be_visible()
        page.keyboard.press('Escape')
    finally:
        page.mouse.up()
    expect(frame.locator('.canvas-gap,.canvas-size-label')).to_have_count(0)
    at_offset(0, 0)
    assert not errors, errors
    print('PASS distance labels appear during a layout drag and clear on cancel')


def drag_touch_start(page: Page, title: Locator) -> None:
    """Offset Start so tapping End moves the toolbar away from the finger."""
    x, y = gestures['center'](title)
    session = page.context.new_cdp_session(page)
    try:
        for step in range(8):
            session.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if step else 'touchStart',
                'touchPoints': [{'x': x - 3 * step, 'y': y - 6 * step}],
            })
        session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    finally:
        session.detach()
    moved_x, moved_y = gestures['center'](title)
    assert abs(x - moved_x - 21) < 2 and abs(y - moved_y - 42) < 2, (x - moved_x, y - moved_y)


def touch(browser: Browser, origin: str, width: int) -> None:
    page = browser.new_page(ignore_https_errors=True, service_workers='block',
                            viewport={'width': width, 'height': 844}, has_touch=True, is_mobile=True)
    page.set_default_timeout(7000)
    errors = []
    gestures['open_editor'](page, origin, errors)
    frame = page.frame_locator('iframe[title="Website preview"]')
    editor = page.locator('.visual-editor')
    title = frame.locator('[data-edit-id="hero-wordmark"]')
    page.touchscreen.tap(*gestures['center'](title))
    expect(editor).to_have_attribute('data-panel', 'canvas')
    expect(page.get_by_role('button', name='Edit', exact=True)).to_be_visible()
    page.get_by_role('button', name='Animate', exact=True).tap()
    start = page.get_by_role('button', name='Move path start', exact=True)
    end = page.get_by_role('button', name='Move path end', exact=True)
    start.tap()
    expect(start).to_have_attribute('aria-pressed', 'true')
    expect(editor).to_have_attribute('data-panel', 'canvas')
    chromium = browser.browser_type.name == 'chromium'
    if chromium:
        drag_touch_start(page, title)
    end.tap()
    expect(end).to_have_attribute('aria-pressed', 'true')
    expect(editor).to_have_attribute('data-panel', 'canvas')
    if chromium:
        play = page.get_by_role('button', name='Play', exact=True)
        play.tap()
        expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
        expect(frame.locator('body')).not_to_have_attribute('data-playing-motion', 'true')
        expect(play).to_be_visible()
        expect(end).to_have_attribute('aria-pressed', 'true')
        expect(page.get_by_label('Elements', exact=True)).to_have_value('hero-wordmark')
        print(f'PASS {width}px touch drag, End tap and playback return to the same wordmark controls')
    page.get_by_role('button', name='Done', exact=True).tap()
    expect(page.locator('.canvas-path')).to_have_count(0)
    expect(editor).to_have_attribute('data-panel', 'canvas')
    expect(title).to_be_in_viewport()
    assert not errors, errors
    print(f'PASS {width}px phone selection, Animate, Start, End and Done stay on canvas')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--browser', choices=['chromium', 'webkit'], default='chromium')
    engine = parser.parse_args().browser
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    url = urlsplit(base)
    if (url.scheme != 'https' or url.hostname not in {'localhost', '127.0.0.1', '::1'}
            or url.username or url.password or url.path or url.query or url.fragment):
        raise ValueError('Only use a disposable HTTPS loopback origin.')
    with sync_playwright() as pw:
        instance = pw[engine].launch()
        try:
            check(instance, base)
            for width in [320, 390]:
                touch(instance, base, width)
        finally:
            instance.close()
