import subprocess,time,zipfile,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
win='win' in sys.argv
src=next(Path('delivery180').glob('*'+('PC' if win else 'MAC')+'.zip'))
with zipfile.ZipFile(src) as z:z.extractall('smoke180')
proc=subprocess.Popen((['node','desktop-server.cjs'] if win else ['python','desktop-server.py'])+['--no-browser'],cwd=Path('smoke180')/src.stem)
try:
 with sync_playwright() as pw:
  c=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  p=c.new_page();p.set_default_timeout(15000);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto('http://127.0.0.1:8751/index.html?rev=074');p.fill('#h52Name','Engineer');p.click('#h52NameForm button[type=submit]');p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
  p.click('#calc74')
  p.evaluate("document.querySelectorAll('#centre74 details').forEach(d=>d.open=true)")
  p.select_option('[data-field=geom121]','green');p.fill('[data-field=emis121]','0.8')
  p.select_option('[data-field=mat150]','j2');p.fill('[data-field=yield150]','250');p.fill('[data-field=hard150]','1500')
  p.select_option('[data-field=group121]','high');p.fill('[data-field=drip121]','2');p.fill('[data-field=over121]','70')
  p.click('[data-act=tab2]');assert 'Drip ring extension' in p.inner_text('#centre74 main')
  p.click('[data-act=tab12]');p.click('#solve114');p.wait_for_timeout(3000);print(p.inner_text('#feedback114'))
  p.wait_for_selector('#map114',timeout=5000);print(p.locator('#history120').count());assert 'Green membrane' in p.inner_text('#feedback114')
  p.locator('summary').filter(has_text='Transient history').click()
  with p.expect_download() as dl:p.click('#history120')
  data=Path(dl.value.path()).read_text();print(data[:300]);assert 'Newton iterations' in data
  p.select_option('#metric114','plastic');p.get_by_role('button',name='Play history').click();p.wait_for_timeout(800);assert p.input_value('#time114')!='9';p.get_by_role('button',name='Pause',exact=True).click()
  p.click('#buck114');p.wait_for_selector('#factor150',timeout=45000);print(p.inner_text('#result114')[:300]);assert '28' in p.inner_text('#result114')
  p.wait_for_selector("#shape151");p.select_option("#sector151","12");p.select_option("#view151",label="Roof");p.click("#play151");p.wait_for_timeout(350);p.click("#play151");p.locator("#shape151").screenshot(path="shape180.png")
  with p.expect_download() as dl:p.click("#nodes151")
  assert "relative_resultant" in Path(dl.value.path()).read_text()
  p.click("[data-act=tab0]");p.evaluate("document.querySelectorAll('#centre74 details').forEach(d=>d.open=true)");p.select_option("[data-field=mat150]","");p.select_option("[data-field=geom121]","");p.click("[data-act=tab12]");p.click("#audit114");p.wait_for_function("document.querySelector('#feedback114').innerText.includes('Last-pair')",timeout=120000);print(p.inner_text("#feedback114"))
  assert not errors
finally:
 print('page errors',errors);proc.terminate();proc.wait()
