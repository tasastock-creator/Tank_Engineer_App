from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,time,sys
proc=subprocess.Popen([sys.executable,'-m','http.server','8758','--bind','127.0.0.1'],cwd='build160/Tank_Engineer_App',stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(next(Path('build27/toolchain').glob('chrome/*/chrome-headless-shell')).resolve()),args=['--no-sandbox'])
  p=b.new_page(viewport={'width':1878,'height':941});p.set_default_timeout(6000)
  p.goto('http://127.0.0.1:8758/index.html?rev=073');p.fill('#h52Name','Test Engineer');p.click('#h52NameForm button[type=submit]')
  for w in (1878,1024,820,768,390,320):
   p.set_viewport_size({'width':w,'height':941});p.wait_for_timeout(180)
   print(w,p.evaluate("""()=>[document.body.scrollWidth,document.querySelector('.name157').offsetHeight,...Array.from(document.querySelectorAll('.h52-composebar label,.h52-composebar select,#h52Send')).map(e=>[e.offsetWidth,e.offsetHeight,e.offsetLeft,e.scrollWidth])]"""))
   p.screenshot(path='ui160-'+str(w)+'.png')
finally:proc.terminate();proc.wait()
