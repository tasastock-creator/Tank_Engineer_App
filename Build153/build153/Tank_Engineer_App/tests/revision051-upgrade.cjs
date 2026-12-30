// Serve the original Build 74 and then Build 110 over one exact loopback origin.
// Browser storage and registered workers are never cleared or injected during this test.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const current=path.resolve(__dirname,'..');
const previous=path.resolve(process.env.TANK_REV015_ROOT||path.join(current,'../../build74/Tank_Engineer_App'));
const oldCache='tank-engineer-app-74-rev015', newCache='tank-engineer-app-110-rev051';
let live=previous;
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 const f=path.join(live,u.pathname==='/'?'index.html':u.pathname);
 if(!f.startsWith(live+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){
  res.writeHead(404);res.end();return;
 }
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(f).pipe(res);
});
const q1='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Use FreeCAD and my authorised API standards.';
const q2='Design a 14 metre diameter, 8 metre high water storage tank. Create the 3D model and drawings.';
const q3='Which observations should be recorded at the next inspection?';
const manual='MANUAL-R015';
const name='Upgrade Tester';
const storedRecords=(s,id)=>({
 tank:s.tanks.find(x=>x.id===id),
 inspections:s.inspections.filter(x=>x.tankId===id),
 layouts:s.shellLayouts.filter(x=>x.tankId===id),
 courses:s.shellCourses.filter(x=>x.tankId===id)
});
(async()=>{
 assert(fs.existsSync(path.join(previous,'index.html')),'Set TANK_REV015_ROOT to the extracted, unmodified Build 74 app.');
 assert.notEqual(previous,current);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1330,height:920}});
  const errors=[],unexpected=[],dialogs=[];
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))unexpected.push(r.url())});
  page.on('dialog',d=>{dialogs.push(d.message());d.dismiss()});
  const go=async n=>page.locator('#nav [data-tab="'+n+'"]').evaluate(el=>el.click());
  const ready=async()=>{
   await page.waitForSelector('#nav [data-tab="Tank Creator"]',{state:'attached'});
   await page.waitForFunction(()=>document.getElementById('storageState')?.textContent==='Saved on device');
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  };
  const state=async()=>{
    await page.waitForFunction(()=>document.getElementById('storageState')?.textContent==='Saved on device');
    return page.evaluate(()=>TankStorage.load());
  };
  const verifyCache=async(key,other,required)=>{
   // A directory name can be visible during installation before its entries
   // have committed. Also allow controllerchange to finish its automatic reload.
   const deadline=Date.now()+23000;
   let docs,attempts=0;
   while(Date.now()<deadline){
   try{docs=await page.evaluate(async({key,other,required})=>{
    const all=await caches.keys();
    if(!all.includes(key)||all.includes(other)||!navigator.serviceWorker.controller||document.readyState!=='complete')return false;
    const entries=await Promise.all(['index.html',...required].map(f=>caches.match('/'+f,{cacheName:key})));
    if(entries.some(r=>!r?.ok))return false;
    const [html,...bodies]=await Promise.all(entries.map(r=>r.text()));
    return {preview:html.slice(0,250),length:html.length,ok:bodies.map(body=>!!body.trim()),title:html.match(/<title>(.*?)<\/title>/)?.[1]};
   },{key,other,required});
   if(docs?.title===await page.title()&&docs.ok.every(Boolean))break;
   }catch(e){if(!/context was destroyed|Cannot find context|navigation/i.test(e.message))throw e}
   await new Promise(r=>setTimeout(r,150));attempts++;
   }
   if(!docs)throw Error('Cache not ready after '+attempts+' checks: '+JSON.stringify(await page.evaluate(async()=>[await caches.keys(),location.href,document.readyState])));
   await ready();
   assert.equal(docs.title,await page.title(),JSON.stringify(docs));
   assert.deepEqual(docs.ok,required.map(()=>true),'Incomplete precache for '+required.join(', '));
  };
  const startDesign=async q=>{
   await page.selectOption('#h52Mode','local');
   await page.fill('#h52Question',q);
   await page.click('#h52Send');
   await page.waitForSelector('#p59_project');
   await state();
  };
  await page.goto(origin+'/index.html?rev=015');await ready();
  assert.match(await page.title(),/Revision 015/);
  await verifyCache(oldCache,newCache,['js/rev61-core.js','js/model61.js']);
  await page.fill('#h52Name',name);await page.click('#h52NameForm button[type="submit"]');
  await startDesign(q1);
  await page.click('#h52New');
  await startDesign(q2);
  await page.click('.r61-tabs [data-r61-tab="5"]');
  const values={tag:'WATER-14',level:6,count:4,plates:8,thickness:'12,10,8,6',density:7800,liquidDensity:998,code:'Owner basis',wps:'WPS-OLD'};
  for(const [k,v] of Object.entries(values))await page.fill('#r61_'+k,String(v));
  await page.fill('#r61-edit textarea[name="nozzles"]','N7,1.5,75,250,8,Feed');
  await page.click('#r61-edit button[type="submit"]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('tank-engineer-pro-browser-v7'))?.home52?.sessions?.[0]?.project?.tag==='WATER-14');
  await page.click('#h52New');
  await page.selectOption('#h52Mode','local');await page.fill('#h52Question',q3);await page.click('#h52Send');
  await page.waitForSelector('#h52New');
  await page.click('#h52Dash');await go('Tank Creator');
  for(const [id,v] of Object.entries({tcNumber:manual,tcD:11,tcH:4,tcCh:2,tcLevel:3,tcThick:'11,8',tcPlates:6})){
    await page.fill('#'+id,String(v));
  }
  await page.click('#tcCreate');await page.waitForSelector('#modelCanvas');
  const old=await state();
  const original=storedRecords(old,old.active.tankId);
  assert.equal(original.tank.tankNumber,manual);
  assert.deepEqual(original.courses.map(c=>c.nominalMm),[11,8]);
  assert.equal(old.home52.name,name);assert.equal(old.home52.sessions.length,3);
  const saved=old.home52.sessions.filter(x=>x.project);
  assert.equal(saved.length,2);assert(saved.every(r=>r.tankId&&r.jobCode));
  assert.equal(saved[0].project.tag,'WATER-14');assert.equal(saved[1].project.diameter,20);
  assert.equal(saved[0].project.nozzles,'N7,1.5,75,250,8,Feed');
  await context.setOffline(true);await page.reload();await ready();
  assert.match(await page.title(),/Revision 015/);
  const persisted=await state(),baseline=storedRecords(persisted,old.active.tankId);
  // Build 74 adds empty report fields to an inspection on its first reload.
  for(const [key,value] of Object.entries(original.inspections[0]))assert.deepEqual(baseline.inspections[0][key],value);
  assert.deepEqual({...baseline,inspections:[]},{...original,inspections:[]});
  assert.equal(persisted.home52.sessions.length,3);
  console.log('Revision 015 ready offline with two saved designs, one regular question and manual tank data.');
  await page.click('#h52Dash');
  await page.selectOption('#job62Switch',saved[0].tankId);await go('Findings');await page.click('#addFinding');
  await page.locator('[data-finding^="description:"]').first().fill('R015 retained test finding');await state();
  // Change the directory only. Retain the browser, origin, service worker, IndexedDB and localStorage.
  live=current;await context.setOffline(false);
  try{await page.goto(origin+'/index.html?rev=051')}catch(e){if(!/ERR_ABORTED|interrupted by another navigation/.test(e.message))throw e}
  await verifyCache(newCache,oldCache,['js/freecad66.js','js/transfer66.js','freecad66.css','js/maps65.js','js/cloud65.js','js/detail65.js','js/site65.js','js/records65.js','js/workflow65.js','workflow65.css','js/navigation63.js','navigation63.css','materials63.css','js/job62.js','js/job62-ui.js','js/job62-views.js','jobs.css','js/studio.js','js/legacy.js','js/home52-ui.js']);
  const upgraded=await state();
  const verify=(s,expected)=>{
   assert.equal(s.home52.name,name);
   assert.equal(s.home52.sessions.length,3);
   assert.deepEqual(storedRecords(s,old.active.tankId),baseline);
   assert.equal(s.tanks.length,old.tanks.length);
   assert.equal(s.inspections.length,old.inspections.length);
   const plain=s.home52.sessions.find(r=>r.question===q3);
   assert(plain&&!plain.project&&!plain.tankId);
   const jobs=s.home52.sessions.filter(r=>r.project);
   assert.equal(new Set(jobs.map(r=>r.tankId)).size,2);
   assert.equal(new Set(jobs.map(r=>r.jobCode)).size,2);
   for(const before of saved){
    const r=jobs.find(j=>j.id===before.id);
    assert.equal(r.question,before.question);assert.equal(r.answer,before.answer);
    assert.equal(r.revision,before.revision);assert.deepEqual(r.designHistory,before.designHistory);assert.equal(r.tankId,before.tankId);assert.equal(r.jobCode,before.jobCode);assert.match(r.jobCode,/^J-\d{4,}$/);
    assert.equal(r.designVersion,before.designVersion);
    const t=s.tanks.find(t=>t.id===r.tankId);
    assert.equal(t.homeSessionId,r.id);assert.equal(t.diameterM,before.project.diameter);assert.equal(t.shellHeightM,before.project.height);
    assert(s.inspections.some(i=>i.id===r.designInspectionId&&i.tankId===t.id&&i.designDraft));
    const cs=s.shellCourses.filter(c=>c.tankId===t.id),ns=s.nozzles.filter(n=>n.tankId===t.id);
    if(before.question===q1){assert.equal(cs.length,0);assert.equal(ns.length,0);assert.equal(t.roofType,'Unknown')}
    else{
     assert.equal(r.project.wps,'WPS-OLD');assert.equal(t.tankNumber,'WATER-14');assert.equal(t.maxLiquidLevelM,6);
     assert.deepEqual(cs.map(c=>c.nominalMm),[12,10,8,6]);
     assert.deepEqual(ns.map(n=>[n.tag,n.odMm,n.angleDeg,n.elevationM]),[['N7',250,75,1.5]]);
    }
   }
   assert(s.findings.some(f=>f.inspectionId===saved[0].designInspectionId&&f.description==='R015 retained test finding'));
   const selected=jobs.find(r=>r.id===expected.id);
   assert.equal(s.active.tankId,selected.tankId);
   assert.equal(s.active.inspectionId,selected.designInspectionId);
  };
  verify(upgraded,saved[0]);
  const identities=s=>s.home52.sessions.filter(r=>r.project).map(r=>[r.id,r.tankId,r.jobCode,r.designInspectionId,r.designVersion]);
  console.log('Revision 051 activated with the most recent design selected. Prior records and independent draft inspection links verified.');
  await context.setOffline(true);await page.reload();await ready();
  assert.match(await page.title(),/Revision 051/);
  const offline=await state();verify(offline,saved[0]);assert.deepEqual(identities(offline),identities(upgraded));
  await page.click('#h52Dash');await go('Nozzle / Manway Details');
  assert.equal(await page.inputValue('#oTag'),'N7');assert.equal(await page.inputValue('#oOD'),'250');
  await go('AI Home');await page.click('#h52Saved');
  await page.click('[data-h52-history="'+saved[1].id+'"]');await page.waitForSelector('#p59_project');
  await page.click('#h52Dash');await go('3D Workspace');await page.waitForSelector('#jobAssembly62 canvas');
  assert.match(await page.locator('#content').innerText(),/20 m/);
  await go('Technical Drawings');assert.equal(await page.locator('#jobSheet62 option').count(),14);
  await go('FreeCAD Engineering Centre');assert.equal(await page.inputValue('#fc_diameter'),'20');assert.equal(await page.inputValue('#fc_nozzles'),'');
  const selected=await state();verify(selected,saved[1]);
  await page.reload();await ready();
  const again=await state();verify(again,saved[1]);assert.deepEqual(identities(again),identities(upgraded));
  assert.deepEqual(errors,[]);assert.deepEqual(dialogs,[]);assert.deepEqual(unexpected,[]);
  console.log('PASS · Revision 051 offline startup, job switch, retained active inspection, matching workspaces and idempotent migration.');
  await context.close();
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
