"""Exercise the built field app with a fresh local Chromium profile and a fictional GPS position.

Run npm run build in prototype, serve its dist directory on loopback, then run
python3 prototype/verification/field-local-photos.py http://127.0.0.1:4173/field/
The service worker, IndexedDB, image compression and browser restarts are real.
Only the API bootstrap is simulated. This checks local durability and delivery labels.
"""
from argparse import ArgumentParser
from base64 import b64decode
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import BrowserContext, Page, Route, expect, sync_playwright


# One fictional pixel, with no people or identifying image metadata.
PNG = b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')


def queue_photo(page: Page, index: int) -> None:
    """Save and explicitly stage one visit without leaving the offline app."""
    page.get_by_role('link', name='+ New').click()
    page.locator('[name=project]').select_option(label='Fictional project A')
    page.locator('[name=pillar]').select_option(label='Education')
    page.locator('[name=note]').fill(f'Offline record {index}')
    page.get_by_label('Add photos').set_input_files({'name': 'test.png', 'mimeType': 'image/png', 'buffer': PNG})
    page.get_by_label('I listed every').check()
    page.get_by_role('button', name='Save on this browser').click()
    page.get_by_role('link', name='Review & send').click()
    page.get_by_role('button', name='Add to local queue').click()
    expect(page.get_by_text('Local only', exact=True)).to_have_count(index + 1)
    page.get_by_role('link', name='Records', exact=True).click()


def verify_reopen(page: Page, original: set[str]) -> None:
    """Reopen and decode every saved JPEG while the browser is still offline."""
    expect(page.get_by_text('Local only', exact=True)).to_have_count(10)
    assert set(page.locator('.saved-records .record-id').all_inner_texts()) == original
    for index in range(10):
        card = page.locator('.saved-records > li').filter(has_text=f'Offline record {index}')
        card.get_by_role('button', name='Edit saved record').click()
        expect(page.locator('[name=note]')).to_have_value(f'Offline record {index}')
        preview = page.get_by_role('img', name='Attached practice photo')
        expect(preview).to_be_visible()
        preview.evaluate('image => image.decode()')
        page.get_by_role('link', name='Records', exact=True).click()


def check(base: str) -> None:
    """Install, close, reopen offline, then reconnect to a synthetic text-only service."""
    url = urlsplit(base)
    if url.hostname not in {'localhost', '127.0.0.1', '::1'} or url.scheme != 'http' or url.path != '/field/':
        raise ValueError('Serve the built /field/ app over HTTP on loopback.')
    with sync_playwright() as pw, TemporaryDirectory() as profile:
        def launch() -> BrowserContext:
            return pw.chromium.launch_persistent_context(
                profile, headless=True, viewport={'width': 320, 'height': 740},
                permissions=['geolocation'], geolocation={'latitude': 0, 'longitude': 0},
            )

        with launch() as browser:
            page = browser.new_page()
            page.goto(base, wait_until='networkidle')
            expect(page.get_by_text('Ready to open offline on this browser.')).to_be_visible()
            browser.set_offline(True)
            page.reload(wait_until='networkidle')
            expect(page.get_by_text('Offline', exact=True)).to_be_visible()
            for index in range(10):
                queue_photo(page, index)
            original = set(page.locator('.saved-records .record-id').all_inner_texts())
            assert len(original) == 10

        with launch() as browser:
            calls = []

            def fixture(route: Route) -> None:
                calls.append((route.request.method, urlsplit(route.request.url).path))
                route.fulfill(json={
                    'staffId': '71', 'actorId': '81', 'supportedTypes': ['visit'], 'mediaSupported': False,
                    'targets': [{'kind': 'project', 'id': '30', 'name': 'Fictional project', 'pillar': 'EDU'}],
                })

            browser.route('**/api/v1/**', fixture)
            browser.set_offline(True)
            page = browser.new_page()
            page.goto(base, wait_until='networkidle')
            verify_reopen(page, original)
            page.get_by_role('link', name='Review & send').click()
            expect(page.get_by_text('10 queued entries can’t be sent.', exact=False)).to_be_visible()
            browser.set_offline(False)
            page.get_by_role('button', name='Check database connection').click()
            expect(page.get_by_text('Connected staff account:', exact=False)).to_be_visible()
            expect(page.get_by_label('Actual project/business')).to_have_count(0)
            expect(page.get_by_role('button', name='Send test visit')).to_have_count(0)
            assert calls == [('GET', '/api/v1/field/bootstrap')]
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('base')
    check(parser.parse_args().base)
    print('PASS ten distinct offline records, ten decoded photos after restart and accurate local-only status.')
