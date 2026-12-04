"""Exercise employee controls against a disposable HTTPS/PostgreSQL fixture."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check_controls() -> None:
    """Check real persistence, safe deletion, and keyboard/touch-size layout."""
    output = Path('/tmp/intex-employee-evidence')
    output.mkdir(exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 1000})
        page = context.new_page()
        page.goto('https://localhost:4196/fixture/admin')
        page.wait_for_load_state('networkidle')
        row = page.get_by_role('row').filter(has=page.get_by_text('Fixture Employee', exact=True))
        expect(row.get_by_text('employee@example.invalid', exact=True)).to_be_visible()
        expect(row.get_by_text('Not set up', exact=True)).to_be_visible()
        expect(row.get_by_role('button', name='Delete', exact=False)).to_be_disabled()
        original = row.locator('th').inner_text().splitlines()[0]
        page.screenshot(path=str(output / 'employee-table-desktop.png'), full_page=True)

        row.get_by_role('button', name='Edit', exact=False).click()
        dialog = page.get_by_role('dialog')
        expect(dialog.get_by_label('Username', exact=True)).to_be_focused()
        dialog.get_by_label('Username', exact=True).fill('Renamed.' + original[-6:])
        dialog.get_by_role('button', name='Save changes', exact=True).click()
        expect(dialog).to_have_count(0)
        page.reload()
        expect(row.locator('th')).to_contain_text('Renamed.')
        row.get_by_role('button', name='Edit', exact=False).click()
        dialog.get_by_label('New temporary password', exact=True).fill('Synthetic1234!')
        dialog.get_by_role('button', name='Set temporary password', exact=True).click()
        expect(dialog.get_by_role('status')).to_contain_text('Temporary password set')
        expect(dialog.get_by_label('New temporary password', exact=True)).to_have_value('')
        dialog.press('Escape')
        expect(dialog).to_have_count(0)

        page.set_viewport_size({'width': 390, 'height': 844})
        row.get_by_role('button', name='Disable', exact=True).click()
        expect(row.get_by_role('button', name='Enable', exact=True)).to_be_visible()
        expect(row.get_by_role('button', name='Delete', exact=False)).to_be_enabled()
        row.screenshot(path=str(output / 'employee-card-phone.png'))
        page.screenshot(path=str(output / 'employee-table-phone.png'), full_page=True)
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Phone overflow'
        page.once('dialog', lambda confirmation: confirmation.dismiss())
        row.get_by_role('button', name='Delete', exact=False).click()
        expect(row).to_have_count(1)
        page.once('dialog', lambda confirmation: confirmation.accept())
        row.get_by_role('button', name='Delete', exact=False).click()
        expect(row).to_have_count(0)
        page.reload()
        expect(row).to_have_count(0)
        page.get_by_label('Show deleted employees', exact=True).check()
        expect(row.get_by_text('Deleted', exact=True)).to_be_visible()
        expect(row.get_by_role('button')).to_have_count(0)
        page.screenshot(path=str(output / 'employee-deleted-history.png'), full_page=True)

        page.goto('https://localhost:4196/fixture/viewer')
        expect(page.get_by_text('Only an Admin can create accounts or change roles.', exact=False)).to_be_visible()
        expect(page.get_by_role('table')).to_have_count(0)
        browser.close()
    print('PASS employee email, 2FA status, username reload, password action, phone layout, delete cancel/confirm and Viewer restriction')


if __name__ == '__main__':
    check_controls()
