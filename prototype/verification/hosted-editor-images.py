"""Publish synthetic Home and header edits on a fresh, disposable loopback HTTPS fixture."""
import os
import re
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, Page, expect, sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'public'
HEADER = '[data-site-picture="header-logo"]'
HERO = '[data-section-id="hero"] img[data-edit-id="field-image"]'
PILLAR = 'img[data-edit-id="pillar-education"]'
PHOTO_ALT = 'QA aerial view of Uepi in the Solomon Islands'
PHOTO_CREDIT = 'Yvonne Green / DFAT · CC BY 2.0'


def decoded(image: Locator, source: str) -> None:
    """A matching src alone also passes for a missing or unreadable file."""
    # Deferred photos only receive a src when they approach the viewport.
    image.scroll_into_view_if_needed()
    expect(image).to_have_attribute('src', re.compile(re.escape(source) + '$'))
    expect(image).to_be_visible()
    expect(image).to_have_js_property('complete', True)
    assert image.evaluate('img => img.naturalWidth > 0'), source


def upload(page: Page, kind: str) -> str:
    logo = kind == 'logo'
    file = 'brand/shell-black.png' if logo else 'images/island-coast.webp'
    picker = page.locator('.image-picker[aria-label="Header logo"]' if logo else '.photo-review')
    picker.locator('input[type=file]').set_input_files(ASSETS / file)
    expect(picker.get_by_alt_text('Upload preview')).to_be_visible()
    picker.get_by_label('Image name', exact=True).fill('QA shell' if logo else 'QA Uepi')
    picker.get_by_label('Alt text', exact=True).fill('QA shell logo' if logo else PHOTO_ALT)
    picker.get_by_label('Credit or owner', exact=True).fill('SR&C' if logo else PHOTO_CREDIT)
    if not logo:
        picker.get_by_label('Location', exact=True).fill('Solomon Islands')
    submit = picker.get_by_role('button', name='Upload and use' if logo else 'Send for review', exact=True)
    expect(submit).to_be_disabled()
    picker.get_by_role('checkbox').check()
    with page.expect_response('**/api/v1/pages/images') as reply:
        submit.click()
    assert reply.value.status == 201, reply.value.status
    asset = reply.value.json()
    assert asset['kind'] == kind and re.fullmatch(r'upload-[0-9a-f]{32}', asset['id'])
    return asset['id']


