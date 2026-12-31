from playwright.sync_api import sync_playwright
from pathlib import Path
from subprocess import Popen,DEVNULL
from tempfile import TemporaryDirectory
import zipfile, time,json,sys,os
src=Path('build191/Tank_Engineer_App')
tmp=TemporaryDirectory()
if 'apk' in sys.argv:
 with zipfile.ZipFile(next(Path('delivery191').glob('*.apk'))) as z:z.extractall(tmp.name)
 src=Path(tmp.name)/'assets/web'
server=Popen([sys.executable,'-m','http.server','8839','--bind','127.0.0.1'],cwd=src,stderr=DEVNULL,stdout=DEVNULL)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  for width in [1440,390]:
   p=b.new_page(viewport={'width':width,'height':900});p.set_default_timeout(18000);errs=[]
   p.on('pageerror',lambda e:(print('error',e),errs.append(str(e))));p.on('dialog',lambda d:(print('dialog',d.message[:110]),d.accept()))
   p.goto('http://127.0.0.1:8839/index.html?rev=076')
   p.fill('#h52Name','QA');p.click('#h52NameForm button[type=submit]')
   prompt=Path('farm180_TK-101.txt').read_text() if Path('farm180_TK-101.txt').exists() else 'Design a 32 m diameter, 16 m high diesel storage tank TK-101.'
   p.fill('#h52Question',prompt);p.click('#h52Send')
   def screenshot(name):
    p.wait_for_timeout(290);p.screenshot(path='qa191-'+str(width)+name+'.png')
   def act(name):p.locator('dialog.c190 [data-act="'+name+'"]:visible').first.click()
   def goto():p.locator('#p59_model button[aria-label="Component studio"]').click();p.wait_for_selector('dialog.c190 canvas')
   def read():return p.evaluate("()=>Job62.find(JSON.parse(localStorage.getItem('tank-engineer-pro-browser-v7'))).project")
   try:
    p.wait_for_selector('#p59_model canvas')
    p.locator('#p59_model .v180 > summary').first.click()
    reg=p.locator('#p59_model select[aria-label="Part register"]').first
    reg.select_option(value=reg.locator('option').filter(has_text="Outlet line N2").first.get_attribute('value'))
    p.locator('#p59_model button').filter(has_text='Isolate selected').first.click()
    p.wait_for_selector('dialog.c190 canvas')
    screenshot('main');print(width,p.inner_text('#c19-title'),p.inner_text('#c19-info'))
    assert 'N2' in p.inner_text('#c19-title')
    act('Split');act('Play');p.wait_for_timeout(360);act('Play');act('Flow');screenshot('split');act('Flow')
    act('Cutaway');act('Front');screenshot('cut');act('Exploded');screenshot('explode')
    if 'look' in sys.argv:break
    if width==1440:
     for button in ['PNG','OBJ','FreeCAD']:
      with p.expect_download() as d:act(button)
      path=d.value.path()
      assert path.stat().st_size>1000
      if button=='FreeCAD':Path('check191.FCMacro').write_bytes(path.read_bytes())
     p.locator('.c190 summary').filter(has_text='Temperature and stress').first.click()
     with p.expect_file_chooser() as chooser:act('Load results')
     chooser.value.set_files({'name':'example.csv','mimeType':'text/csv','buffer':b'part,temperature_C,stress_MPa\nStem,78,42\nBody casting,60,25'})
     p.wait_for_function("document.querySelector('#c19-legend').textContent.includes('78')")
     p.select_option('#c19-heat',index=2)
     p.wait_for_function("document.querySelector('#c19-legend').textContent.includes('42')")
     p.select_option('#c19-heat',index=0)
    act('X-ray');act('Wireframe');act('Top');act('Fit');act('Orbit');act('Orbit')
    p.locator('.c190 .partlist button').filter(has_text='Stem').first.click();act('Solo part');act('All parts')
    act('Replace');p.fill('#c19-prompt','Replace the valve with a blue butterfly valve with gearbox actuator, downstream Y-strainer and pipe supports.')
    act('Preview description');screenshot('preview');print('preview',p.inner_text('#c19-checks'))
    assert p.input_value('#c19-type')=='Butterfly' and p.input_value('#c19-drive')=='Gearbox'
    p.fill('#c19-od','300');assert p.is_disabled('[data-act="Apply"]');act('Preview description')
    act('Revert');act('Preview description')
    act('Save to library')
    if width==1440:
     with p.expect_download() as d:act('Export library')
     j=d.value.path().read_bytes();assert json.loads(j)['items'][0]['type']=='Butterfly'
     act('Delete saved item')
     with p.expect_file_chooser() as f:act('Import library')
     f.value.set_files({'name':'components.json','mimeType':'application/json','buffer':j})
     p.wait_for_function("document.querySelector('#c19-catalog').options.length===8")
     p.select_option('#c19-catalog',index=7)
    act('Preview item')
    assert 'components190' not in read()
    act('Apply');p.wait_for_timeout(500)
    print('applied',read()['components190'][0]['revision'])
    assert read()['components190'][0]['c']['type']=='Butterfly'
    assert not p.locator('dialog.c190').count()
    p.click('[data-r61-tab="2"]');assert 'Component schedule' in p.inner_text('[data-r61-panel="2"]')
    p.click('[data-r61-tab="1"]');assert 'CP-801' in p.inner_text('#r61-sheet')
    p.select_option('#r61-sheet',index=14);assert 'Butterfly' in p.inner_text('#r61-paper')
    p.click('[data-r61-tab="0"]');goto();assert p.input_value('#c19-type')=='Butterfly'
    act('Back');p.reload();p.wait_for_selector('#h52Saved');p.click('#h52Saved');p.get_by_text('Open work',exact=True).first.click();goto()
    assert p.input_value('#c19-type')=='Butterfly'
    assert not errs
    print('PASS',width)
   except Exception:
    screenshot('failure');print(p.inner_text('body')[-560:]);raise
   p.close()
  b.close()
finally:server.terminate();server.wait()
