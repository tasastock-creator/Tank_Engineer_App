// Exercise real button paths and native history. WEB must point to the local test server.
const { chromium } = require('playwright'), a=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1440,390,768]){
 const ctx=await browser.newContext({viewport:{width,height:920},hasTouch:width<500,isMobile:width<500}),p=await ctx.newPage(),errors=[],dialogs=[];
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack)});
 p.on('dialog',d=>{dialogs.push(d.message());d.dismiss()});
 const click=s=>p.locator(s).first().click(),back=()=>click('#nav63Back');
 const shot=key=>p.screenshot({path:'/tmp/r004-'+key+'-'+width+'.png'});
 const nav=async name=>{
  await p.waitForFunction(v=>document.querySelector('.n63-title strong')?.textContent===v,name);
  const a1=await p.evaluate(()=>{const v=document.querySelector('#navigation63 [aria-current=page]'),q=v?.getBoundingClientRect();return [v?.innerText,document.documentElement.scrollWidth,innerWidth,q?.left,q?.right]});
  a(a1[0]&&a1[1]<=a1[2]+2&&a1[3]>=-1&&a1[4]<=a1[2]+1,JSON.stringify(a1))
 };
 const section=n=>click('.r61-tabs [data-r61-tab="'+n+'"]');
 const via=v=>p.selectOption('#nav63All',v);
 const dash=async()=>{await p.waitForSelector('#job62Thumb');a.equal(await p.getAttribute('[data-n63="Dashboard"]','aria-current'),'page')};
 const sticky=async()=>{
  await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(130);
  const r=await p.locator('#navigation63').boundingBox();a(r.y>=-1&&r.y<2&&r.height<118,JSON.stringify(r))
 };
 await p.goto((process.env.WEB||'http://127.0.0.1:8663')+'/index.html?rev=007');
 await p.fill('#h52Name','Lee');await click('#h52NameForm button[type=submit]');await click('[data-h52-prompt]');await click('#h52Send');
 await nav('3D assembly');a.equal(await p.textContent('#p59_model .m61-bar [aria-pressed=true]'),'Assembly');
 const mode=async t=>p.locator('#p59_model .m61-bar button').filter({hasText:t}).first().click();
 await mode('Cutaway');await mode('Liquid level');a.equal(await p.textContent('#p59_model .m61-bar [aria-pressed=true]'),'Liquid level');
 await click('[data-n63=Dashboard]');await dash();await shot('dashboard');
 await click('#job62Context [data-jump-job="Technical Drawings"]');await nav('Technical Drawings');
 await p.selectOption('#jobSheet62',{index:3});let sheet=await p.inputValue('#jobSheet62');await sticky();await shot('drawing');
 await click('#navigation63 [data-n63="Engineering Studio"]');await nav('Engineering Studio');
 await back();await nav('Technical Drawings');a.equal(await p.inputValue('#jobSheet62'),sheet);
 await back();await dash();await click('#job62Context [data-job-home="5"]');await nav('Design inputs');
 await p.fill('#r61_density','7840');await section(2);await nav('Metalwork');await back();await nav('Design inputs');a.equal(await p.inputValue('#r61_density'),'7840');
 await click('#nav63Back');await p.waitForFunction(()=>document.querySelector('#r61_density')?.value==='7840');await p.waitForTimeout(350);
 a.equal(dialogs.length,1,dialogs.join());a.match(dialogs[0],/discard/);await nav('Design inputs');
 await click('#r61-edit button[type=submit]');await nav('3D assembly');await section(1);await nav('Drawings');await p.selectOption('#r61-sheet','4');
 await section(4);await nav('Standards & QA');await section(6);await nav('Activity & AI');await sticky();
 await back();await nav('Standards & QA');await back();await nav('Drawings');a.equal(await p.inputValue('#r61-sheet'),'4');
 await p.goForward();await nav('Standards & QA');await p.goBack();await nav('Drawings');
 await via('Reports');await nav('Reports');await back();await nav('Drawings');a.equal(await p.inputValue('#r61-sheet'),'4');
 await via('Dashboard');await dash();await click('#nav63Materials');await nav('Design inputs');
 await p.waitForFunction(()=>document.activeElement?.id==='r61_count');
 await sticky();await shot('inputs');
 await via('FreeCAD Engineering Centre');await nav('FreeCAD Engineering Centre');await via('Reports');await nav('Reports');await via('Dashboard');await dash();
 await click('#h52Dash:visible, #returnHome52:visible');await nav('Design inputs');await click('#h52Saved');await p.waitForSelector('[data-h52-history]');await back();await nav('Design inputs');
 a.equal(errors.length,0);a.equal(dialogs.length,1);
 console.log('PASS',width,'sticky navigation, active highlights, unsaved edit guard, history, previous drawing, reports, materials, mobile width');
 await ctx.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
