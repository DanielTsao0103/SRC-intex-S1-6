"""Run python3 prototype/verification/zeffy-browser.py with Playwright Chromium.

Build disposable variants. All requests, including the Zeffy origin, are intercepted
locally. This test never contacts a payment service or submits an inquiry.
"""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import Browser, Page, Route, expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://preview.test/"
CAMPAIGN = "https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care"
EMBED = "https://www.zeffy.com/embed/donation-form/solomon-rise-and-care"
GIVE = "#/work-with-us?donate=1"


def build(output: Path, mode: str, campaign: str, hosted: bool) -> None:
    """Build outside dist so the real demo and the default verification build stay intact."""
    flag = str(hosted).lower()
    run([str(ROOT / "node_modules/.bin/vite"), "build", "--logLevel", "error",
         "--outDir", str(output)], cwd=ROOT, check=True, env={
             **environ, "VITE_ZEFFY_MODE": mode, "VITE_ZEFFY_DONATION_URL": campaign,
             "VITE_WEBSITE_API": flag, "VITE_WORK_WITH_US_API": flag,
             "VITE_REQUIRE_STAFF_LOGIN": "true",
         })


def audit(page: Page, axe: Path) -> None:
    """Optional WCAG scan of SR&C's markup. Do not claim coverage of provider fields."""
    page.add_script_tag(path=str(axe))
    violations = page.evaluate("""async () => {
      const result = await axe.run(document.querySelector('main'), {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        iframes: false
      });
      return result.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
    }""")
    assert not violations, violations


