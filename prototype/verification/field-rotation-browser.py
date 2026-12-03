"""Serve two local field builds as alternating instances during a rollout.

Pass the previous and candidate dist/field directories. Verify that a new
installation can retry stale HTML, then reopen a real draft without a network.
"""
from argparse import ArgumentParser
from contextlib import contextmanager
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from typing import Iterator
from urllib.parse import urlsplit

from playwright.sync_api import BrowserContext, Page, Playwright, expect, sync_playwright


@contextmanager
def mixed_server(document: Path, worker: Path, assets: Path, stale: int) -> Iterator[str]:
    """Use the opposite build for assets and the first few worker installs."""
    replies = [document] * stale

    class Fixture(BaseHTTPRequestHandler):
        def log_message(self, *_args) -> None:
            pass

        def do_GET(self) -> None:
            route = urlsplit(self.path).path
            if not route.startswith('/field/'):
                self.send_error(404)
                return
            name = route.removeprefix('/field/')
            root = assets
            if not name:
                root = document
            elif name == 'sw.js':
                root = worker
            elif name == 'index.html':
                root = replies.pop() if replies else worker
            path = (root / (name or 'index.html')).resolve()
            if root not in path.parents or not path.is_file():
                self.send_error(404)
                return
            data = path.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', guess_type(str(path))[0] or 'application/octet-stream')
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(data)

    with ThreadingHTTPServer(('127.0.0.1', 0), Fixture) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/field/'
            assert not replies, 'The worker skipped the stale-response exercise'
        finally:
            server.shutdown()
            thread.join()


def open_records(browser: BrowserContext, base: str, expected: str) -> Page:
    """Confirm the cached bytes belong to the worker that prepared offline use."""
    page = browser.new_page()
    page.goto(base, wait_until='domcontentloaded')
    expect(page.locator('main h1')).to_have_text('Records')
    expect(page.get_by_text('Ready to open offline on this browser.')).to_be_visible(timeout=12000)
    digest = page.evaluate("""async () => {
        const cached = await caches.match(new URL('index.html', location.href).href, {ignoreVary: true});
        const bytes = await crypto.subtle.digest('SHA-256', await cached.arrayBuffer());
        return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    }""")
    assert digest == expected, 'Offline HTML belongs to a different release'
    return page


def exercise(pw: Playwright, document: Path, worker: Path, assets: Path, stale: int) -> None:
    expected = sha256((worker / 'index.html').read_bytes()).hexdigest()
    with TemporaryDirectory() as profile, mixed_server(document, worker, assets, stale) as base:
        def launch() -> BrowserContext:
            return pw.chromium.launch_persistent_context(profile, headless=True, viewport={'width': 320, 'height': 740})

        with launch() as browser:
            page = open_records(browser, base, expected)
            page.get_by_role('link', name='+ New').click()
            page.locator('[name=project]').select_option(index=1)
            page.locator('[name=pillar]').select_option(index=1)
            page.locator('[name=note]').fill('Fictional retained visit')
            page.get_by_role('button', name='Save on this browser').click()
            expect(page.locator('.saved-records > li')).to_have_count(1)
        with launch() as browser:
            browser.set_offline(True)
            page = open_records(browser, base, expected)
            expect(page.locator('.saved-records > li')).to_contain_text('Fictional retained visit')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('previous', type=Path)
    parser.add_argument('candidate', type=Path)
    args = parser.parse_args()
    old, new = args.previous.resolve(), args.candidate.resolve()
    assert (old / 'index.html').read_bytes() != (new / 'index.html').read_bytes(), 'Use two distinct field builds'
    with sync_playwright() as playwright:
        exercise(playwright, old, new, new, stale=2)
        # Legacy workers lack the integrity check. Give those their original entry.
        exercise(playwright, new, old, old, stale=int('integrity:' in (old / 'sw.js').read_text()))
    print('PASS mixed field releases, worker cache digests and offline Chromium restarts in both directions.')
