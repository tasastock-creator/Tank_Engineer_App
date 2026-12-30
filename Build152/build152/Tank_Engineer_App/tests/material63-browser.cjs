// Run from the app folder. A fresh Chromium context uses only the local test app.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const app=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1'),file=path.join(app,url.pathname==='/'?'index.html':url.pathname);
 if(!file.startsWith(app+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'application/octet-stream');res.end(fs.readFileSync(file));
});
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  for(const width of [1440,390]){
   const c=await browser.newContext({viewport:{width,height:920},acceptDownloads:true,isMobile:width<500,hasTouch:width<500});
   const p=await c.newPage(),errors=[];
   p.setDefaultTimeout(8000);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('dialog',d=>d.accept());
   const tab=i=>p.click('.r61-tabs button[data-r61-tab="'+i+'"]');
   const field=(key,value)=>p.fill('#r61_'+key,String(value));
   const shot=async name=>{
    const [view,full]=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
    assert(full<=view+1,name+' overflow at '+width+': '+full);
    if(process.env.MATERIAL63_SHOTS)await p.screenshot({path:process.env.MATERIAL63_SHOTS+'/'+width+'-'+name+'.png'});
   };
   const apply=()=>p.click('#r61-edit button[type=submit]');
   const waitText=(sel,re)=>p.locator(sel).filter({hasText:re}).waitFor();
   await p.goto(base);
   if(await p.locator('#h52Name').isVisible()){await p.fill('#h52Name','Materials tester');await p.locator('#h52Name').press('Enter');}
   await p.fill('#h52Question','Design a 20-metre diameter, 12-metre-high diesel storage tank M-63.');
   await p.click('#h52Send');await p.waitForSelector('#p59_model canvas');
   await tab(5);await p.locator('#r61-edit').evaluate(e=>e.scrollIntoView({block:'start'}));
   assert.equal(await p.inputValue('#r61_nozzles'),'');
   assert.equal(await p.inputValue('#r61_density'),'');
   assert.equal(await p.locator('.m63-row').count(),0);
   assert.match(await p.innerText('#m63-preview'),/753.982/);
   assert.match(await p.innerText('#m63-preview'),/Pending/);await shot('pending');
   await p.click('#m63-next');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'r61_density');
   await field('level',13);await apply();assert.match(await p.textContent('#r61-error'),/exceeds/);
   await field('level',8);
   for(const [k,v] of Object.entries({density:7850,material:'Test plate grade',count:5,plates:12,thickness:'10,9,8,7,6',annular:1,annularThickness:10,bottom:8,pipeMaterial:'Test pipe grade',pipeDensity:7850,weldMethod:'Test process',filterSpec:'Intake test filter',filterCount:3}))await field(k,v);
   await p.selectOption('#r61_roofType','Flat roof');await field('roof',6);
   await waitText('#m63-status',/Plate mass/);
   await p.click('#m63-add');
   for(const [i,value] of ['N99','2.2','53','250','10','Inlet'].entries())await p.fill('[data-m63-col="'+i+'"]',value);
   await waitText('#m63-preview',/59\.188 kg\/m/);
   assert.equal(await p.inputValue('#r61_nozzles'),'N99,2.2,53,250,10,Inlet');await shot('rows');
   await p.click('#m63-add');await p.click('[data-m63-remove="1"]');
   assert.equal(await p.inputValue('#r61_nozzles'),'N99,2.2,53,250,10,Inlet');
   await field('nozzles','N7,1.5,75,250,8,Feed');assert.equal(await p.inputValue('[data-m63-col="0"]'),'N7');
   await field('filterCount','1.5');await waitText('#r61-error',/whole number/);await field('filterCount','2');
   await waitText('#m63-status',/Plate mass/);
   await p.click('#m63-status');await shot('complete');
   assert(await p.evaluate(()=>{
    const nav=document.querySelector('#navigation63'),box=document.querySelector('#m63-preview');
    return !nav||box.getBoundingClientRect().top>=nav.getBoundingClientRect().bottom-1
   }),'Live preview hidden by fixed navigation');
   await tab(2);assert(await p.isVisible('#m63-draft'));await p.click('#m63-draft button');
   assert.equal(await p.inputValue('#r61_filterCount'),'2');await apply();
   await p.waitForSelector('#p59_model canvas');await tab(2);assert(!(await p.isVisible('#m63-draft')));
   const metal=await p.innerText('[data-r61-panel="2"]');
   for(const re of [/Test pipe grade/,/Test process/,/Intake test filter/,/Net plate total/,/N7/])assert.match(metal,re);
   await shot('takeoff');
   await tab(3);await p.click('.m63-check summary');assert.match(await p.innerText('.m63-check'),/Test pipe grade/);
   if(width>500){
    const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#p59_zip')]);
    const payload=fs.readFileSync(await dl.path()).toString('utf8');
    for(const text of ['schedules/material-summary.csv','schedules/piping-and-welding.csv','"pipeDensity": 7850','<h3>Piping and welding</h3>','Intake test filter'])assert(payload.includes(text),text);
   }
   await tab(5);assert.equal(await p.inputValue('#r61_pipeMaterial'),'Test pipe grade');
   await p.waitForFunction(()=>document.getElementById('storageState').textContent==='Saved on device');
   await p.reload();if(await p.isVisible('#h52Saved')){await p.click('#h52Saved');await p.locator('[data-h52-history]').first().click()}
   await tab(5);assert.equal(await p.inputValue('#r61_filterCount'),'2');
   assert.equal(await p.inputValue('[data-m63-col="0"]'),'N7');
   assert.deepEqual(errors,[]);
   console.log('PASS',width,'assisted inputs, live preview, pending values, synchronized nozzle rows, validation, save, tables and reload');
   await c.close()
  }
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
