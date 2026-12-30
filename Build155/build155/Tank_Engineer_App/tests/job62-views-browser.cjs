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
  const p=await browser.newPage({acceptDownloads:true}),errors=[];
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('dialog',d=>d.dismiss());
  await p.goto(base);
  if(await p.locator('#h52Name').isVisible()){await p.fill('#h52Name','Test owner');await p.locator('#h52Name').press('Enter');}
  await p.fill('#h52Question','Design a 20-metre diameter, 12-metre-high diesel storage tank TK-543.');
  await p.click('#h52Send');
  await p.waitForSelector('#p59_project',{state:'attached'});
  await p.click('#h52Dash');
  const nav=async tab=>{await p.locator('#nav [data-tab="'+tab+'"]').evaluate(x=>x.click());assert.equal(await p.textContent('#pageTitle'),tab);};
  for(const tab of ['Jobs & Files','Executive Dashboard','Inspections','Inspection Planner','Auto Scan','Reports','Integrity Management','Field & NDT','Management Intelligence','Calculations','Governance','Repair Intelligence','Report & Handover Centre','UT / Thickness','Findings']){
    await nav(tab);
    const view=await p.textContent('#content');
    assert.doesNotMatch(view,/T-102|Durban Terminal|Light coating breakdown|95\/100/,tab);
    if(tab==='Integrity Management')assert.match(view,/unassessed/i);
  }
  await p.click('#addFinding');
  await p.locator('[data-finding^="description:"]').first().fill('Linked valve issue');
  await nav('Repairs');await p.click('#addRepair');
  await p.locator('[data-repair^="description:"]').first().fill('Test repair action');
  await nav('Floor / MFL');await p.click('#addFloor');
  assert.equal(await p.locator('[data-floor^="utMin:"]').first().inputValue(),'');
  await p.locator('[data-floor^="utMin:"]').first().fill('7.4');
  await nav('Reports');
  await p.locator('#jobSearch62').evaluate(el=>el.closest('details').open=true);
  await p.fill('#jobSearch62','valve');
  assert.match(await p.textContent('#jobMatches62'),/Linked valve issue/);
  for(const id of ['jobJSON62','jobHTML62']){
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
    const data=fs.readFileSync(await download.path(),'utf8');
    assert.match(data,/Linked valve issue/);
    assert.match(data,/J-0001/);
    assert.match(data,/Test repair action/);
    assert.match(data,/7\.4/);
    assert.doesNotMatch(data,/T-102|Durban Terminal|Light coating breakdown|gatewayToken/);
    if(id==='jobJSON62')assert.equal(JSON.parse(data).design.grossM3,3769.911);
  }
  for(const id of ['downloadFullPdf16','integrityPdf24','governancePdf24','repairPackPdf24']){
    const [pdf]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
    const text=fs.readFileSync(await pdf.path(),'latin1');
    assert.match(text,/^%PDF/);
    assert.doesNotMatch(text,/T-102|Durban Terminal|Light coating breakdown/);
  }
  await nav('Inspections');await p.click('#newInspection');await nav('Reports');
  assert.doesNotMatch(await p.textContent('#jobMatches62'),/Linked valve issue/);
  assert.deepEqual(errors,[]);
  console.log('Linked job isolation, live search, handover JSON and HTML, and inspection change passed.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
