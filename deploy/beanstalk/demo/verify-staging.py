"""Verify the staging login form without submitting a password or enrolling any device."""
from os import environ
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import Page, expect, sync_playwright

BASE = "http://127.0.0.1:4191"
PROVIDER = "https://src-staff-staging-m4bp8naqx.auth.us-west-1.amazoncognito.com"


def check_username(page: Page, variable: str) -> None:
    """Optionally verify an approved test identity reaches the password step."""
    username = page.get_by_role("textbox", name="Username", exact=True)
    next_step = page.get_by_role("button", name="Next", exact=True)
    expect(username).to_be_visible()
    expect(next_step).to_be_enabled()
    if demo_name := environ.get(variable):
        origin = urlsplit(page.url)
        assert f"{origin.scheme}://{origin.netloc}" == PROVIDER
        username.fill(demo_name)
        next_step.click()
        expect(page.locator('input[type="password"]').first).to_be_visible(timeout=12000)
        print(f"PASS {variable} advanced to the password step.")


def verify() -> None:
    """Use a fresh browser so testing never changes the employee's own login flow."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page()
        page.set_default_timeout(15000)
        session = page.request.get(f"{BASE}/api/v1/session")
        assert session.ok and session.json() == {"authenticated": False, "signInMethod": "cognito"}
        page.goto(f"{BASE}/#/login")
        with page.expect_request(f"{PROVIDER}/oauth2/authorize?*") as authorization:
            page.get_by_role("button", name="Continue to staff sign-in", exact=True).click()
        params = parse_qs(urlsplit(authorization.value.url).query)
        assert params["response_type"] == ["code"] and params["scope"] == ["openid"]
        assert params["client_id"] == ["3iqq4u9co6hqsnlqoom271gq5q"]
        assert params["redirect_uri"] == [f"{BASE}/auth/callback"]
        assert params["acr_values"] == ["urn:cognito:loa:4"]
        assert params["code_challenge_method"] == ["S256"]
        assert all(params.get(key) for key in ("state", "nonce", "code_challenge"))
        page.wait_for_url(f"{PROVIDER}/login**")
        check_username(page, "STAGING_RETURNING_USERNAME")
        # Invited users must be able to register TOTP before requesting a step-up.
        page.goto(f"{BASE}/#/login")
        with page.expect_request(f"{PROVIDER}/oauth2/authorize?*") as enrollment:
            page.get_by_role("button", name="Set up authenticator", exact=True).click()
        setup = parse_qs(urlsplit(enrollment.value.url).query)
        assert "acr_values" not in setup
        for key in ("client_id", "redirect_uri", "scope", "response_type", "code_challenge_method", "prompt"):
            assert setup[key] == params[key]
        for key in ("state", "nonce", "code_challenge"):
            assert setup[key] and setup[key] != params[key]
        page.wait_for_url(f"{PROVIDER}/login**")
        check_username(page, "STAGING_DEMO_USERNAME")
        browser.close()
        print("PASS staging staff button, authorization code, PKCE, MFA request and Cognito form.")


if __name__ == "__main__":
    verify()
