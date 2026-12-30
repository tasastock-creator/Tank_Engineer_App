import subprocess,time,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
proc=subprocess.Popen([sys.executable,'-m','http.server','8861','--bind','127.0.0.1'],cwd='build180/Tank_Engineer_App',stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as pw:
  c=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  p=c.new_page();p.set_default_timeout(15000);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto('http://127.0.0.1:8861/index.html?rev=074');p.fill('#h52Name','Engineer');p.click('#h52NameForm button[type=submit]');p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
  p.click('#calc74')
  p.evaluate("document.querySelectorAll('#centre74 details').forEach(d=>d.open=true)")
  for key,val in {'cone160':'supported','edition':'14','scope':'standard','local160':'single','edge160':'lap','gas160':'two','ventMode':'normal'}.items():p.select_option(f'[data-field="{key}"]',val)
  for key,val in {'nom':20,'press':4,'vac':0,'source':'sample','shellN160':900000,'roofN160':100000,'fyF160':240,'fArea160':20000,'radB160':1000,'depthB160':32,'angleE160':30,'radE160':1200,'bew160':55,'be160':72,'depthE160':49,'extra160':3,'pumpOut':500,'pumpIn':700,'vpress':2,'airEq':1,'volume':3770,'lat':35,'coolC':4,'ventR':1}.items():p.fill(f'[data-field="{key}"]',str(val))
  p.click('[data-act=tab2]')
  print([s[:90] for s in p.inner_text('#centre74 main').splitlines() if any(t in s for t in ['650 F ','653 local bottom','653 edge','2000 inert'])])
  for key in ['scope160','joint160','figF160','shellF160','local160','edge160','be160','common160']:
   p.locator('[data-read119="'+key+'"]').first.click();p.wait_for_selector('#read119 pre:not(:empty)');print(key,p.inner_text('#read119 span'));p.keyboard.press('Escape')
  assert not errors,errors
finally:
 proc.terminate();proc.wait()
