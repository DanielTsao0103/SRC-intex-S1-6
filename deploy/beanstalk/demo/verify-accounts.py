"""Verify the public account demo with a synthetic profile and a software authenticator."""
from secrets import token_hex, token_urlsafe
from playwright.sync_api import expect, sync_playwright
from verify import digits, scan

BASE = "http://accounts.localhost:4194"


def verify_accounts() -> None:
    """Keep the inquiry mounted through enrollment, profile changes and returning login."""
    address = f"account-{token_hex(4)}@example.org"
    password = token_urlsafe(18)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.set_default_timeout(5000)
        page.goto(BASE + "/#/inquiry?type=donor")
        page.locator("#message").fill("Please keep this unfinished inquiry.")
        header = page.get_by_role("banner")
        dialog = page.get_by_role("dialog", name="SR&C account")
        opener = header.locator("button.account-open")

        def click(name: str) -> None:
            dialog.get_by_role("button", name=name, exact=True).click()

        def fit() -> None:
            for width in (320, 390, 768, 1280):
                page.set_viewport_size({"width": width, "height": 740})
                assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), width
                assert header.evaluate("el => el.getBoundingClientRect().height < 90"), width
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            page.set_viewport_size({"width": 390, "height": 844})

        def credentials() -> None:
            dialog.get_by_label("Email", exact=True).fill(address)
            dialog.get_by_label("Password", exact=True).fill(password)

        def close() -> None:
            page.keyboard.press("Escape")
            expect(dialog).to_have_count(0)
            expect(page).to_have_url(BASE + "/#/inquiry?type=donor")
            expect(page.locator("#message")).to_have_value("Please keep this unfinished inquiry.")
            expect(opener).to_be_focused()

        opener.click()
        expect(dialog.get_by_role("heading", name="Log in")).to_be_visible()
        fit()
        click("Staff log in")
        expect(dialog.get_by_label("Username", exact=True)).to_be_visible()
        expect(dialog.get_by_text("Create an account")).to_have_count(0)
        click("← Back to log in")
        click("Create an account")
        dialog.get_by_label("Full name").fill("Sample Person")
        credentials()
        click("Continue to setup")
        expect(dialog.get_by_role("heading", name="Set up your app")).to_be_visible()
        dialog.get_by_text("I need an authenticator app", exact=True).click()
        expect(dialog.locator(".login-stores a")).to_have_count(2)
        fit()
        dialog.get_by_text("I need an authenticator app", exact=True).click()
        secret = scan(page)
        assert page.request.get(BASE + "/api/v1/public-account").json()["profile"] is None
        assert not page.request.get(BASE + "/api/v1/session").json()["authenticated"]
        field = dialog.get_by_label("Six-digit code")
        # A stale code should leave the same setup screen ready for another entry.
        field.fill(digits(secret, -6))
        click("Verify and continue")
        expect(dialog.get_by_role("alert")).to_contain_text("new code")
        expect(field).to_be_focused()
        expect(field).to_have_value("")
        field.fill(digits(secret, -1))
        click("Verify and continue")
        expect(dialog.get_by_role("heading", name="Tell us about yourself")).to_be_visible()
        expect(dialog.get_by_role("checkbox")).to_have_count(3)
        for label in ("I’m a donor", "I represent a university", "I represent another organization"):
            dialog.get_by_label(label).check()
        dialog.get_by_label("University name").fill("Example University")
        dialog.get_by_label("Organization name").fill("Sample Group")
        fit()
        click("Save profile")
        expect(dialog.get_by_text("Donor", exact=True)).to_be_visible()
        expect(dialog.get_by_text("University · Example University")).to_be_visible()
        expect(dialog.get_by_text("Organization · Sample Group")).to_be_visible()
        expect(dialog.get_by_text("This affiliation is unverified.", exact=False)).to_be_visible()
        close()
        expect(opener).to_have_text("My profile")
        opener.click()
        click("Edit profile")
        dialog.get_by_label("Full name").fill("Updated Sample")
        click("Save profile")
        expect(dialog.get_by_role("heading", name="Updated Sample")).to_be_visible()
        click("Sign out")
        credentials()
        click("Log in")
        expect(field).to_be_focused()
        field.fill(digits(secret, 1))
        click("Verify and log in")
        expect(dialog.get_by_role("heading", name="Updated Sample")).to_be_visible()
        assert not page.request.get(BASE + "/api/v1/session").json()["authenticated"]
        close()
        page.reload()
        opener.click()
        expect(dialog.get_by_role("heading", name="Updated Sample")).to_be_visible()
        click("Sign out")
        expect(dialog.get_by_role("heading", name="Log in")).to_be_visible()
        click("Close account window")
        page.goto(BASE + "/#/login")
        expect(page.get_by_role("heading", name="Log in", exact=True)).to_be_visible()
        page.goto(BASE + "/#/admin")
        expect(page.get_by_role("heading", name="Employee log in")).to_be_visible()
        browser.close()


if __name__ == "__main__":
    verify_accounts()
    print("PASS public account enrollment, returning login, profile edits, staff separation and page continuity.")
