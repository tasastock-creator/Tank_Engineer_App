// Synthetic 20 m × 12 m job. No external providers, no client information.
const a=require('node:assert/strict'),{chromium}=require('playwright');
const q='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Use FreeCAD and my authorised API standards.';
const web=process.env.WEB||'http://127.0.0.1:8665';
const header='point_id,surface,metric,angle_deg,elevation_m,x_m,y_m,value,unit,date';
const rows=[header,'ID-01,shell,temp,90,5,,,23,C,2026-07-04','ID-02,floor,loss,,,2.3,-1.8,12,%,2026-07-03'].join('\n');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1440,390]){
 const c=await browser.newContext({viewport:{width,height:950},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'});
 const p=await c.newPage(),requests=[],errors=[],asks=[];
 p.setDefaultTimeout(12000);p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 let deny=false;
 p.on('dialog',d=>{asks.push(d.message());if(deny){deny=false;return d.dismiss()}return d.accept()});
 await p.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.origin===web)return route.continue();
  requests.push(u.host+u.pathname);return route.abort()
 });
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tank-engineer-pro-browser-v7')));
 const job=async()=>{const s=await state();return s.home52.sessions.find(j=>j.tankId===s.active.tankId)};
 const click=id=>p.click('#'+id),fill=(id,v)=>p.fill('#'+id,v),txt=id=>p.innerText('#'+id);
 const wait=id=>p.waitForSelector('#'+id),ready=()=>wait('wf65-apply:not(:disabled)');
 const shot=name=>p.screenshot({path:'/tmp/w65-'+width+name+'.png'});
 const fits=async sel=>a.equal(await p.locator(sel).evaluate(n=>n.scrollWidth<=n.clientWidth+1),true,sel+' overflows on '+width);
 try{
 await p.goto(web+'/index.html?rev=007');
 await fill('h52Name','Lee');await click('h52NameForm button[type=submit]');
 await fill('h52Question',q);await click('h52Send');await wait('wf65-open:not(:disabled)');await wait('p59_model canvas');
 await shot('-new');
 const j=await job();a.equal(j.designVersion,1);a.equal(j.project.diameter,20);a.equal(j.project.height,12);
 a.match(await txt('wf65-label'),/tower.+Landscaped/i);
 a.equal(await p.isVisible('#p59_project [data-r61-panel="0"]'),true);
 a.equal(await p.locator('#p59_model').evaluate(n=>n.getBoundingClientRect().top<innerHeight*.5),true,'3D should appear first');
 a.deepEqual(requests,[]);a.deepEqual(asks,[]);
 await click('wf65-open');await ready();await fits('.wf65-main');
 a.equal(await p.inputValue('#wf65-access'),'tower');a.equal(await p.inputValue('#wf65-site'),'site');
 const capture=()=>p.locator('#wf65-stage canvas').evaluate(c=>c.toDataURL().length);
 const before=await capture();a.ok(before>5000);
 await p.selectOption('#wf65-access','wrap');await p.selectOption('#wf65-site','studio');await ready();
 a.match(await txt('wf65-change'),/Proposed.+Shell stair.+Studio/);a.notEqual(await capture(),before);
 await shot('-proposal');a.deepEqual(await job(),j);
 for(const id of ['SP-701','SC-801','AC-901']){
  await p.click('[data-wf65-preview="'+id+'"]');await wait('wf65-stage svg');
  a.ok((await txt('wf65-caption')).includes(id))
 }
 await click('wf65-reset');await ready();a.match(await txt('wf65-change'),/Current.+tower.+Landscaped/);
 await p.uncheck('#wf65-examples');await ready();a.match(await txt('wf65-change'),/Recorded geometry/);
 a.ok(await p.isDisabled('#wf65-site'));a.ok(await p.isDisabled('#wf65-access'));
 await p.check('#wf65-examples');await ready();await p.selectOption('#wf65-access','none');await ready();
 deny=true;await click('wf65-close');a.equal(await p.isVisible('#wf65-modal'),true);
 await click('wf65-close');a.deepEqual(await job(),j);
 await click('wf65-open');await ready();await p.selectOption('#wf65-access','wrap');await p.selectOption('#wf65-site','studio');await ready();
 const prev=await state();
 await click('wf65-apply');await wait('wf65-label');a.match(await txt('wf65-label'),/Shell stair.+Studio/);
 const saved=await state(),updated=await job();a.equal(updated.designVersion,2);
 a.equal(updated.designHistory.at(-1).via,'Concept layout approved');
 a.deepEqual(updated.project,{...j.project,accessType:'wrap',siteView:false});
 for(const k of ['ut','floor','shellCourses','nozzles','inspections','shellLayouts','floorLayouts'])a.deepEqual(saved[k],prev[k]);
 await click('wf65-draw');await wait('p59_project [data-r61-panel="1"]');await p.click('.r61-tabs [data-r61-tab="0"]');
 await click('wf65-edit');await wait('p59_project [data-r61-panel="5"]');await p.click('.r61-tabs [data-r61-tab="0"]');
 await click('wf65-review');await wait('rv64');await click('rv-close');
 await click('wf65-import');await wait('rec65');await fits('.rec65-body');await shot('-import');
 await fill('rec65-ref','Field test');await fill('rec65-text',rows.replace('90,5','90,17'));await click('rec65-validate');
 a.match(await txt('rec65-error'),/elevation/);a.ok(await p.isDisabled('#rec65-save'));
 await fill('rec65-text','');await p.setInputFiles('#rec65-file',{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from(rows)});
 await click('rec65-validate');a.match(await txt('rec65-preview'),/2 valid/);await fill('rec65-ref','Field test 2');a.ok(await p.isDisabled('#rec65-save'));
 await click('rec65-validate');await click('rec65-save');await p.waitForSelector('#rec65',{state:'detached'});
 const imported=await state();a.equal(imported.records65.items.length,1);
 const points=await p.evaluate(s=>Records65.from(s,Job62.find(s)),imported);a.equal(points.length,2);a.equal(points[0].value,23);a.equal(points[0].label,'ID-01');
 a.deepEqual(await job(),updated);await wait('p59_model .maps65');
 const setting=name=>p.inputValue('#p59_model .maps65 [aria-label="'+name+'"]');
 a.equal(await setting('Map data'),'records');a.equal(await setting('Quantity'),'temp');
 a.equal(await setting('Surface'),'shell');a.equal(await setting('Source'),'CSV · Field test 2');a.equal(await setting('Inspection date'),'2026-07-04');
 await shot('-map');await p.selectOption('#p59_model .maps65 [aria-label="Quantity"]','loss');
 a.equal(await setting('Surface'),'floor');a.equal(await setting('Inspection date'),'2026-07-03');
 await click('wf65-import');await wait('rec65-list button');
 await fill('rec65-ref','Field test 2');await fill('rec65-text',rows);await click('rec65-validate');
 a.match(await txt('rec65-error'),/already contains/);
 deny=true;await click('rec65-list button');a.equal((await state()).records65.items.length,1);
 await click('rec65-list button');a.equal((await state()).records65.items.length,0);a.deepEqual(await job(),updated);
 await click('h52Dash');await click('wf65-rebuild');await ready();a.match(await txt('wf65-change'),/Shell stair.+Studio/);
 await click('wf65-apply');await wait('wf65-label');a.deepEqual(await job(),updated);
 await p.selectOption('#r61-mode','recorded');await wait('wf65-open');
 a.match(await txt('wf65-label'),/Recorded geometry/);
 await click('wf65-open');await ready();a.ok(await p.isDisabled('#wf65-site'));
 await p.check('#wf65-examples');await ready();a.match(await txt('wf65-change'),/Shell stair.+Studio/);
 await click('wf65-apply');await wait('wf65-label');a.deepEqual((await job()).project,updated.project);
 a.deepEqual(errors,[]);a.deepEqual(requests,[]);
 console.log('PASS ·',width,'· automatic concept, 3D and drawings, layout approval and history, inspection import and deletion, dashboard re-entry');
 }catch(e){
  await shot('-failure');console.error('width',width,'asks',asks,'requests',requests,'errors',errors,'dialog error',await p.locator('[role=alert]').allTextContents());throw e
 }finally{await c.close()}
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

