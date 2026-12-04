"""Exercise the connected staff route in Chromium with synthetic responses and isolated review decisions."""
import os
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.environ.get('STAFF_TEST_URL', 'http://127.0.0.1:5186').rstrip('/')
if urlsplit(BASE).hostname not in {'localhost', '127.0.0.1', '::1'}:
    raise ValueError('Use a loopback frontend with synthetic API responses.')


def check_feedback(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 740})
    staff = {'id': '100', 'role': 'Admin', 'username': 'fixture', 'displayName': 'Test staff'}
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
            'location': {'latitude': -9.443, 'longitude': 159.999, 'accuracy': 10, 'capturedAt': '2026-12-03'},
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

    decisions = {}
    reject_save = False

    def respond(route):
        if route.request.method != 'GET':
            path = urlsplit(route.request.url).path
            payload = route.request.post_data_json
            writes.append((path, payload))
            if path.endswith('/release'):
                route.fulfill(json={'releaseId':'synthetic'})
                return
            if reject_save:
                route.fulfill(status=409, json={'code': 'revision_conflict'})
                return
            revision = path.split('/')[-2]
            decisions[revision] = dict(payload, actor='Test reviewer', at='2026-12-03T12:00:00Z')
            reply['entries'] = [row for row in reply['entries'] if row['revisionId'] != revision]
            route.fulfill(json={'revisionId': revision, 'reviewStatus': payload['decision']})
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
                status_filter = query['review'][0]
                reviewed = [dict(row, reviewStatus=status_filter) for row in rows
                            if decisions.get(row['revisionId'], {}).get('decision') == status_filter]
                queue_reply = {'entries': reviewed or ([approved] if status_filter == 'approved' else []), 'next': None}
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
            response = {**record, 'capture': capture,
                        'reviews': [decisions[revision]] if revision in decisions else []}
            if delay_next:
                held.append((route, response))
                return
            if fail_next:
                route.abort()
                return
            route.fulfill(json=response)
            return
        data = {
            '/session': {'authenticated': True, 'csrfToken': 'synthetic', 'signInMethod': 'cognito-app', 'user': staff},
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
    def tab(name):
        return workspace.get_by_role('button', name=name, exact=True)
    open_entry = workspace.get_by_role('button', name='Open entry', exact=True)
    heading = workspace.get_by_role('heading', name='Entry 6, revision 1')
    newer = workspace.get_by_role('button', name='Newer entries')
    older_button = workspace.get_by_role('button', name='Older entries')
    expect(status).to_have_text('Page 1 · 20 entries loaded.')
    expect(tab('Pending')).to_have_attribute('aria-pressed', 'true')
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

    tab('Approved').click()
    expect(picker.get_by_role('option', name='5 · 2026-12-03 · Test project · visit · Approved')).to_have_count(1)
    assert reads[-1] == {'review': ['approved']}
    tab('Pending').click()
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
    expect(status).to_have_text('All caught up. No pending entries.')
    expect(picker).to_be_disabled()
    expect(reason).to_have_count(0)
    assert not writes, 'Opening and refreshing the queue must remain read-only.'
    reply = {'entries': rows[:2], 'next': None}
    refresh.click()
    approve = tab('Approve entry')
    reject = tab('Reject entry for correction')
    # Primary and secondary controls stay distinct in the hosted staff theme.
    page.mouse.move(0, 0)
    expect(approve).to_have_css('background-color', 'rgb(36, 95, 218)')
    for control in [reject, refresh, following]:
        expect(control).to_have_css('background-color', 'rgb(243, 245, 247)')
        assert control.bounding_box()['height'] >= 44
    assert abs(previous.bounding_box()['y'] - following.bounding_box()['y']) < 1
    approve.click()
    expect(reason).to_be_focused()
    assert not writes
    reason.fill('Verified evidence')
    reject_save = True
    approve.click()
    expect(workspace.get_by_role('alert')).to_contain_text('newer version')
    expect(reason).to_have_value('Verified evidence')
    expect(picker).to_have_value('35')
    reject_save = False
    approve.click()
    expect(workspace.get_by_text('Entry 25 approved.', exact=False)).to_be_in_viewport()
    expect(workspace.get_by_role('heading', name='Entry 24, revision 1')).to_be_visible()
    expect(reason).to_have_value('')
    reason.fill('Please correct the date')
    reject.click()
    expect(workspace.get_by_text('Entry 24 rejected.', exact=False)).to_be_in_viewport()
    expect(picker).to_be_disabled()
    expect(workspace.get_by_text('All caught up.', exact=False)).to_be_visible()
    assert writes[1:] == [
        ('/api/v1/field/records/35/review', {'decision':'approved','reason':'Verified evidence'}),
        ('/api/v1/field/records/34/review', {'decision':'rejected','reason':'Please correct the date'})]
    tab('Needs correction').click()
    expect(workspace.get_by_text('Please correct the date', exact=False)).to_be_visible()
    expect(reject).to_have_count(0)
    tab('Approved').click()
    expect(workspace.get_by_text('Verified evidence', exact=False)).to_be_visible()
    expect(approve).to_have_count(0)
    province = workspace.get_by_role('combobox', name='Public province')
    publish = tab('Release this approved revision publicly')
    expect(province).to_have_value('SB-CT')
    expect(publish).to_be_disabled()
    province.select_option('SB-GU')
    workspace.get_by_label('Public title').fill('Synthetic publication')
    expect(publish).to_be_enabled()
    expect(publish).to_have_css('background-color', 'rgb(36, 95, 218)')
    tab('Pending').click()
    expect(workspace.get_by_text('All caught up.', exact=False)).to_be_visible()
    tab('Approved').click()
    expect(province).to_have_value('SB-GU')
    expect(workspace.get_by_text('GPS suggests Honiara.', exact=False)).to_be_visible()
    def check_spacing():
        field = workspace.locator('.review-release')
        assert field.evaluate('''form => {
            const button = form.querySelector('.release-actions button').getBoundingClientRect();
            const bounds = form.getBoundingClientRect();
            return button.left >= bounds.left && button.right <= bounds.right &&
              [...form.querySelectorAll('input,textarea,select')].every(
                control => button.top - control.getBoundingClientRect().bottom >= 12);
        }'''), 'Release action must stay below every field, inside the form.'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    check_spacing()
    photo = workspace.get_by_role('combobox', name='Public photo (optional)')
    photo.select_option('42')
    workspace.get_by_label('Public photo description').fill('Sample description')
    check_spacing()
    photo.select_option('')
    publish.click()
    expect(workspace.get_by_text('Entry 25 released.', exact=False)).to_be_visible()
    path, payload = writes[-1]
    assert path == '/api/v1/field/records/35/release' and payload['province'] == 'SB-GU'
    assert set(payload) == {'title','summary','province','mediaId','photoDescription','operationId'}
    tab('Published').click()
    expect(workspace.get_by_text('No entries in Published.')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=os.environ.get('CHROMIUM_CHANNEL'))
    for width in (320, 390, 1280):
        check_feedback(browser, width)
    browser.close()
print('PASS connected Field review with decoded previews at 320, 390 and 1280 CSS pixels')
