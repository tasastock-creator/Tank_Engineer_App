from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,zipfile,json
apk=zipfile.ZipFile(next(Path('delivery180').glob('*.apk')))
base='https://appassets.androidplatform.net/assets/'
java=next(Path('build180/android/src').rglob('MainActivity.java')).read_text()
csp=java.split('headers.put("Content-Security-Policy","')[1].split('"')[0]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':820},is_mobile=True,has_touch=True)
 p.set_default_timeout(20000);errors=[];external=[];used=set()
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('window.TankAndroid={};')
 def offline(route):
  url=route.request.url.split('?')[0]
  if not url.startswith(base):external.append(url);route.abort();return
  key='assets/web/'+url[len(base):]
  if key not in apk.namelist():route.fulfill(status=404,body='');return
  mime={'html':'text/html','css':'text/css','js':'application/javascript','webmanifest':'application/json','png':'image/png','wasm':'application/wasm'}.get(key.rsplit('.',1)[-1],'application/octet-stream')
  used.add(key)
  headers={'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}
  if mime=='text/html':headers['Content-Security-Policy']=csp
  route.fulfill(status=200,body=apk.read(key),content_type=mime,headers=headers)
 p.route('**/*',offline)
 p.goto(base+'index.html')
 p.fill('#h52Name','Test User');p.click('#h52NameForm button[type=submit]')
 p.fill('#h52Question','Design a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
 print('Offline diesel tank created')
 p.evaluate("""async()=>{let div=document.createElement('section');div.id='library';document.body.replaceChildren(div);await window.Private111(div,async()=>[],null,()=>{})}""")
 for key in ['10','11','14','65303','65305','200007']:
  p.select_option('#ed111',key)
  p.locator('#status111').filter(has_text='Embedded').wait_for()
  p.fill('#find111','#20');p.click('#go111')
  p.wait_for_selector('#list111 img[src^="data:"]')
  print(key,p.locator('#list111 img').evaluate('a=>a.naturalWidth'))
 p.click('#verify159')
 p.locator('#report159').filter(has_text='Verified locally').wait_for(timeout=120000)
 print(p.inner_text('#report159'),len([k for k in used if 'refs111/' in k]),errors,external)
 assert not errors and not external
 p.route('**/14-1.page.txt',lambda r:r.fulfill(body=b'bad page'))
 p.click('#verify159')
 p.locator('#report159').filter(has_text='differ').wait_for(timeout=100000)
 print('Deliberately altered page detected')
