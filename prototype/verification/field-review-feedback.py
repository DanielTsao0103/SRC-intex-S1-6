"""Exercise the connected staff route in Chromium with synthetic, read-only responses."""
import os
from urllib.parse import parse_qs, urlsplit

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
        for item in range(25, 5, -1)
    ]
    rows[0]['target'] = 'A long synthetic project name ' * 5
    record = {
        'capture': {'entryId': '6', 'revisionId': '16', 'version': 1, 'snapshot': {
            'entryType': 'visit', 'date': '2026-12-03', 'note': 'Synthetic field entry',
            'location': {'latitude': 0, 'longitude': 0, 'accuracy': 10, 'capturedAt': '2026-12-03'},
            'metrics': {'minutes': 2},
        }},
        'photos': [{'id': '42', 'alt': 'Synthetic wide field photo', 'bytes': 120, 'offset': 120, 'complete': True}], 'grants': [], 'reviews': [], 'history': [], 'conflicts': [],
    }
    reply = {'entries': rows, 'next': '16'}
    older = {**rows[-1], 'entryId': '5', 'revisionId': '15'}
    approved = {**older, 'reviewStatus': 'approved'}
    reads = []
    detail_reads = []
    writes = []
    held = []
    delay_next = False
    fail_next = False

    def respond(route):
        if route.request.method != 'GET':
            writes.append(route.request.method)
            route.abort()
            return
        url = urlsplit(route.request.url)
        path = url.path.removeprefix('/api/v1')
        queue_reply = reply
        if path == '/field/records':
            query = parse_qs(url.query)
            reads.append(query)
            if reply is None:
                route.abort()
                return
            if query.get('before') == ['16']:
                queue_reply = {'entries': [older], 'next': None}
            elif query.get('review') != ['pending']:
                queue_reply = {'entries': [approved], 'next': None}
        if path == '/field/records/16/photos/42/bytes':
            route.fulfill(content_type='image/svg+xml', body=(
                '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="360">'
                '<rect width="1280" height="360" fill="navy"/></svg>'
            ))
            return
        revision = path.split('/')[-1]
        if path.startswith('/field/records/') and revision.isdigit():
            detail_reads.append(path)
            capture = {**record['capture'], 'entryId': str(int(revision) - 10), 'revisionId': revision}
            response = {**record, 'capture': capture}
            if delay_next:
                held.append((route, response))
                return
            if fail_next:
                route.abort()
                return
            route.fulfill(json=response)
            return
        data = {
            '/session': {'authenticated': True, 'signInMethod': 'cognito-app', 'user': staff},
            '/field/records/options': {'staffId': staff['id'], 'role': staff['role']},
            '/field/records': queue_reply,
        }
        route.fulfill(json=data.get(path, {}))

    page.route('**/api/v1/**', respond)
    page.goto(BASE + '/#/admin/field-review?status=pending')
    workspace = page.get_by_role('region', name='Connected staff field review')
    status = workspace.get_by_role('status').first
    refresh = workspace.get_by_role('button', name='Refresh database entries')
    picker = workspace.get_by_role('combobox', name='Field entry')
    filter_status = workspace.get_by_role('combobox', name='Review status')
    open_entry = workspace.get_by_role('button', name='Open entry', exact=True)
    heading = workspace.get_by_role('heading', name='Entry 6, revision 1')
    newer = workspace.get_by_role('button', name='Newer entries')
    older_button = workspace.get_by_role('button', name='Older entries')
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    expect(filter_status).to_have_value('pending')
    expect(newer).to_be_disabled()
    expect(picker.get_by_role('option')).to_have_count(20)
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth')

    older_button.click()
    expect(status).to_have_text('Page 2 · 1 entry loaded.')
    expect(older_button).to_be_disabled()
    expect(picker.get_by_role('option')).to_have_count(1)
    expect(picker).to_have_value('15')
    assert reads[-1] == {'before': ['16'], 'review': ['pending']}
    newer.click()
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    expect(picker.get_by_role('option')).to_have_count(20)
    expect(workspace.get_by_role('heading', name='Entry 25, revision 1')).to_be_visible()
    expect(open_entry).to_have_count(0)

    filter_status.select_option('all')
    expect(picker.get_by_role('option', name='5 · 2026-12-03 · Test project · visit · approved')).to_have_count(1)
    assert reads[-1] == {}
    filter_status.select_option('pending')
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    refresh.press('Enter')
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    expect(refresh).to_be_focused()
    assert reads[-1] == {'review': ['pending']}

    picker.focus()
    picker.select_option('16')
    expect(heading).to_be_visible()
    expect(picker).to_be_focused()
    expect(heading).to_be_in_viewport()
    workspace.get_by_role('button', name='Inspect photo 42').press('Enter')
    preview = workspace.get_by_role('img', name='Synthetic wide field photo')
    expect(preview).to_be_visible()
    preview.evaluate('(image) => image.decode()')
    assert preview.evaluate('(image) => image.naturalWidth === 1280')
    assert preview.evaluate('(image) => image.getBoundingClientRect().right <= image.closest("section").getBoundingClientRect().right')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    reason = workspace.get_by_role('textbox', name='Decision or correction reason')
    reason.fill('Unsaved synthetic reason')
    previous = workspace.get_by_role('button', name='Previous', exact=True)
    following = workspace.get_by_role('button', name='Next', exact=True)
    previous.click()
    expect(workspace.get_by_role('heading', name='Entry 7, revision 1')).to_be_visible()
    expect(reason).to_have_value('')
    following.click()
    expect(reason).to_have_value('Unsaved synthetic reason')
    expect(following).to_be_disabled()

    delay_next = True
    with page.expect_request('**/field/records/18'):
        picker.select_option('18')
    expect(status).to_have_text('Loading entry…')
    expect(reason).to_have_count(0)
    delay_next = False
    picker.select_option('16')
    expect(heading).to_be_visible()
    route, response = held.pop()
    route.fulfill(json=response)
    fail_next = True
    picker.select_option('17')
    retry = workspace.get_by_role('button', name='Retry entry')
    expect(retry).to_be_visible()
    expect(reason).to_have_count(0)
    fail_next = False
    retry.click()
    expect(workspace.get_by_role('heading', name='Entry 7, revision 1')).to_be_visible()
    older_button.click()
    expect(workspace.get_by_role('heading', name='Entry 5, revision 1')).to_be_visible()
    expect(reason).to_have_value('')
    refresh.click()
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    assert reads[-1] == {'review': ['pending']}
    picker.select_option('16')
    expect(reason).to_have_value('Unsaved synthetic reason')
    reply = None
    refresh.click()
    expect(status).to_contain_text('Could not load database entries.')
    expect(picker).to_have_value('16')
    reply = {'entries': [], 'next': None}
    refresh.click()
    expect(status).to_have_text('No matching entries.')
    expect(picker).to_be_disabled()
    expect(reason).to_have_count(0)
    assert not writes, 'Opening and refreshing the queue must remain read-only.'
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=os.environ.get('CHROMIUM_CHANNEL'))
    for width in (320, 390, 1280):
        check_feedback(browser, width)
    browser.close()
print('PASS connected Field review with decoded previews at 320, 390 and 1280 CSS pixels')
