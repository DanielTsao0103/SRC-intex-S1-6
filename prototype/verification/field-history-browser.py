"""Run against an empty disposable loopback training pair, as in field-review-drafts.py."""
from __future__ import annotations
import os
from urllib.parse import urlparse
from uuid import uuid4

from playwright.sync_api import Browser, Page, expect, sync_playwright


def login(browser: Browser, origin: str, role: str, width: int) -> Page:
    page = browser.new_page(ignore_https_errors=True, viewport={'width': width, 'height': 820})
    page.set_default_timeout(4500)
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill('training.' + role)
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()
    return page


def exercise(browser: Browser, origin: str) -> None:
    """The training app creates visits but has no correction UI, so seed through its normal sync API."""
    sender = login(browser, origin, 'recorder', 1280)
    api = origin + '/api/v1'
    info = sender.request.get(api + '/field/bootstrap').json()
    assert info['trainingRole'] == 'recorder'
    client = str(uuid4())
    previous = None

    def submit(note: str, minutes: int | None) -> None:
        nonlocal previous
        session = sender.request.get(api + '/session').json()
        response = sender.request.post(api + '/field-entries/sync', headers={
            'Origin': origin, 'X-CSRF-Token': session['csrfToken'], 'X-Field-Staff-Id': info['staffId'],
        }, data={
            'clientId': client, 'operationId': str(uuid4()), 'baseRevisionId': previous,
            'targetKind': 'project', 'targetId': info['targets'][0]['id'], 'pillar': 'EDU',
            'date': '2026-12-01', 'capturedAt': '2026-12-01T01:00:00.000Z',
            'latitude': 0, 'longitude': 0, 'minutes': minutes, 'note': '[Training] ' + note,
        })
        assert response.ok, response.status
        previous = response.json()['revisionId']

    submit('Original visit', 45)
    review_path = origin + '/#/admin/field-review'
    reviewer = login(browser, origin, 'reviewer', 320)
    history_reads = []
    reviewer.on('request', lambda req: history_reads.append(req.url) if '/history?' in req.url else None)
    reviewer.goto(review_path)
    card = reviewer.locator('article.visit-review')
    reason = card.get_by_role('textbox', name='Review reason')
    expect(reason).to_be_visible()
    disclosure = card.locator('summary')
    expect(disclosure).to_have_count(0)
    reason.fill('Verified original')
    card.get_by_role('button', name='Approve saved visit').click()
    expect(card.locator('time')).to_contain_text('UTC')
    stamp = card.locator('time').get_attribute('datetime')
    expect(card).to_contain_text('Training reviewer')
    submit('Corrected visit', 0)
    reviewer.reload()
    reason.fill('Keep this draft')
    assert not history_reads, 'History was prefetched into the queue'
    reviewer.route('**/field-entries/*/history?*', lambda route: route.abort(), times=1)
    disclosure.press('Enter')
    card.get_by_role('button', name='Retry comparison').click()
    comparison = card.locator('.visit-history')
    expect(comparison).to_contain_text('Version 1 · approved')
    expect(comparison.locator('time')).to_have_attribute('datetime', stamp)
    expect(comparison).to_contain_text('Verified original')
    expect(comparison.locator('.admin-comparison dd')).to_have_text(
        ['45', '[Training] Original visit', '0', '[Training] Corrected visit'])
    expect(reason).to_have_value('Keep this draft')
    reason.fill('Correct the time')
    card.get_by_role('button', name='Reject saved visit').click()
    expect(reason).to_have_count(0)
    submit('x' * 1489, None)
    reviewer.reload()
    disclosure.click()
    menu = comparison.get_by_role('combobox', name='Compare with')
    expect(comparison).to_contain_text('Correct the time')
    expect(comparison).to_contain_text('Not supplied')
    menu.select_option(label='Version 1 · approved')
    expect(comparison).to_contain_text('Verified original')
    assert reviewer.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert comparison.evaluate('node => node.scrollWidth <= node.clientWidth')
    # The recorder reads the decision in another session without being offered review actions.
    sender.goto(review_path)
    sender.locator('.visit-history summary').click()
    expect(sender.locator('.visit-history')).to_contain_text('Correct the time')
    expect(sender.locator('article.visit-review textarea')).to_have_count(0)
    # A revision arrives while the independent reviewer is still on the preceding one.
    disclosure.click()
    reason.fill('Draft for version 3 only')
    submit('Newer visit', 30)
    disclosure.click()
    expect(comparison).to_contain_text('visit list is out of date')
    comparison.get_by_role('button', name='Refresh visit list').click()
    expect(card).to_contain_text('version 4')
    expect(reason).to_have_value('')
    reviewer.get_by_text('Unsaved review reasons outside this list').click()
    expect(reviewer.get_by_text('Draft for version 3 only', exact=True)).to_be_visible()
    disclosure.click()
    expect(comparison).to_contain_text('Correct the time')
    menu.select_option(label='Version 3 · replaced before review')
    expect(comparison.locator('time')).to_have_count(0)
    print('PASS independent correction review, timestamp, on-demand retry, draft preservation, 320px comparison, recorder readback and stale-list recovery')


if __name__ == '__main__':
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    site = urlparse(base)
    if site.scheme not in {'http', 'https'} or site.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use the disposable loopback training fixture.')
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        try:
            exercise(chromium, base)
        finally:
            chromium.close()
