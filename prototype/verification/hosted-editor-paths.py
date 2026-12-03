"""Verify persisted motion paths on a disposable HTTPS build. Publishes synthetic Home."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, expect, sync_playwright


def check(browser: Browser, origin: str) -> None:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def button(label: str):
        return page.get_by_role('button', name=label, exact=True)

    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    button('Log in').click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    frame = page.frame_locator('iframe[title="Website preview"]')
    panel = page.locator('.motion-inspector')
    trigger = panel.get_by_label('Movement trigger', exact=True)

    for layer, offset in [('video', '106'), ('text', '56')]:
        button('Our purpose').click()
        button('Animate ' + layer).click()
        expect(trigger).to_have_value('scroll')
        expect(panel.get_by_label('Start X', exact=True)).to_have_value(offset)
    # The text and video use different offsets and only the video fades in.
    video = frame.locator('[data-edit-id="mission-video"]')
    for multiple in [False, True]:
        if multiple:
            video.click(modifiers=['Shift'])
            expect(button('Group')).to_be_visible()
        panel.get_by_label('Path progress').fill('50')
        expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
        for layer, fraction in [('copy', .28), ('video', .53)]:
            target = frame.locator(f'[data-edit-id="mission-{layer}"]')
            ratio = target.evaluate("""el => new DOMMatrix(
                el.ownerDocument.defaultView.getComputedStyle(el).transform
            ).m41 / el.offsetWidth""")
            assert abs(ratio - fraction) < .01, (layer, ratio)
        button('Stop').click()
    print('PASS single and multi-selection previews preserve individual Mission paths')
    page.locator('.section-outline').get_by_text('Welcome hero', exact=True).click()

    def select(element: str) -> None:
        frame.locator(f'[data-edit-id="{element}"]').click()
        if not panel.evaluate('el => el.open'):
            panel.locator('summary').click()
        button('Path').click()

    def number(label: str, n: int) -> None:
        field = panel.get_by_label(label, exact=True)
        field.fill(str(n))
        field.press('Enter')
        expect(field).to_have_value(str(n))

    select('hero-wordmark')
    trigger.select_option('load')
    number('Start X', -160)
    number('Start Y', 0)
    number('End X', 20)
    number('Duration (ms)', 1200)
    number('Delay (ms)', 100)
    button('Edit points on canvas').click()
    pin = button('Move path start')
    box = pin.bounding_box()
    assert box
    x = box['x'] + box['width'] / 2
    y = box['y'] + box['height'] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 35, y, steps=8)
    page.mouse.up()
    start = panel.get_by_label('Start X', exact=True)
    moved = int(start.input_value())
    assert -160 < moved < 0
    pin.press('ArrowRight')
    expect(start).to_have_value(str(moved + 1))
    button('Done').click()
    button('Undo').click()
    expect(start).to_have_value(str(moved))
    button('Undo').click()
    expect(start).to_have_value('-160')
    print('PASS dragging and keyboard nudging each produce one Undo step')

    scrub = panel.get_by_label('Path progress')
    scrub.fill('50')
    expect(frame.locator('body')).to_have_attribute('data-playing-motion', 'true')
    title = frame.locator('[data-edit-id="hero-wordmark"]')
    offset = title.evaluate("""el => new DOMMatrix(el.ownerDocument.defaultView.getComputedStyle(el).transform).m41""")
    assert abs(offset + 70) < 1, offset
    button('Stop').click()
    expect(frame.locator('body')).not_to_have_attribute('data-playing-motion', 'true')
    print('PASS linear midpoint and manual preview cleanup')

    # Manual replay bypasses viewport measurement. Publish two preset-only
    # members so automatic playback must measure their shared resting bounds.
    select('learn-more-action')
    frame.locator('[data-edit-id="donate-action"]').click(modifiers=['Shift'])
    button('Group').click()
    if not panel.evaluate('el => el.open'):
        panel.locator('summary').click()
    button('Entrance').click()
    panel.get_by_label('Effect', exact=True).select_option('up')
    number('Duration (ms)', 1200)

    select('intro-kicker')
    trigger.select_option('threshold')
    number('Start line (%)', 42)
    number('Duration (ms)', 1400)
    select('pillars-heading')
    trigger.select_option('enter')
    number('Duration (ms)', 1400)
    select('intro-kicker')
    page.get_by_label('Elements', exact=True).select_option('mission-copy')
    panel.locator('summary').click()
    expect(trigger).to_have_value('scroll')
    number('Start line (%)', 78)
    number('End line (%)', 38)
    button('Remove').click()
    expect(trigger).to_have_value('')
    button('Restore Mission path').click()
    expect(trigger).to_have_value('scroll')
    button('Undo').click()
    expect(trigger).to_have_value('')
    button('Undo').click()
    expect(panel.get_by_label('Start line (%)')).to_have_value('78')
    button('Save draft').click()
    expect(page.locator('.editor-notice')).to_contain_text('Draft saved privately')
    page.reload()
    select('hero-wordmark')
    expect(trigger).to_have_value('load')
    expect(start).to_have_value('-160')
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 800})
    visitor.on('pageerror', lambda error: errors.append(str(error)))
    visitor.goto(origin + '/#/')
    mast = visitor.locator('[data-edit-id="hero-wordmark"]')
    expect(mast).to_be_visible()
    assert not mast.evaluate("el => el.getAnimations().some(a => a.id === 'editor-path')")
    print('PASS private reload, independent visitor, removal and template restoration')

    for section, photo in [('Welcome hero', 'Uepi aerial'), ('The people we serve', 'Nggatokae shoreline')]:
        page.locator('.editor-review').get_by_role('button', name=section, exact=True).click()
        button('Use ' + photo).click()
    button('Save draft').click()
    button('Publish').click()
    expect(page.locator('.editor-notice')).to_contain_text('Published to the website')
    visitor.reload()
    visitor.set_default_timeout(4000)

    def running(id_: str, active: bool) -> None:
        visitor.wait_for_function("""([id,active]) => {
          const el = document.querySelector('[data-edit-id="' + id + '"]')
          const animation = el?.getAnimations().find(a => a.id === 'editor-path')
          return animation?.playState === (active ? 'running' : 'paused')
        }""", arg=[id_, active])

    running('hero-wordmark', True)
    visitor.wait_for_function('''() => ['learn-more-action', 'donate-action'].every(id =>
      document.querySelector('[data-edit-id="' + id + '"]')?.getAnimations()
        .some(a => a.id === 'editor-enter' && a.playState === 'running')
    )''')
    print('PASS automatic published entrance on both grouped links')
    running('intro-kicker', False)
    running('pillars-heading', False)
    # Scroll to the actual heading's resting location rather than its animated position.
    visitor.locator('.mission-pair').evaluate("""el => window.scrollTo({
      top: scrollY + el.getBoundingClientRect().top + el.offsetHeight/2 - innerHeight*.58, behavior:'instant'
    })""")
    visitor.wait_for_function("""() => {
      const a = document.querySelector('.mission-copy').getAnimations().find(a => a.id === 'editor-path')
      return a && Math.abs(a.currentTime / a.effect.getTiming().duration - .5) < .01
    }""")
    running('intro-kicker', True)
    running('pillars-heading', False)
    visitor.locator('.pillar-section').evaluate("el => el.scrollIntoView({behavior:'instant'})")
    running('pillars-heading', True)
    visitor.emulate_media(reduced_motion='reduce')
    visitor.wait_for_function("!document.getAnimations().some(a => a.id === 'editor-path')")
    assert not errors, errors
    print('PASS published load, threshold, first appearance, custom scroll lines and reduced motion')
    visitor.close()
    page.close()


if __name__ == '__main__':
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    parsed = urlsplit(base)
    if parsed.scheme != 'https' or parsed.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback database. This check publishes synthetic Home.')
    with sync_playwright() as pw:
        instance = pw.chromium.launch()
        try:
            check(instance, base)
        finally:
            instance.close()
