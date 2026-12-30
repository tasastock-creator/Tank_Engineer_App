"""End-to-end delete tests in isolated profiles, never a user database."""
import time,subprocess,sys,os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:8860/index.html?rev=073'
server=subprocess.Popen([sys.executable,'-m','http.server','8860','--bind','127.0.0.1'],cwd='build160/Tank_Engineer_App',stderr=subprocess.DEVNULL)
try:
 time.sleep(.3)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  for w,native in [(1440,False),(360,True),(320,False)]:
   ctx=b.new_context(viewport={'width':w,'height':830},has_touch=w<500,is_mobile=w<500)
   if native:ctx.add_init_script("""window.TankAndroid={
    vaultLoad:()=>'OK:'+(localStorage.getItem('testEncrypted')||''),
    vaultSave:data=>{if(window.failWrite)return 'ERROR';localStorage.setItem('testEncrypted',data);return 'OK'}};""")
   p=ctx.new_page();p.set_default_timeout(18000);bugs=[];dialogs=[]
   p.on('pageerror',lambda e:bugs.append(str(e)));p.on('dialog',lambda d:(dialogs.append(d.message),d.dismiss()))
   click=p.click if w>500 else p.tap
   def openlist():
    click('#h52Saved');p.wait_for_selector('#savedNotice160',state='attached')
   def read():
    return p.evaluate("""async()=>{const s=await TankStorage.load();return {ids:s.home52.sessions.map(x=>x.id),codes:s.home52.sessions.map(x=>x.jobCode),active:Job62.find(s)?.jobCode||null,tanks:s.tanks.length,independent:s.tanks.filter(t=>!t.homeSessionId).length,designs:Job62.jobs(s).length}}""")
   def confirm():
    click('#confirm160');p.wait_for_selector('#savedNotice160:not(:empty)');assert not p.locator('#remove160[open]').count()
   def add(n):
    p.fill('#h52Question',f'Design a {n} m diameter, 12 m high diesel storage tank.')
    click('#h52Send');p.wait_for_selector('#p59_model canvas');p.wait_for_timeout(300)
   p.goto(url);p.fill('#h52Name','Test Engineer');click('#h52NameForm button[type=submit]')
   print('profile',w,native)
   for d in [17,19,20,23]:
    add(d);openlist()
    if d!=23:click('#h52SavedBack')
   rows=p.locator('[data-pick160]');assert rows.count()==4
   assert p.is_disabled('#deleteSelected160')
   assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
   ids=read();print(ids['codes']);assert ids['codes']==['J-0004','J-0003','J-0002','J-0001']
   if w==1440:
    stale=ctx.new_page();stale.goto(url);stale.click('#h52Saved');stale.wait_for_selector('[data-pick160]')
    p.reload();openlist()
   click('#selectAll160');assert p.locator('[data-pick160]:checked').count()==4
   click('#selectAll160');assert p.is_disabled('#deleteSelected160')
   click('[data-pick160] >> nth=0');click('[data-pick160] >> nth=2');assert p.locator('#selectAll160').evaluate('el=>el.indeterminate')
   p.screenshot(path=f'/tmp/saved160-{w}.png')
   click('#deleteSelected160');assert p.locator('#names160 li').count()==2
   assert 'J-0004' in p.inner_text('#names160') and 'J-0002' in p.inner_text('#names160')
   p.screenshot(path=f'/tmp/confirm160-{w}.png')
   click('#cancel160');assert read()==ids
   if native:
    p.evaluate('window.failWrite=true');click('#deleteSelected160');click('#confirm160');p.wait_for_selector('#problem160:not(:empty)')
    assert read()==ids and rows.count()==4;click('#cancel160');p.evaluate('window.failWrite=false')
   click('#deleteSelected160');confirm();after=read();print('remaining',after['codes'])
   assert after['codes']==['J-0003','J-0001'] and after['active']=='J-0003'
   assert after['tanks']==ids['tanks'] and after['independent']==ids['independent']+2
   if w==1440:
    stale.locator('[data-h52-history]').first.click();stale.wait_for_selector('#p59_model canvas')
    stale.wait_for_timeout(300);assert read()==after
    stale.close();print('PASS stale tab writes blocked')
   p.reload();openlist();assert read()==after
   click('[data-h52-history] >> nth=1');p.wait_for_selector('#p59_model canvas');p.wait_for_timeout(250)
   assert read()['active']=='J-0001'
   openlist();click('[data-h52-delete] >> nth=0');assert 'J-0003' in p.inner_text('#names160')
   confirm();assert read()['codes']==['J-0001'] and read()['active']=='J-0001'
   click('#selectAll160');click('#deleteSelected160');confirm();assert 'No saved work yet' in p.inner_text('#home52')
   p.reload();openlist();assert not read()['codes'] and read()['tanks']==ids['tanks']
   click('#h52SavedBack');add(25);openlist();assert read()['codes']==['J-0005']
   print('page errors',bugs,'browser dialogs',dialogs);assert not bugs and not dialogs
   ctx.close();print('PASS',w,native)
finally:
 server.terminate();server.wait()
