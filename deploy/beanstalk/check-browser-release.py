"""Exercise real page startup during a release. Requires Playwright and Chrome."""
import argparse
import json
import time
from datetime import datetime, timezone
from typing import Any

from playwright.sync_api import Browser, Error, expect, sync_playwright

SITE = "https://solomonriseandcare.1-06.is404.net/"


def check_page(browser: Browser) -> dict[str, Any]:
    """A new profile prevents a warm asset cache from masking mixed releases."""
    context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(8000)
    failures: list[str] = []
    started = datetime.now(timezone.utc).isoformat()

    def observe(response: Any) -> None:
        if response.url.startswith(SITE) and response.status >= 400:
            path = response.url[len(SITE):].split("?")[0]
            failures.append(f"{response.status} {path}")

    page.on("response", observe)
    page.on("pageerror", lambda _: failures.append("uncaught browser error"))
    try:
        page.goto(SITE + "#/work-with-us", wait_until="domcontentloaded")
        page.get_by_role("link", name="Start a donor inquiry").first.click()
        expect(page.locator("#type")).to_have_value("donor")
        expect(page.locator('input[name="sourcePage"]')).to_have_value("#/work-with-us")
    except (Error, AssertionError) as error:
        failures.append(type(error).__name__)
    finally:
        context.close()
    return {"at": started, "failures": failures}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("seconds", nargs="?", type=int, default=900)
    args = parser.parse_args()
    if not 1 <= args.seconds <= 7200:
        parser.error("duration must be between 1 and 7200 seconds")
    total = failed = 0
    with sync_playwright() as driver:
        browser = driver.chromium.launch(channel="chrome", headless=True)
        end = time.monotonic() + args.seconds
        try:
            while time.monotonic() < end:
                result = check_page(browser)
                total += 1
                failed += bool(result["failures"])
                print(json.dumps(result), flush=True)
                time.sleep(max(0, min(5, end - time.monotonic())))
        except KeyboardInterrupt:
            # Ctrl+C also reaches Playwright's driver. Its context manager
            # handles shutdown even when the browser pipe has already closed.
            pass
        else:
            browser.close()
    print(json.dumps({"checks": total, "failed": failed}))
    return int(failed > 0 or total == 0)


if __name__ == "__main__":
    raise SystemExit(main())
