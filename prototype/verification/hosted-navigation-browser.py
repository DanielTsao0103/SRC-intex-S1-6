"""Check one synthetic staff role in a disposable HTTPS build.

Use STAFF_TEST_URL, STAFF_TEST_USERNAME, STAFF_TEST_PASSWORD and STAFF_TEST_ROLE.
Run once per seeded role with the website and inquiry APIs enabled.
"""
import os
from urllib.parse import urlparse

from playwright.sync_api import Page, expect, sync_playwright


def check_email(page: Page, role: str) -> None:
    """Check manual follow-up and simulate outbox states without creating any mail."""
    summary = '**/api/v1/email-outbox/summary'
    page.get_by_role('navigation', name='Admin navigation').get_by_role('link', name='Email').press('Enter')
    queues = page.get_by_role('navigation', name='Follow-up queues')
    expect(page.get_by_text('Automatic acknowledgments and staff notifications are off.', exact=False)).to_be_visible()
    expect(queues.get_by_role('link', name='New inquiries')).to_have_attribute('href', '#/admin/inquiries?status=New')
    expect(queues.get_by_role('link', name='Overdue replies')).to_have_attribute('href', '#/admin/inquiries?overdue=true')
    expect(page.get_by_role('heading', name='Email outbox')).to_have_count(int(role == 'Admin'))
    if role == 'Admin':
        refresh = page.get_by_role('button', name='Refresh outbox')
        expect(refresh).to_be_enabled()
        page.route(summary, lambda route: route.abort(), times=1)
        refresh.press('Enter')
        expect(page.get_by_text('Outbox counts are unavailable.', exact=False)).to_be_visible()
        rows = [{'status': status, 'count': i + 1, 'latestCreatedAt': '2026-12-01T12:00:00Z'}
                for i, status in enumerate(['unknown', 'accepted', 'delivered'])]
        page.route(summary, lambda route: route.fulfill(json={'data': rows}), times=1)
        page.get_by_role('button', name='Retry outbox').press('Enter')
        expect(page.locator('.outbox-states strong')).to_have_text(
            ['Outcome uncertain · 1', 'Accepted by provider · 2', 'Delivered · 3'])
        expect(page.locator('.outbox-states time').first).to_have_attribute('datetime', rows[0]['latestCreatedAt'])
    refresh_counts = page.get_by_role('button', name='Refresh inquiry counts')
    expect(refresh_counts).to_be_enabled()
    expect(queues.locator('a span').first).not_to_have_text('')
    page.route('**/api/v1/inquiry-summary', lambda route: route.abort(), times=1)
    refresh_counts.press('Enter')
    expect(page.get_by_role('button', name='Retry inquiry counts')).to_be_visible()
    expect(queues.locator('a span')).to_have_text(['', ''])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    queues.get_by_role('link', name='Overdue replies').press('Enter')
    expect(page.get_by_role('checkbox', name='Overdue only')).to_be_checked()


def check_navigation(page: Page, base: str, role: str) -> None:
    """Follow keyboard navigation through sign-in, the staff menu and draft loading."""
    page.goto(base + '/#/login')
    page.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button', name='Log in', exact=True).press('Enter')
    expect(page.get_by_role('heading', name='Staff overview')).to_be_focused()

    # A narrow phone must still show actionable work before the first scroll.
    expect(page.locator('.admin-count').first).to_be_visible()
    expect(page.locator('a[href="#/admin/settings"]:visible')).to_have_count(1)
    assert page.locator('.staff-header a, .workspace-actions a').evaluate_all(
        'links => links.every(link => link.getBoundingClientRect().height >= 44)')
    assert page.locator('.admin-metrics section').evaluate_all(
        'rows => rows.filter(row => row.getBoundingClientRect().bottom <= innerHeight).length >= 3')
    # Enlarging text must not push Settings off screen or leave half-word shortcuts.
    page.evaluate("document.documentElement.style.fontSize = '200%'")
    try:
        expect(page.get_by_role('link', name='Settings', exact=True)).to_be_in_viewport(ratio=1)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('.workspace-actions a').evaluate_all(
            'links => links.every(link => link.clientWidth >= 200)')
    finally:
        page.evaluate("document.documentElement.style.fontSize = ''")
    can_edit = role in {'Admin', 'Editor'}
    field_link = page.locator('.admin-metrics a[href*="field-review"]')
    expect(field_link).to_have_count(int(can_edit))
    toggle = page.get_by_role('button', name='Staff navigation')
    toggle.press('Enter')
    menu = page.get_by_role('navigation', name='Admin navigation')
    expect(menu).to_be_visible()
    for label in ['Home', 'Inquiries (Forms)', 'Email', 'KPI dashboard', 'Settings']:
        expect(menu.get_by_role('link', name=label, exact=True)).to_be_visible()
    for label in ['Employees & roles', 'Image consent']:
        expect(menu.get_by_role('link', name=label)).to_have_count(int(role == 'Admin'))
    expect(menu.get_by_role('link', name='Field review')).to_have_count(int(can_edit))
    editor = menu.get_by_role('link', name='Website editor')
    expect(editor).to_have_count(int(can_edit))
    check_email(page, role)
    toggle.press('Enter')
    if can_edit:
        # An older instance may answer during a rolling release. Its rows must
        # stay hidden, with a retry that does not send the reviewer to sign-in.
        page.route('**/api/v1/field-entries', lambda route: route.fulfill(json={'entries': []}), times=1)
        menu.get_by_role('link', name='Field review').press('Enter')
        status = page.locator('#review-status')
        expect(status).to_contain_text('Choose Refresh visits')
        expect(status).not_to_contain_text('visits loaded')
        page.get_by_role('button', name='Refresh visits', exact=True).press('Enter')
        expect(status).not_to_contain_text('Choose Refresh visits')
        expect(page.get_by_role('button', name='Refresh visits', exact=True)).to_be_enabled()
        toggle.press('Enter')
        editor.press('Enter')
        expect(page.locator('.editor-title-row h1')).to_be_focused()
        expect(page).to_have_title('Website editor | SR&C prototype')
        # The native number controls also need space next to four visible digits.
        page.locator('summary').filter(has_text='Canvas settings').press('Enter')
        dimensions = page.locator('.device-preset-row input[type="number"]')
        expect(dimensions).to_have_count(2)
        assert dimensions.evaluate_all('''fields => fields.every(field => {
            const style = getComputedStyle(field);
            const available = field.offsetWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
                - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
            const context = document.createElement("canvas").getContext("2d");
            context.font = style.font;
            return available >= context.measureText("0000").width + 16;
        })''')
    else:
        page.keyboard.press('Escape')
        expect(toggle).to_be_focused()
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL'].rstrip('/')
    role = os.environ['STAFF_TEST_ROLE']
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use a disposable loopback HTTPS fixture.')
    if role not in {'Admin', 'Editor', 'Viewer'}:
        raise ValueError('Choose Admin, Editor or Viewer.')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        tab = browser.new_page(ignore_https_errors=True, viewport={'width': 320, 'height': 740})
        check_navigation(tab, url, role)
        browser.close()
    print('PASS', role, 'staff tools and keyboard focus')
