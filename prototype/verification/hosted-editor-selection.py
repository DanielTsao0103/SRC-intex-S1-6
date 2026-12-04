"""Check selection and copy history on a disposable HTTPS fixture only.

Run with Playwright Chromium and WebKit installed and the synthetic staff variables
from hosted-editor-motion.py. This writes two private draft versions on loopback.
"""
from argparse import ArgumentParser
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, Page, expect, sync_playwright


def point(item: Locator) -> tuple[float, float]:
    box = item.bounding_box()
    assert box
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def check_photo_selection(page: Page, photo: Locator, first: Locator, last: Locator) -> None:
    """Start on exposed photo space in Select mode, outside the title and buttons."""
    frame = page.frame_locator('iframe[title="Website preview"]')
    photo_box, a, b = photo.bounding_box(), first.bounding_box(), last.bounding_box()
    assert photo_box and a and b
    start = photo_box['x'] + 15, a['y'] + a['height'] / 4
    end = b['x'] + b['width'] + 5, b['y'] + b['height'] * 3 / 4
    original_crop = photo.evaluate('el => getComputedStyle(el).objectPosition')
    page.mouse.click(*start)
    expect(page.get_by_label('Elements', exact=True)).to_have_value('field-image')
    page.mouse.move(*start)
    page.mouse.down()
    page.mouse.move(*end, steps=8)
    expect(frame.locator('.selection-marquee')).to_be_visible()
    page.mouse.up()
    expect(frame.locator('[data-selected-member]')).to_have_count(2)
    for link in (first, last):
        expect(link).to_have_attribute('data-selected-member', 'true')
    assert photo.bounding_box() == photo_box
    expect(photo).to_have_css('object-position', original_crop)
    expect(page.get_by_role('button', name='Undo', exact=True)).to_be_disabled()
    print('PASS click to edit a photo and drag to select both foreground links')


