from playwright.sync_api import sync_playwright
from pathlib import Path
from subprocess import Popen,DEVNULL
from tempfile import TemporaryDirectory
import zipfile, time,json,sys,os
src=Path('build192/Tank_Engineer_App')
tmp=TemporaryDirectory()
if 'apk' in sys.argv:
 with zipfile.ZipFile(next(Path('delivery192').glob('*.apk'))) as z:z.extractall(tmp.name)
 src=Path(tmp.name)/'assets/web'
server=Popen([sys.executable,'-m','http.server','8849','--bind','127.0.0.1'],cwd=src,stderr=DEVNULL,stdout=DEVNULL)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  for width in [1440,390]:
   p=b.new_page(viewport={'width':width,'height':900});p.set_default_timeout(45000);errs=[]
   p.on('pageerror',lambda e:(print('error',e),errs.append(str(e))));p.on('dialog',lambda d:(print('dialog',d.message[:110]),d.accept()))
   p.goto('http://127.0.0.1:8849/index.html?rev=077')
   p.fill('#h52Name','QA');p.click('#h52NameForm button[type=submit]')
   prompt=Path('farm180_TK-101.txt').read_text() if Path('farm180_TK-101.txt').exists() else 'Design a 32 m diameter, 16 m high diesel storage tank TK-101.'
   p.fill('#h52Question',prompt);p.click('#h52Send')
   def screenshot(name):
    p.wait_for_timeout(290);p.screenshot(path='extra192-'+str(width)+name+'.png')
   def act(name):p.locator('dialog.c190 [data-act="'+name+'"]:visible').first.click()
   def goto():p.locator('#p59_model button[aria-label="Component studio"]').click();p.wait_for_selector('dialog.c190 canvas')
   def read():return p.evaluate("()=>Job62.find(JSON.parse(localStorage.getItem('tank-engineer-pro-browser-v7'))).project")
   try:
    p.wait_for_selector('#p59_model canvas')
    p.click('#costTop192');initial=p.inner_text('.cost191 .metrics div:last-child b');p.click('#ce-close');goto()
    choices=p.locator('#c19-target option').all_text_contents()
    print('Count',len(choices))
    def pick(name):
     ix=next(i for i,x in enumerate(choices) if name in x)
     p.select_option('#c19-target',index=ix);p.wait_for_timeout(260)
    pick('Shell plate');act('Replace')
    p.fill('#g-text','Reinforced carbon steel plate, blue at 100%');p.click('#g-desc');screenshot('comparison')
    assert p.input_value('#g-style')=='Reinforced'
    p.click('#g-copy');p.click('#g-save');act('Play');p.wait_for_timeout(260);act('Play')
    act('Cycle assembly');p.wait_for_timeout(320);act('Cycle assembly');act('Split');act('Cutaway')
    p.click('#g-apply');p.wait_for_timeout(500)
    assert read()['parts191'][0]['v']['style']=='Reinforced'
    goto();pick('Roof plate');act('Library');p.click('#g-preview');assert p.input_value('#g-style')=='Reinforced'
    act('Back');p.click('#costTop192');screenshot('estimate')
    now=p.inner_text('.cost191 .metrics div:last-child b')
    assert now!=initial,(now,initial)
    change=p.evaluate('''()=>{let b=Rev61.build(Job62.find(JSON.parse(localStorage.getItem("tank-engineer-pro-browser-v7"))).project);return [b.ledger192[0].delta,b.sheets.at(-1).id,Cost191.seed(b).rows.filter(r=>r.id.startsWith("change/"))]}''')
    print('CHANGE',change);assert change[0]>0 and change[1]=='RP-901' and change[2][0]['qty']>0
    print('Budget',p.inner_text('.cost191 .metrics')[:250])
    q=p.locator('.cost191 tbody tr').first
    q.locator('[data-key=stock]').fill('13')
    q.locator('[data-key=rate]').fill('21.35')
    p.locator('#ce-tabs button').nth(1).click()
    p.locator('.cost191 [data-key=qty]').first.fill('555')
    p.click('#ce-add');p.locator('.cost191 [data-key=label]').last.fill('Travel')
    with p.expect_download() as d:p.click('#ce-export')
    assert 'Travel' in d.value.path().read_text()
    if width==1440:
     with p.expect_download() as report:p.click('#ce-html')
     data=report.value.path().read_text()
     assert 'Travel' in data and 'RP-901' in data and 'Replacement calculations' in data
     Path('preview192.html').write_text(data)
     with p.expect_popup() as pop:p.click('#ce-pdf')
     w=pop.value;w.wait_for_selector('article svg')
     print('Print',w.locator('article').count(),len(data));w.pdf(path='preview192.pdf',prefer_css_page_size=True,print_background=True);w.close()
    p.click('#ce-save');p.wait_for_timeout(600)
    assert read()['budget191']['rows'][0]['rate']==21.35
    p.reload();p.wait_for_selector("#h52Cost");p.click("#h52Cost");p.wait_for_selector("#ce-close");p.click("#ce-close")
    p.reload();p.wait_for_selector('#h52Saved');p.click('#h52Saved');p.get_by_text('Open work',exact=True).first.click()
    assert read()['parts191'][0]['v']['style']=='Reinforced'
    p.click('#budget191');assert p.locator('.cost191 [data-key=stock]').first.input_value()=='13'
    p.locator('#ce-tabs button').nth(1).click();assert p.locator('.cost191 [data-key=qty]').first.input_value()=='555'
    p.click('#ce-close')
    assert not errs
    print('PASS',width)
   except Exception:
    screenshot('failure');print(p.inner_text('body')[-560:]);raise
   p.close()
  b.close()
finally:server.terminate();server.wait()
