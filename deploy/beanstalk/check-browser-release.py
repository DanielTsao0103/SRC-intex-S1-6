"""Exercise real page startup during a release. Requires Playwright and Chrome."""
import argparse
import json
import signal
import time
from datetime import datetime, timezone
from threading import Event
from typing import Any
from urllib.parse import urlsplit

from playwright.sync_api import Browser, Error, Request, TimeoutError, expect, sync_playwright

SITE = "https://solomonriseandcare.1-06.is404.net/"


# Never copy unrecognized browser errors, URLs or query strings into release evidence.
NETWORK_ERRORS = {
    "net::ERR_CONNECTION_CLOSED", "net::ERR_CONNECTION_RESET", "net::ERR_CONNECTION_REFUSED",
    "net::ERR_CONNECTION_TIMED_OUT", "net::ERR_TIMED_OUT", "net::ERR_NAME_NOT_RESOLVED",
    "net::ERR_NAME_RESOLUTION_FAILED", "net::ERR_DNS_TIMED_OUT", "net::ERR_EMPTY_RESPONSE",
    "net::ERR_INTERNET_DISCONNECTED", "net::ERR_NETWORK_CHANGED", "net::ERR_ADDRESS_UNREACHABLE",
}


def check_page(browser: Browser) -> dict[str, Any]:
    """A new profile prevents a warm asset cache from masking mixed releases."""
    context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(8000)
    failures: list[str] = []
    http_errors: set[Request] = set()
    started = datetime.now(timezone.utc).isoformat()

    def observe(response: Any) -> None:
        if response.url.startswith(SITE) and response.status >= 400:
            http_errors.add(response.request)
            failures.append(f"{response.status} {urlsplit(response.url).path}")

    def network_failure(request: Request) -> None:
        # Chrome may also report a failed resource after a 502. Keep the HTTP status once.
        if request.url.startswith(SITE) and request not in http_errors:
            code = request.failure if request.failure in NETWORK_ERRORS else "network-error"
            failures.append(f"{code} {urlsplit(request.url).path}")

    page.on("response", observe)
    page.on("requestfailed", network_failure)
    page.on("pageerror", lambda _: failures.append("uncaught browser error"))
    try:
        page.goto(SITE + "#/work-with-us", wait_until="domcontentloaded")
        page.get_by_role("link", name="Start a donor inquiry").first.click()
        expect(page.locator("#type")).to_have_value("donor")
        expect(page.locator('input[name="sourcePage"]')).to_have_value("#/work-with-us")
    except (TimeoutError, AssertionError) as error:
        failures.append("TimeoutError" if isinstance(error, TimeoutError) else "AssertionError")
    except Error:
        if not failures:
            failures.append("browser-error")
    finally:
        # Closing a successful round may cancel outstanding optional resources.
        page.remove_listener("requestfailed", network_failure)
        context.close()
    return {"at": started, "failures": failures}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("seconds", nargs="?", type=int, default=900)
    args = parser.parse_args()
    if not 1 <= args.seconds <= 7200:
        parser.error("duration must be between 1 and 7200 seconds")
    total = failed = 0
    # Ctrl+C requests a stop between rounds. Do not close Chrome during a navigation.
    stop = Event()
    signal.signal(signal.SIGINT, lambda *_: stop.set())
    with sync_playwright() as driver:
        browser = driver.chromium.launch(channel="chrome", headless=True, handle_sigint=False)
        end = time.monotonic() + args.seconds
        try:
            while not stop.is_set() and time.monotonic() < end:
                result = check_page(browser)
                total += 1
                failed += bool(result["failures"])
                print(json.dumps(result), flush=True)
                stop.wait(max(0, min(5, end - time.monotonic())))
        finally:
            if browser.is_connected():
                browser.close()
    print(json.dumps({"checks": total, "failed": failed}))
    return int(failed > 0 or total == 0)


if __name__ == "__main__":
    raise SystemExit(main())