def verify(browser: Browser, base: str, persist: bool) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])

    def button(label: str) -> Locator:
        return page.get_by_role('button', name=label, exact=True)

    button('Log in').click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    frame = page.frame_locator('iframe[title="Website preview"]')
    links = [frame.locator('[data-edit-id="' + name + '-action"]') for name in ('learn-more', 'donate')]
    first, last = links
    clipboard = frame.locator('.cms-copies [data-edit-id]')
    host = page.locator('.editor-preview-host')
    selected = frame.locator('[data-selected-member]')
    expect(first).to_be_visible()
    expect(last).to_be_visible()

    # Use actual screen coordinates. WebKit receives these through the host overlay.
    def marquee(cancel: bool = False) -> None:
        button('Box select').click()
        a, b = first.bounding_box(), last.bounding_box()
        assert a and b
        page.mouse.move(a['x'] - 4, a['y'] - 3)
        page.mouse.down()
        page.mouse.move(b['x'] + b['width'] + 4, b['y'] + b['height'] + 3, steps=8)
        expect(frame.locator('.selection-marquee')).to_be_visible()
        if cancel:
            page.keyboard.press('Escape')
            expect(frame.locator('.selection-marquee')).to_have_count(0)
            page.mouse.up()
            expect(selected).to_have_count(0)
            return
        page.mouse.up()
        expect(selected).to_have_count(2)
        expect(button('Group')).to_be_visible()

    marquee(cancel=True)
    if button('Box select').get_attribute('aria-pressed') == 'true':
        button('Box select').click()
    check_photo_selection(page, frame.locator('.hero-landscape'), first, last)
    button('Section').click()
    marquee()
    page.keyboard.down('Shift')
    page.mouse.click(*point(last))
    expect(selected).to_have_count(0)
    page.mouse.click(*point(last))
    page.keyboard.up('Shift')
    expect(selected).to_have_count(2)
    host.focus()
    page.keyboard.press('Control+g')
    expect(button('Ungroup')).to_be_visible()
    print('PASS box selection, Shift toggle and keyboard grouping')

    def positions() -> list[float]:
        return [link.evaluate("el => el.getBoundingClientRect().left") for link in links]

    original = positions()
    page.keyboard.press('Shift+ArrowRight')
    for old, new in zip(original, positions()):
        assert abs(new - old - 10) < .1, (old, new)
    page.keyboard.press('Control+z')
    assert original == positions()
    x, y = point(first)
    page.keyboard.down('Alt')
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y + 6, steps=5)
    page.mouse.up()
    page.keyboard.up('Alt')
    delta = [after - before for before, after in zip(original, positions())]
    assert delta[0] > 15 and abs(delta[0] - delta[1]) < .1, delta
    button('Undo').click()
    assert original == positions()
    print('PASS keyboard nudge, drag and single-step group Undo')

    panel = page.locator('.motion-inspector')
    panel.locator('summary').click()
    panel.get_by_label('Effect', exact=True).select_option('up')
    button('Play entrance').click()
    expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
    assert selected.evaluate_all("els => els.every(el => el.getAnimations().some(a => a.id === 'editor-enter'))")
    expect(frame.locator('body')).not_to_have_attribute('data-playing-motion', 'true')
    print('PASS group effect replay')

    host.focus()
    page.keyboard.press('Control+c')
    picker = page.get_by_label('Elements', exact=True)
    picker.select_option('hero-wordmark')
    host.focus()
    page.keyboard.press('Control+Shift+v')
    if not panel.evaluate('el => el.open'):
        panel.locator('summary').click()
    effect = panel.get_by_label('Effect', exact=True)
    expect(effect).to_have_value('up')
    button('Undo').click()
    picker.select_option('hero-wordmark')
    if not panel.evaluate('el => el.open'):
        panel.locator('summary').click()
    expect(effect).not_to_have_value('up')
    print('PASS paste motion and undo without copying content')
    host.focus()
    page.keyboard.press('Control+v')
    expect(clipboard).to_have_count(2)
    expect(clipboard.first).to_have_attribute('href', '#/about')
    expect(clipboard.last).to_have_attribute('href', '#/work-with-us')
    expect(frame.locator('.cms-copies [data-selected-member]')).to_have_count(2)
    expect(button('Ungroup')).to_be_visible()
    host.focus()
    page.keyboard.press('Control+d')
    expect(clipboard).to_have_count(4)
    assert len(set(clipboard.evaluate_all("els => els.map(el => el.dataset.editId)"))) == 4
    host.focus()
    page.keyboard.press('Delete')
    expect(clipboard).to_have_count(2)
    button('Undo').click()
    expect(clipboard).to_have_count(4)
    button('Redo').click()
    expect(clipboard).to_have_count(2)
    print('PASS copy, paste, duplicate, fresh identifiers, deletion and recovery')

    if persist:
        button('Save draft').click()
        expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
        page.reload()
        expect(clipboard).to_have_count(2)
        page.mouse.click(*point(first))
        expect(button('Ungroup')).to_be_visible()
        expect(selected).to_have_count(2)
        button('Ungroup').click()
        expect(button('Group')).to_be_visible()
        page.mouse.click(*point(first))
        expect(selected).to_have_count(0)
        button('Undo').click()
        expect(selected).to_have_count(2)
        expect(button('Ungroup')).to_be_visible()
        button('Redo').click()
        expect(selected).to_have_count(0)
        for link in links:
            page.mouse.click(*point(link))
            if not panel.evaluate('el => el.open'):
                panel.locator('summary').click()
            expect(panel.get_by_label('Effect', exact=True)).to_have_value('up')
        text = page.get_by_label('Element text', exact=True)
        text.focus()
        page.keyboard.press('Control+d')
        expect(clipboard).to_have_count(2)
        button('Save draft').click()
        expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
        page.reload()
        expect(first).to_be_visible()
        page.mouse.click(*point(first))
        expect(selected).to_have_count(0)
        print('PASS private save, fresh grouped readback, independent settings and saved ungroup')
    else:
        # Keep WebKit's beforeunload confirmation out of the next browser run.
        for _ in range(8):
            if button('Undo').is_disabled():
                break
            button('Undo').click()
        expect(button('Undo')).to_be_disabled()
    assert not errors, errors
    page.context.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--browser', choices=['chromium', 'webkit'])
    selected = parser.parse_args().browser
    origin = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlsplit(origin)
    if (parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}
            or parsed.username or parsed.password or parsed.path or parsed.query or parsed.fragment):
        raise ValueError('Use a disposable HTTPS fixture on loopback.')
    with sync_playwright() as pw:
        for engine in (pw.webkit, pw.chromium):
            if selected and engine.name != selected:
                continue
            print(engine.name)
            instance = engine.launch()
            try:
                verify(instance, origin, engine.name == 'chromium')
            finally:
                instance.close()
