// Run via tests/portable66.py. A localhost portable package and real FreeCAD are required.
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='http://127.0.0.1:8751',dir=process.env.TEP_QA_DIR;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1420,height:1020},acceptDownloads:true}),external=[],errors=[];
  p.setDefaultTimeout(28000);p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  p.on('dialog',d=>{errors.push(d.message());d.dismiss()});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base+'/'))external.push(r.url())});
  p.on('response',r=>{if(r.url().includes('/__freecad66/'))console.log(r.url().split('/').pop(),r.status())});
  const download=async (sel,target)=>{
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:195000}),p.click(sel)]);
   await d.saveAs(path.join(dir,target));a(fs.statSync(path.join(dir,target)).size>75)
  };
  await p.goto(base+'/index.html?rev=051');await p.fill('#h52Name','Engineer');await p.click('#h52NameForm button[type=submit]');
  await p.waitForSelector('#tr66-welcome [data-transfer66=load]');
  await p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank with a spiral tower.');await p.click('#h52Send');
  await p.waitForSelector('#p59_model canvas');await p.click('#p59_fc');
  await p.waitForSelector('#fc66-home .fc66:not([aria-busy=true])');
  const status=await p.innerText('#fc66-home [data-fc66=status]');console.log(status);
  if(!/ready/i.test(status))throw Error(await p.innerText('#fc66-home'));
  a.match(await p.innerText('#fc66-home [data-fc66=job]'),/TK-0002/);
  await p.screenshot({path:path.join(dir,'ready.png')});
  await download('#fc66-home [data-transfer66=export]','transfer.json');
  await p.click('#fc66-home [data-transfer66=load]');await p.setInputFiles('#transfer66 input',path.join(dir,'transfer.json'));
  await p.waitForSelector('#transfer66 canvas');a.match(await p.innerText('#transfer66 [data-fc66=job]'),/TK-0002/);
  await p.click('#transfer66 .tr66-bar button');await p.waitForSelector('#transfer66',{state:'detached'});
  const target='#fc66-home [data-fc66=build]';
  await Promise.all([download(target,'sample.zip'),p.waitForResponse(r=>r.url()===base+'/__freecad66/build',{timeout:193000}).then(async r=>{if(!r.ok())throw Error(await r.text())})]);
  a.match(await p.innerText('#fc66-home [data-fc66=message]'),/ZIP ready/);
  await p.click('#h52Dash');
  const go=async name=>p.locator('#nav [data-tab="'+name+'"]').evaluate(btn=>btn.click());
  for(const name of ['FreeCAD Engineering Centre','3D Workspace','3D Assembly Studio','Professional CAD Exchange']){
    await go(name);await p.waitForSelector('[data-fc66=job]:visible');a.match(await p.locator('[data-fc66=job]:visible').first().textContent(),/TK-0002/);
  }
  await go('FreeCAD Engineering Centre');a.equal(await p.locator('#fc66-centre .fc66').count(),1);
  for(const [k,v] of Object.entries({tag:'Trial-14',diameter:'14',height:'8',count:'4',thickness:'10,8,7,6',plates:'8',bottom:'6',roof:'5',rise:'1',density:'7850',nozzles:'N1,2,90,200,8'}))await p.fill('#fc_'+k,v);
  await p.check('#fc_confirm');await p.click('#fc_build');await p.waitForSelector('#fc66-manual .fc66');
  await download('#fc66-manual [data-fc66=build]','manual.zip');
  await p.fill('#fc_height','9');a.equal(await p.locator('#fc66-manual').count(),0);
  a.deepEqual(errors,[]);a.deepEqual(external,[]);
  console.log('PASS packaged application, desktop connection, active tank, separate manual design and mobile transfer.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
