"""Exercise a hosted build using a disposable local database. Publishes synthetic Home only."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Locator, Page, expect, sync_playwright


def button(page: Page, name: str) -> Locator:
    return page.get_by_role('button', name=name, exact=True)


def number(panel: Locator, label: str, value: int) -> None:
    field = panel.get_by_label(label, exact=True)
    field.fill(str(value))
    field.press('Enter')
    expect(field).to_have_value(str(value))


def check(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    button(page, 'Log in').click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    frame = page.frame_locator('iframe[title="Website preview"]')
    title = frame.locator('[data-edit-id="hero-wordmark"]')
    panel = page.locator('.motion-inspector')
    effect = panel.get_by_role('combobox', name='Effect', exact=True)
    save = button(page, 'Save draft')
    undo = button(page, 'Undo')
    enter = button(page, 'Entrance')
    exit_tab = button(page, 'Exit')

    def select_title(mobile: bool = False) -> None:
        title.click()
        if mobile:
            expect(page.locator('.visual-editor')).to_have_attribute('data-panel', 'canvas')
            button(page, 'Edit').click()
            expect(page.locator('.inspector-heading h2')).to_be_focused()
        if not panel.evaluate('(el) => el.open'):
            panel.locator('summary').click()

    elements = page.get_by_label('Elements', exact=True)
    select_title()
    for item in ('field-title', 'field-body'):
        elements.select_option(item)
        expect(page.get_by_label('Element text', exact=True)).to_be_editable()
        expect(panel).to_have_count(0)
    print('PASS screen-reader copy stays editable without unusable animation controls')

    # A 100 ms effect must not run behind a transparent template wrapper.
    elements.select_option('donate-action')
    panel.locator('summary').click()
    effect.select_option('down')
    number(panel, 'Duration (ms)', 100)
    frame.locator('[data-edit-id="intro-kicker"]').click()
    panel.locator('summary').click()
    effect.select_option('fade')
    number(panel, 'Duration (ms)', 100)
    select_title()
    expect(effect).to_have_value('')
    effect.select_option('up')
    number(panel, 'Duration (ms)', 800)
    number(panel, 'Delay (ms)', 100)
    number(panel, 'Distance (px)', 48)
    exit_tab.click()
    effect.select_option('right')
    number(panel, 'Duration (ms)', 600)
    number(panel, 'Distance (px)', 36)
    button(page, 'Remove').click()
    expect(effect).to_have_value('')
    undo.click()
    expect(effect).to_have_value('right')
    button(page, 'Redo').click()
    expect(effect).to_have_value('')
    undo.click()
    expect(effect).to_have_value('right')
    print('PASS independent entrance and exit controls, removal and undo/redo')

    # Pause at a known frame. Real pixels must move without replacing the template shadow.
    def replay(phase: str, coordinate: str, distance: int) -> None:
        button(page, 'Play ' + phase).click()
        expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
        sample = title.evaluate("""(el, phase) => {
          const a = el.getAnimations().find(animation => animation.id === phase)
          a.pause()
          a.currentTime = phase === 'editor-enter' ? 0 : a.effect.getTiming().duration - 1
          const css = el.ownerDocument.defaultView.getComputedStyle(el)
          const matrix = new DOMMatrix(css.transform)
          return { x: matrix.m41, y: matrix.m42, shadow: css.filter.includes('drop-shadow') }
        }""", 'editor-enter' if phase == 'entrance' else 'editor-exit')
        assert sample['shadow'] and abs(sample[coordinate] - distance) < 1, sample
        title.evaluate("(el) => el.getAnimations().find(a => a.id.startsWith('editor-')).finish()")
        expect(frame.locator('body')).not_to_have_attribute('data-playing-motion', 'true')

    replay('exit', 'x', 36)
    enter.click()
    replay('entrance', 'y', 48)
    print('PASS measured movement, exit cleanup and preserved drop shadow')
    if os.getenv('EDITOR_SHOTS'):
        page.screenshot(path=Path(os.environ['EDITOR_SHOTS']) / 'motion-desktop.png')
    save.click()
    expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
    expect(save).to_be_disabled()
    button(page, 'Play entrance').click()
    expect(save).to_be_disabled()
    page.reload()
    select_title()
    expect(effect).to_have_value('up')
    expect(panel.get_by_label('Duration (ms)')).to_have_value('800')
    exit_tab.click()
    expect(effect).to_have_value('right')
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 800})
    visitor.on('pageerror', lambda e: errors.append(str(e)))
    visitor.goto(origin + '/#/')
    public = visitor.locator('[data-edit-id="hero-wordmark"]')
    expect(public).to_be_visible()
    expect(public).not_to_have_attribute('data-custom-entrance', 'true')
    print('PASS private save, refresh and unmodified visitor view')

    for section, photo in [('Welcome hero', 'Uepi aerial'), ('The people we serve', 'Nggatokae shoreline')]:
        page.locator('.editor-review').get_by_role('button', name=section, exact=True).click()
        button(page, 'Use ' + photo).click()
    save.click()
    button(page, 'Publish').click()
    expect(page.locator('.editor-notice')).to_contain_text('Published to the website')
    visitor.reload()
    expect(public).to_have_attribute('data-custom-entrance', 'true')
    visitor.wait_for_function("document.getAnimations().some(a => a.id === 'editor-enter')")
    visitor.wait_for_function("!document.getAnimations().some(a => a.id === 'editor-enter')")
    public.evaluate("(el) => window.scrollTo({top: el.offsetHeight + el.getBoundingClientRect().top - 30, behavior:'instant'})")
    visitor.wait_for_function("document.getAnimations().some(a => a.id === 'editor-exit')", timeout=3000)
    visitor.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    visitor.wait_for_function("!document.getAnimations().some(a => a.id === 'editor-exit')")
    expect(visitor.locator('.hero-description')).to_have_css('animation-name', 'none')
    expect(visitor.locator('.intro-section .mission-copy > .reveal')).to_have_css('transition-property', 'none')
    neighbor = visitor.locator('.hero-description [data-edit-id="learn-more-action"]')
    expect(neighbor).to_have_css('animation-name', 'arrive')
    # Its 100 ms delay plus 900 ms arrival can outlast the custom title.
    neighbor.evaluate("el => Promise.all(el.getAnimations().filter(a => a.animationName === 'arrive').map(a => a.finished))")
    neighbor.focus()
    expect(neighbor).to_have_css('opacity', '1')
    visitor.locator('[data-edit-id="donate-action"]').focus()
    assert not neighbor.evaluate("el => el.getAnimations().some(a => a.animationName === 'arrive')")
    print('PASS short entrances are visible without overriding the neighboring link')
    visitor.emulate_media(reduced_motion='reduce')
    visitor.reload()
    expect(public).to_have_attribute('data-custom-entrance', 'true')
    assert not visitor.evaluate("document.getAnimations().some(a => a.id.startsWith('editor-'))")
    print('PASS published entrance, scroll departure, reversal and reduced motion')
    page.set_viewport_size({'width': 390, 'height': 844})
    button(page, 'canvas').click()
    select_title(mobile=True)
    enter.click()
    expect(effect).to_have_value('up')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if os.getenv('EDITOR_SHOTS'):
        page.screenshot(path=Path(os.environ['EDITOR_SHOTS']) / 'motion-phone.png')
    button(page, 'Play entrance').click()
    expect(page.locator('.visual-editor')).to_have_attribute('data-panel', 'canvas')
    expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
    expect(frame.locator('body')).not_to_have_attribute('data-playing-motion', 'true')
    assert not errors, errors
    print('PASS touch-size inspector and preview in canvas')
    page.close()
    visitor.close()


if __name__ == '__main__':
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlsplit(base)
    if parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback database. This test publishes local Home.')
    with sync_playwright() as pw:
        instance = pw.chromium.launch()
        try:
            check(instance, base)
        finally:
            instance.close()
