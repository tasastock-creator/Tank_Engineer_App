import subprocess,time,zipfile,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
win='win' in sys.argv
src=next(Path('delivery159').glob('*'+('PC' if win else 'MAC')+'.zip'))
with zipfile.ZipFile(src) as z:z.extractall('smoke159')
proc=subprocess.Popen((['node','desktop-server.cjs'] if win else ['python','desktop-server.py'])+['--no-browser'],cwd=Path('smoke159')/src.stem)
try:
 with sync_playwright() as pw:
  c=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  p=c.new_page();p.set_default_timeout(6000);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto('http://127.0.0.1:8751/index.html?rev=072');p.fill('#h52Name','Engineer');p.click('#h52NameForm button[type=submit]');p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
  print('header',p.inner_text('.r61-top')[:151],p.inner_text('body')[:650])
  p.click('#edit119')
  print('values',[(k,p.input_value('#r61_'+k)) for k in ['level','material','thickness','code','nozzles']])
  assert p.input_value('#r61_level')=='10.8'
  assert p.locator('#r61_material').evaluate('el=>getComputedStyle(el).color')=='rgb(181, 18, 40)'
  p.click('.field119 [data-read119="material"]');p.wait_for_selector('#read119 pre:not(:empty)');assert '4.2.2' in p.inner_text('#read119 pre')
  p.wait_for_function("document.querySelector('#read119 img').naturalWidth>0")
  p.click('#read119 button:first-child')
  def snap():return p.locator('#model119').evaluate('c=>c.toDataURL()')
  p.locator('#r61_material').scroll_into_view_if_needed()
  p.wait_for_timeout(360)
  p.screenshot(path='proof159.png')
  print('bounds',p.evaluate('()=>[window.innerWidth,document.body.scrollWidth]'))
  for key in ['ut','fire','stress']:
   p.evaluate("k=>document.querySelector('[data-read119='+k+']').click()",key)
   p.wait_for_selector('#read119 pre:not(:empty)');print(key,p.inner_text('#read119 span'));p.keyboard.press('Escape')
  p.click('#h52Dash')
  print(p.locator('#nav63All option').evaluate_all("els=>els.filter(el=>/Code & Design Basis|Structural Load|Verification Centre|Fabrication & Weld|Reports/.test(el.textContent)).map(el=>el.value)"))
  for tab in ['Code & Design Basis','Structural Load Cases','Calculation Verification Centre','Fabrication & Weld Maps','Reports']:
   p.select_option('#nav63All',label=tab);p.wait_for_timeout(340);print(tab,p.locator('#job62Context .assumptions119').count(),p.locator('#content').inner_text()[:95])
   if tab=='Structural Load Cases':assert p.input_value('#lRho')=='840'
   if tab=='Calculation Verification Centre':assert p.input_value('#cvRho')=='840'
  print('errors',errors);assert not errors
finally:
 print('page errors',errors);proc.terminate();proc.wait()
