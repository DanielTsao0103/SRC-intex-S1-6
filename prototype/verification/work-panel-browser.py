"""Check the public navigation and homepage on a local build with default content."""
from __future__ import annotations

import os
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, expect, sync_playwright


def check_panel(page: Page, width: int, base: str) -> None:
    """Both openers must return focus and scroll, including the collapsed mobile navigation."""
    page.goto(base + '/#/about', wait_until='networkidle')
    menu = page.locator('header .menu-toggle')
    panel = page.get_by_role('dialog', name='Our work')
    close = panel.get_by_role('button', name='Close', exact=True)
    links = panel.get_by_role('link')
    for area, selector in [('header', '.nav-work-button'), ('footer', '.footer-work-button')]:
        opener = page.locator(selector)
        for keyboard in (True, False):
            compact = area == 'header' and menu.is_visible()
            if compact:
                menu.press('Enter') if keyboard else menu.tap()
            opener.scroll_into_view_if_needed()
            position = page.evaluate('window.scrollY')
            overflow = page.evaluate('document.body.style.overflow')
            opener.press('Enter') if keyboard else opener.tap()
            expect(close).to_be_focused()
            expect(links).to_have_count(3)
            expect(links.first.locator('.pill')).to_be_in_viewport(ratio=1)
            assert panel.evaluate('el => el.matches(":modal") && el.scrollWidth <= el.clientWidth')
            assert page.evaluate('document.body.style.overflow === "hidden"')
            if keyboard:
                for key, order in [('Tab', (0, 1, 2)), ('Shift+Tab', (2, 1, 0))]:
                    for index in order:
                        page.keyboard.press(key)
                        link = links.nth(index)
                        expect(link).to_be_focused()
                        expect(link.locator('.pill')).to_be_in_viewport(ratio=1)
                    page.keyboard.press(key)
                    expect(close).to_be_focused()
                page.keyboard.press('Escape')
            else:
                page.wait_for_load_state('networkidle')
                if folder := os.environ.get('WORK_PANEL_SCREENSHOTS'):
                    page.screenshot(path=Path(folder) / f'panel-{width}-{area}.png')
                panel.evaluate('el => el.scrollTop = el.scrollHeight')
                expect(close).to_be_in_viewport()
                close.tap()
            expect(panel).to_have_count(0)
            expect(menu if compact else opener).to_be_focused()
            assert page.evaluate('document.body.style.overflow') == overflow
            assert abs(page.evaluate('window.scrollY') - position) <= 1
    pillars = [
        ('education', 'Keeping children in school.'),
        ('basic-needs', 'Clean water, safe homes and food support.'),
        ('job-creation', 'A job first, then a business.'),
    ]
    for i, (slug, title) in enumerate(pillars):
        page.locator('.footer-work-button').click()
        link = links.nth(i)
        link.press('Enter') if i % 2 == 0 else link.click()
        expect(page).to_have_url(base + '/#/pillars/' + slug)
        expect(panel).to_have_count(0)
        # The previous page can remain visible while the new published content loads.
        expect(page.locator('main h1').first).to_have_text(title)
        expect(page.locator('main h1').first).to_be_focused()
        assert page.evaluate('document.body.style.overflow') == overflow
    print(f'PASS {width}px header, footer, focus loop, Escape, touch, scroll and all pillar links')


def check_home(page: Page, base: str) -> None:
    page.goto(base + '/#/about', wait_until='networkidle')
    page.get_by_role('link', name='SR&C home', exact=True).press('Enter')
    expect(page).to_have_url(base + '/#/')
    hero = page.locator('.island-hero')
    heading = hero.get_by_role('heading', level=1)
    caption = hero.locator('.hero-bottom')
    actions = hero.locator('.action-row').get_by_role('link')
    expect(heading).to_be_focused()
    expect(actions).to_have_count(2)
    for scale in (100, 200):
        page.evaluate("(scale) => document.documentElement.style.fontSize = scale + '%'", scale)
        for item in (heading, actions.nth(0), actions.nth(1), caption):
            item.scroll_into_view_if_needed()
            expect(item).to_be_in_viewport(ratio=1)
            assert item.evaluate("el => getComputedStyle(el).animationName === 'none'")
        assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
        assert all(action.bounding_box()['height'] >= 44 for action in actions.all())
    print('PASS homepage link, heading, actions and credit at default and doubled root text size')


if __name__ == '__main__':
    base_url = os.environ['WORK_PANEL_TEST_URL'].rstrip('/')
    if urlparse(base_url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a local test build.')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for size, height in ((320, 760), (390, 760), (844, 390), (1280, 760)):
            tab = browser.new_page(viewport={'width': size, 'height': height}, has_touch=True,
                                   ignore_https_errors=True, reduced_motion='reduce')
            tab.set_default_timeout(6000)
            check_panel(tab, size, base_url)
            if size in (320, 390):
                check_home(tab, base_url)
            tab.close()
        browser.close()
