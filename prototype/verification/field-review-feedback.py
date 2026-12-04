"""Exercise the connected staff route in Chromium with synthetic, read-only responses."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.environ.get('STAFF_TEST_URL', 'http://127.0.0.1:5186').rstrip('/')
if urlsplit(BASE).hostname not in {'localhost', '127.0.0.1', '::1'}:
    raise ValueError('Use a loopback frontend with synthetic API responses.')


def check_feedback(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 740})
    staff = {'id': '100', 'role': 'Editor', 'username': 'fixture', 'displayName': 'Test staff'}
    rows = [
        {'entryId': str(item), 'revisionId': str(item + 10), 'target': 'Test project',
         'entryType': 'visit', 'date': '2026-12-03', 'pillar': 'EDU', 'delivered': True,
         'reviewStatus': 'pending', 'photoCount': 0}
        for item in range(6, 1, -1)
    ]
    record = {
        'capture': {'entryId': '6', 'revisionId': '16', 'version': 1, 'snapshot': {
            'entryType': 'visit', 'date': '2026-12-03', 'note': 'Synthetic field entry',
            'location': {'latitude': 0, 'longitude': 0, 'accuracy': 10, 'capturedAt': '2026-12-03'},
            'metrics': {'minutes': 2},
        }},
        'photos': [], 'grants': [], 'reviews': [], 'history': [], 'conflicts': [],
    }
    reply = {'entries': rows, 'next': None}
    reads = []
    writes = []

    def respond(route):
        if route.request.method != 'GET':
            writes.append(route.request.method)
            route.abort()
            return
        url = urlsplit(route.request.url)
        path = url.path.removeprefix('/api/v1')
        if path == '/field/records':
            reads.append(url.query)
            if reply is None:
                route.abort()
                return
        data = {
            '/session': {'authenticated': True, 'signInMethod': 'cognito-app', 'user': staff},
            '/field/records/options': {'staffId': staff['id'], 'role': staff['role']},
            '/field/records': reply,
            '/field/records/16': record,
        }
        route.fulfill(json=data.get(path, {}))

    page.route('**/api/v1/**', respond)
    page.goto(BASE + '/#/admin/field-review?status=pending')
    workspace = page.get_by_role('region', name='Connected staff field review')
    status = workspace.get_by_role('status').first
    refresh = workspace.get_by_role('button', name='Refresh database entries')
    entry = workspace.get_by_role('button', name='Review entry 6', exact=True)
    heading = workspace.get_by_role('heading', name='Entry 6, revision 1')
    expect(status).to_have_text('Database refreshed. 5 entries loaded.')
    refresh.press('Enter')
    expect(status).to_have_text('Database refreshed. 5 entries loaded.')
    expect(refresh).to_be_focused()
    assert reads == ['review=pending', 'review=pending']

    entry.click()
    expect(heading).to_be_focused()
    expect(heading).to_be_in_viewport()
    reason = workspace.get_by_role('textbox', name='Decision or correction reason')
    reason.fill('Unsaved synthetic reason')
    entry.press('Enter')
    expect(heading).to_be_focused()
    expect(heading).to_be_in_viewport()
    expect(reason).to_have_value('Unsaved synthetic reason')

    reply = None
    refresh.click()
    expect(status).to_contain_text('Could not load database entries.')
    expect(entry).to_be_visible()
    reply = {'entries': [], 'next': None}
    refresh.click()
    expect(status).to_have_text('Database refreshed. No matching entries.')
    expect(entry).to_have_count(0)
    assert not writes, 'Opening and refreshing the queue must remain read-only.'
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=os.environ.get('CHROMIUM_CHANNEL'))
    for width in (390, 1280):
        check_feedback(browser, width)
    browser.close()
print('PASS connected Field review at 390 and 1280 CSS pixels')
