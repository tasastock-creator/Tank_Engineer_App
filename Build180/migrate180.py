from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,time,sys,tempfile,zipfile
port=8863
def start(folder):
 p=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=folder,stderr=subprocess.DEVNULL)
 time.sleep(.45);assert p.poll() is None;return p
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
 for n in [160,180]:
  z=zipfile.ZipFile(next(Path('delivery'+str(n)).glob('*.apk')))
  z.extractall(Path(td)/str(n),[f for f in z.namelist() if f.startswith('assets/web/')])
 b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
 ctx=b.new_context()
 p=ctx.new_page();p.set_default_timeout(49000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def url(r):return 'http://127.0.0.1:'+str(port)+'/index.html?rev=0'+str(r)
 proc=start(Path(td)/'160/assets/web')
 try:
  p.goto(url(73));p.fill('#h52Name','Testing User');p.click('#h52NameForm button[type=submit]')
  for d in [20,23]:
   p.fill('#h52Question',f'Design a {d} m diameter, 12 m high diesel storage tank.')
   p.click('#h52Send');p.wait_for_selector('#p59_model canvas');p.wait_for_timeout(540)
   p.goto(url(73));p.wait_for_selector('#h52Saved')
  p.click('#h52Saved');assert p.locator('[data-h52-history]').count()==2
  print('Two previous projects ready');p.close()
 finally:proc.terminate();proc.wait()
 proc=start(Path(td)/'180/assets/web')
 try:
  p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url(74));p.wait_for_timeout(2200)
  p.click('#h52Saved');p.wait_for_selector('[data-pick160]')
  assert p.locator('[data-pick160]').count()==2
  p.locator('[data-pick160]').first.click();p.click('#deleteSelected160');p.click('#confirm160');p.wait_for_selector('#savedNotice160:not(:empty)')
  p.reload();p.wait_for_timeout(500);p.click('#h52Saved');p.wait_for_selector('[data-pick160]')
  assert p.locator('[data-pick160]').count()==1 and 'J-0001' in p.inner_text('.saved160') and 'J-0002' not in p.inner_text('.saved160')
  p.click('[data-h52-history]');p.wait_for_selector('#p59_model canvas')
  assert not errors,errors;print('PASS: upgrade, delete newest, reload and reopen previous tank')
 finally:proc.terminate();proc.wait()