def check(browser: Browser, folder: Path, state: str, width: int, height: int, axe: Path) -> None:
    """Check a guest journey, recovery, navigation, visibility and inquiry prefills."""
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce",
                            service_workers="block")
    page.set_default_timeout(5000)
    frames = []
    unexpected = []
    hidden = []
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route: Route) -> None:
        url = urlsplit(route.request.url)
        if route.request.method != "GET":
            unexpected.append(route.request.method)
            route.abort()
        elif route.request.url == EMBED:
            frames.append(route.request.url)
            if len(frames) == 1:
                route.abort()
            else:
                route.fulfill(content_type="text/html", body="<p>Local form fixture</p>")
        elif url.hostname != "preview.test":
            unexpected.append(url.hostname)
            route.abort()
        elif url.path == "/api/v1/public/pages":
            path = parse_qs(url.query)["slug"][0]
            destinations = ["/", "/privacy", "/about", "/impact"]
            if "donor" not in hidden:
                destinations.append("/work-with-us")
            route.fulfill(json={"page": None, "hidden": hidden, "site": None,
                                "destinations": destinations, "slug": path})
        else:
            asset = folder / (url.path.lstrip("/") or "index.html")
            if asset.is_file() and folder in asset.resolve().parents:
                route.fulfill(path=asset)
            else:
                route.fulfill(status=404)

    page.route("**/*", serve)
    page.goto(SITE + "#/")
    hero = page.locator("main .pill-donate")
    expect(hero).to_be_visible()
    expect(page.locator("iframe")).to_have_count(0)
    assert not frames
    primary = page.locator("#public-navigation .login-pill")
    expect(primary).to_have_text("Work With Us")
    expect(primary).to_have_attribute("href", "#/work-with-us")
    expect(hero).to_have_attribute("href", "#/work-with-us")
    expect(page.locator("a[href='" + GIVE + "']")).to_have_count(0)
    expect(page.locator("#public-navigation a, footer a").filter(has_text="Donate")).to_have_count(0)
    if state == "off":
        page.goto(SITE + GIVE)
        expect(page.locator("main a[href='#/inquiry?type=donor']").first).to_be_visible()
        expect(page.locator("iframe")).to_have_count(0)
        assert not frames and not errors and not unexpected
        page.close()
        return

    # The standard publication hides the optional support panel. Never force it public.
    expect(page.locator(".support-copy")).to_have_count(0)
    hero.press("Enter")
    direct = page.locator(".journey-hero a[href='" + GIVE + "']")
    expect(direct).to_be_visible()
    expect(primary).to_have_attribute("aria-current", "page")
    expect(page.locator("iframe")).to_have_count(0)
    assert not frames
    direct.press("Enter")
    title = page.get_by_role("heading", name="Donate to SR&C")
    expect(title).to_be_focused()
    expect(page.locator("main iframe")).to_have_count(1)
    frame = page.locator("main iframe")
    expect(frame).to_have_attribute("src", EMBED)
    expect(frame).to_have_attribute("referrerpolicy", "no-referrer")
    expect(frame).to_have_attribute("title", "Donate to Solomon Rise & Care through Zeffy")
    expect(page.locator("main input, main form")).to_have_count(0)
    outside = page.locator("main a[target='_blank']")
    if state == "live":
        expect(outside).to_have_attribute("href", CAMPAIGN)
        expect(outside).to_have_attribute("rel", "noopener noreferrer")
        expect(frame).to_have_attribute("allow", "payment")
        assert not frame.evaluate("el => el.inert")
    else:
        expect(outside).to_have_count(0)
        expect(frame).to_have_attribute("allow", "payment 'none'")
        assert frame.evaluate("el => el.inert && el.tabIndex === -1")
    expect(page.get_by_role("link", name="Ask about giving")).to_be_visible()
    page.get_by_role("button", name="Reload form").press("Enter")
    expect(page.frame_locator("main iframe").locator("p")).to_have_text("Local form fixture")
    page.context.set_offline(True)
    expect(page.get_by_text("You’re offline.", exact=False)).to_be_visible()
    expect(page.get_by_role("button", name="Reload form")).to_be_disabled()
    page.context.set_offline(False)
    expect(page.get_by_role("button", name="Reload form")).to_be_enabled()
    expect(page.frame_locator("main iframe").locator("p")).to_have_text("Local form fixture")
    assert len(frames) == 2  # Reconnection never reloads a partially completed form.
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert frame.evaluate("el => el.getBoundingClientRect().right <= innerWidth")
    if axe:
        audit(page, axe)
    page.get_by_role("link", name="Ask about giving").click()
    expect(page.locator("#type")).to_have_value("donor")
    expect(page.locator("iframe")).to_have_count(0)
    page.go_back()
    expect(title).to_be_focused()
    expect(page.locator("main iframe")).to_have_count(1)
    page.goto(SITE + "#/work-with-us")
    expect(page.locator(".journey-hero")).to_be_visible()
    expect(page.locator("main iframe")).to_have_count(0)
    expect(page.locator(".journey-hero a[href='" + GIVE + "']")).to_be_visible()
    expect(page.locator(".work-path-card a[href='" + GIVE + "']")).to_have_count(1)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for kind in ("university", "business", "funder", "donor"):
        page.locator(".work-path-card a[href='#/inquiry?type=" + kind + "']").click()
        expect(page.locator("#type")).to_have_value(kind)
        page.go_back()
        expect(page.locator(".journey-hero")).to_be_visible()
    page.goto(SITE + "#/")
    expect(hero).to_be_visible()
    menu = page.locator(".site-header .menu-toggle")
    if menu.is_visible():
        menu.click()
    expect(primary).to_be_visible()
    expect(primary).to_have_css("background-color", "rgb(207, 230, 248)")
    primary.press("Enter")
    expect(direct).to_be_visible()
    expect(page.locator("#public-navigation.nav-open")).to_have_count(0)
    expect(page.locator("iframe")).to_have_count(0)
    page.locator(".work-path-card a[href='" + GIVE + "']").press("Enter")
    expect(title).to_be_focused()
    expect(primary).to_have_text("Work With Us")
    expect(page.locator("header a[href='" + GIVE + "'], footer a[href='" + GIVE + "']")).to_have_count(0)
    page.goto(SITE + "#/privacy")
    expect(page.get_by_role("heading", name="Giving through Zeffy")).to_be_visible()
    hidden.append("donor")
    page.goto(SITE + GIVE)
    expect(page.locator("main h1")).to_have_text("Page not found")
    expect(page.locator("iframe")).to_have_count(0)
    expect(page.locator("#public-navigation a[href='" + GIVE + "']")).to_have_count(0)
    page.goto(SITE + "#/")
    expect(hero).to_have_attribute("href", "#/inquiry?type=donor")
    expect(page.locator("a[href='" + GIVE + "']")).to_have_count(0)
    if state == "live":
        # An insecure parent page must never mount interactive checkout, even with a valid build.
        hidden.clear()
        requests_before = len(frames)
        page.goto("http://preview.test/" + GIVE)
        expect(page.locator(".journey-hero")).to_be_visible()
        expect(page.locator("iframe")).to_have_count(0)
        assert len(frames) == requests_before
    assert not errors and not unexpected, (errors, unexpected)
    page.close()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--axe", type=Path, help="Optional local axe.min.js")
    args = parser.parse_args()
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        chromium = pw.chromium.launch()
        variants = [
            ("no-url", "live", "", True, "off"),
            ("no-mode", "", CAMPAIGN, True, "off"),
            ("wrong-recipient", "live", CAMPAIGN + "-other", True, "off"),
            ("demo", "live", CAMPAIGN, False, "off"),
            ("preview", "preview", CAMPAIGN, True, "preview"),
            ("hosted", "live", CAMPAIGN, True, "live"),
        ]
        for name, mode, url, hosted, state in variants:
            directory = Path(tmp).resolve() / name
            build(directory, mode, url, hosted)
            sizes = [(320, 680), (390, 844), (844, 390), (1280, 850)] if state != "off" else [(390, 844)]
            for width, height in sizes:
                check(chromium, directory, state, width, height, args.axe)
                print(f"PASS {name} {width}x{height}", flush=True)
        chromium.close()
