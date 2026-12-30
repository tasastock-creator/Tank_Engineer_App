import subprocess,time,zipfile,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
win='win' in sys.argv
src=next(Path('delivery160').glob('*'+('PC' if win else 'MAC')+'.zip'))
with zipfile.ZipFile(src) as z:z.extractall('smoke160')
proc=subprocess.Popen((['node','desktop-server.cjs'] if win else ['python','desktop-server.py'])+['--no-browser'],cwd=Path('smoke160')/src.stem)
try:
 with sync_playwright() as pw:
  c=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  p=c.new_page();p.set_default_timeout(6000);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto('http://127.0.0.1:8751/index.html?rev=073');p.fill('#h52Name','Engineer');p.click('#h52NameForm button[type=submit]');p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
  print('header',p.inner_text('.r61-top')[:151],p.inner_text('body')[:650])
  p.click('#edit119')
  print('values',[(k,p.input_value('#r61_'+k)) for k in ['level','material','thickness','code','nozzles']])
  assert p.input_value('#r61_level')=='10.8'
  assert p.locator('#r61_material').evaluate('el=>getComputedStyle(el).color')=='rgb(181, 18, 40)'
  p.click('.field119 [data-read119="material"]');p.wait_for_selector('#read119 pre:not(:empty)');assert '4.2.2' in p.inner_text('#read119 pre')
  p.wait_for_function("document.querySelector('#read119 img').naturalWidth>0")
  p.click('#read119 button:first-child')
  def snap():return p.locator('#model119').evaluate('c=>c.toDataURL()')
  a=snap();p.fill('#r61_diameter','24');p.wait_for_timeout(600)
  print('updated',p.inner_text('#summary119'),p.inner_text('#r61-error'));assert a!=snap();assert '24' in p.inner_text('#summary119')
  p.fill('#r61_bottom','11');p.fill('#r61_height','14');p.wait_for_timeout(600);print('after height',p.input_value('#r61_level'),p.input_value('#r61_thickness'),p.inner_text('#r61-error'));assert p.input_value('#r61_level')=='12.6'
  p.click('.r61-tabs [data-r61-tab="1"]');p.wait_for_selector('#r61-paper svg')
  p.click('.r61-tabs [data-r61-tab="5"]');p.click('#r61-edit button[type=submit]');p.wait_for_selector('#p59_model canvas')
  assert p.input_value('#r61_bottom')=='11'
  p.click('#calc74');print('solver',p.input_value('[data-field="edition"]'));p.click('[data-act="tab2"]');print(p.inner_text('#centre74 main')[:520]);p.click('[data-act="tab12"]');p.click('#solve114');p.wait_for_timeout(1400);print(p.inner_text('#feedback114'));p.wait_for_selector('#map114',timeout=10000);assert p.locator('#history120').count()==1
  assert not errors
finally:
 print('page errors',errors);proc.terminate();proc.wait()
