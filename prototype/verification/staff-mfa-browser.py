"""Exercise the built staff login with synthetic session responses and no cloud connection."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import Locator, Route, expect, sync_playwright


def expect_uncovered(target: Locator) -> None:
    """Check the actual viewport before a screenshot or click can scroll the page."""
    expect(target).to_be_in_viewport(ratio=1)
    assert target.evaluate("""el => {
        const {left, right, top, bottom} = el.getBoundingClientRect();
        const inset = el.matches('a') ? 10 : 3; // Store buttons have rounded corners.
        return [left + inset, (left + right) / 2, right - inset].every(x =>
            [top + inset, (top + bottom) / 2, bottom - inset].every(y =>
                el.contains(document.elementFromPoint(x, y))));
    }"""), "A page element covers the authenticator action"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args: object) -> None:
        """Keep local asset requests out of the test output."""


def verify() -> None:
    """Check mode discovery, provider navigation, callback errors and protected bookmarks."""
    dist = Path(__file__).resolve().parents[1] / "dist"
    assert (dist / "index.html").exists(), "Run npm run build in prototype first."
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(dist))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                page = browser.new_page(viewport={"width": 390, "height": 844})
                mode = "unavailable"
                authenticated = False
                staff = {"id": "1", "username": "SyntheticAdmin", "role": "Admin", "displayName": "Test Admin"}

                def session(route: Route) -> None:
                    if mode == "unavailable":
                        route.fulfill(status=503, json={"code": "unavailable"})
                        return
                    body = {"authenticated": authenticated}
                    if mode in ("cognito", "cognito-app"):
                        body["signInMethod"] = mode
                    if mode == "cognito-app":
                        # Even a stale preview server must open the employee form directly.
                        body["publicAccounts"] = True
                    if authenticated:
                        body.update(user=staff, csrfToken="synthetic-csrf", canInviteStaff=mode == "cognito-app")
                    route.fulfill(json=body)

                page.route("**/api/v1/session", session)
                def sign_out(route: Route) -> None:
                    nonlocal authenticated
                    authenticated = False
                    route.fulfill(json={"authenticated": False, "signInMethod": mode,
                                        "redirectTo": f"{origin}/provider/logout"})

                page.route("**/api/v1/session/logout", sign_out)
                page.route("**/provider/logout", lambda route: route.fulfill(
                    status=303, headers={"Location": f"{origin}/#/login"}, body=""))
                invitations = []
                def directory(route: Route) -> None:
                    if route.request.method == "POST":
                        invitations.append(route.request.post_data_json)
                        route.fulfill(status=201, json={"account": staff})
                    else:
                        route.fulfill(json={"accounts": [staff]})
                page.route("**/api/v1/staff-accounts", directory)
                page.route("**/auth/login", lambda route: route.fulfill(body="Local stand-in for provider navigation"))
                page.route("**/auth/enroll", lambda route: route.fulfill(body="Local stand-in for first-time setup"))
                page.goto(f"{origin}/#/login")
                expect(page.get_by_role("button", name="Try again")).to_be_visible()
                expect(page.get_by_label("Password", exact=True)).to_have_count(0)
                mode = "password"
                page.get_by_role("button", name="Try again").click()
                expect(page.get_by_role("button", name="Try again")).to_be_visible()
                expect(page.get_by_label("Password", exact=True)).to_have_count(0)
                expect(page.get_by_role("button", name="Set up authenticator")).to_have_count(0)
                guide = page.get_by_text("I need an authenticator app", exact=True)
                expect(guide).to_have_count(0)
                mode = "cognito"
                bookmark = "#/admin/employees"
                page.goto(f"{origin}/{bookmark}")
                page.reload()
                expect(page.get_by_label("Password", exact=True)).to_have_count(0)
                setup = page.get_by_role("button", name="Set up authenticator")
                expect(setup).to_be_visible()
                stores = [
                    ("Apple", "App Store", "https://apps.apple.com/us/app/google-authenticator/id388497605"),
                    ("Android", "Google Play", "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2"),
                ]

                def check_install_codes() -> None:
                    """Switch platforms without leaving a second QR or store destination."""
                    urls = []
                    for platform, name, href in stores:
                        button = page.get_by_role("button", name=platform, exact=True)
                        button.click()
                        expect(button).to_have_attribute("aria-pressed", "true")
                        expect(page.locator(".login-guide [aria-pressed=true]")).to_have_count(1)
                        expect(page.locator(".login-guide a")).to_have_count(1)
                        link = page.get_by_role("link", name=f"Open {name}")
                        expect(link).to_have_attribute("href", href)
                        expect(link).to_have_attribute("target", "_blank")
                        expect(link).to_have_attribute("rel", "noopener noreferrer")
                        expect(page.locator(".login-guide img")).to_have_count(1)
                        image = page.get_by_alt_text(f"{name} download QR code")
                        expect(image).to_be_visible()
                        expect(image).to_have_js_property("complete", True)
                        assert image.evaluate("img => img.naturalWidth > 0 && img.width >= 120")
                        expect_uncovered(image)
                        urls.append(image.get_attribute("src"))
                    assert urls[0] != urls[1]

                guide.focus()
                page.keyboard.press("Enter")
                expect(page.locator(".login-guide img, .login-guide a")).to_have_count(0)
                for platform, name, _ in stores:
                    page.keyboard.press("Tab")
                    expect(page.get_by_role("button", name=platform, exact=True)).to_be_focused()
                    page.keyboard.press("Enter")
                    expect(page.get_by_alt_text(f"{name} download QR code")).to_be_visible()
                page.keyboard.press("Tab")
                expect(page.get_by_role("link", name="Open Google Play")).to_be_focused()
                page.keyboard.press("Tab")
                expect(page.get_by_text("How to connect your account", exact=True)).to_be_focused()
                page.keyboard.press("Enter")
                expect(page.get_by_text("Scan a QR code", exact=True)).to_be_visible()
                expect(page.get_by_text("Enter a setup key", exact=True)).to_be_visible()
                expect(page.get_by_text("Keep your QR code, setup key", exact=False)).to_be_visible()
                page.keyboard.press("Tab")
                expect(setup).to_be_focused()
                check_install_codes()
                help_link = page.get_by_text("Need help signing in?", exact=True)
                help_link.focus()
                page.keyboard.press("Enter")
                expect(page.get_by_text("Lost your phone?", exact=True)).to_be_visible()
                expect(page.get_by_text("Limited coverage?", exact=True)).to_be_visible()
                for width in (320, 390, 768, 1280):
                    page.set_viewport_size({"width": width, "height": 844})
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                    assert setup.bounding_box()["height"] >= 44
                    for label, _, _ in stores:
                        box = page.get_by_role("button", name=label, exact=True).bounding_box()
                        assert box["height"] >= 44 and 0 <= box["x"] <= width - box["width"], width
                page.set_viewport_size({"width": 390, "height": 844})
                setup.click()
                expect(page).to_have_url(f"{origin}/auth/enroll")
                page.goto(f"{origin}/#/login?staffAuth=mfa_required")
                # Only verification builds display the practice-data reset notice.
                if page.get_by_role("button", name="Reset demo", exact=True).count():
                    expect(page.get_by_text("Your password and authenticator stay the same.", exact=False)).to_be_visible()
                else:
                    expect(page.locator(".demo-banner")).to_have_count(0)
                expect(page.get_by_role("alert")).to_contain_text("authenticator app")
                page.get_by_role("button", name="Continue to staff sign-in").click()
                expect(page).to_have_url(f"{origin}/auth/login")
                authenticated = True
                page.goto(f"{origin}/#/login")
                expect(page).to_have_url(f"{origin}/{bookmark}")
                expect(page.get_by_role("heading", name="Staff directory")).to_be_visible()
                page.get_by_text("Help an employee replace a lost phone", exact=True).click()
                expect(page.get_by_text("Ask the identity administrator", exact=False)).to_be_visible()
                expect(page.get_by_role("button", name="Reset password")).to_have_count(0)
                expect(page.get_by_role("button", name="Create account")).to_have_count(0)
                page.goto(f"{origin}/#/login")
                expect(page).to_have_url(f"{origin}/#/admin")
                expect(page.get_by_role("heading", name="Staff overview")).to_be_visible()
                # An app-only redirect must not cancel Managed Login's own sign-out.
                menu = page.get_by_role("button", name="Staff navigation", exact=True)
                if menu.is_visible():
                    menu.click()
                with page.expect_request(f"{origin}/provider/logout", timeout=5000):
                    page.get_by_role("button", name="Sign out", exact=True).click(timeout=4500)
                expect(page).to_have_url(f"{origin}/#/login")
                expect(setup).to_be_visible()
                # The API mode must stay in the same app, including enrollment and retry.
                mode = "cognito-app"
                in_app_steps: list[str] = []

                def challenge(route: Route) -> None:
                    nonlocal authenticated
                    body = route.request.post_data_json
                    step = body["step"]
                    in_app_steps.append(step)
                    if step == "password":
                        next_step = "new-password" if len(in_app_steps) == 1 else "code"
                        route.fulfill(json={"step": next_step, "flow": "first", "expiresIn": 600})
                    elif step == "new-password":
                        route.fulfill(json={"step": "setup", "flow": "pair", "expiresIn": 600,
                                            "key": "SYNTHETICKEYFORLAYOUTONLY",
                                            "qr": "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="})
                    elif step == "setup" and body["flow"] == "pair":
                        route.fulfill(json={"step": "setup", "flow": "retry", "expiresIn": 599, "retry": True})
                    elif step == "cancel":
                        route.fulfill(json={"step": "password"})
                    else:
                        assert body["code"] == "012345"
                        authenticated = True
                        route.fulfill(json={"step": "complete"})

                page.route("**/api/v1/session/challenge", challenge)
                page.goto(f"{origin}/#/")
                page.reload()
                # The centered brand now returns home. Use the dedicated employee link.
                expect(page.locator("header a.logo")).to_have_attribute("href", "#/")
                page.get_by_role("link", name="SR&C log in", exact=True).click(timeout=5000)
                expect(page).to_have_url(f"{origin}/#/login")
                expect(page.get_by_label("Username", exact=True)).to_be_visible()
                expect(page.locator('input[type="email"], dialog[open], [role="dialog"]')).to_have_count(0)
                expect(page.get_by_text("Create an account", exact=True)).to_have_count(0)
                expect(page.get_by_text("Staff log in", exact=True)).to_have_count(0)
                expect(page.get_by_role("heading", name="Employee log in")).to_be_visible()
                expect(guide).to_be_visible()
                page.set_viewport_size({"width": 1366, "height": 850})
                notice = page.get_by_role("region", name="Cookie notice")
                expect(notice).to_have_count(1)
                guide.click()
                check_install_codes()
                expect(notice.get_by_role("button", name="Decline optional")).to_be_visible()
                guide.click()
                page.set_viewport_size({"width": 390, "height": 844})
                def enter_password() -> None:
                    page.get_by_label("Username", exact=True).fill("SyntheticAdmin")
                    page.get_by_label("Password", exact=True).fill("Synthetic fixture only")
                    page.get_by_role("button", name="Log in", exact=True).click()

                enter_password()
                page.get_by_label("New password", exact=True).fill("New fixture only 2!")
                page.get_by_role("button", name="Save and continue").click()
                expect(page.get_by_alt_text("Authenticator enrollment QR code")).to_be_visible()
                expect_uncovered(page.get_by_alt_text("Authenticator enrollment QR code"))
                guide = page.get_by_text("Don’t have an authenticator app?", exact=True)
                expect(page.locator(".login-pair img:visible")).to_have_count(1)
                expect(page.locator(".login-pair img:visible")).to_have_attribute("alt", "Authenticator enrollment QR code")
                page.get_by_text("Use a setup key instead", exact=True).click()
                expect(page.locator(".login-pair code")).to_have_text("SYNTHETICKEYFORLAYOUTONLY")
                guide.focus()
                page.keyboard.press("Enter")
                for width in (320, 390, 768, 1280):
                    page.set_viewport_size({"width": width, "height": 844})
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                    expect(page).to_have_url(f"{origin}/#/login")
                    check_install_codes()
                    expect(page.get_by_alt_text("Authenticator enrollment QR code")).to_be_hidden()
                    expect(page.get_by_label("Six-digit code", exact=True)).to_be_hidden()
                page.get_by_role("button", name="Continue to account setup").click()
                expect(guide).to_be_focused()
                expect(page.get_by_alt_text("Authenticator enrollment QR code")).to_be_visible()
                expect(page.locator(".login-guide img")).to_be_hidden()
                digits = page.get_by_label("Six-digit code", exact=True)
                expect(digits).to_be_visible()
                verify_button = page.get_by_role("button", name="Verify and log in")
                expect(digits).to_have_attribute("autocomplete", "one-time-code")
                digits.fill("123")
                expect(verify_button).to_be_disabled()
                digits.fill("000000")
                verify_button.click()
                expect(page.get_by_role("alert")).to_contain_text("new code")
                expect(digits).to_be_focused()
                expect(digits).to_have_value("")
                expect(page.locator(".login-pair code")).to_have_text("SYNTHETICKEYFORLAYOUTONLY")
                digits.fill("012 345")
                verify_button.click()
                expect(page.get_by_role("heading", name="Staff overview")).to_be_visible()
                authenticated = False
                page.goto(f"{origin}/#/login")
                page.reload()
                enter_password()
                expect(page.get_by_role("heading", name="Enter your code")).to_be_visible()
                expect(digits).to_be_focused()
                expect(page.locator(".login-pair")).to_have_count(0)
                page.get_by_role("button", name="Back to log in").click()
                expect(page.get_by_label("Password", exact=True)).to_have_value("")
                enter_password()
                expect(digits).to_be_focused()
                page.keyboard.type("012345")
                page.keyboard.press("Enter")
                expect(page.get_by_role("heading", name="Staff overview")).to_be_visible()
                page.goto(f"{origin}/#/admin/employees?task=add")
                form = page.get_by_role("form", name="Create employee account")
                expect(form.locator('input[type="password"]')).to_have_count(0)
                form.get_by_label("Username", exact=True).fill("InvitedAdmin")
                form.get_by_label("Work email", exact=True).fill("admin@example.invalid")
                form.get_by_label("Role", exact=True).select_option("Admin")
                form.get_by_role("button", name="Send invitation").click()
                expect(page.get_by_role("status").filter(has_text="Invitation sent")).to_be_visible()
                assert invitations == [{"username": "InvitedAdmin", "role": "Admin", "displayName": "", "email": "admin@example.invalid"}]
                assert in_app_steps == ["password", "new-password", "setup", "setup", "password", "cancel", "password", "code"]
                # Device profiles change browser hints as well as screen size.
                authenticated = False
                for profile, kind, index in [
                    ("iPhone 13", "phone", 0), ("Pixel 7", "phone", 1),
                    ("iPad Pro 11", "tablet", 0), ("Galaxy Tab S4", "tablet", 1),
                    ("iPad desktop mode", "tablet", 0),
                ]:
                    options = dict(playwright.devices["iPad Pro 11" if profile == "iPad desktop mode" else profile])
                    if profile == "iPad desktop mode":
                        options["user_agent"] = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Safari/605.1.15"
                    mobile = browser.new_page(**options)
                    if profile == "iPad desktop mode":
                        mobile.add_init_script("Object.defineProperty(navigator, 'maxTouchPoints', {value: 5})")
                    mobile.route("**/api/v1/session", session)
                    mobile.route("**/api/v1/session/challenge", lambda route: route.fulfill(json={
                        "step": "setup", "flow": "mobile", "expiresIn": 600, "key": "SYNTHETICKEYFORLAYOUTONLY",
                        "qr": "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
                    }))
                    mobile.goto(f"{origin}/#/login")
                    install = mobile.get_by_text("I need an authenticator app", exact=True)
                    install.click()
                    _, name, href = stores[index]
                    expect(mobile.locator(".login-guide a")).to_have_count(1)
                    expect(mobile.get_by_role("link", name=f"Open {name}")).to_have_attribute("href", href)
                    expect_uncovered(mobile.locator(".login-guide a"))
                    expect(mobile.locator(".login-guide img")).to_have_count(0)
                    mobile.get_by_role("button", name="Install on another device").click()
                    other, other_name, other_href = stores[1 - index]
                    mobile.get_by_role("button", name=other, exact=True).click()
                    expect(mobile.get_by_alt_text(f"{other_name} download QR code")).to_be_visible()
                    expect_uncovered(mobile.locator(".login-guide img"))
                    expect(mobile.locator(".login-guide a")).to_have_attribute("href", other_href)
                    mobile.get_by_role("button", name=f"Install on this {kind}").click()
                    expect(mobile.locator(".login-guide img")).to_have_count(0)
                    expect(mobile.locator(".login-guide a")).to_have_attribute("href", href)
                    install.click()
                    mobile.get_by_label("Username", exact=True).fill("SyntheticAdmin")
                    mobile.get_by_label("Password", exact=True).fill("Synthetic fixture only")
                    mobile.get_by_role("button", name="Log in", exact=True).click()
                    install = mobile.get_by_text("Don’t have an authenticator app?", exact=True)
                    expect(mobile.get_by_alt_text("Authenticator enrollment QR code")).to_be_visible()
                    expect_uncovered(mobile.get_by_alt_text("Authenticator enrollment QR code"))
                    expect(mobile.locator(".login-pair img:visible")).to_have_count(1)
                    expect(mobile.locator(".login-guide a")).to_be_hidden()
                    mobile.get_by_text(f"Show setup key for this {kind}", exact=True).click()
                    expect(mobile.locator(".login-pair code")).to_have_text("SYNTHETICKEYFORLAYOUTONLY")
                    expect(mobile.get_by_alt_text("Authenticator enrollment QR code")).to_be_visible()
                    install.click()
                    expect(mobile.locator(".login-guide a")).to_have_attribute("href", href)
                    expect(mobile.locator(".login-pair code")).to_be_hidden()
                    expect(mobile.get_by_alt_text("Authenticator enrollment QR code")).to_be_hidden()
                    mobile.get_by_role("button", name="Continue to account setup").click()
                    expect(mobile.get_by_alt_text("Authenticator enrollment QR code")).to_be_visible()
                    assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth"), profile
                    mobile.close()
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    verify()
    print("Staff MFA browser checks passed.")
