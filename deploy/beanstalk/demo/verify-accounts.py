"""Verify the public account demo with a synthetic profile and a software authenticator."""
from secrets import token_hex, token_urlsafe
from playwright.sync_api import expect, sync_playwright
from verify import digits, scan

BASE = "http://accounts.localhost:4194"


def verify_accounts() -> None:
    """Follow the logo to the dedicated page, then complete both MFA journeys there."""
    address = f"account-{token_hex(4)}@example.org"
    password = token_urlsafe(18)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.set_default_timeout(5000)
        page.goto(BASE + "/#/")
        header = page.get_by_role("banner")
        login = page.get_by_role("main").locator(".login-page")
        opener = header.get_by_role("link", name="SR&C log in", exact=True)
        expect(opener).to_have_attribute("href", "#/login")
        expect(header.locator("a.login-pill")).to_have_attribute("href", "#/work-with-us")
        expect(header.get_by_role("button", name="Log in", exact=True)).to_have_count(0)

        def on_login_page() -> None:
            expect(page).to_have_url(BASE + "/#/login")
            expect(page.get_by_role("dialog")).to_have_count(0)
            expect(login.locator(".login-card")).to_be_visible()

        def click(name: str) -> None:
            on_login_page()
            login.get_by_role("button", name=name, exact=True).click()

        def fit() -> None:
            for width in (320, 390, 768, 1280):
                page.set_viewport_size({"width": width, "height": 740})
                assert login.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), width
                assert header.evaluate("el => el.getBoundingClientRect().height < 90"), width
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            page.set_viewport_size({"width": 390, "height": 844})

        def credentials() -> None:
            login.get_by_label("Email", exact=True).fill(address)
            login.get_by_label("Password", exact=True).fill(password)

        def home() -> None:
            login.get_by_role("link", name="← Back to home").click()
            expect(page).to_have_url(BASE + "/#/")
            expect(login).to_have_count(0)

        opener.click()
        expect(login.get_by_role("heading", name="Log in")).to_be_visible()
        on_login_page()
        expect(login.get_by_role("button", name="Log in", exact=True)).to_be_disabled()
        click("Show password")
        expect(login.locator("input[name=password]")).to_have_attribute("type", "text")
        click("Hide password")
        fit()
        home()
        page.goto(BASE + "/#/about")
        opener.click()
        click("Staff log in")
        expect(login.get_by_label("Username", exact=True)).to_be_visible()
        expect(login.get_by_text("Create an account")).to_have_count(0)
        click("← Back to log in")
        click("Create an account")
        login.get_by_label("Full name").fill("Sample Person")
        credentials()
        click("Continue to setup")
        expect(login.get_by_role("heading", name="Set up your app")).to_be_visible()
        login.get_by_text("I need an authenticator app", exact=True).click()
        expect(login.locator(".login-stores a")).to_have_count(2)
        fit()
        login.get_by_text("I need an authenticator app", exact=True).click()
        secret = scan(page)
        assert page.request.get(BASE + "/api/v1/public-account").json()["profile"] is None
        assert not page.request.get(BASE + "/api/v1/session").json()["authenticated"]
        field = login.get_by_label("Six-digit code")
        # A stale code should leave the same setup screen ready for another entry.
        field.fill(digits(secret, -6))
        click("Verify and continue")
        expect(login.get_by_role("alert")).to_contain_text("new code")
        expect(field).to_be_focused()
        expect(field).to_have_value("")
        field.fill(digits(secret, -1))
        click("Verify and continue")
        expect(login.get_by_role("heading", name="Tell us about yourself")).to_be_visible()
        expect(login.get_by_role("checkbox")).to_have_count(3)
        for label in ("I’m a donor", "I represent a university", "I represent another organization"):
            login.get_by_label(label).check()
        login.get_by_label("University name").fill("Example University")
        login.get_by_label("Organization name").fill("Sample Group")
        fit()
        click("Save profile")
        expect(login.get_by_text("Donor", exact=True)).to_be_visible()
        expect(login.get_by_text("University · Example University")).to_be_visible()
        expect(login.get_by_text("Organization · Sample Group")).to_be_visible()
        expect(login.get_by_text("This affiliation is unverified.", exact=False)).to_be_visible()
        home()
        opener.click()
        click("Edit profile")
        login.get_by_label("Full name").fill("Updated Sample")
        click("Save profile")
        expect(login.get_by_role("heading", name="Updated Sample")).to_be_visible()
        click("Sign out")
        credentials()
        click("Log in")
        expect(field).to_be_focused()
        field.fill(digits(secret, 1))
        click("Verify and log in")
        expect(login.get_by_role("heading", name="Updated Sample")).to_be_visible()
        assert not page.request.get(BASE + "/api/v1/session").json()["authenticated"]
        page.reload()
        on_login_page()
        expect(login.get_by_role("heading", name="Updated Sample")).to_be_visible()
        click("Sign out")
        expect(login.get_by_role("heading", name="Log in")).to_be_visible()
        home()
        opener.click()
        expect(page.get_by_role("heading", name="Log in", exact=True)).to_be_visible()
        page.goto(BASE + "/#/admin")
        expect(page.get_by_role("heading", name="Employee log in")).to_be_visible()
        browser.close()


if __name__ == "__main__":
    verify_accounts()
    print("PASS public account enrollment, returning login, profile edits, staff separation and logo navigation without dialogs.")
