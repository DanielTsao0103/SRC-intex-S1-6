"""Check the running loopback app through the blank Cognito form. No credentials are entered."""
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:4191"
PROVIDER = "https://src-staff-staging-m4bp8naqx.auth.us-west-1.amazoncognito.com"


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
            page.get_by_text("Continue to staff sign-in", exact=True).click()
        params = parse_qs(urlsplit(authorization.value.url).query)
        assert params["response_type"] == ["code"] and params["scope"] == ["openid"]
        assert params["client_id"] == ["4egla457hhmcdkn06cnnbrpfb4"]
        assert params["redirect_uri"] == [f"{BASE}/auth/callback"]
        assert params["acr_values"] == ["urn:cognito:loa:4"]
        assert params["code_challenge_method"] == ["S256"]
        assert all(params.get(key) for key in ("state", "nonce", "code_challenge"))
        page.wait_for_url(f"{PROVIDER}/login**")
        expect(page.locator('input[type="password"]').first).to_be_visible()
        browser.close()
        print("PASS staging staff button, authorization code, PKCE, MFA request and Cognito form.")


if __name__ == "__main__":
    verify()
