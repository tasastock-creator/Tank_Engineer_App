// Real navigation, same-origin storage, project changes and job separation.
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const q="Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Give a set of animated Visuals as well shoeing liquid flow and Heat tolerances, Use FreeCAD and my authorised API standards.";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1440,390]){
 const context=await browser.newContext({viewport:{width,height:960},isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
 const p=await context.newPage(),errors=[];let current='Home';
 p.setDefaultTimeout(7500);p.on('pageerror',e=>{errors.push([current,e.stack]);console.error(current,e.stack)});p.on('dialog',d=>d.accept());
 const click=s=>p.locator(s).first().evaluate(e=>e.click());
 const select=async id=>p.locator('#job62Switch').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))},id);
 const val=s=>p.locator(s).first().inputValue();
 const change=async(s,x)=>{await p.fill(s,x);await p.locator(s).blur()};
 const tab=async t=>{current=t;await click('#nav [data-tab="'+t+'"]');a.equal(await p.textContent('#pageTitle'),t)};
 const dash=async()=>{await click('#h52Dash');await p.waitForSelector('#job62Thumb');return val('#job62Switch')};
 const shot=key=>p.screenshot({path:'/tmp/dash62-'+key+width+'.png'});
 const open=async q=>{await p.fill('#h52Question',q);await p.click('#h52Send');await p.waitForSelector('#p59_model canvas')};
 const download=async s=>{const [d]=await Promise.all([p.waitForEvent('download'),click(s)]);a.equal(await d.failure(),null);return fs.readFileSync(await d.path())};
 await p.goto((process.env.WEB||'http://127.0.0.1:8687')+'/index.html?rev=007');await p.fill('#h52Name','Lee');await p.click('#h52NameForm button[type=submit]');
 await open(q);const first=await dash();
 await shot('latest');a.match(await p.innerText('#job62Context'),/20 × 12/);
 a.match(await p.innerText('#miniTank'),/TK-0001/);
 const firstJob=await p.getAttribute('#job62Context','data-job-id');
 const tabs=await p.locator('#nav [data-tab]').evaluateAll(list=>list.map(e=>e.dataset.tab));
 const over=[],demo=[];
 for(const t of tabs.filter(t=>t!=='AI Home')){
  await tab(t);a.equal(await p.getAttribute('#job62Context','data-job-id'),firstJob,t);a.equal(await val('#job62Switch'),first,t);
  const leak=await p.evaluate(()=>({txt:document.getElementById('content').innerText,wide:document.documentElement.scrollWidth-innerWidth,clip:document.getElementById('job62Bar').getBoundingClientRect().right-innerWidth}));
  if(/T-102|F-003|Demo Client|Durban Terminal/i.test(leak.txt))demo.push(t);
  if(leak.wide>3||leak.clip>3)over.push([t,leak.wide,leak.clip]);
  a.equal(errors.length,0,t)
 }
 a.deepEqual(over,[]);a.deepEqual(demo.filter(x=>!['Tank Farm Command','Asset Register','Tank Farm Operations'].includes(x)),[]);a.equal(new Set(tabs).size,84);console.log(width,'tabs',tabs.length,'over',JSON.stringify(over),'portfolio/data',JSON.stringify(demo));
 await tab('Drawings');a.match((await download('[data-jsheet="0"][data-kind="svg"]')).toString(),/20000/);
 await tab('Findings');await click('#addFinding');await p.locator('[data-finding^="description:"]').first().fill('Diesel-only test record');
 await tab('Dashboard');await click('#job62New');await open('Design a 14 m diameter, 8 m high water storage tank. Make the 3D model and technical drawings.');const second=await dash();
 a.notEqual(second,first);a.match(await p.innerText('#job62Context'),/14 × 8/);
 await tab('Findings');a.equal(await p.locator('[data-finding^="description:"]').count(),0);
 await select(first);a.equal(await val('[data-finding^="description:"]'),'Diesel-only test record');
 await tab('Dashboard');await shot('switched');
 const pack=await download('#job62Combined');fs.writeFileSync('/tmp/hand62-'+width+'.zip',pack);
 a(pack.includes(Buffer.from('Diesel-only test record')));a(!pack.includes(Buffer.from('W-14')));a(!pack.includes(Buffer.from('T-102')));a(pack.includes(Buffer.from('handover/design-history.csv')));
 const beforeSite=await val('#job62Site');await p.locator('#job62Site').evaluate(e=>e.selectedIndex=0);await click('#job62Assign');a.notEqual(await val('#job62Site'),beforeSite);a.equal(await val('#job62Switch'),first);
 await p.locator('#job62Site').evaluate((e,v)=>e.value=v,beforeSite);await click('#job62Assign');a.equal(await val('#job62Site'),beforeSite);await click('#job62Latest');a.equal(await val('#job62Switch'),second);
 await tab('Tank Data');a.equal(await val('[data-tank-field=diameterM]'),'14');
 await change('[data-tank-field=diameterM]','16');await change('[data-tank-field=maxLiquidLevelM]','15');
 a.equal(await val('[data-tank-field=maxLiquidLevelM]'),'');
 await change('[data-tank-field=maxLiquidLevelM]','7');
 await change('[data-tank-field=specificGravity]','0.98');
 a.match(await p.innerText('#job62Context'),/16 × 8/);
 a.match((await download('#job62Diff')).toString(),/"Diameter \(m\)","14","16"/);
 await click('#job62Context [data-job-home="5"]');await p.waitForSelector('#r61-edit',{state:'visible'});
 a.equal(await val('#r61_diameter'),'16');a.equal(await val('#r61_liquidDensity'),'980');
 for(const [key,v] of Object.entries({tag:'W-14',count:4,thickness:'10,9,8,7',material:'Test steel',plates:12}))await p.fill('#r61_'+key,String(v));
 await p.fill('[name=nozzles]','N1,1.5,35,350,10,Water inlet');
 await p.click('#r61-edit button[type=submit]');a.equal(await dash(),second);
 await tab('Tank Data');a.equal(await p.locator('[data-course^="heightM:"]').count(),4);
 a.equal(await val('[data-course^="heightM:"]'),'2');
 await tab('Nozzles');a.equal(await val('[data-nozzle^="service:"]'),'Water inlet');
 await tab('Drawings');a.match((await download('[data-jsheet="0"][data-kind="svg"]')).toString(),/16000/);
 await tab('Dashboard');a((await download('[data-job-pack]')).length>10000);
 await select(first);await p.waitForFunction(()=>document.getElementById('storageState').textContent==='Saved on device');
 await p.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await p.reload();a.equal(await dash(),first);
 await click('#job62Latest');a.equal(await val('#job62Switch'),second);a.equal(await p.textContent('#miniTank'),'W-14');
 await tab('AI Home');await click('#h52Saved');await p.locator('[data-h52-history]').last().click();a.equal(await dash(),first);
 const full=await download('#backupBtn');const all=JSON.parse(full.toString());a.equal(all.version,65);a.equal(all.home52.sessions.filter(r=>r.project).length,2);
 await select(second);await tab('Reports');
 await p.locator('#importFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:full});
 await p.waitForFunction(()=>document.getElementById('notice').textContent.includes('Backup'));
 const status=await p.textContent('#notice');a.match(status,/Backup imported successfully/);a.equal(await val('#job62Switch'),first);
 await tab('Findings');a.equal(await val('[data-finding^="description:"]'),'Diesel-only test record');
 a.deepEqual(errors,[]);console.log('PASS',width,'Home, jobs, navigation, validated two-way changes, exports, offline selection, Saved Work');
 await context.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
