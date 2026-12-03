"""Verify that ten interrupted training sends create exactly ten reviewable visits.

Use the same disposable HTTPS PostgreSQL fixture as field-review-drafts.py,
starting with an empty queue. Each first response is dropped after commit.
"""
from collections import defaultdict
import os
from urllib.parse import urlparse

from playwright.sync_api import Browser, Page, Route, expect, sync_playwright


def login(browser: Browser, origin: str, role: str) -> Page:
    """Each synthetic staff member uses an independent browser session."""
    page = browser.new_page(ignore_https_errors=True, viewport={'width': 360, 'height': 800})
    page.goto(origin + '/#/login')
    page.get_by_label('Username', exact=True).fill('training.' + role)
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    expect(page.get_by_role('heading', name='Staff overview')).to_be_visible()
    return page


def exercise(browser: Browser, origin: str) -> None:
    attempts = defaultdict(list)

    def lose_first_reply(route: Route) -> None:
        response = route.fetch()
        assert response.ok, f'Unexpected server status {response.status}'
        payload = route.request.post_data_json
        receipt = response.json()
        assert receipt['operationId'] == payload['operationId']
        history = attempts[payload['clientId']]
        history.append((payload, receipt))
        if len(history) == 1:
            route.abort()
        else:
            route.fulfill(response=response)

    sender = login(browser, origin, 'recorder')
    sender.goto(origin + '/field/#/field/queue')
    sender.route('**/api/v1/field-entries/sync', lose_first_reply)
    connect = sender.get_by_role('button', name='Check database connection')
    add = sender.get_by_role('button', name='Queue training visit', exact=True)
    send = sender.get_by_role('button', name='Send training visit', exact=True)
    retry = sender.get_by_role('button', name='Retry pending visit', exact=True)
    delivered = sender.get_by_role('button', name='This saved version was delivered')
    connect.click()
    for count in range(1, 11):
        add.click()
        send.click()
        expect(retry).to_have_count(count)
    sender.reload()
    connect.click()
    expect(retry).to_have_count(10)
    for count in range(1, 11):
        retry.first.click()
        expect(delivered).to_have_count(count)
    assert len(attempts) == 10
    assert all(len(h) == 2 and h[0] == h[1] for h in attempts.values())
    for field in ('operationId', 'revisionId', 'entryId'):
        assert len({h[0][1][field] for h in attempts.values()}) == 10, field
    sender.reload()
    connect.click()
    expect(delivered).to_have_count(10)
    reviewer = login(browser, origin, 'reviewer')
    reviewer.get_by_role('link', name='Field entries pending review').click()
    expect(reviewer.get_by_label('Review reason', exact=True)).to_have_count(10)
    reviewer.reload()
    expect(reviewer.get_by_label('Review reason', exact=True)).to_have_count(10)
    print('PASS ten lost replies, ten identical retries and receipts, ten distinct visits in independent review')


if __name__ == '__main__':
    base = os.environ['STAFF_TEST_URL'].rstrip('/')
    if urlparse(base).scheme != 'https' or urlparse(base).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable HTTPS loopback instance.')
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        exercise(chromium, base)
        chromium.close()
