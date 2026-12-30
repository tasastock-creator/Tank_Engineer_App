// Home / Revision 002. Uses a real authenticated gateway on an ephemeral loopback port.
// Browser requests are intercepted. Only simulated providers receive the isolated test query.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const origin='https://tank-test.example';
const privateHost='https://test-owner.example';

(async()=>{
 const {initConfig,createGateway}=await import('../../ai-gateway/gateway.mjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'te61home-'));
 const token=initConfig(dir,8789,[origin]);
 let reply=200;
 const upstream=[],gatewayCalls=[];
 const server=createGateway({dir,fetcher:async(url,options)=>{
   const body=options.body?JSON.parse(options.body):{};
   upstream.push({url,body});
   if(url.endsWith('/api/show'))return Response.json({details:{format:'gguf'},model_info:{local:true}});
   if(url.endsWith('/api/chat'))return Response.json({message:{content:'HOST_ONLY_REPLY'}});
   if(url==='https://api.openai.com/v1/responses')return Response.json({output_text:'PAID_CONFIRMED_REPLY'});
   if(url==='https://openrouter.ai/api/v1/chat/completions'){
     if(reply!==200)return Response.json({error:{message:'DO_NOT_SHOW_PROVIDER_DETAIL'}},{status:reply});
     return Response.json({choices:[{message:{content:'OPENROUTER_FREE_REPLY'}}]});
   }
   throw Error('Unexpected mock destination '+url);
 }});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const loopback='http://127.0.0.1:'+server.address().port;
 const post=async(path,body)=>{
   const res=await fetch(loopback+'/v1/'+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
   assert.equal(res.status,200);
 };
 let browser;
 try{
  await post('config',{provider:'openrouter',key:'PRIVATE_TEST_KEY'});
  await post('config',{provider:'ollama',model:'installed-test'});
  await post('config',{provider:'openai',key:'PRIVATE_PAID_KEY'});
  await post('limits',{freeRequestLimit:100,paidRequestLimit:10,usdToZar:0});
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  for(const width of [1320,390]){
    const context=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
    const page=await context.newPage(),errors=[],confirmations=[];
    let accept=true;
    page.setDefaultTimeout(8500);
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('dialog',async d=>{
      if(d.type()==='confirm')confirmations.push(d.message());
      if(accept)await d.accept();else await d.dismiss();
    });
    await page.route('**/*',async route=>{
      const request=route.request(),u=new URL(request.url());
      if(u.origin===origin){
        const f=path.join(__dirname,'..',u.pathname);
        return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();
      }
      if(u.origin!==privateHost)return route.abort();
      if(u.pathname==='/v1/ask')gatewayCalls.push(request.postDataJSON());
      const res=await fetch(loopback+u.pathname,{method:request.method(),
        headers:{Authorization:request.headers().authorization,'Content-Type':'application/json',Origin:origin},
        ...(request.method()==='POST'?{body:request.postData()}:{})});
      return route.fulfill({status:res.status,contentType:'application/json',body:await res.text(),headers:{'Access-Control-Allow-Origin':res.headers.get('access-control-allow-origin')}});
    });
    const go=name=>page.locator('#nav [data-tab="'+name+'"]').evaluate(x=>x.click());
    const shown=async pattern=>page.waitForFunction(source=>new RegExp(source,'i').test(document.getElementById('home52')?.innerText||''),pattern.source);
    const send=async q=>{
      await page.fill('#h52Question',q);
      if(await page.locator('#h52Web').count())await page.uncheck('#h52Web');
      await page.click('#h52Send');
    };
    const newConfirm=async(q,grant)=>{
      const before=confirmations.length;
      accept=grant;
      await send(q);
      assert(confirmations.length>before,'Expected a new external-transmission confirmation');
      return confirmations.slice(before).join(' ');
    };
    await page.goto(origin+'/index.html');
    await page.fill('#h52Name','NEVER_SEND_MY_NAME');
    await page.click('#h52NameForm button[type=submit]');
    await page.click('#h52Settings');
    await page.fill('#ai38URL',privateHost);
    await page.fill('#ai38Token',token);
    await page.click('#ai38Connect');
    await page.waitForFunction(()=>document.getElementById('ai38Status')?.textContent.includes('UTC month'));
    await go('AI Home');
    assert.equal(await page.inputValue('#h52Mode'),'free');
    assert.equal(await page.inputValue('#h52Free'),'auto');
    let n=gatewayCalls.length,m=upstream.length;
    await newConfirm('Do not transmit',false);
    assert.equal(gatewayCalls.length,n);
    assert.equal(upstream.length,m);
    reply=402;
    await newConfirm('First typed question',true);
    await shown(/insufficient credits|credit limit|credits exhausted|spending limit/);
    assert.equal(gatewayCalls.length,n+1);
    assert.equal(upstream.length,m+1);
    assert.equal(gatewayCalls.at(-1).provider,'auto');
    assert.equal(gatewayCalls.at(-1).allowPaid,false);
    assert.equal(upstream.at(-1).body.model,'openrouter/free');
    assert.equal(upstream.at(-1).body.messages.at(-1).content,'First typed question');
    assert(!(await page.locator('#home52').innerText()).includes('DO_NOT_SHOW_PROVIDER_DETAIL'));
    await page.click('#h52Saved');
    await page.locator('[data-h52-history]').first().click();
    await shown(/insufficient credits|credit limit|credits exhausted|spending limit/);
    assert.equal(gatewayCalls.length,n+1,'Reopening saved work triggered a request');
    await page.selectOption('#h52Free','ollama');
    assert.equal(gatewayCalls.length,n+1,'Switching providers replayed a question');
    await newConfirm('Second typed question',true);
    await shown(/HOST_ONLY_REPLY/);
    assert.equal(gatewayCalls.at(-1).provider,'ollama');
    assert.equal(gatewayCalls.at(-1).allowPaid,false);
    assert.equal(upstream.at(-1).url,'http://127.0.0.1:11434/api/chat');
    assert.equal(upstream.at(-1).body.messages.at(-1).content,'Second typed question');
    await page.selectOption('#h52Free','openrouter');
    reply=429;
    await newConfirm('Third typed question',true);
    await shown(/rate or quota|rate limit/);
    assert.equal(gatewayCalls.length,n+3);
    assert.equal(gatewayCalls.at(-1).provider,'openrouter');
    assert.equal(gatewayCalls.at(-1).allowPaid,false);
    await page.selectOption('#h52Mode','paid');
    await page.selectOption('#h52Provider','openai');
    assert.equal(gatewayCalls.length,n+3,'Switching to paid submitted a request');
    assert.match(await newConfirm('No paid permission',false),/paid|billable|charge/i);
    assert.equal(gatewayCalls.length,n+3);
    reply=200;
    assert.match(await newConfirm('Approved paid request',true),/paid|billable|charge/i);
    await shown(/PAID_CONFIRMED_REPLY/);
    assert.equal(gatewayCalls.length,n+4);
    assert.equal(gatewayCalls.at(-1).allowPaid,true);
    assert.equal(gatewayCalls.at(-1).mode,'paid');
    assert.equal(upstream.at(-1).url,'https://api.openai.com/v1/responses');
    await page.selectOption('#h52Mode','free');
    await page.selectOption('#h52Free','auto');
    await newConfirm('Final free question',true);
    await shown(/OPENROUTER_FREE_REPLY/);
    assert.equal(gatewayCalls.length,n+5);
    assert.equal(gatewayCalls.at(-1).allowPaid,false);
    assert.equal(upstream.at(-1).body.model,'openrouter/free');
    assert.doesNotMatch(JSON.stringify([...gatewayCalls,...upstream]),/NEVER_SEND_MY_NAME|PRIVATE_(?:PAID|TEST)_KEY|No paid permission|Do not transmit/);
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('Home 002',width,'free default, denied transmission, credit alert, saved work, local switch, rate limit, explicit paid, back to free PASS');
  }
 }finally{
  if(browser)await browser.close();
  server.close();fs.rmSync(dir,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
