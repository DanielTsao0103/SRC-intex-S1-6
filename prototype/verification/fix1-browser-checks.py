"""Regression checks for fix round 1; run against the built local preview.

Uses an existing external Python Playwright installation, not app dependencies.
This checks headless browser behavior, not real-device or WCAG conformance.
"""
from playwright.sync_api import Page, expect, sync_playwright

BASE = "http://127.0.0.1:4173/"


def navigate(page: Page, route: str) -> None:
    """Change the hash and wait for React's route effect and title update."""
    page.evaluate("route => { location.hash = route; }", route)
    page.wait_for_function("document.activeElement === document.querySelector('h1')")


def visible_focus(page: Page) -> None:
    """Check that the entire focused control fits inside the available viewport."""
    assert page.evaluate("""() => {
        const rect = document.activeElement.getBoundingClientRect();
        const banner = document.querySelector('.demo-banner');
        const top = getComputedStyle(banner).position === 'sticky'
            ? banner.getBoundingClientRect().bottom : 0;
        return rect.top >= top && rect.bottom <= innerHeight;
    }"""), page.evaluate("document.activeElement.outerHTML")


def main() -> None:
    """Exercise focus, target size, names, notice lifetime and short-view scrolling."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 900})
            requests = []
            page.on("request", lambda request: requests.append(request.url))
            page.goto(BASE + "#/", wait_until="networkidle")
            expect(page.locator("h1")).to_have_count(1)
            assert page.evaluate("document.activeElement === document.body")
            page.keyboard.press("Tab")
            expect(page.get_by_role("link", name="Skip to main content")).to_be_focused()
            page.keyboard.press("Tab")
            expect(page.get_by_role("button", name="Reset demo")).to_be_focused()
            page.keyboard.press("Tab")
            expect(page.get_by_role("link", name="SRCA Solomon Rise and Care Association", exact=True)).to_be_focused()
            page.keyboard.press("Tab")
            expect(page.locator('nav[aria-label="Main navigation"] a').first).to_be_focused()
            assert page.locator(":focus").evaluate("el => getComputedStyle(el).outlineStyle") != "none"
            assert "→" not in page.locator(".band-involve").aria_snapshot()
            print("PASS D3/D5/D10: initial tab order, visible-text logo name, decorative arrows")

            navigate(page, "/work-with-us")
            assert page.locator("h1").evaluate("el => getComputedStyle(el).outlineStyle") == "none"
            assert page.get_by_role("link", name="Explore accountability").bounding_box()["height"] >= 44
            page.get_by_role("button", name="Reset demo").click()
            expect(page.locator("h1")).to_be_focused()
            expect(page.locator(".reset-notice")).to_contain_text("Demo reset")
            navigate(page, "/inquiry?type=funder")
            expect(page.locator(".reset-notice")).to_be_empty()
            page.get_by_role("button", name="Preview demo confirmation").click()
            expect(page.locator(".error-summary")).to_be_focused()
            individual = page.get_by_role("checkbox", name="I am inquiring as an individual")
            individual.focus()
            page.keyboard.press("Space")
            expect(individual).to_be_focused()
            page.get_by_role("button", name="Preview demo confirmation").click()
            expect(page.locator(".error-summary")).to_be_focused()
            sample = page.get_by_role("button", name="Fill with sample data")
            submit = page.get_by_role("button", name="Preview demo confirmation")
            assert sample.evaluate("el => getComputedStyle(el).backgroundColor") != submit.evaluate("el => getComputedStyle(el).backgroundColor")
            print("PASS D1/D3/D4/D6/DESIGN NOTE: submit-only error focus, heading reset/route focus without ring, notice cleared, quiet sample action")

            for height in [256, 400, 900]:
                page.set_viewport_size({"width": 320, "height": height})
                expect(page.locator(".demo-banner")).to_have_css("position", "static" if height <= 400 else "sticky")
                page.locator("#phone").focus()
                for _ in range(4):
                    page.keyboard.press("Tab")
                    visible_focus(page)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            print("PASS D2: Phone through country/pillars at 320x256, 320x400 and 320x900; no horizontal overflow")
            navigate(page, "/inquiry/done")
            for name in ["Start a new demo inquiry", "Return home"]:
                assert page.get_by_role("link", name=name, exact=True).bounding_box()["height"] >= 44
            assert page.locator('link[rel="icon"]').get_attribute("href") == "data:,"
            assert not any("favicon.ico" in url or not url.startswith(BASE) for url in requests)
            print("PASS D7/D8: inline empty favicon, no external/favicon requests, three CTA targets >=44px")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
