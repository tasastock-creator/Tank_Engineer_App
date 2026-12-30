// Exercise the actual owner-only gateway with a simulated upstream, never requiring real API credentials.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
(async()=>{
 const {initConfig,createGateway}=await import('../../ai-gateway/gateway.mjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'te61gateway-')),token=initConfig(dir),calls=[];
 let mode=200;
 const server=createGateway({dir,fetcher:async(url,o)=>{
  const data=o.body?JSON.parse(o.body):{};
  calls.push({url,data});
  if(url.endsWith('/api/v1/key'))return Response.json({data:{free_model_daily_requests:{remaining:0,limit:30}}});
  if(url.endsWith('/api/tags'))return Response.json({models:[{name:'installed-test',details:{format:'gguf'}}]});
  if(url.endsWith('/api/show'))return Response.json({details:{format:'gguf'},model_info:{weights:'local'}});
  if(url.endsWith('/api/chat'))return Response.json({message:{content:'Host reply'}});
  if(mode!==200)return Response.json({error:{message:'PRIVATE_ERROR'}},{status:mode});
  return Response.json({choices:[{message:{content:'Free router reply'}}]});
 }});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});}catch(e){server.close();fs.rmSync(dir,{recursive:true,force:true});throw e;}
 try{
  for(const width of [1320,390]){
   const context=await browser.newContext({viewport:{width,height:860},serviceWorkers:'block'});
   const page=await context.newPage(),errors=[];
   page.setDefaultTimeout(8000);
   page.on('dialog',d=>d.accept());page.on('pageerror',e=>errors.push(String(e)));
   await page.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.hostname==='tank-test.example'){
     const f=path.join(__dirname,'..',u.pathname);
     return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();
    }
    if(u.hostname!=='owner-test.example')return route.abort();
    const r=await fetch('http://127.0.0.1:'+server.address().port+u.pathname,{method:req.method(),headers:{Authorization:req.headers().authorization,'Content-Type':'application/json',Origin:'https://appassets.androidplatform.net'},...(req.method()==='POST'?{body:req.postData()}:{} )});
    return route.fulfill({status:r.status,contentType:'application/json',body:await r.text(),headers:{'Access-Control-Allow-Origin':'*'}});
   });
   await page.goto('https://tank-test.example/index.html');
   const go=name=>page.locator('#nav [data-tab="'+name+'"]').evaluate(x=>x.click());
   const check=(id,s)=>page.waitForFunction(([id,s])=>document.getElementById(id)?.textContent.includes(s),[id,s]);
   const click=id=>page.click('#'+id);
   await go('AI & Search Setup');
   await page.fill('#ai38URL','https://owner-test.example');
   await page.fill('#ai38Token',token);
   await click('ai38Connect');await check('ai38Status','UTC month');
   await click('ai38PickOR');
   assert.equal(await page.inputValue('#ai38Model'),'openrouter/free');
   await page.fill('#ai38Key','PRIVATE_KEY');
   await click('ai38Save');await page.waitForFunction(()=>document.getElementById('ai38Key').value==='');
   await click('ai38PickOllama');
   assert(await page.isDisabled('#ai38Key'));
   await page.fill('#ai38Model','installed-test');
   await click('ai38Save');await check('ai38Status','installed-test');
   await click('ai38Probe');await check('ai38FreeStatus','Daily free allowance exhausted');await check('ai38FreeStatus','installed-test');
   await go('AI Workbench');
   await page.fill('#wbQuestion','Typed test');
   await page.selectOption('#wbMode','free');
   await page.selectOption('#wbFreeProvider','ollama');
   const n=calls.length;
   await click('wbAsk');assert.equal(calls.length,n);
   await page.check('#wbSend');
   await click('wbAsk');await check('wbAnswer','Host reply');
   await page.selectOption('#wbFreeProvider','openrouter');
   assert.equal(await page.isChecked('#wbSend'),false);
   await page.check('#wbSend');
   for(const [status,expected] of [[402,'insufficient credits'],[429,'rate or quota'],[503,'unavailable'],[200,'Free router reply']]){
    mode=status;await click('wbAsk');await check('wbAnswer',expected);
   }
   assert.equal((await page.locator('body').innerText()).includes('PRIVATE_ERROR'),false);
   assert.equal(JSON.stringify(calls).includes('PRIVATE_KEY'),false);
   assert.deepEqual(errors,[]);
   await context.close();console.log('R002 gateway browser',width,'PASS');
  }
 }finally{await browser.close();server.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
