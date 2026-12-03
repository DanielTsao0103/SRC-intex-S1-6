"""Run after building the field app. Chromium uses real IndexedDB and an intercepted fictional API."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Page, Route, expect, sync_playwright


def check(page: Page) -> None:
    sent = []
    build = Path(__file__).resolve().parents[1] / 'dist' / 'field'

    def fixture(route: Route) -> None:
        path = urlsplit(route.request.url).path
        if path == '/field/':
            route.fulfill(path=build / 'index.html')
        elif path == '/api/v1/field/bootstrap':
            route.fulfill(json={'staffId': '100', 'actorId': '101', 'targets': [
                {'kind': 'project', 'id': '30', 'name': 'Fictional project A', 'pillar': 'EDU'},
            ]})
        elif path == '/api/v1/session':
            route.fulfill(json={'authenticated': True, 'user': {'id': '100'}, 'csrfToken': 'fixture'})
        elif path == '/api/v1/field-entries/sync':
            body = route.request.post_data_json
            sent.append(body)
            if len(sent) == 1:
                route.abort()
            else:
                route.fulfill(json={'clientId': body['clientId'], 'operationId': body['operationId'],
                                    'entryId': '5', 'revisionId': '10', 'version': 1, 'reviewStatus': 'pending'})
        else:
            route.abort()

    def queue(note: str) -> None:
        page.locator('[name=note]').fill(note)
        page.get_by_role('button', name='Save on this browser').click()
        page.get_by_role('link', name='Review & send').click()
        add = page.get_by_role('button', name='Add to local queue')
        add.click()
        expect(add).to_have_count(0)
        expect(page.get_by_text('Added to this browser’s queue.', exact=True)).to_be_visible()

    page.route('**/*', fixture)
    page.goto('https://field.test/field/')
    page.get_by_role('link', name='+ New').click()
    page.locator('[name=project]').select_option(label='Fictional project A')
    page.locator('[name=pillar]').select_option(label='Education')
    queue('Fictional text note')
    connect = page.get_by_role('button', name='Check database connection')
    connect.click()
    page.get_by_label('Actual project/business').select_option('0')
    page.get_by_role('button', name='Send test visit').click()
    expect(page.get_by_text('Delivery unconfirmed', exact=True)).to_be_visible()
    edit = page.get_by_role('button', name='Edit saved record')
    edit.click()
    longer_note = 'x' * 1501
    queue(longer_note)
    page.reload()
    connect.click()
    retry = page.get_by_role('button', name='Retry original text visit only', exact=True)
    expect(retry).to_be_enabled()
    retry.press('Enter')
    expect(page.get_by_text('Local only', exact=True)).to_be_visible()
    expect(page.get_by_text('The earlier visit was delivered. Your newer edits are still local.', exact=True)).to_be_visible()
    expect(retry).to_have_count(0)
    expect(page.get_by_role('button', name='Send test visit')).to_have_count(0)
    page.reload()
    expect(page.get_by_text('Earlier text visit delivered for review.', exact=False)).to_be_visible()
    edit.click()
    expect(page.locator('[name=note]')).to_have_value(longer_note)
    assert len(sent) == 2 and sent[0] == sent[1] and sent[1]['note'] == 'Fictional text note'


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        tab = browser.new_page(viewport={'width': 360, 'height': 800}, service_workers='block',
                               permissions=['geolocation'], geolocation={'latitude': 0, 'longitude': 0})
        tab.set_default_timeout(5000)
        check(tab)
        browser.close()
    print('PASS original text retry after reload, unchanged operation and intact longer local edit')
