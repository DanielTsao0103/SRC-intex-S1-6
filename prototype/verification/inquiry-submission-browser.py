"""Test hosted inquiry submission in Chromium. All traffic stays in the fixture.

From the repository root, run
    VITE_WEBSITE_API=true VITE_WORK_WITH_US_API=true npm run build --prefix prototype
    python3 prototype/verification/inquiry-submission-browser.py

Optionally pass a local build directory containing the assembled release page.
"""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Dialog, Page, Route, expect, sync_playwright


ORIGIN = 'https://preview.test/'
FORM = ORIGIN + '#/inquiry?type=donor'
DONE = ORIGIN + '#/inquiry/done'
POST = ORIGIN + 'api/v1/inquiries'
FIRST = 'INQ-00000000-0000-4000-8000-000000000001'
SECOND = 'INQ-00000000-0000-4000-8000-000000000002'


def fill(page: Page, message: str) -> None:
    page.goto(FORM)
    page.locator('#name').fill('Fictional Test')
    page.locator('#email').fill('fictional@example.invalid')
    page.locator('#country').select_option(label='Solomon Islands')
    page.get_by_label('Education', exact=True).check()
    page.get_by_label('expertise', exact=True).check()
    page.locator('#message').fill(message)
    page.locator('#consent').check()


def confirm(route: Route, reference: str) -> None:
    route.fulfill(status=201, json={'data': {
        'status': 'New', 'id': reference, 'receivedAt': '2026-12-03T08:00:00Z',
    }})


