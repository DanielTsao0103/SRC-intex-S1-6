"""Verify editable pages with the hosted build and a new, disposable loopback database.

Use the same synthetic staff fixture as hosted-editor-browser.py. This test
publishes local Home. Run Chromium against a fresh database. For WebKit see hosted-editor-gestures.py.
"""
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Page, expect, sync_playwright


def open_editor(page: Page, origin: str) -> None:
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).click()
    page.get_by_role('link', name='Open website editor', exact=True).click()
    expect(page.locator('.visual-editor')).to_be_visible()


def check(browser: Browser, origin: str) -> None:
    """Follow the visible title through direct editing, private draft, review and release."""
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 1440, 'height': 900})
    page.set_default_timeout(6500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_editor(page, origin)
    frame = page.frame_locator('iframe[title="Website preview"]')
    mast = frame.locator('[data-edit-id="hero-wordmark"]')
    original = 'Solomon Rise and Care'
    replacement = 'Local studio check'
    save = page.get_by_role('button', name='Save draft', exact=True)
    publish = page.get_by_role('button', name='Publish', exact=True)
    notice = page.locator('.editor-notice')
    text = page.get_by_label('Element text', exact=True)
    undo = page.get_by_role('button', name='Undo', exact=True)
    redo = page.get_by_role('button', name='Redo', exact=True)
    expect(mast).to_have_text(original)
    expect(publish).to_be_disabled()
    expect(page.get_by_label('Visible title', exact=True)).to_have_value(original)
    mast.click()
    mast.click()
    page.locator('summary').filter(has_text='Canvas settings').click()
    dimension = page.get_by_label('Preview width', exact=True)
    for width in [1150, 390, 320, 590, 1280]:
        dimension.fill(str(width))
        dimension.press('Enter')
        expect(page.locator('iframe[title="Website preview"]')).to_have_css('width', f'{width}px')
        for key, prop in [('width', 'offsetWidth'), ('height', 'offsetHeight')]:
            actual = mast.evaluate('(el, prop) => el[prop]', prop)
            expect(page.get_by_label('Element ' + key, exact=True)).to_have_value(str(actual))
    page.locator('summary').filter(has_text='Canvas settings').click()
    expect(text).to_have_value(original)
    mast.dblclick()
    dialog = frame.get_by_role('dialog', name='Edit selected text')
    draft = dialog.locator('textarea')
    expect(draft).to_be_focused()
    draft.fill('Cancel this change')
    draft.press('Shift+Tab')
    expect(dialog.get_by_role('button', name='Apply')).to_be_focused()
    page.keyboard.press('Tab')
    expect(draft).to_be_focused()
    page.keyboard.press('Escape')
    expect(dialog).to_have_count(0)
    expect(mast).to_have_text(original)
    mast.dblclick()
    draft.fill('First line\nSecond line')
    dialog.get_by_role('button', name='Apply').click()
    expect(mast).to_have_css('white-space', 'pre-line')
    expect(text).to_have_value('First line\nSecond line')
    undo.click()
    mast.dblclick()
    draft.fill(replacement)
    dialog.get_by_role('button', name='Apply').click()
    expect(mast).to_have_text(replacement)
    undo.click()
    expect(mast).to_have_text(original)
    expect(text).to_have_value(original)
    redo.click()
    expect(text).to_have_value(replacement)
    print('PASS repeated selection, double click, keyboard focus, cancel and one-step undo/redo')

    mast.dblclick()
    draft.fill('An unconfirmed change')
    cancel = dialog.get_by_role('button', name='Cancel')
    cancel.focus()
    cancel.press('Control+z')
    cancel.press('Enter')
    expect(mast).to_have_text(replacement)

    # Both keyboard and native spin buttons must start from the rendered title size.
    size = page.get_by_label('Element text size', exact=True)
    before = mast.evaluate('(e) => parseFloat(getComputedStyle(e).fontSize)')
    assert abs(float(size.input_value()) - before) < 0.01
    line, tracking = mast.evaluate("""(el) => {
        const css = getComputedStyle(el)
        return [parseFloat(css.lineHeight) / parseFloat(css.fontSize), parseFloat(css.letterSpacing)]
    }""")
    for label, computed in [('line height', line), ('letter spacing', tracking)]:
        if computed is not None:
            control = page.get_by_label('Element ' + label, exact=True)
            assert abs(float(control.input_value()) - computed) < 0.01
    size.focus()
    size.press('Tab')
    expect(size).to_have_attribute('data-inherited', 'true')
    size.press('ArrowUp')
    size.press('Enter')
    assert before < float(size.input_value()) <= before + 1
    expect(mast).to_have_css('font-size', size.input_value() + 'px')
    undo.click()
    expect(size).to_have_attribute('data-inherited', 'true')
    align = page.get_by_role('group', name='Text alignment')
    align.get_by_role('button', name='Right', exact=True).click()
    expect(mast).to_have_css('text-align', 'right')
    align.get_by_role('button', name='Inherit').click()
    expect(align.get_by_role('button', name='Inherit')).to_have_attribute('aria-pressed', 'true')
    print('PASS measured size step, focus without edits, undo and one-click text alignment')

    # Changing a heading's color does not remove its responsive line-wrap constraints.
    # Computed colors describe the design without introducing a saved override.
    expect(page.get_by_label('Text color', exact=True)).to_have_value('#ffffff')
    expect(page.get_by_label('Text color hex', exact=True)).to_have_value('')
    expect(page.locator('.paint-sample[data-clear=true]')).to_have_count(1)
    expect(page.get_by_role('button', name='Reset text color')).to_be_disabled()
    page.get_by_label('Text color hex', exact=True).fill('FFFFFF')
    page.get_by_label('Text color hex', exact=True).press('Enter')
    expect(page.get_by_role('button', name='Reset text color')).to_be_enabled()
    page.get_by_label('Fill hex', exact=True).fill('#ffffff')
    page.get_by_label('Fill hex', exact=True).press('Enter')
    expect(page.locator('.paint-contrast')).to_contain_text('1.00:1')
    page.get_by_label('Fill', exact=True).fill('#000000')
    expect(page.locator('.paint-contrast')).to_contain_text('21.00:1')
    page.get_by_label('Weight', exact=True).select_option('600')
    page.get_by_label('Element letter spacing', exact=True).fill('1.5')
    page.get_by_label('Element letter spacing', exact=True).press('Tab')
    size.fill('56')
    with page.expect_response('**/api/v1/pages/home/draft') as response:
        size.press('Control+s')
    assert response.value.ok
    expect(notice).to_contain_text('Draft saved privately')
    expect(publish).to_be_disabled()
    expect(save).to_be_disabled()
    visitor = browser.new_page(ignore_https_errors=True, viewport={'width': 1280, 'height': 900})
    visitor.goto(origin + '/#/')
    public = visitor.locator('[data-edit-id="hero-wordmark"]')
    expect(public).to_have_text(original)
    page.reload()
    expect(mast).to_have_text(replacement)
    expect(mast).to_have_css('font-size', '56px')
    expect(mast).to_have_css('letter-spacing', '1.5px')
    expect(mast).to_have_css('background-color', 'rgb(0, 0, 0)')
    expect(mast).to_have_css('font-weight', '600')
    print('PASS appearance, contrast warnings, pending measurement saved with Ctrl+S, private reload and visitor isolation')

    # Focus review on each affected section. No automatic replacement.
    for section, photo in [('Welcome hero', 'Uepi aerial'), ('The people we serve', 'Nggatokae shoreline')]:
        page.locator('.editor-review').get_by_role('button', name=section, exact=True).click()
        expect(page.locator('.editor-media summary')).to_be_focused()
        page.get_by_role('button', name='Use ' + photo, exact=True).click()
    expect(page.locator('.editor-review')).to_have_count(0)
    expect(publish).to_be_disabled()
    save.click()
    expect(publish).to_be_enabled()
    publish.click()
    expect(notice).to_contain_text('Published to the website')
    visitor.reload()
    expect(public).to_have_text(replacement)
    expect(public).to_have_css('font-size', '56px')
    expect(visitor.locator('.hero-landscape')).to_have_attribute('src', './images/island-coast.webp')
    print('PASS publication held for both photos, explicit swaps and fresh independent visitor readback')

    page.locator('.editor-history summary').click()
    page.get_by_role('button', name='Restore revision 1 to draft').click()
    expect(page.locator('.editor-review')).to_be_visible()
    expect(publish).to_be_disabled()
    undo.click()
    expect(page.locator('.editor-review')).to_have_count(0)
    expect(save).to_be_disabled()
    visitor.reload()
    expect(public).to_have_text(replacement)
    visitor.close()
    page.bring_to_front()
    # Undo after reselection must not leave stale text or links in the inspector.
    action = frame.locator('[data-edit-id="learn-more-action"]')
    action.click()
    text.fill('   ')
    expect(text).to_have_attribute('aria-invalid', 'true')
    expect(notice).to_contain_text('add a visible label')
    expect(save).to_be_disabled()
    undo.click()
    destination = page.get_by_role('textbox', name='Link destination', exact=False)
    destination.fill('example')
    expect(destination).to_have_attribute('aria-invalid', 'true')
    expect(notice).to_contain_text('use a page address')
    expect(save).to_be_disabled()
    undo.click()
    text.fill('Local link')
    link = page.get_by_role('textbox', name='Link destination', exact=False)
    link.fill('#/contact')
    mast.click()
    action.click()
    undo.click()
    undo.click()
    expect(text).to_have_value('Learn more')
    expect(link).to_have_value('#/about')
    expect(save).to_be_disabled()
    print('PASS restore stays private, undo after reselect refreshes both editor and rendered label')

    page.locator('summary').filter(has_text='Canvas settings').click()
    for label, value in [('Preview width', '375'), ('Preview height', '812')]:
        dimension = page.get_by_label(label, exact=True)
        dimension.select_text()
        dimension.press_sequentially(value)
        dimension.press('Enter')
        expect(dimension).to_have_value(value)
    page.locator('summary').filter(has_text='Canvas settings').click()
    expect(page.locator('iframe[title="Website preview"]')).to_have_css('width', '375px')
    mast.click()
    size.fill('33')
    size.press('Tab')
    expect(mast).to_have_css('font-size', '33px')
    page.get_by_role('button', name='Desktop', exact=True).click()
    expect(mast).to_have_css('font-size', '56px')
    page.get_by_role('button', name='Mobile', exact=True).click()
    page.get_by_role('button', name='Reset mobile styles').click()
    expect(mast).to_have_css('font-size', '56px')
    expect(save).to_be_disabled()
    print('PASS exact device typing, responsive inheritance and clean reset')

    page.set_viewport_size({'width': 390, 'height': 844})
    page.locator('.editor-panel-tabs').get_by_text('pages', exact=True).click()
    page.locator('.section-outline').get_by_text('Our purpose', exact=True).click()
    expect(page.locator('.inspector-heading h2')).to_be_focused()
    page.locator('.editor-panel-tabs').get_by_text('canvas', exact=True).click()
    intro = frame.locator('[data-section-id=intro]')
    expect(intro).to_be_in_viewport()
    intro.locator('[data-edit-id=field-title]').click()
    expect(text).to_be_visible()
    expect(page.locator('.inspector-heading h2')).to_be_focused()
    assert not errors, errors
    print('PASS mobile layer navigation, direct selection and focus')
    page.close()


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlsplit(url).scheme != 'https' or urlsplit(url).hostname not in {'127.0.0.1', 'localhost', '::1'}:
        raise ValueError('This test publishes a page. Use a disposable loopback database.')
    with sync_playwright() as playwright:
        instance = playwright.chromium.launch()
        check(instance, url)
        instance.close()
