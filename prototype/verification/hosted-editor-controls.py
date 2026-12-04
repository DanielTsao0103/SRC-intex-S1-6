"""Exercise the editor against a disposable HTTPS fixture and a fresh, signed-out visitor."""
import os
from pathlib import Path
from runpy import run_path
from urllib.parse import urlsplit

from playwright.sync_api import Browser, expect, sync_playwright

gestures = run_path(str(Path(__file__).with_name('hosted-editor-gestures.py')))
center, drag = gestures['center'], gestures['drag']


def verify(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 920})
    page.set_default_timeout(6500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    frame = page.frame_locator('iframe[title="Website preview"]')
    editor = page.locator('.editor-inspector')
    label = editor.get_by_label('Element text', exact=True)
    link = editor.get_by_label('Link destination', exact=False)
    login = frame.locator('.bar-login')
    bar = frame.locator('.bar-left')
    expect(login).to_be_visible()
    page.wait_for_load_state('networkidle')
    drag(page, login, 80, 5)
    expect(bar).to_have_css('flex-direction', 'row-reverse')
    drag(page, login, 2, 245)
    expect(bar).to_have_css('flex-direction', 'column-reverse')
    assert login.evaluate("""node => node.getBoundingClientRect().bottom <=
        node.closest('header').getBoundingClientRect().bottom + 1""")
    drag(page, login, -45, 1)
    expect(bar).to_have_css('flex-direction', 'row')
    label.fill('Staff login')
    expect(login).to_have_text('Staff login')
    print('PASS header drag, containment and label')

    def jump(name: str) -> None:
        page.locator('.section-outline').get_by_text(name, exact=True).click()

    def tap(selector: str) -> None:
        page.mouse.click(*center(frame.locator(selector)))

    jump('Three pillars')
    for slug, file in [('education', 'education-kids'), ('basic-needs', 'water-tank-workers'), ('job-creation', 'field-officers')]:
        photo = f'[data-edit-id="pillar-{slug}"]'
        tap(photo)
        expect(editor.locator('.focal-picker img')).to_have_attribute('src', f'./images/{file}.webp')
        expect(editor.locator('.picture-choice img')).to_have_attribute('src', f'./images/{file}.webp')
        expect(editor.locator('input[type=file]')).not_to_be_visible()
        editor.get_by_label('Photo zoom').fill('135')
        y = editor.get_by_label('Focal Y (%)')
        y.fill('82')
        y.press('Enter')
        expect(frame.locator(photo)).to_have_css('object-position', '50% 82%')
    print('PASS three original crops without uploading')
    jump('Questions and answers')
    rows = frame.locator('.faq-list details')
    expect(rows).to_have_count(4)
    for index in range(4):
        page.mouse.click(*center(rows.nth(index).locator('summary')))
        expect(label).to_have_value(rows.nth(index).locator('summary span').first.inner_text())
        expect(frame.locator('.faq-list details[open]')).to_have_count(0)
    page.mouse.click(*center(rows.first))
    label.fill('What does SR&C do?')
    editor.get_by_label('Answer text').fill('A private test answer.')
    for index in range(1, 4):
        page.keyboard.down('Shift')
        page.mouse.click(*center(rows.nth(index)))
        page.keyboard.up('Shift')
    expect(editor.locator('.selection-identity')).to_contain_text('4 selected')
    before = rows.evaluate_all('nodes => nodes.map(n => n.getBoundingClientRect().left)')
    drag(page, rows.first, -22, 0)
    after = rows.evaluate_all('nodes => nodes.map(n => n.getBoundingClientRect().left)')
    assert all(b - a > 10 for a, b in zip(after, before)), (before, after)
    expect(frame.locator('.faq-list details[open]')).to_have_count(0)
    print('PASS closed FAQ inspection and moving four full rows together')
    jump('Social channels')
    tap('[data-edit-id="social-heading"]')
    label.fill('Stay connected')
    tap('[data-edit-id="social-instagram-action"]')
    label.fill('See updates')
    link.fill('#/about')
    expect(frame.locator('dialog[open]')).to_have_count(0)
    expect(page.locator('.editor-review')).to_have_count(0)
    page.get_by_role('button', name='Save & publish', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Live page verified')
    page.reload()
    expect(login).to_have_text('Staff login')
    expect(bar).to_have_css('flex-direction', 'row')
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 920})
    visitor.goto(origin + '/#/')
    visitor.reload()
    expect(visitor.locator('.bar-left')).to_have_css('flex-direction', 'row')
    expect(visitor.locator('.bar-login')).to_have_text('Staff login')
    for width in [1280, 768, 390, 320]:
        visitor.set_viewport_size({'width': width, 'height': 920})
        assert visitor.locator('.site-bar').evaluate("""node => {
          const boxes = ['.bar-login','.bar-cta','.bar-logo','.menu-toggle'].map(s => node.querySelector(s).getBoundingClientRect());
          return boxes.every((box, i) => box.left >= 0 && box.right <= innerWidth &&
            (i === 0 || boxes[i-1].right <= box.left + 1));
        }"""), width
    photo = visitor.locator('[data-edit-id="pillar-basic-needs"]')
    photo.scroll_into_view_if_needed()
    expect(photo).to_have_css('object-position', '50% 82%')
    expect(photo).to_have_css('scale', '1.35')
    expect(photo).to_have_attribute('data-photo-key', 'water-tank-workers')
    expect(visitor.locator('.hero-landscape')).to_have_attribute('data-photo-key', 'group-house')
    expect(visitor.locator('.island-feature img')).to_have_attribute('data-photo-key', 'education-kids')
    visitor.get_by_text('What does SR&C do?', exact=True).click()
    expect(visitor.get_by_text('A private test answer.')).to_be_visible()
    expect(visitor.get_by_text('Stay connected')).to_be_visible()
    expect(visitor.locator('.social-platform', has_text='See updates')).to_have_attribute('href', '#/about')
    print('PASS editor reload and signed-out published labels, links, FAQ, headers and original crops')
    # The password-only fixture restores staff state through its login route.
    page.goto(origin + '/#/login')
    page.get_by_role('link', name='Open website editor', exact=True).click()
    page.get_by_role('button', name='Edit header').click()
    editor.get_by_text('Move to another page').click()
    editor.get_by_label('Destination page').select_option('about')
    editor.get_by_role('button', name='Move button').click()
    expect(login).to_have_count(0)
    page.get_by_label('Page', exact=True).select_option('about')
    expect(frame.locator('.cms-copies a', has_text='Staff login')).to_have_attribute('href', '#/login')
    visitor.reload()
    expect(visitor.locator('.bar-login')).to_have_text('Staff login')
    assert not errors, errors
    print('PASS explicit cross-page move stays private')
    page.get_by_role('button', name='Save & publish', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Live page verified')
    visitor.goto(origin + '/#/about')
    expect(visitor.locator('.cms-copies a', has_text='Staff login')).to_have_attribute('href', '#/login')
    page.get_by_label('Page', exact=True).select_option('home')
    expect(login).to_have_count(0)
    page.get_by_role('button', name='Save & publish', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Live page verified')
    visitor.goto(origin + '/#/')
    visitor.reload()
    expect(visitor.locator('.bar-cta')).to_be_visible()
    expect(visitor.locator('.bar-login')).to_have_count(0)
    assert not errors, errors
    print('PASS independently publishing the destination then the source')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    address = urlsplit(url)
    if address.scheme != 'https' or address.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable HTTPS fixture on loopback.')
    with sync_playwright() as pw:
        instance = pw.chromium.launch()
        try:
            verify(instance, url)
        finally:
            instance.close()