def check(page: Page, build: Path) -> None:
    posts: list[Route] = []
    prompts: list[str] = []
    approvals: list[bool] = []

    def answer(dialog: Dialog) -> None:
        prompts.append(dialog.message)
        if approvals and approvals.pop(0):
            dialog.accept()
        else:
            dialog.dismiss()

    page.on('dialog', answer)

    def serve(route: Route) -> None:
        url = urlsplit(route.request.url)
        if url.hostname != 'preview.test':
            route.abort()
        elif route.request.url == POST and route.request.method == 'POST':
            posts.append(route)  # The test controls when each response arrives.
        elif url.path == '/api/v1/public/pages':
            route.fulfill(json={'page': None, 'hidden': [], 'destinations': [], 'site': None})
        else:
            asset = (build / (url.path.lstrip('/') or 'index.html')).resolve()
            if build in asset.parents and asset.is_file():
                route.fulfill(path=asset)
            else:
                route.abort()

    def submit() -> Route:
        count = len(posts)
        with page.expect_request(POST):
            page.get_by_role('button', name='Submit inquiry', exact=True).click()
        expect(page.get_by_role('button', name='Submitting…')).to_be_disabled()
        expect(page.locator('form [role="status"]')).to_contain_text('inquiry reference')
        expect(page.locator('#message')).to_be_disabled()
        expect(page.locator('#consent')).to_be_disabled()
        expect(page.locator('#type')).to_be_disabled()
        assert len(posts) == count + 1
        return posts[-1]

    page.route('**/*', serve)
    page.goto(FORM)
    autofill = page.get_by_role('button', name='Autofill the entry', exact=True)
    page.locator('#name').fill('Keep this name')
    autofill.press('Enter')
    expect(page.locator('#name')).to_have_value('Keep this name')
    expect(page.locator('#email')).to_have_value('demo.person@example.invalid')
    expect(page.locator('#consent')).not_to_be_checked()
    assert not posts
    page.reload()
    fill(page, 'First test message')
    first = submit()
    page.locator('footer a.footer-logo').press('Enter')
    expect(page).to_have_url(FORM)
    assert len(prompts) == 1 and 'reference' in prompts.pop()
    page.locator('form.inquiry-form').evaluate('form => form.requestSubmit()')
    assert first.request.post_data_json['message'] == 'First test message'
    first.abort()
    expect(page.locator('form [role="alert"]')).to_contain_text('could not confirm')
    expect(page.locator('#message')).to_be_editable()
    expect(page.locator('#message')).to_have_value('First test message')
    expect(page.locator('#consent')).to_be_checked()
    assert len(posts) == 1

    # Revalidating and changing an uncertain request must not silently replace the retry key.
    page.locator('#consent').uncheck()
    page.get_by_role('button', name='Submit inquiry').click()
    expect(page.locator('#consent-error')).to_be_visible()
    expect(page.locator('form [role="alert"]')).to_contain_text('could not confirm')
    page.locator('#consent').check()
    page.locator('#message').fill('Changed while unconfirmed')
    page.get_by_role('button', name='Submit inquiry').click()
    assert len(prompts) == 1 and 'second inquiry' in prompts.pop()
    assert len(posts) == 1
    expect(page.locator('#message')).to_have_value('Changed while unconfirmed')
    # A rejected correction cannot erase the first unknown request or replace its key.
    approvals.append(True)
    correction = submit()
    assert len(prompts) == 1 and 'second inquiry' in prompts.pop()
    correction.fulfill(status=422, json={'code': 'validation'})
    expect(page.locator('form [role="alert"]')).to_contain_text('Check the submitted fields')
    expect(page.locator('form [role="alert"]')).to_contain_text('could not confirm')
    page.locator('#message').fill('First test message')
    retry = submit()
    key = first.request.headers['idempotency-key']
    assert retry.request.headers['idempotency-key'] == key
    assert retry.request.post_data_json == first.request.post_data_json
    confirm(retry, 'unexpected-reference')
    expect(page.locator('form [role="alert"]')).to_contain_text('could not confirm')
    expect(page).to_have_url(FORM)
    accepted = submit()
    assert accepted.request.headers['idempotency-key'] == key
    confirm(accepted, FIRST)
    expect(page).to_have_url(DONE)
    expect(page.locator('main strong')).to_have_text(FIRST)
    page.reload()
    expect(page.locator('main strong')).to_have_text(FIRST)

    fill(page, 'Second test message')
    rejected = submit()
    rejected.fulfill(status=422, json={'code': 'validation'})
    expect(page.locator('form [role="alert"]')).to_contain_text('Check the submitted fields')
    expect(page.locator('#message')).to_have_value('Second test message')
    page.locator('#message').fill('Corrected test message')
    second = submit()
    assert second.request.headers['idempotency-key'] not in (key, rejected.request.headers['idempotency-key'])
    assert second.request.post_data_json['message'] == 'Corrected test message'
    confirm(second, SECOND)
    expect(page.locator('main strong')).to_have_text(SECOND)
    page.go_back()
    expect(page).to_have_url(FORM)
    page.go_back()
    expect(page.locator('main strong')).to_have_text(FIRST)
    page.go_forward()
    expect(page).to_have_url(FORM)
    page.go_forward()
    expect(page.locator('main strong')).to_have_text(SECOND)

    assert not prompts  # Successful submissions and corrected 422s never prompt.
    fill(page, 'Delayed test message')
    delayed = submit()
    with page.expect_event('dialog'):
        page.go_back()
    expect(page).to_have_url(FORM)
    assert len(prompts) == 1 and 'reference' in prompts.pop()
    expect(page.locator('#message')).to_have_value('Delayed test message')
    expect(page.locator('#message')).to_be_disabled()
    delayed.abort()
    expect(page.locator('form [role="alert"]')).to_contain_text('could not confirm')
    with page.expect_event('dialog'):
        page.go_back()
    expect(page).to_have_url(FORM)
    assert len(prompts) == 1 and 'reference' in prompts.pop()
    expect(page.locator('#message')).to_be_editable()
    page.locator('#message').fill('Send a separate inquiry')
    approvals.append(True)
    separate = submit()
    assert len(prompts) == 1 and 'second inquiry' in prompts.pop()
    assert separate.request.headers['idempotency-key'] != delayed.request.headers['idempotency-key']
    confirm(separate, 'INQ-00000000-0000-4000-8000-000000000003')
    expect(page).to_have_url(DONE)
    assert not prompts

    fill(page, 'Stay during a request')
    stayed = submit()
    with page.expect_event('dialog'):
        page.go_back()
    confirm(stayed, 'INQ-00000000-0000-4000-8000-000000000004')
    expect(page).to_have_url(DONE)
    expect(page.locator('main strong')).to_have_text('INQ-00000000-0000-4000-8000-000000000004')
    assert len(prompts) == 1 and 'reference' in prompts.pop()

    fill(page, 'Leave during a request')
    delayed = submit()
    approvals.append(True)
    page.goto(ORIGIN + '#/contact')
    expect(page.locator('main h1')).to_contain_text('Get in touch')
    assert len(prompts) == 1 and 'reference' in prompts.pop()
    with page.expect_event('requestfinished', predicate=lambda req: req == delayed.request):
        confirm(delayed, 'INQ-00000000-0000-4000-8000-000000000005')
    page.wait_for_load_state('networkidle')
    expect(page).to_have_url(ORIGIN + '#/contact')
    page.goto(DONE)
    expect(page.locator('main')).to_contain_text('No confirmation is available')
    page.get_by_role('link', name='Contact SR&C', exact=True).press('Enter')
    expect(page.locator('main h1')).to_contain_text('Get in touch')
    assert len(posts) == 10 and not prompts and not approvals


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path, nargs='?', default=Path(__file__).resolve().parents[1] / 'dist')
    directory = parser.parse_args().build.resolve()
    assert (directory / 'index.html').is_file(), 'Build the hosted site first.'
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (320, 1280):
            tab = browser.new_page(viewport={'width': width, 'height': 840}, reduced_motion='reduce',
                                   service_workers='block')
            tab.set_default_timeout(5000)
            try:
                check(tab, directory)
            finally:
                tab.close()
            print(f'PASS {width}px pending exits, changed and unchanged retries, receipt history and contact fallback')
        browser.close()
