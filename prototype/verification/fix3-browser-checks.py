"""Rendered fix-3 handoff: run against the local built preview in a permitted Chromium."""
from playwright.sync_api import sync_playwright


def main() -> None:
    """Check actual heading clearance, mobile disclosure, padding and chip treatments."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        for width in (320, 375, 767):
            for motion in ('reduce', 'no-preference'):
                page = browser.new_page(viewport={'width': width, 'height': 812}, reduced_motion=motion)
                page.goto('http://127.0.0.1:4173/#/admin/home')
                toggle = page.get_by_role('button', name='Staff navigation', exact=True)
                toggle.focus()
                page.keyboard.press('Enter')
                page.get_by_role('navigation', name='Admin navigation').get_by_role('link', name='Field review', exact=True).focus()
                page.keyboard.press('Enter')
                page.wait_for_url('**/#/admin/field-review')
                page.wait_for_timeout(100)
                assert toggle.get_attribute('aria-expanded') == 'false'
                assert page.locator('main h1').evaluate('(e) => e === document.activeElement')
                assert page.evaluate('''() => {
                    const h = document.querySelector('main h1').getBoundingClientRect();
                    const b = document.querySelector('.demo-banner').getBoundingClientRect();
                    return h.top >= b.bottom && h.bottom <= innerHeight;
                }'''), (width, motion, 'heading hidden')
                page.close()
        for width in (320, 360, 375, 767, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 740})
            page.goto('http://127.0.0.1:4173/#/field')
            toggle = page.get_by_role('button', name='Simulation controls & phone policy', exact=True)
            content = page.locator('#field-simulation-content')
            if width < 768:
                assert not content.is_visible()
                assert page.locator('.field-network-status').is_visible()
                toggle.focus()
                page.keyboard.press('Space')
                assert toggle.get_attribute('aria-expanded') == 'true'
                assert content.is_visible()
                page.locator('[name="simulatedOnline"]').uncheck()
                assert page.locator('.field-network-status').inner_text() == 'Simulated network: Offline'
                toggle.focus()
                page.keyboard.press('Enter')
                assert not content.is_visible()
            else:
                assert content.is_visible()
                assert not toggle.is_visible()
            assert page.locator('.field-primary').evaluate('(e) => parseFloat(getComputedStyle(e).paddingLeft) > 0 && parseFloat(getComputedStyle(e).paddingRight) > 0')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            # Inspect all seven treatments with the same badge DOM as live states.
            treatments = page.locator('.status-badge').first.evaluate('''(badge) => {
                const states = ['queued','syncing','synced','failed','approved','rejected','pending'];
                return states.map(state => {
                    badge.dataset.state = state;
                    const s = getComputedStyle(badge);
                    return [s.color,s.backgroundColor,s.borderColor,s.borderStyle].join('|');
                });
            }''')
            assert len(set(treatments)) == 7
            page.close()
        browser.close()
    print('PASS F1: 320/375/767, both motion preferences; F4/F5/F6: 320/360/375/767/1280.')
    print('LIMIT: automated Chromium only; no physical phone or screen-reader conformance claim.')


if __name__ == '__main__':
    main()
