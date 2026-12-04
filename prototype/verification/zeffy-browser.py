"""Run python3 prototype/verification/zeffy-browser.py with Playwright Chromium.

Build disposable variants. All requests, including the Zeffy origin, are intercepted
locally. This test never contacts a payment service or sends an inquiry outside the test fixture.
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
      return result.violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])]);
    }""")
    assert not violations, violations


def check_heading_clearance(page: Page) -> None:
    """The floating header should clear the page title at every tested width."""
    expect(page.locator("main h1")).to_be_visible()
    assert page.evaluate("""() => document.querySelector('main h1').getBoundingClientRect().top >=
        document.querySelector('header.site-bar').getBoundingClientRect().bottom""")


def check(browser: Browser, folder: Path, state: str, width: int, height: int, axe: Path) -> None:
    """Check a guest journey, recovery, navigation, visibility and inquiry prefills."""
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce",
                            service_workers="block")
    page.set_default_timeout(5000)
    frames = []
    inquiries = []
    reference = "INQ-00000000-0000-4000-8000-000000000001"
    unexpected = []
    hidden = []
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route: Route) -> None:
        url = urlsplit(route.request.url)
        if route.request.method == "POST" and route.request.url == SITE + "api/v1/inquiries":
            inquiries.append(route.request.post_data_json)
            route.fulfill(status=201, json={"data": {"id": reference, "status": "New",
                                                      "receivedAt": "2026-12-03T08:00:00Z"}})
        elif route.request.method != "GET":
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

    # Include the new donation tab so no real requests leave the test.
    page.context.route("**/*", serve)
    page.goto(SITE + "#/")
    hero = page.locator("main .pill-donate")
    expect(hero).to_be_visible()
    page.get_by_role("button", name="Decline optional").click()
    expect(page.locator("iframe")).to_have_count(0)
    assert not frames
    primary = page.locator("#public-navigation .login-pill")
    expect(primary).to_have_text("Work With Us")
    expect(primary).to_have_attribute("href", "#/work-with-us")
    expect(hero).to_have_attribute("href", "#/work-with-us")
    expect(page.locator("a[href='" + GIVE + "']")).to_have_count(0)
    expect(page.locator("#public-navigation a, footer a").filter(has_text="Donate")).to_have_count(0)
    alternate = page.locator(".work-paths-note a[href='" + GIVE + "']")
    volunteer = page.locator(".work-paths-note a[href='#/volunteer']")
    if state == "off":
        page.goto(SITE + GIVE)
        expect(page.locator("main a[href='#/inquiry?type=donor']").first).to_be_visible()
        expect(page.locator("iframe")).to_have_count(0)
        expect(volunteer).to_be_visible()
        expect(alternate).to_have_count(0)
        page.locator("main a[href='#/inquiry?type=donor']").first.click()
        expect(page.locator("#type")).to_have_value("donor")
        expect(page.locator(".donor-giving-option")).to_have_count(0)
        assert not frames and not inquiries and not errors and not unexpected
        page.close()
        return

    # The standard publication hides the optional support panel. Never force it public.
    expect(page.locator(".support-copy")).to_have_count(0)
    hero.press("Enter")
    journey = page.locator(".journey-hero")
    choose = journey.get_by_role("button", name="Choose your path")
    expect(choose).to_be_visible()
    check_heading_clearance(page)
    expect(journey.locator(".action-row :is(a, button)")).to_have_count(1)
    expect(journey.locator(".content-note")).to_have_count(0)
    expect(page.get_by_text("Payments are unavailable until", exact=False)).to_have_count(0)
    expect(primary).to_have_attribute("aria-current", "page")
    expect(page.locator("iframe")).to_have_count(0)
    assert not frames
    choose.press("Enter")
    expect(page.locator("#work-paths")).to_be_in_viewport()
    assert not frames
    alternate.press("Enter")
    title = page.get_by_role("heading", name="Donate to SR&C")
    expect(title).to_be_focused()
    # The floating header must clear both the preview notice and live checkout controls.
    assert page.evaluate("""() => document.querySelector('.giving').getBoundingClientRect().top >=
        document.querySelector('header.site-bar').getBoundingClientRect().bottom""")
    expect(page.locator("main iframe")).to_have_count(1)
    frame = page.locator("main iframe")
    expect(frame).to_have_attribute("src", EMBED)
    expect(frame).to_have_attribute("referrerpolicy", "no-referrer")
    expect(frame).to_have_attribute("title", "Donate to Solomon Rise & Care through Zeffy")
    expect(page.locator("main input, main form")).to_have_count(0)
    outside = page.locator("main a[target='_blank']")
    expect(page.get_by_text("Payments are unavailable until", exact=False)).to_have_count(int(state == "hosted"))
    if state in ("hosted", "live"):
        expect(outside).to_have_attribute("href", CAMPAIGN)
        expect(outside).to_have_attribute("rel", "noopener noreferrer")
        expect(frame).to_have_attribute("allow", "payment")
        assert not frame.evaluate("el => el.inert")
    else:
        expect(outside).to_have_count(0)
        expect(frame).to_have_attribute("allow", "payment 'none'")
        assert frame.evaluate("el => el.inert && el.tabIndex === -1")
    inquiry = page.get_by_role("link", name="submit a donor inquiry", exact=True)
    expect(inquiry).to_have_attribute("href", "#/inquiry?type=donor")
    expect(page.locator(".major-gift-note")).to_contain_text("For gifts over US$10,000")
    expect(page.locator(".major-gift-note")).to_contain_text("major donor or partner")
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
    inquiry.click()
    expect(page.locator("#type")).to_have_value("donor")
    expect(page.locator("iframe")).to_have_count(0)
    page.go_back()
    expect(title).to_be_focused()
    expect(page.locator("main iframe")).to_have_count(1)
    page.goto(SITE + "#/work-with-us")
    expect(page.locator(".journey-hero")).to_be_visible()
    expect(page.locator("main iframe")).to_have_count(0)
    expect(page.locator("main a[href='" + GIVE + "']")).to_have_count(1)
    expect(page.locator(".work-path-card a[href='" + GIVE + "']")).to_have_count(0)
    expect(volunteer).to_be_visible()
    expect(alternate).to_be_visible()
    label = {"hosted": "Open the Zeffy form", "live": "Donate with Zeffy"}
    expect(alternate).to_have_accessible_name(label.get(state, "Preview the Zeffy form"))
    expect(page.locator(".work-paths-note").first).to_contain_text("Would you rather donate directly?")
    expect(page.locator(".work-gift-guidance")).to_contain_text("For gifts over US$10,000")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    inquiry.click()
    expect(page.locator("#type")).to_have_value("donor")
    page.go_back()
    for kind in ("university", "business", "funder", "donor"):
        page.locator(".work-path-card a[href='#/inquiry?type=" + kind + "']").click()
        expect(page.locator("#type")).to_have_value(kind)
        expect(page.locator(".donor-giving-option")).to_have_count(int(kind == "donor"))
        page.go_back()
        expect(page.locator(".journey-hero")).to_be_visible()
    page.goto(SITE + "#/")
    expect(hero).to_be_visible()
    menu = page.locator("header .menu-toggle")
    if menu.is_visible():
        menu.click()
    expect(primary).to_be_visible()
    expect(page.locator("header .bar-cta")).to_have_css("background-color", "rgb(0, 80, 185)")
    primary.press("Enter")
    expect(choose).to_be_visible()
    expect(page.locator("#public-navigation.nav-open")).to_have_count(0)
    expect(page.locator("iframe")).to_have_count(0)
    alternate.press("Enter")
    expect(page.locator("main iframe")).to_have_attribute("src", EMBED)
    assert not inquiries
    expect(title).to_be_focused()
    expect(primary).to_have_text("Work With Us")
    expect(page.locator("header a[href='" + GIVE + "'], footer a[href='" + GIVE + "']")).to_have_count(0)
    # A gift is optional before and after sending. Only individual donors see this option.
    page.get_by_role("link", name="Ask about giving").click()
    option = page.locator(".donor-giving-option a")
    expect(option).to_have_attribute("href", GIVE)
    expect(option).to_have_attribute("target", "_blank")
    notice = page.locator("main h1 + .donor-giving-option")
    check_heading_clearance(page)
    expect(notice).to_contain_text("You can send an inquiry without making a donation.")
    expect(notice).to_contain_text("Gifts over US$10,000 require an inquiry.")
    expect(notice).to_contain_text("major donor or partner")
    expect(notice).to_contain_text("Prefer to donate directly?")
    expect(page.locator(".donor-giving-option ~ form.inquiry-form")).to_be_visible()
    expect(option).to_contain_text(label.get(state, "Preview a Zeffy donation"))
    expect(page.locator("iframe")).to_have_count(0)
    expect(page.locator("form.inquiry-form")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if axe:
        audit(page, axe)
    individual = page.get_by_label("I am inquiring as an individual")
    individual.uncheck()
    expect(option).to_have_count(0)
    expect(page.locator("#organization")).to_be_visible()
    individual.check()
    expect(option).to_be_visible()
    page.locator("#type").select_option("funder")
    expect(option).to_have_count(0)
    page.locator("#type").select_option("donor")
    expect(individual).to_be_checked()
    page.locator("#message").fill("Fictional question about giving")
    with page.expect_popup() as popup:
        option.press("Enter")
    gift = popup.value
    expect(gift).to_have_url(SITE + GIVE)
    expect(gift.locator("main iframe")).to_have_attribute("src", EMBED)
    gift.close()
    expect(page.locator("#message")).to_have_value("Fictional question about giving")
    assert not inquiries
    requests_before = len(frames)
    page.locator("#name").fill("Fictional Visitor")
    page.locator("#email").fill("visitor@example.invalid")
    page.locator("#country").select_option(label="Solomon Islands")
    page.get_by_label("Education", exact=True).check()
    page.get_by_label("expertise", exact=True).check()
    if state == "demo-preview":
        page.locator("#range").select_option("discuss")
    send = page.locator("form button[type=submit]")
    send.click()
    expect(page.locator("#consent-error")).to_be_visible()
    assert not inquiries
    page.locator("#consent").check()
    send.click()
    expect(page).to_have_url(SITE + "#/inquiry/done")
    if state == "demo-preview":
        expect(page.locator("main h1")).to_contain_text("NOT sent")
        assert not inquiries
    else:
        expect(page.locator("main strong").first).to_have_text(reference)
        assert len(inquiries) == 1
        assert inquiries[0]["type"] == "donor" and inquiries[0]["individual"]
        assert inquiries[0]["source"] == "#/work-with-us"
    expect(option).to_have_attribute("href", GIVE)
    expect(page.locator("iframe")).to_have_count(0)
    expect(page.locator(".donor-giving-option")).to_contain_text("For gifts over US$10,000")
    assert len(frames) == requests_before
    if axe:
        audit(page, axe)
    option.click()
    expect(title).to_be_focused()
    page.go_back()
    expect(option).to_be_visible()
    assert len(inquiries) == int(state != "demo-preview")
    if state == "demo-preview":
        assert not errors and not unexpected, (errors, unexpected)
        page.close()
        return
    page.reload()
    expect(page.locator("main strong").first).to_have_text(reference)
    expect(option).to_have_count(0)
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
    hero.click()
    expect(page.locator("#type")).to_have_value("donor")
    expect(option).to_have_count(0)
    if state in ("hosted", "live"):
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
            ("hosted-demo", "hosted", CAMPAIGN, False, "off"),
            ("off", "off", CAMPAIGN, True, "off"),
            ("preview", "preview", CAMPAIGN, True, "preview"),
            ("demo-preview", "preview", CAMPAIGN, False, "demo-preview"),
            ("hosted", "hosted", CAMPAIGN, True, "hosted"),
            ("live", "live", CAMPAIGN, True, "live"),
        ]
        for name, mode, url, hosted, state in variants:
            directory = Path(tmp).resolve() / name
            build(directory, mode, url, hosted)
            sizes = [(320, 680), (390, 844), (844, 390), (1280, 850)] if state != "off" else [(390, 844)]
            for width, height in sizes:
                check(chromium, directory, state, width, height, args.axe)
                print(f"PASS {name} {width}x{height}", flush=True)
        chromium.close()
