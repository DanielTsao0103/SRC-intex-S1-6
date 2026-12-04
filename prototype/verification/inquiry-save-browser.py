"""Check the unified staff save using a disposable HTTPS/PostgreSQL fixture."""
from pathlib import Path
import os
from urllib.parse import urlparse
from uuid import uuid4
from playwright.sync_api import sync_playwright, expect
BASE=os.environ['STAFF_TEST_URL'].rstrip('/')
if urlparse(BASE).scheme != 'https' or urlparse(BASE).hostname not in {'localhost','127.0.0.1','::1'}:
    raise ValueError('Use a disposable loopback HTTPS fixture with synthetic staff and inquiry data.')

def login(page, role='Admin'):
    """Sign in using a fictional fixture account."""
    page.goto(BASE+'/#/login')
    page.get_by_label('Username',exact=True).fill(os.environ['STAFF_TEST_USERNAME'])
    page.locator('input[autocomplete="current-password"]').fill(os.environ['STAFF_TEST_PASSWORD'])
    page.get_by_role('button',name='Log in',exact=True).click()
    expect(page.get_by_role('heading',name='Staff overview')).to_be_visible()

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1280,320]:
        context=browser.new_context(ignore_https_errors=True,viewport={'width':width,'height':900})
        page=context.new_page();login(page)
        payload={'name':f'Combined form {width}','email':f'combined-{width}@example.invalid','phone':'','type':'other','individual':True,'organization':'','country':'Solomon Islands','pillars':['Education'],'support':['mentoring'],'range':'','university':'','message':'Synthetic follow-up fixture','source':'Direct entry','newsletter':False,'consent':True}
        receipt=context.request.post(BASE+'/api/v1/inquiries',data=payload,headers={'Origin':BASE,'Idempotency-Key':uuid4().hex}).json()['data']['id']
        page.goto(BASE+'/#/admin/inquiries/'+receipt)
        save=page.get_by_role('button',name='Save changes',exact=True)
        expect(save).to_be_disabled()
        expect(page.get_by_role('button',name='Update',exact=True)).to_have_count(0)
        page.get_by_label('Status',exact=True).select_option('In conversation')
        owner=page.get_by_label('Owner',exact=True)
        chosen=owner.locator('option').filter(has_text=os.environ['STAFF_TEST_USERNAME']).get_attribute('value')
        owner.select_option(chosen)
        page.get_by_label('I have already replied',exact=False).check()
        page.get_by_label('New note',exact=True).fill('Saved with the complete form')
        page.get_by_label('Additional contact name (required)').fill('Fictional coordinator')
        page.get_by_label('Additional contact email (optional)').fill('coordinator@example.invalid')
        writes=[]
        page.on('request',lambda req:writes.append(req) if req.method=='PATCH' and '/inquiries/' in req.url else None)
        # A failed request must keep every pending field and allow retry.
        page.route('**/api/v1/inquiries/'+receipt,lambda route:route.fulfill(status=503,json={'error':{'code':'unavailable'}}) if route.request.method=='PATCH' else route.continue_(),times=1)
        save.click()
        expect(page.get_by_role('alert')).to_be_visible()
        expect(page.get_by_label('New note',exact=True)).to_have_value('Saved with the complete form')
        expect(owner).to_have_value(chosen)
        expect(save).to_be_enabled()
        save.click()
        expect(page.get_by_text('All inquiry changes saved.',exact=True)).to_be_visible()
        expect(save).to_be_disabled()
        assert len(writes)==2
        assert writes[0].post_data==writes[1].post_data
        assert writes[0].headers['idempotency-key']==writes[1].headers['idempotency-key']
        data=context.request.get(BASE+'/api/v1/inquiries/'+receipt).json()['data']
        assert data['status']=='In conversation' and data['ownerStaffId']==chosen and data['responseRecordedAt']
        assert len(data['notes'])==len(data['contacts'])==1
        expect(page.get_by_label('Status',exact=True)).to_have_value('In conversation')
        expect(page.get_by_text('Saved with the complete form',exact=True)).to_be_visible()
        archive=page.get_by_role('button',name='Archive inquiry',exact=True)
        assert archive.evaluate('el=>getComputedStyle(el).color')=='rgb(160, 32, 32)'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=str(Path(os.environ.get('STAFF_TEST_OUTPUT','/tmp')) / f'staff-form-{width}.png'),full_page=True)
        page.reload();expect(page.get_by_text('Saved with the complete form',exact=True)).to_be_visible()
        print(f'PASS {width}px: one save, all fields persisted, failed retry retained values and key, red Archive, no overflow')
        context.close()
    browser.close()
