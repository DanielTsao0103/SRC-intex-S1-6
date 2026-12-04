"""Check sample KPI charts against a disposable loopback HTTPS/PostgreSQL fixture."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

BASE=os.environ['STAFF_TEST_URL'].rstrip('/')
if urlparse(BASE).scheme!='https' or urlparse(BASE).hostname not in {'localhost','127.0.0.1','::1'}:
    raise ValueError('Use a disposable loopback HTTPS fixture.')
OUTPUT=Path(os.environ.get('STAFF_TEST_OUTPUT','/tmp'))

def login(page):
    """Use the synthetic test account provided by the fixture operator."""
    page.goto(BASE+'/#/login')
    page.get_by_label('Username',exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button',name='Log in',exact=True).click()
    expect(page.get_by_role('heading',name='Staff overview')).to_be_visible()

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,390,320]:
        context=browser.new_context(ignore_https_errors=True,viewport={'width':width,'height':900},reduced_motion='reduce')
        page=context.new_page();login(page)
        with page.expect_response(lambda res:res.url.endswith('/api/v1/metrics/kpi-sample')) as response:
            page.goto(BASE+'/#/admin/dashboard')
        snapshot=response.value.json()['data']
        expect(page.get_by_text('Sample data · fictional figures for demonstration.',exact=True)).to_be_visible()
        expect(page.locator('.kpi-totals strong')).to_have_text(['150','42','24','9'])
        expect(page.locator('.kpi-status strong')).to_have_text(['42','38','31','24','15'])
        expect(page.locator('.kpi-mix li strong')).to_have_text(['24','12','6'])
        expect(page.locator('.kpi-financials dd:first-of-type')).to_have_text(['$7,000','6 months'])
        expect(page.locator('.kpi-funding-values strong')).to_have_text(['$12,800','$13,500'])
        assert page.locator('.kpi-funding-line-chart .kpi-actual-line').get_attribute('d')!=page.locator('.kpi-funding-line-chart .kpi-projection-line').get_attribute('d')
        assert page.locator('.kpi-assumptions,.kpi-inputs').count()==0
        assert page.locator('.kpi-totals a[href],.kpi-status a[href],.kpi-mix a[href]').count()==0
        assert page.locator('.kpi-funding-months button').count()==6
        if width<=390:
            assert page.locator('.kpi-funding-line-chart').bounding_box()['height']>=180
        first=page.locator('.kpi-funding-months button').first
        first.press('Enter')
        expect(page.locator('.kpi-funding-values strong')).to_have_text(['$7,200','$8,000'])
        expect(first).to_have_attribute('aria-pressed','true')
        page.get_by_text('View funding data table',exact=True).click()
        expect(page.locator('.kpi-data-table tbody tr')).to_have_count(6)
        expect(page.locator('.kpi-data-table tbody tr').last).to_contain_text('$12,800')
        assert snapshot['monthly'][-1]['grossAmount']=='12800'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=str(OUTPUT/f'kpi-{width}.png'),full_page=True)
        print(f'PASS {width}px: database sample charts, line series, dollar burn, months, keyboard, data table and no estimate inputs',flush=True)
        context.close()
    context=browser.new_context(ignore_https_errors=True)
    page=context.new_page();login(page)
    page.route('**/api/v1/metrics/kpi-sample',lambda route:route.fulfill(status=503,json={'error':{'code':'kpi_sample_unavailable'}}),times=1)
    page.goto(BASE+'/#/admin/dashboard')
    expect(page.get_by_text('Sample data is unavailable.',exact=True)).to_be_visible()
    expect(page.locator('.kpi-financials')).to_have_count(0)
    page.get_by_role('button',name='Retry loading KPI data').click()
    expect(page.locator('.kpi-financials dd:first-of-type')).to_have_text(['$7,000','6 months'])
    context.close();browser.close()
    print('PASS unavailable database does not fabricate values; retry reads the saved snapshot',flush=True)
