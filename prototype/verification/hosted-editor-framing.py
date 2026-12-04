"""Run against a fresh loopback HTTPS editor fixture. Publishes synthetic Home edits locally."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, Page, expect, sync_playwright

PHOTO = '[data-section-id="hero"] img[data-edit-id="field-image"]'


def open_editor(page: Page, origin: str) -> Locator:
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete=current-password]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    return page.frame_locator('iframe[title="Website preview"]').locator(PHOTO)


def desktop(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(5500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    image = open_editor(page, origin)
    picker = page.locator('.focal-picker')
    x = page.get_by_label('Focal X (%)', exact=True)
    y = page.get_by_label('Focal Y (%)', exact=True)

    def button(name: str) -> Locator:
        return page.get_by_role('button', name=name, exact=True)

    def frame(position: str) -> None:
        expect(image).to_have_css('object-position', position)
        a, b = position.replace('%', '').split()
        expect(x).to_have_value(a)
        expect(y).to_have_value(b)

    image.click(position={'x': 20, 'y': 170})
    frame('50% 48%')
    expect(picker).to_be_visible()
    box = picker.bounding_box()
    assert box
    page.mouse.move(box['x'] + 15, box['y'] + 15)
    page.mouse.down()
    page.mouse.move(box['x'] + box['width'] * .8, box['y'] + box['height'] * .2, steps=8)
    page.mouse.up()
    assert abs(float(x.input_value()) - 80) < 1 and abs(float(y.input_value()) - 20) < 1
    button('Undo').click()
    frame('50% 48%')
    expect(page.locator('.editor-save-state')).to_contain_text('Original version')
    picker.press('Enter')
    picker.press('Shift+ArrowUp')
    frame('50% 40%')
    x.fill('28.5')
    x.press('Enter')
    frame('28.5% 40%')
    button('Tablet').click()
    frame('28.5% 40%')
    expect(page.locator('.focal-source')).to_contain_text('From desktop')
    y.fill('55')
    y.press('Tab')
    button('Mobile').click()
    frame('28.5% 55%')
    expect(page.locator('.focal-source')).to_contain_text('From tablet')
    x.fill('88')
    x.press('Tab')
    button('Desktop').click()
    y.fill('20')
    y.press('Tab')
    frame('28.5% 20%')
    button('Mobile').click()
    frame('88% 55%')
    button('Use tablet').click()
    frame('28.5% 55%')
    button('Undo').click()
    frame('88% 55%')
    expect(page.locator('.photo-review')).to_contain_text('resets framing for all sizes')
    button('Use Uepi aerial').click()
    expect(image).to_have_attribute('data-photo-key', 'island-coast')
    frame('50% 48%')
    expect(page.locator('.photo-review')).to_contain_text('Uepi aerial')
    expect(page.locator('.photo-review')).not_to_contain_text('resets framing')
    button('Undo').click()
    expect(image).to_have_attribute('data-photo-key', 'group-house')
    frame('88% 55%')
    button('Desktop').click()
    frame('28.5% 20%')
    button('Reset framing').click()
    frame('50% 48%')
    button('Undo').click()
    frame('28.5% 20%')
    y.fill('31')
    with page.expect_response('**/api/v1/pages/home/draft') as reply:
        y.press('Control+s')
    assert reply.value.ok
    expect(button('Review & publish')).to_be_enabled()
    expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
    page.reload()
    image.click(position={'x': 20, 'y': 170})
    frame('28.5% 31%')
    button('Tablet').click()
    frame('28.5% 55%')
    button('Mobile').click()
    frame('88% 55%')
    button('Desktop').click()
    page.get_by_label('Page', exact=True).select_option('contact')
    expect(page.locator('.inspector-heading h2')).to_have_text('Contact')
    expect(picker).to_have_count(0)
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 900})
    visitor.goto(origin + '/#/')
    expect(visitor.locator(PHOTO)).to_have_css('object-position', '50% 48%')
    visitor.close()
    assert not errors, errors
    page.close()
    print('PASS drag, keyboard, responsive inheritance, replacement, undo, reset, private reload and visitor isolation')


def touch(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 390, 'height': 844},
                            is_mobile=True, has_touch=True)
    image = open_editor(page, origin)
    image.tap(position={'x': 20, 'y': 170})
    expect(page.locator('.visual-editor')).to_have_attribute('data-panel', 'canvas')
    page.get_by_role('button', name='Edit', exact=True).tap()
    expect(page.locator('.inspector-heading h2')).to_be_focused()
    picker = page.locator('.focal-picker')
    expect(picker).to_be_visible()
    box = picker.bounding_box()
    assert box
    session = page.context.new_cdp_session(page)
    for i in range(9):
        session.send('Input.dispatchTouchEvent', {
            'type': 'touchMove' if i else 'touchStart',
            'touchPoints': [{'x': box['x'] + 75, 'y': box['y'] + 160 - i * 14}],
        })
    session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    session.detach()
    page.wait_for_function("() => document.querySelector('.editor-inspector').scrollTop > 30")
    expect(image).to_have_css('object-position', '88% 55%')
    expect(page.locator('.editor-save-state .dirty-dot')).to_have_count(0)
    picker.tap(position={'x': box['width'] * .2, 'y': box['height'] * .7})
    assert abs(float(page.get_by_label('Focal X (%)', exact=True).input_value()) - 20) < 1
    page.get_by_role('button', name='Undo', exact=True).click()
    expect(image).to_have_css('object-position', '88% 55%')
    expect(page.locator('.editor-save-state .dirty-dot')).to_have_count(0)
    page.close()
    print('PASS touch scroll without changing focus, tap and undo')


def publish_reviewed(browser: Browser, origin: str) -> None:
    """After reviewing replacement photos, verify framing on the independent visitor renderer."""
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    image = open_editor(page, origin)
    for section, photo in [('Welcome hero', 'Uepi aerial'), ('The people we serve', 'Nggatokae shoreline')]:
        page.locator('.editor-review').get_by_role('button', name=section, exact=True).click()
        page.get_by_role('button', name='Use ' + photo, exact=True).click()
    page.locator('.section-outline').get_by_text('Welcome hero', exact=True).click()
    page.get_by_label('Elements', exact=True).select_option('field-image')
    expect(image).to_have_css('object-position', '50% 48%')
    for screen, axis, value in [('Desktop', 'Y', '77'), ('Mobile', 'X', '26')]:
        page.get_by_role('button', name=screen, exact=True).click()
        field = page.get_by_label(f'Focal {axis} (%)', exact=True)
        field.fill(value)
        field.press('Enter')
    page.get_by_role('button', name='Save draft', exact=True).click()
    page.get_by_role('button', name='Publish', exact=True).click()
    expect(page.locator('.editor-notice')).to_contain_text('Published to the website')
    page.close()
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 900})
    visitor.goto(origin + '/#/')
    expect(visitor.locator(PHOTO)).to_have_css('object-position', '50% 77%')
    visitor.set_viewport_size({'width': 390, 'height': 844})
    expect(visitor.locator(PHOTO)).to_have_css('object-position', '26% 77%')
    expect(visitor.locator(PHOTO)).to_have_attribute('alt', 'Aerial view of Uepi in the Solomon Islands')
    expect(visitor.locator('.hero-bottom')).to_contain_text('Yvonne Green / DFAT')
    visitor.close()
    print('PASS approved visitor framing at two widths, original credit and alt text')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlsplit(url).scheme != 'https' or urlsplit(url).hostname not in {'127.0.0.1', 'localhost', '::1'}:
        raise ValueError('Use a disposable loopback database.')
    with sync_playwright() as playwright:
        instance = playwright.chromium.launch()
        desktop(instance, url)
        touch(instance, url)
        publish_reviewed(instance, url)
        instance.close()
