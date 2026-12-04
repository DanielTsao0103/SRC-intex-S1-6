"""Exercise the admin directory and an independent visitor on disposable local data."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import Browser, expect, sync_playwright


def verify(browser: Browser, origin: str) -> None:
    """Check real publication, a no-reload stage change, and removal on a phone layout."""
    if urlsplit(origin).hostname != '127.0.0.1' or os.environ.get('INTEX_DISPOSABLE_DB') != 'true':
        raise ValueError('Use a disposable local fixture only.')
    staff = browser.new_page(viewport={'width': 1350, 'height': 900}, reduced_motion='reduce')
    visitor = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    staff.set_default_timeout(8000)
    staff.goto(origin + '/#/login')
    staff.get_by_label('Username', exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    staff.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    staff.get_by_role('button', name='Log in', exact=True).click()
    # The public footer has the same label while sign-in is completing.
    staff.locator('a[href="#/admin/startups"]').click()
    button = lambda name: staff.get_by_role('button', name=name, exact=True)
    button('Add startup').click()
    staff.get_by_label('Startup name').fill('Synthetic garden')
    staff.get_by_label('Description', exact=True).fill('Disposable test profile')
    staff.get_by_label('Public location').fill('Test province')
    staff.get_by_label('Currently running').check()
    staff.get_by_label('Number of jobs').fill('3')
    staff.get_by_label('Current employees').fill('2')
    staff.get_by_label('Progress toward covering').fill('Synthetic progress')
    staff.get_by_label('Count as of').fill('2025-01-01')
    staff.get_by_label('Source or approval reference').fill('Private fixture note')
    staff.get_by_text('Add a photo', exact=True).click()
    button('Use Small business class').click()
    button('Use Office team').click()
    button('Make cover').click()
    expect(staff.locator('.startup-row').first).to_contain_text('Office team')
    button('Save privately').click()
    expect(button('Edit Synthetic garden')).to_be_visible()
    visitor.goto(origin + '/#/startups')
    expect(visitor.locator('main h1')).to_be_visible()
    # The sticky navigation must leave the original page title fully visible.
    assert visitor.locator('main h1').evaluate(
        "el => el.getBoundingClientRect().top >= document.querySelector('.site-bar').getBoundingClientRect().bottom"
    )
    expect(visitor.locator('.story-feature.startup-directory')).to_contain_text('Possible pilot · not confirmed')
    expect(visitor.locator('[data-pilot="01"]')).to_contain_text('Café and shave ice shop')
    expect(visitor.locator('[data-pilot="02"]')).to_contain_text('Farming and gardens')
    expect(visitor.locator('main')).not_to_contain_text('Synthetic garden')
    button('Edit Synthetic garden').click()
    expect(staff.get_by_label('Number of jobs')).to_have_value('3')
    staff.get_by_label('Show this reviewed startup').check()
    button('Save and publish').click()
    expect(button('Edit Synthetic garden')).to_be_visible()
    visitor.reload()
    directory = visitor.locator('.startup-directory').filter(has_text='Synthetic garden')
    expect(directory).to_contain_text('in progress')
    expect(directory).to_contain_text('3 jobs created')
    expect(directory).to_contain_text('2 employees')
    expect(directory).to_contain_text('Synthetic progress')
    expect(directory).not_to_contain_text('Private fixture note')
    expect(directory.locator('img')).to_have_count(2)
    expect(directory.locator('img').first).to_have_attribute('src', './images/office-team.webp')
    assert visitor.evaluate('document.documentElement.scrollWidth <= innerWidth')
    previous = visitor.evaluate('performance.timeOrigin')
    print('PASS private create, photo ordering, saved jobs and public mobile listing', flush=True)
    staff.set_viewport_size({'width': 390, 'height': 844})
    button('Edit Synthetic garden').click()
    assert staff.evaluate('document.documentElement.scrollWidth <= innerWidth')
    staff.get_by_label('Website section').select_option('established')
    button('Save and publish').click()
    expect(button('Edit Synthetic garden')).to_be_visible()
    expect(directory).to_contain_text('Established', timeout=30000)
    expect(directory).to_contain_text('Currently running')
    expect(directory.locator('[data-pilot]')).to_have_count(0)
    expect(directory.locator('img')).to_have_count(2)
    assert visitor.evaluate('document.documentElement.scrollWidth <= innerWidth')
    expect(visitor.get_by_role('region', name='In progress')).not_to_contain_text('Synthetic garden')
    assert previous == visitor.evaluate('performance.timeOrigin')
    button('Edit Synthetic garden').click()
    button('Delete startup').click()
    button('Confirm deletion').click()
    expect(staff.get_by_text('Startup removed.', exact=False)).to_be_visible()
    visitor.reload()
    expect(visitor.locator('main h1')).to_be_visible()
    expect(visitor.locator('main')).not_to_contain_text('Synthetic garden')
    print('PASS mobile edit, independent open visitor stage move and archive', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel='chrome')
        verify(chrome, os.environ['STAFF_TEST_URL'])
        chrome.close()
