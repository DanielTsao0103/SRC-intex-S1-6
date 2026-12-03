"""Exercise the built staff login with synthetic session responses and no cloud connection."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import Route, expect, sync_playwright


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
                    if mode == "cognito":
                        body["signInMethod"] = mode
                    if authenticated:
                        body.update(user=staff, csrfToken="synthetic-csrf")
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
                page.route("**/api/v1/staff-accounts", lambda route: route.fulfill(json={"accounts": [staff]}))
                page.route("**/auth/login", lambda route: route.fulfill(body="Local stand-in for provider navigation"))
                page.route("**/auth/enroll", lambda route: route.fulfill(body="Local stand-in for first-time setup"))
                page.goto(f"{origin}/#/login")
                expect(page.get_by_role("button", name="Try again")).to_be_visible()
                expect(page.get_by_label("Password", exact=True)).to_have_count(0)
                mode = "password"
                page.get_by_role("button", name="Try again").click()
                expect(page.get_by_label("Password", exact=True)).to_be_visible()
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
                    ("iPhone · App Store", "https://apps.apple.com/us/app/google-authenticator/id388497605"),
                    ("Android · Google Play", "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2"),
                ]
                expect(page.get_by_text("Scan a QR code", exact=True)).to_be_hidden()
                guide.focus()
                page.keyboard.press("Enter")
                expect(page.get_by_text("Scan a QR code", exact=True)).to_be_visible()
                expect(page.get_by_text("Enter a setup key", exact=True)).to_be_visible()
                expect(page.get_by_text("Keep your QR code, setup key", exact=False)).to_be_visible()
                for label, href in stores:
                    link = page.get_by_role("link", name=label)
                    expect(link).to_have_attribute("href", href)
                    expect(link).to_have_attribute("target", "_blank")
                    expect(link).to_have_attribute("rel", "noopener noreferrer")
                    page.keyboard.press("Tab")
                    expect(link).to_be_focused()
                page.keyboard.press("Tab")
                expect(setup).to_be_focused()
                help_link = page.get_by_text("Need help signing in?", exact=True)
                help_link.focus()
                page.keyboard.press("Enter")
                expect(page.get_by_text("Lost your phone?", exact=True)).to_be_visible()
                expect(page.get_by_text("Limited coverage?", exact=True)).to_be_visible()
                for width in (320, 390, 768, 1280):
                    page.set_viewport_size({"width": width, "height": 844})
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                    assert setup.bounding_box()["height"] >= 44
                    for label, _ in stores:
                        box = page.get_by_role("link", name=label).bounding_box()
                        assert box["height"] >= 44 and 0 <= box["x"] <= width - box["width"], width
                page.set_viewport_size({"width": 390, "height": 844})
                setup.click()
                expect(page).to_have_url(f"{origin}/auth/enroll")
                page.goto(f"{origin}/#/login?staffAuth=mfa_required")
                expect(page.get_by_text("Your staff password and authenticator stay the same.", exact=False)).to_be_visible()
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
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    verify()
    print("Staff MFA browser checks passed.")
