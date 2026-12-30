/* Set TEST_VIEWER to test a delivered HTML file. With no file it builds
 * a synthetic model locally. Does not need an HTTP server. */
const fs=require('node:fs'),{chromium}=require('playwright'),a=require('node:assert/strict');
global.TankProject59=require('../js/project59-core.js');
for(const f of ['site65','maps65','model61','sheets61','rev61-core'])require('../js/'+f+'.js');
const b=Rev61.build({...TankProject59.parse('20 × 12 m diesel tank'),tag:'TK-0002'});
const html=process.env.TEST_VIEWER?fs.readFileSync(process.env.TEST_VIEWER,'utf8'):Model61.viewer(b.spec);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1390,390]){
  const p=await browser.newPage({viewport:{width,height:930},isMobile:width===390,hasTouch:width===390});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  p.setDefaultTimeout(18000);
  await p.setContent(html);await p.waitForSelector('canvas');await p.waitForTimeout(250);
  const click=name=>p.locator('button[aria-label="'+name+'"]').click();
  const badge=()=>p.innerText('.m61-badge');
  const pos=await p.locator('canvas').boundingBox();
  await p.locator('canvas').click({position:{x:pos.width*.48,y:pos.height*.54}});
  a.match(await p.innerText('.m61-picked'),/select again/i);
  await click('Isolate selected component or show all');a.match(await badge(),/isolated/i);
  await click('Isolate selected component or show all');await click('Zoom in');await click('Rotate right');
  await click('Toggle automatic rotation');await p.waitForTimeout(220);await click('Toggle automatic rotation');
  await click('Explode');await p.waitForFunction(()=> +document.querySelector('[aria-label="Assembly separation"]').value>2);
  const progress=p.locator('[aria-label="Assembly separation"]');
  await progress.fill('66');a.equal(await progress.inputValue(),'66');
  await progress.fill('100');await click('Play or pause assembly');await p.waitForFunction(()=> +document.querySelector('[aria-label="Assembly separation"]').value<94);
  await click('Liquid level');await click('Play or pause illustrative fill cycle');
  await p.waitForFunction(()=>+document.querySelector('[aria-label="Illustrative fill percentage"]').value!==50);
  await click('Heat areas');a.equal(await p.inputValue('[aria-label="Map data"]'),'demo');
  for(const m of ['loss','stress','temp']){await p.selectOption('[aria-label="Quantity"]',m);a.match(await p.innerText('.maps65'),/synthetic/)}
  await p.selectOption('[aria-label="Map data"]','records');
  a.match(await p.innerText('.maps65'),/No located readings/);
  for(const n of ['ut','stress','deviation','loss','temp'])await p.selectOption('[aria-label="Quantity"]',n);
  a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await click('Reset assembly view');await click('Toggle expanded model view');a.equal(await p.locator('.m61-large').count(),1);await click('Toggle expanded model view');
  a.deepEqual(errors,[]);console.log('PASS · '+width+' · offline assembly, picking, isolate, orbit, zoom, explode & close, fill and map states');await p.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
