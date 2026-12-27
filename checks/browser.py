"""Optional browser QA, separate from the build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else ".").resolve()
with sync_playwright() as sp:
 b=sp.chromium.launch(channel='msedge',headless=True,timeout=60000)
 p=b.new_page(locale='zh-CN',viewport={"width":1220,"height":990})
 p.set_default_timeout(5000)
 errors=[];network=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 p.on('request',lambda r:network.append(r.url) if r.url.startswith(('http','ws')) else None)
 p.goto((root/'index.html').as_uri())
 print('startup',errors,flush=True)
 def click(s):p.locator(s).first.click()
 def export(s,ok=False):
  with p.expect_download() as download:
   click(s)
   if ok:click('#confirm')
  return download.value.path().read_text(encoding='utf8')
 def stored():
  return p.evaluate("() => [JSON.stringify(localStorage),JSON.stringify(sessionStorage)]")
 def upload(data):
  p.set_input_files('#upload',dict(name='totals.json',mimeType='application/json',buffer=data.encode()))
 def add(name,n):
  click('#add');p.fill('#name',name);p.fill('#estimate',str(n));click('#confirm')
 def finish(n):
  click('[data-act=finish]');p.fill('#minutes',str(n));click('#confirm')
 click('#sample')
 for width in [350,1220]:
  p.set_viewport_size({'width':width,'height':990})
  for code in 'zh-TW en ja ko es fr de pt ru ar zh-CN'.split():
   p.select_option('#lang',code)
   assert p.evaluate('document.documentElement.lang')==code
   assert p.evaluate('document.documentElement.scrollWidth')<=width+1,(width,code)
   assert 'undefined' not in p.inner_text('body')
 print('views passed',flush=True)
 click('#mine');assert p.locator('li[data-i]').count()==0
 secret='PRIVATE_CANARY_047 <img src=x onerror=alert(1)>'
 add(secret,30)
 assert p.locator('.desc b').inner_text()==secret and p.locator('img').count()==0
 click('[data-act=start]');p.wait_for_timeout(1300);click('[data-act=start]')
 assert p.locator('output').inner_text()!='00:00'
 finish(60)
 assert stored()==['{}','{}']
 click('#add');p.fill('#estimate','30');assert '45' in p.inner_text('#recommend')
 click('#apply');assert p.input_value('#estimate')=='45';click('#cancel')
 click('#sample');assert 'PRIVATE_CANARY' not in p.inner_text('body');click('#add');assert p.input_value('#kind')=='0' and p.input_value('#estimate')=='30';click('#cancel');click('#mine')
 data=export('#export',True)
 assert json.loads(data)==dict(format='focus-grove/1',totals=[[1,30,60],[0,0,0],[0,0,0],[0,0,0]])
 assert p.locator('#import').is_disabled()
 click('[data-act=undo]');assert p.locator('#export').is_disabled()
 click('[data-act=del]');click('#confirm')
 upload(data);click('#confirm')
 assert json.loads(export('#export',True))==json.loads(data)
 p.reload();assert p.locator('#export').is_disabled()
 upload(data.replace('"totals"','"extra":"PRIVATE_CANARY","totals"'))
 p.locator('#toast').wait_for(state='visible')
 assert p.locator('#export').is_disabled()
 click('#stat');click('#opt');click('#close')
 add(secret,25);finish(50)
 click('#stat');usage=export('#snapshot')
 assert set(json.loads(usage))=={'product','version','counts'} and 'PRIVATE_CANARY' not in usage
 assert json.loads(usage)['counts']==[1,2,0]
 click('#close')
 assert 'PRIVATE_CANARY' not in str(stored())
 assert p.evaluate("() => Object.keys(localStorage)") == ['focus-grove.1.events']
 assert p.evaluate("() => indexedDB.databases()")==[]
 click('#wipe');click('#confirm')
 assert stored()==['{}','{}'] and 'PRIVATE_CANARY' not in p.content()
 add(secret,60);click('#sample');click('#add');assert p.input_value('#estimate')=='30';click('#cancel');click('#mine');p.reload()
 assert stored()==['{}','{}'] and 'PRIVATE_CANARY' not in p.content()
 assert not errors and not network,(errors,network)
 print('privacy checks, timer, undo, calibration, export, import, cleanup passed; external requests 0',flush=True)
 b.close()
