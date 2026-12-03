"""Test an isolated demo instance with Chromium and a software QR reader."""
import base64
import hashlib
import hmac
import os
import secrets
import socket
import subprocess
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import cv2
import numpy as np
from playwright.sync_api import Page, expect, sync_playwright


def scan(page: Page) -> str:
    """Decode the rendered QR locally, without storing an image or logging the key."""
    image = page.get_by_role("img", name="Authenticator enrollment QR code")
    expect(image).to_be_visible()
    png = base64.b64decode(image.get_attribute("src").split(",")[1])
    pixels = cv2.imdecode(np.frombuffer(png, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    uri, _, _ = cv2.QRCodeDetector().detectAndDecode(pixels)
    assert uri.startswith("otpauth://totp/"), "Expect a readable TOTP QR"
    secret = parse_qs(urlparse(uri).query)["secret"][0]
    assert secret == page.locator("details code").text_content()
    return secret


def digits(secret: str, offset: int = 0) -> str:
    """Use a separate implementation to model a phone's 30-second clock."""
    step = (int(time.time() / 30) + offset).to_bytes(8, "big")
    mac = hmac.new(base64.b32decode(secret), step, hashlib.sha1).digest()
    start = mac[-1] & 15
    number = int.from_bytes(mac[start:start + 4], "big") & 0x7fffffff
    return f"{number % 1_000_000:06}"


def verify(base: str) -> None:
    """Exercise enrollment, a fresh login and authenticator replacement."""
    password = secrets.token_urlsafe(18)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page()
        page.set_default_timeout(4500)

        def click(label: str) -> None:
            page.get_by_role("button", name=label, exact=True).click()

        def enter_login() -> None:
            page.goto(base + "/#/login")
            click("Continue to staff sign-in")

        def dashboard() -> None:
            expect(page.get_by_role("heading", name="Staff overview")).to_be_visible()
            expect(page).to_have_url(base + "/#/admin")

        page.goto(base + "/#/login")
        click("Set up authenticator")
        original = scan(page)
        page.get_by_label("Choose a demo password").fill(password)
        page.get_by_label("Six-digit code").fill(digits(original, -1))
        click("Confirm authenticator")
        recovery = page.locator("form > code").inner_text()
        click("Continue to staff dashboard")
        dashboard()
        click("Sign out")
        click("Continue to staff sign-in")
        page.get_by_label("Demo password").fill(password)
        page.get_by_label("Six-digit code").fill(digits(original))
        click("Sign in")
        dashboard()
        click("Sign out")
        click("Continue to staff sign-in")
        click("Lost your phone?")
        page.get_by_label("Demo password").fill(password)
        page.get_by_label("Recovery key").fill(recovery)
        click("Set up replacement")
        replacement = scan(page)
        assert original != replacement
        page.get_by_label("Six-digit code").fill(digits(replacement, -1))
        click("Confirm authenticator")
        assert page.locator("form > code").inner_text() != recovery
        click("Continue to staff dashboard")
        dashboard()
        click("Sign out")
        click("Continue to staff sign-in")
        click("Lost your phone?")
        page.get_by_label("Demo password").fill(password)
        page.get_by_label("Recovery key").fill(recovery)
        click("Set up replacement")
        expect(page.get_by_role("alert")).to_contain_text("recovery key")
        enter_login()
        page.get_by_label("Demo password").fill(password)
        page.get_by_label("Six-digit code").fill(digits(replacement))
        click("Sign in")
        dashboard()
        browser.close()


if __name__ == "__main__":
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    server = subprocess.Popen(
        ["node", "local.mjs"], cwd=Path(__file__).parent,
        env={**os.environ, "DEMO_PORT": str(port)}, stdout=subprocess.PIPE, text=True,
    )
    try:
        assert "ready" in server.stdout.readline()
        verify(f"http://localhost:{port}")
        print("PASS QR enrollment, login, sign-out, recovery, old key retirement and replacement login.")
    finally:
        server.terminate()
        server.wait(timeout=8)
