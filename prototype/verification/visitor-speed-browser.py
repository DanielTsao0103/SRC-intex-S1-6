"""Run with Python Playwright and bundled Chromium against an assembled hosted build.

Pass its origin as the first argument. Add --slow for 400 kbps and 400 ms latency.
Only public reads are made. The field reload temporarily disconnects its own context.
"""
import argparse
import json

from playwright.sync_api import Browser, Page, expect, sync_playwright


def measure(page: Page, base: str, route: str, slow: bool) -> dict:
    """Measure the first visible title separately from the last large paint."""
    if slow:
        session = page.context.new_cdp_session(page)
        session.send("Network.enable")
        session.send("Network.emulateNetworkConditions", {
            "offline": False, "latency": 400, "downloadThroughput": 50_000, "uploadThroughput": 50_000,
        })
    page.add_init_script("""
        new PerformanceObserver(list => {
          window.largestPaint = list.getEntries().at(-1).startTime;
        }).observe({type: 'largest-contentful-paint', buffered: true});
        function checkTitle() {
          // The home h1 is clipped for screen readers. Time the visible wordmark instead.
          const title = document.querySelector('main .hero-wordmark-text') ?? document.querySelector('main h1, h1');
          const box = title?.getBoundingClientRect();
          if (title?.innerText.trim() && !title.closest('.visually-hidden') && box.width && box.height &&
              box.top < innerHeight && box.bottom > 0 && title.checkVisibility({opacityProperty: true, visibilityProperty: true})) {
            window.headingTime = performance.now();
          } else requestAnimationFrame(checkTitle);
        }
        requestAnimationFrame(checkTitle);
    """)
    page.goto(base + ("field/" if route == "/field/" else "#" + route), wait_until="domcontentloaded")
    page.wait_for_function("!!window.headingTime")
    page.wait_for_load_state("networkidle")
    expect(page.locator("h1").first).not_to_have_text("Page not found")
    expect(page.locator(".demo-banner")).to_have_count(0)
    return page.evaluate("""() => {
        const resources = ['navigation','resource'].flatMap(t => performance.getEntriesByType(t));
        return {
          headingMs: Math.round(window.headingTime),
          largestPaintMs: Math.round(window.largestPaint || 0),
          bytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
          overflow: document.documentElement.scrollWidth - innerWidth
        };
    }""")


def check(browser: Browser, base: str, route: str, width: int, slow: bool) -> None:
    """Check each cold load, then exercise images or offline support after measurement."""
    context = browser.new_context(viewport={"width": width, "height": 844}, reduced_motion="reduce")
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda _: errors.append("page error"))
        page.on("response", lambda r: errors.append(r.status) if r.status >= 400 else None)
        result = measure(page, base, route, slow)
        print(json.dumps(dict(route=route, width=width, slow=slow, **result)), flush=True)
        assert result["overflow"] == 0 and result["bytes"] < 1_000_000
        if route == "/":
            poster = page.locator(".mission-play img")
            # Native lazy loading can still start multiple screens ahead on slow phones.
            if poster.evaluate("img => img.getBoundingClientRect().top > innerHeight + 320"):
                assert not poster.get_attribute("src"), "Distant Mission poster competed with the hero"
            poster.scroll_into_view_if_needed()
            page.wait_for_function("img => img.naturalWidth > 0", arg=poster.element_handle())
            assert not page.evaluate("performance.getEntriesByType('resource').some(r => r.name.endsWith('.mp4'))")
        if route == "/field/":
            page.get_by_text("Ready to open offline on this browser.").wait_for()
            context.set_offline(True)
            page.reload(wait_until="domcontentloaded")
            expect(page.locator("h1").first).to_have_text("Records")
        if not slow and route in ("/", "/volunteer"):
            selector, count = (".pillar-photo img", 3) if route == "/" else (".service-frame img", 4)
            images = page.locator(selector)
            expect(images).to_have_count(count)
            for image in images.all():
                image.scroll_into_view_if_needed()
                page.wait_for_function("img => img.naturalWidth > 0", arg=image.element_handle())
        assert not errors, errors
    finally:
        context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin")
    parser.add_argument("--slow", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch()
        for size in ([390] if args.slow else [390, 1280]):
            for path in ("/field/", "/", "/volunteer", "/work-with-us", "/inquiry", "/login"):
                check(chromium, args.origin.rstrip("/") + "/", path, size, args.slow)
        chromium.close()
