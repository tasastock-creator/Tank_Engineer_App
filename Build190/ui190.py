from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,time,subprocess,zipfile,tempfile
tmp=tempfile.TemporaryDirectory()
src=Path('build190/Tank_Engineer_App')
if len(sys.argv)>1:
 with zipfile.ZipFile(next(Path('delivery190').glob('*.apk'))) as z:z.extractall(tmp.name)
 src=Path(tmp.name)/'assets/web'
proc=subprocess.Popen([sys.executable,'-m','http.server','8817','--bind','127.0.0.1'],cwd=src,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  for w in [1440,375]:
   p=b.new_page(viewport={'width':w,'height':840});p.set_default_timeout(19000);errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:(print('dialog:',d.message[:118]),d.accept()));p.on('console',lambda m:print('error',m.text[:215]) if m.type=='error' else None)
   p.goto('http://127.0.0.1:8817/index.html?rev=075')
   p.fill('#h52Name','Test Engineer');p.click('#h52NameForm button[type=submit]');p.fill('#h52Question','Design a 20 m diameter, 12 m high diesel storage tank.');p.click('#h52Send');p.wait_for_selector('#p59_model canvas')
   def click(a):p.locator('#b180 [data-do180="'+a+'"]').first.click()
   def tab(a):click('tab/'+a);p.wait_for_timeout(90)
   def fill(a,v):
    f=p.locator('#b180 [data-b180="'+a+'"]');f.fill(v);f.blur();p.wait_for_timeout(280)
   def text():return p.inner_text('#b180')
   def screen(x):p.screenshot(path='b180-'+x+'-'+str(w)+'.png')
   def dl(a,path):
    with p.expect_download() as z:click(a)
    z.value.save_as(path);assert Path(path).stat().st_size>50
   try:
    p.click('.b180-launch button');p.wait_for_selector('#b180');print(text()[:250]);screen('basis')
    click('mode/verify');assert 'automatic upsizing' in text()
    click('mode/assess');assert 'UT reading missing' in text()
    click('mode/design');click('check');print(text()[:254])
    for a in ['mechanical','inspection','tools','history','report','courses','options']:
     tab(a);s=text();assert 'Could not display' not in s,s[-200:]
     print(a,len(s),s.split('Checks & support')[-1][:93],p.eval_on_selector('.b180-body','e=>[e.clientWidth,e.scrollWidth]'))
     assert p.eval_on_selector('.b180-body','e=>e.clientWidth>=e.scrollWidth-1')
     if a in ['options','mechanical']:screen(a)
    fill('price','16');fill('labour','1200');fill('extras','900');fill('rateDate','2026-12-31')
    click('preview/2');assert 'compare before creating' in text()
    click('batch');dl('batchCsv','batch190.csv')
    tab('courses')
    grade=p.locator('[data-b180="schedule"]').input_value().split('|')[2].strip();print('grade',grade)
    fill('schedule','\n'.join(str(h)+' | 10 | '+grade+' | 3 | - | '+str(15*(i%2)) for i,h in enumerate([2.4,2.4,2,2,1.6,1.6])))
    click('apply');p.wait_for_timeout(240);print(text()[:268]);assert 'Schedule rebuilt' in text();screen('courses')
    tab('report');click('down/geometry');dl('html','sample190.html');dl('text','sample190.txt');assert 'Shell plate register' in Path('sample190.txt').read_text()
    tab('history');dl('export','sample190.json');click('lock');assert 'Locked design' in text()
    click('copy');assert 'J-0002' in text()
    tab('history')
    with p.expect_file_chooser() as fc:click('import')
    fc.value.set_files('sample190.json');p.wait_for_timeout(850);assert 'J-0003' in text()
    tab('tools');click('selfTest');p.wait_for_selector('#b180-diag table');assert text().count('pages readable')==3
    click('close');p.wait_for_selector('#p59_model canvas');p.wait_for_timeout(400)
    with p.expect_download() as dl2:p.click('#p59_zip')
    dl2.value.save_as('sample190.zip');q=zipfile.ZipFile('sample190.zip');assert 'revision-manifest.json' in q.namelist()
    p.reload();p.wait_for_timeout(480);p.click('#h52Saved');p.wait_for_selector('[data-h52-history]');assert p.locator('[data-h52-history]').count()==3;p.locator('[data-h52-history]').first.click()
    p.click('.b180-launch button');assert 'J-0003' in text();tab('courses');assert '2.4 | 10' in p.locator('[data-b180=schedule]').input_value()
    print(w,'PASS',errors);assert not errors
   except:
    print(errors);screen('err');print(p.locator('body').inner_text()[-440:]);raise
finally:proc.terminate();proc.wait()
