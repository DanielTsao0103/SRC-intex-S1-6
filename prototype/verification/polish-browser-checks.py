"""Polish browser handoff; run against the built preview on port 4173."""
from playwright.sync_api import sync_playwright


def main() -> None:
    """Check visible focus/back links and desktop viewport preservation in Chromium."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        for width in (320, 375, 767, 1280):
            for motion in ('reduce', 'no-preference'):
                page = browser.new_page(viewport={'width': width, 'height': 812}, reduced_motion=motion)
                page.goto('http://127.0.0.1:4173/#/admin')
                page.wait_for_load_state('networkidle')
                page.get_by_role('button', name='Enter staff demo', exact=True).click()
                page.wait_for_url('**/#/admin/home')
                if width == 1280:
                    assert page.evaluate('scrollY') == 0, 'desktop entry must keep header/notice visible'
                for destination in ('Field review', 'Inquiries (Forms)', 'Inquiries (Forms)'):
                    toggle = page.locator('.admin-nav-toggle')
                    if toggle.is_visible():
                        toggle.focus()
                        page.keyboard.press('Enter')
                    link = page.get_by_role('navigation', name='Admin navigation').get_by_role('link', name=destination, exact=True)
                    link.focus()
                    page.keyboard.press('Enter')
                    page.wait_for_timeout(100)
                    assert page.locator('main h1').evaluate('(e) => e === document.activeElement')
                    assert page.evaluate('''() => {
                        const h = document.querySelector('main h1').getBoundingClientRect();
                        const b = document.querySelector('.demo-banner').getBoundingClientRect();
                        return h.top >= b.bottom && h.bottom <= innerHeight;
                    }'''), (width, motion, destination)
                    if width == 1280:
                        assert page.evaluate('scrollY') == 0, 'visible desktop h1 must not scroll'
                # Start low in the list so the detail transition must recover the workspace.
                page.evaluate("window.scrollTo(0, document.body.scrollHeight); location.hash = '/admin/inquiries/INQ-B'")
                page.wait_for_url('**/#/admin/inquiries/INQ-B')
                page.wait_for_timeout(100)
                assert page.evaluate('''() => {
                    const b = document.querySelector('.demo-banner').getBoundingClientRect().bottom;
                    return [document.querySelector('main h1'), document.querySelector('.admin-workspace a[href="#/admin/inquiries"]')]
                        .every(e => { const r = e.getBoundingClientRect(); return r.top >= b && r.bottom <= innerHeight; });
                }'''), (width, motion, 'detail heading/back link clearance')
                page.keyboard.press('Shift+Tab')
                assert page.get_by_role('link', name='Back to inquiries', exact=True).evaluate('(e) => e === document.activeElement')
                page.close()
        browser.close()
    print('PASS P1/P2: rendered detail/menu/same-route/desktop checks at 320/375/767/1280, both motion preferences.')
    print('LIMIT: headless Chromium only; Claude QA must also rerun axe/Lighthouse and screen-reader checks remain open.')


if __name__ == '__main__':
    main()
