// Both viewport sizes. All engineering records, references and credentials are synthetic.
const a=require('node:assert/strict'),{chromium}=require('playwright');
const q='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Use FreeCAD and my authorised API standards.';
const web=process.env.WEB||'http://127.0.0.1:8664';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1440,390]){
 const c=await browser.newContext({viewport:{width,height:950},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
 const p=await c.newPage(),requests=[],errors=[],asks=[],warnings=[];
 const status={protocol:'tank-ai-gateway-38',free61:true,providers:[],usage:{month:'Example',paid:0,free:0,estimatedZar:0,unknownCost:0},limits:{paid:0,free:20,usdToZar:0}};
 p.setDefaultTimeout(9000);p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 let deny=false;
 p.on('dialog',d=>{warnings.push(d.message());if(deny){deny=false;return d.dismiss()}return d.accept()});
 await p.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.origin===web)return route.continue();
  requests.push(u.host+u.pathname);
  if(u.hostname!=='private-review.example')return route.abort();
  let json=status;
  if(u.pathname==='/v1/ask'){asks.push(req.postDataJSON());json={answer:'Which owner record sets the level?',provider:'Synthetic test'}}
  return route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}})
 });
 await p.addInitScript(()=>{window.matchCalls=[];window.LanguageModel={availability:async()=>'available',create:async()=>({prompt:async q=>{matchCalls.push(q);return JSON.stringify([{key:'roof',passage:1,check:'scope'}])},destroy(){}})}});
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tank-engineer-pro-browser-v7'))),job=async()=>{const x=await state();return x.home52.sessions.find(j=>j.tankId===x.active.tankId)};
 const click=id=>p.click('#'+id),fill=(id,v)=>p.fill('#'+id,v),val=id=>p.inputValue('#'+id),txt=id=>p.innerText('#'+id),check=id=>p.check('#'+id);
 const overflow=async()=>a.equal(await p.evaluate(()=>{const n=document.querySelector('#rv-scroll');return n.scrollWidth>n.clientWidth+1}),false);
 const shot=name=>p.screenshot({path:'/tmp/rv64-'+width+name+'.png'});
 const project=async(label,data)=>{
  await fill('s64-title',label);await fill('s64-ref','TEST');await check('s64-authorised');await fill('s64-text',data);await click('s64-save');
  a.equal(await p.locator('#s64-error').textContent(),'');
 };
 try{
 await p.goto(web+'/index.html?rev=007');
 await fill('h52Name','Lee');await click('h52NameForm button[type=submit]');
 await p.selectOption('#h52Mode','local');await fill('h52Question',q);await click('h52Send');await p.waitForSelector('#rv-open');
 await shot('job');await click('rv-open');await overflow();a.equal(await val('rv-i-bottom'),'');
 a.equal(await p.isDisabled('#rv-next'),true);await click('rv-standards');
 await fill('lsStd','TEST publication');await fill('lsEdition','Edition X');await fill('lsReceipt','Synthetic owner register');await click('lsSave');
 await p.waitForFunction(()=>document.querySelector('#lsPick')?.options.length);
 await click('rv-return');await p.selectOption('#s64-kind','standard');
 await p.selectOption('#s64-standard',{index:1});await fill('s64-clause','Test locator A');await fill('s64-permission','Synthetic permission');
 await check('s64-authorised');await fill('s64-text','Roof thickness example. Check the roof plate schedule. CONFIDENTIAL_FIXTURE');await check('s64-ai');
 await click('s64-save');await p.waitForFunction(()=>document.querySelector('#rv-i-code').value.includes('Edition X'));
 await p.waitForFunction(()=>window.matchCalls.length>0);a.equal(await val('rv-i-roof'),'');a.match(await txt('rv-row-roof'),/Related standard passages/);
 await project('Independent project schedule','Shell courses: 5\nPlates per course: 12\nShell thicknesses (mm): 12,10,8,8,6\nBottom thickness: 7 mm\nMetal density: 7850 kg/m³\nRoof type: Cone roof\nRoof rise: 1.2 m\nRoof thickness: 5 mm\nMaximum liquid level: 10 m\nCorrosion allowance: 0 mm\nAnnular width: 1 m\nFilter quantity: 2\nFloor stock width: 2 m\nFloor stock length: 6 m');
 await project('Conflicting record','Bottom thickness: 9 mm');
 a.equal(await val('rv-i-bottom'),'');a.match(await txt('rv-row-bottom'),/Resolve conflict/i);
 a.equal(await val('rv-i-thickness'),'12,10,8,8,6');a.equal(await val('rv-i-ca'),'0');
 a.equal(await p.evaluate(()=>matchCalls.some(q=>q.includes('7850'))),false);
 await p.locator('#rv-sources>summary').click();await p.evaluate(()=>document.querySelector('#rv-scroll').scrollTop=0);await shot('review');await overflow();
 await check('rv-ok-level');await fill('rv-i-level','15');a.equal(await p.isChecked('#rv-ok-level'),false);
 await p.locator('#rv-ok-level').click();a.match(await txt('rv-error-level'),/exceeds/);
 await fill('rv-i-level','9.8');await check('rv-ok-level');
 await p.locator('#rv-row-bottom [data-select="1"]').click();a.equal(await val('rv-i-bottom'),'9');await check('rv-ok-bottom');
 await check('rv-ok-thickness');await click('rv-next');a.match(await txt('rv-msg'),/course/i);
 for(const key of ['count','plates','density','roofType','rise','roof','ca','annular','floorWidth','floorLength','code','clause'])await check('rv-ok-'+key);
 a.equal((await job()).designVersion,1);
 await click('rv-next');await p.waitForSelector('#rv-preview:not([hidden])');a.equal((await job()).designVersion,1);
 await shot('confirm');await overflow();await click('rv-back');await click('rv-next');await click('rv-apply');
 await p.waitForSelector('#rv64',{state:'detached'});await p.waitForSelector('#p59_model canvas');
 const applied=await job(),x=await state();
 a.equal(applied.designVersion,2);a.equal(applied.project.level,9.8);a.equal(applied.project.bottom,9);a.equal(applied.project.filterCount,null);
 a.equal(applied.project.ca,0);a.equal(applied.project.roof,5);a.equal(applied.inputReviews64.length,1);
 a.equal(applied.inputReviews64[0].decisions.find(d=>d.key==='level').origin,'Owner edit');
 a.equal(x.floorLayouts.find(l=>l.tankId===applied.tankId).plateLengthM,6);
 a.equal(x.shellLayouts.find(l=>l.tankId===applied.tankId).defaultPlateCount,12);
 a.deepEqual(x.shellCourses.filter(l=>l.tankId===applied.tankId).map(v=>v.nominalMm),[12,10,8,8,6]);
 a.deepEqual(requests,[]);await click('h52Dash');await p.locator('#job62Context .rv64-jump').click();a.equal(await p.locator('#rv-i-level').count(),0);
 a.match(await txt('rv-stat'),/1 standard excerpt/);
 await click('rv-key');await fill('ai38URL','https://private-review.example');await fill('ai38Token','a'.repeat(64));await click('ai38Connect');
 await p.waitForFunction(()=>document.querySelector('#ai38Token').value==='');
 await fill('ai38Key','SYNTHETIC_KEY_VALUE');await click('ai38Save');await p.waitForFunction(()=>document.querySelector('#ai38Key').value==='');
 a(!JSON.stringify(await state()).includes('SYNTHETIC_KEY_VALUE'));await click('rv-return');
 await p.locator('#rv-assist>summary').click();a.equal(await val('rv-route'),'auto');await click('rv-ask');await p.waitForFunction(()=>document.querySelector('#rv-answer').textContent.includes('Synthetic test'));
 a.equal(asks.length,1);a.equal(asks[0].allowPaid,false);
 await p.selectOption('#rv-route','openai');deny=true;await click('rv-ask');a.equal(asks.length,1);
 await click('rv-ask');await p.waitForFunction(()=>document.querySelector('#rv-answer').textContent.includes('Synthetic test'));
 a.equal(asks.length,2);a.equal(asks[1].allowPaid,true);a(!/CONFIDENTIAL_FIXTURE|7850|Edition X|diesel|TEST publication|Lee|9\.8/.test(JSON.stringify(asks)));
 await click('rv-close');await p.reload();await p.waitForSelector('#h52Dash');await click('h52Dash');await p.locator('#job62Context .rv64-jump').click();
 a.equal((await job()).designVersion,2);a.match(await txt('rv-review'),/Review history/);await click('rv-close');
 const backup=await state();
 await p.locator('#nav [data-tab="Reports"]').first().evaluate(e=>e.click());
 await p.locator('#importFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 await p.waitForFunction(()=>document.getElementById('notice').textContent.includes('Backup imported'));
 const restored=await state();a.equal(restored.sources64.items.length,3);a(restored.sources64.items.every(x=>!x.enabled&&!x.allowAI));
 a.equal((await job()).designVersion,2);
 await p.locator('#job62Context .rv64-jump').click();a.match(await txt('rv-stat'),/0 standard excerpt/);
 await click('rv-add');await p.locator('[data-s64-act=toggle]').first().click();
 a.match(await txt('rv-stat'),/1 standard excerpt/);a.equal((await state()).sources64.items[0].allowAI,false);
 await click('rv-close');
 a.deepEqual(errors,[]);console.log('PASS',width,'20x12 · job evidence, local model mock, units, conflicts, edits, preview, linked rebuild, gateway mock, paid consent, reload');
 }catch(e){await shot('error');console.error('warnings',warnings.slice(-1).map(x=>x.slice(0,90)),'error',await p.locator('#rv-msg').allTextContents());throw e}
 await c.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
