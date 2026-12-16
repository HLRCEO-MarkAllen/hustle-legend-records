"""Run with Python Playwright and system Chromium. All backend calls are simulated."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

source = Path('legion.html').read_text()
mock = """
const createClient=()=>({
 auth:{getUser:async()=>({data:{user:window.role?{id:'test'}:null}}),
 onAuthStateChange:cb=>window.signOut=()=>cb('SIGNED_OUT')},
 from(table){
 const data={
 staff_profiles:{active:true,role:window.role,display_name:'Private name'},
 hq_rights:Array.from({length:1005},(_,i)=>({id:i,title:i===1004?'Café 春':'Fixture '+i,duration_seconds:127})),
 legion_runtime_control:{outbound_paused:true},
 legion_social_queue:[{id:2,platform:'Facebook',account_ref:'example',caption:'Test',publish_at:'2099-01-01T12:00:00Z',state:'proposed'}]
 }[table]??[];
 let write=false,rows=data;
 const chain=new Proxy({}, {get(_,key){
 if(key==='then')return resolve=>resolve({data:write?null:rows,count:data.length});
 return (...args)=>{if(key==='range')rows=data.slice(args[0],args[1]+1);if(key==='update')write=true;if(write&&key==='eq')window.filters.push(args[0]);return chain}
 }});
 return chain;
 }});
window.filters=[];
"""
source=source[:source.index('import { createClient')]+mock+source[source.index('const db=createClient'):]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    for role,width in [('owner',1280),('producer',375),('',375)]:
        page=browser.new_page(viewport={'width':width,'height':800})
        page.set_default_timeout(2500)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.fulfill(content_type='text/html',body=source))
        page.add_init_script(f'window.role="{role}"')
        page.goto('https://test.invalid/legion.html#socialdesk')
        assert not errors,errors
        if role:
            assert page.is_visible('#app')
            assert page.is_visible('#socialdesk')==(role=='owner')
            if role=='owner':
                page.get_by_text('Approve exact post and time').click()
                assert set(page.evaluate('filters'))==set('id state platform account_ref caption publish_at'.split())
                assert 'queue changed' in page.inner_text('#socialStatus')
            for tab in page.locator('[data-tab]:visible').all():
                tab.click()
                target='#'+tab.get_attribute('data-tab')
                page.wait_for_selector(target)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),target
            page.click('[data-tab=vault]')
            for term in ['cafe','春']:
                page.fill('#rvSearch',term)
                assert '2:07' in page.inner_text('#rvDetail')
            page.click('#refresh')
            page.wait_for_selector('#refresh:enabled')
            page.evaluate('signOut()')
            assert not page.inner_text('#welcome') and not page.inner_text('#rvDetail')
        assert page.is_hidden('#app') and 'Checking' not in page.inner_text('#gateStatus')
        assert not errors,errors
        print(role or 'guest','passed')
        page.close()
