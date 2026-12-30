/* Isolated Chromium UI regression. All native endpoints are fixtures.
 * Real native and desktop server checks run separately. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const read=rel=>fs.readFileSync(path.join(__dirname,'..',rel),'utf8');
const origin='http://127.0.0.1:8751';
const scripts=['site65','cad61','freecad66'].map(f=>read('js/'+f+'.js'));
const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+read('rev002.css')+read('freecad66.css')+'</style>'+
 '<div id="home52"><div class="r61" id="p59_project" style="padding:0"><main id="target"></main><div id="m63-draft" hidden></div></div></div>';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 for(const [width,url] of [[1360,origin],[390,origin],[390,'https://appassets.androidplatform.net'],[390,'http://127.0.0.1:8890']]){
  const desktop=url===origin,requests=[],errors=[];
  const p=await browser.newPage({viewport:{width,height:940},isMobile:width<550,hasTouch:width<550});
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(String(e)));
  let reply='ok',late;
  await p.route('**/*',async route=>{
   const r=route.request();
   if(r.url()===url+'/')return route.fulfill({contentType:'text/html',body:html});
   requests.push([r.url(),r.method(),r.headers(),r.postData()]);
   if(!r.url().startsWith(origin+'/__freecad66/'))return route.abort();
   if(reply==='missing')return route.fulfill({status:503,json:{ok:false,error:'FreeCAD not found <button>Invalid</button>'}});
   if(r.url().endsWith('/probe'))return route.fulfill({json:{ok:true,version:'1.0.0',engine:'FreeCADCmd'}});
   if(r.url().endsWith('/open'))return route.fulfill({json:{ok:true,version:'1.0.0',parts:22,path:'/example/TK-0002.FCStd'}});
   if(reply==='delayed')await new Promise(resolve=>{late=resolve});
   const signature=reply==='corrupt'?'Invalid file':'PK\u0003\u0004';
   return route.fulfill({contentType:'application/zip',body:Buffer.from(signature+'test bytes only. No real geometry is included.'),headers:{'X-FreeCAD-Parts':'24','X-FreeCAD-Solids':'5'}});
  });
  await p.goto(url+'/');
  for(const content of scripts)await p.addScriptTag({content});
  await p.evaluate(()=>{
   window.exports66=[];window.job66={spec:{tag:'TK-0002',D:20,H:12,roof:'cone',rise:1.6,illustrative:true,count:5,plates:12,
    siteView:true,access:true,accessType:'tower',nozzles:[],secret:'hidden-private-source'},project:'not shared'};
   window.Transfer66={button(){const n=document.createElement('button');n.textContent='Transfer';return n},
    importButton(){const n=document.createElement('button');n.textContent='Import';return n}};
   window.mount66=()=>FreeCAD66.mount(document.querySelector('#target'),window.job66,
    (data,name,type)=>exports66.push({name,type,size:typeof data==='string'?data.length:data.size}));
   mount66()
  });
  const control=k=>p.locator('[data-fc66="'+k+'"]');
  const count=()=>p.evaluate(()=>exports66.length);
  const state=key=>p.waitForSelector('section.fc66[data-state="'+key+'"]');
  await state(desktop?'ready':'offline');
  a.match(await control('job').textContent(),/TK-0002/);
  a.equal(await p.getByText('Transfer',{exact:true}).count(),1);
  a.equal(await p.getByText('Import',{exact:true}).count(),desktop?1:0);
  await p.click('summary');
  a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.click('summary');
  await control('macro').click();
  a.equal(await count(),1);
  a.match(await p.evaluate(()=>exports66[0].name),/\.FCMacro$/);
  if(desktop){
   a.equal(requests.length,1);a.equal(requests[0][3],'{}');
   await control('build').click();
   await p.waitForFunction(()=>exports66.length===2);
   a.equal(await p.evaluate(()=>exports66[1].name),'TK-0002-R007-FreeCAD.zip');
   a.match(await control('message').innerText(),/24 components · 5 solids/);
   await control('open').click();await p.waitForFunction(()=>document.querySelector('[data-fc66=message]').textContent.includes('TK-0002.FCStd'));
   reply='missing';await control('probe').click();await state('missing');
   a(await control('open').isDisabled());a.equal(await control('message').locator('button').count(),0);
   reply='ok';await control('probe').click();await state('ready');
   await p.evaluate(()=>document.getElementById('m63-draft').hidden=false);
   const prev=requests.length;
   await control('build').click();
   a.equal(requests.length,prev);
   await p.evaluate(()=>document.getElementById('m63-draft').hidden=true);
   reply='corrupt';await control('build').click();
   await state('retry');a.equal(await count(),2);
   reply='delayed';await control('probe').click();await state('ready');
   await control('build').click();await state('busy');a(await control('build').isDisabled());
   for(let i=0;i<40&&!late;i++)await p.waitForTimeout(20);
   a.ok(late);await p.evaluate(()=>{job66.spec.tag='Changed';job66.transfer66=true;mount66()});late();
   await state('ready');await p.waitForTimeout(150);a.equal(await count(),2);
   a.equal(await p.getByText('Transfer',{exact:true}).count(),0);
   for(const [u,method,h,body] of requests){
    a(u.startsWith(origin+'/__freecad66/'));a.equal(method,'POST');a.equal(h['x-tank-engineer'],'66');
    a.equal(h['content-type'],'application/json');a.doesNotMatch(body,/hidden-private-source|not shared|import Part/);
    if(!u.endsWith('/probe'))a.equal(JSON.parse(body).D,20)
   }
  }else{a.equal(requests.length,0);a.equal(await control('build').count(),0)}
  a.deepEqual(errors,[]);console.log('PASS',width,url,desktop?'FreeCAD controls, privacy, stale responses and download handling':'offline transfer and macro only');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