def check(browser: Browser, origin: str) -> None:
    errors = []
    viewport = {'width': 1440, 'height': 900}

    def visitor() -> Page:
        # browser.new_page creates a fresh context with its own cookies and cache.
        tab = browser.new_page(ignore_https_errors=True, viewport=viewport)
        tab.set_default_timeout(8000)
        tab.on('pageerror', lambda error: errors.append(str(error)))
        tab.goto(origin + '/#/', wait_until='networkidle')
        return tab

    staff = browser.new_context(ignore_https_errors=True, viewport=viewport)
    staff.set_default_timeout(8000)
    page = staff.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))

    def button(name: str) -> Locator:
        return page.get_by_role('button', name=name, exact=True)

    page.goto(origin + '/#/login', wait_until='networkidle')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    button('Log in').click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    frame = page.frame_locator('iframe[title="Website preview"]')
    hero = frame.locator(HERO)
    pillar = frame.locator(PILLAR)
    decoded(hero, 'images/group-house.webp')
    editor_url = page.url
    hero.click(position={'x': 20, 'y': 170})
    photo_id = upload(page, 'photo')
    expect(button('Use QA Uepi')).to_have_count(0)
    page.get_by_role('link', name='Image consent', exact=True).first.click()
    page.locator('.pc-card').filter(has_text='QA Uepi').click()
    page.get_by_label('Who can be identified?').select_option('none')
    page.get_by_label('License or owner release reference').fill(PHOTO_CREDIT)
    page.get_by_label('I checked the full photo').check()
    page.get_by_label('I checked everyone').check()
    expect(page.locator('.pc-dialog aside img')).to_have_js_property('complete', True)
    button('Approve photo').click()
    expect(page.locator('.pc-dialog')).to_have_count(0)
    page.goto(editor_url)
    decoded(hero, 'images/group-house.webp')
    hero.click(position={'x': 20, 'y': 170})
    button('Use QA Uepi').click()
    decoded(hero, '/api/v1/pages/images/' + photo_id)
    expect(hero).to_have_attribute('alt', PHOTO_ALT)

    page.locator('.section-outline').get_by_text('Three pillars', exact=True).click()
    elements = page.get_by_label('Elements', exact=True)
    elements.select_option('pillar-education')
    button('Change photo').click()
    button('Use Marovo Lagoon').click()
    decoded(pillar, 'images/palm-island.webp')
    button('Save draft').click()
    expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
    page.reload()
    decoded(hero, '/api/v1/pages/images/' + photo_id)
    decoded(pillar, 'images/palm-island.webp')
    print('PASS uploaded hero and Education card preview, private save and reload')
    page.goto(origin + '/#/login')
    page.get_by_role('link', name='Open website editor', exact=True).click()

    page.get_by_role('link', name='Logos and menu photos', exact=True).click()
    expect(page.get_by_label('Logo or menu photo', exact=True)).to_have_value('header-logo')
    logo_id = upload(page, 'logo')
    decoded(page.locator('.picture-choice img'), '/api/v1/pages/images/' + logo_id)
    button('Save website settings').click()
    expect(page.get_by_role('status').filter(has_text='Website settings saved privately')).to_be_visible()
    page.reload()
    page.goto(origin + '/#/login')
    page.get_by_role('link', name='Open website editor', exact=True).click()
    page.get_by_role('link', name='Logos and menu photos', exact=True).click()
    expect(button('Publish website settings')).to_be_enabled()
    other_tab = staff.new_page()
    other_tab.on('pageerror', lambda error: errors.append(str(error)))
    other_tab.goto(editor_url)
    preview = other_tab.frame_locator('iframe[title="Website preview"]')
    decoded(preview.locator(HEADER + ' img'), '/api/v1/pages/images/' + logo_id)
    decoded(preview.locator(HERO), '/api/v1/pages/images/' + photo_id)
    other_tab.goto(origin + '/#/')
    decoded(other_tab.locator(HERO), 'images/group-house.webp')
    before = visitor()
    expect(before.locator(HEADER + ' .brand-symbol')).to_be_visible()
    decoded(before.locator(HERO), 'images/group-house.webp')
    decoded(before.locator(PILLAR), 'images/education-kids.webp')
    print('PASS saved header and page drafts stay private in a fresh visitor browser')

    button('Publish website settings').click()
    expect(page.get_by_role('status').filter(has_text='Website settings published')).to_be_visible()
    decoded(other_tab.locator(HEADER + ' img'), '/api/v1/public/images/' + logo_id)
    decoded(other_tab.locator(HERO), 'images/group-house.webp')
    page.goto(editor_url)
    button('Publish').click()
    expect(page.locator('.editor-notice')).to_contain_text('Published to the website')
    decoded(other_tab.locator(HERO), '/api/v1/public/images/' + photo_id)
    print('PASS open website tab updates on each publication without reloading')
    published = visitor()
    for width in [1440, 390]:
        published.set_viewport_size({'width': width, 'height': 900})
        decoded(published.locator(HEADER + ' img'), '/api/v1/public/images/' + logo_id)
        decoded(published.locator(HERO), '/api/v1/public/images/' + photo_id)
        expect(published.locator(HERO)).to_have_attribute('alt', PHOTO_ALT)
        expect(published.locator('.hero-bottom')).to_contain_text(PHOTO_CREDIT)
        decoded(published.locator(PILLAR), 'images/palm-island.webp')
        expect(published.locator('.pillar-section')).to_contain_text('Xplore Dive')
    # The PNG mark must retain both the shell and its transparent background.
    assert published.locator(HEADER + ' img').evaluate("""img => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 64
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, 64, 64)
      const pixels = ctx.getImageData(0, 0, 64, 64).data
      const alpha = pixels.filter((_, i) => i % 4 === 3)
      return alpha.includes(0) && alpha.includes(255)
    }"""), 'Expected a visible shell with a transparent background'
    print('PASS fresh visitors decode the published header, hero and card at desktop and phone widths')

    page.locator('.section-outline').get_by_text('Three pillars', exact=True).click()
    elements.select_option('pillar-education')
    button('Change photo').click()
    button('Restore original').click()
    decoded(pillar, 'images/education-kids.webp')
    page.locator('.section-outline').get_by_text('Welcome hero', exact=True).click()
    elements.select_option('field-image')
    button('Use Uepi aerial').click()
    button('Save & publish').click()
    expect(page.locator('.editor-notice')).to_contain_text('Published to the website')
    # Clicking the actual mark exercises the scaled canvas surface in WebKit.
    mark = frame.locator(HEADER + ' img')
    mark.scroll_into_view_if_needed()
    box = mark.bounding_box()
    assert box
    page.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    expect(page.get_by_label('Logo or menu photo', exact=True)).to_have_value('header-logo')
    button('Restore original').click()
    button('Save & publish').click()
    expect(page.get_by_role('status').filter(has_text='Website settings published')).to_be_visible()
    restored = visitor()
    expect(restored.locator(HEADER + ' .brand-symbol')).to_be_visible()
    expect(restored.locator(HEADER + ' img')).to_have_count(0)
    decoded(restored.locator(HERO), 'images/island-coast.webp')
    decoded(restored.locator(PILLAR), 'images/education-kids.webp')
    assert not errors, errors
    print('PASS replaced upload, restored card and header, and verified a new signed-out visit')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--browser', choices=['chromium', 'webkit'], default='chromium')
    engine = parser.parse_args().browser
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlsplit(base)
    if (parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}
            or parsed.username or parsed.password or parsed.path or parsed.query or parsed.fragment):
        raise ValueError('Use a disposable loopback HTTPS origin. This check publishes synthetic edits.')
    with sync_playwright() as pw:
        instance = pw[engine].launch()
        try:
            check(instance, base)
        finally:
            instance.close()
