const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const script=path.resolve(__dirname,'../js/review64-sources.js');
require(script);
const api=globalThis.Review64Sources;
function fixture(){
 const sessions=[1,2].map(i=>({id:'job-'+i,jobCode:'J-00'+i,tankId:'tank-'+i,project:{tag:'TK-'+i}}));
 return {active:{tankId:'tank-1'},home52:{sessions},tanks:sessions.map(x=>({id:x.tankId,homeSessionId:x.id})),
  ai38:{standards:[{id:'REG-1',tankId:'GLOBAL',standard:'API test reference',edition:'Test edition',revision:'A',reference:'Private receipt',permission:'Metadata only'}]},
  licensedStandards:[{title:'Legacy',content:'Legacy sensitive text'}],knowledge:[{content:'Unlinked project text'}]}
}
function specimen(){
 const s=fixture();
 s.sources64={version:1,items:[{id:'SRC-1',kind:'standard',jobId:'job-1',tankId:'tank-1',standardId:'REG-1',title:'API test reference',edition:'Test edition',revision:'A',ref:'REG-1',permissionRef:'Local permission only',clause:'Test paragraph',text:'Test excerpt',enabled:true,authorised:true,allowAI:false}]};
 return s
}
test('registration, legacy knowledge and other jobs do not enable text processing',()=>{
 const s=fixture();assert(api.validate(s));
 assert.deepEqual(api.list(s,s.home52.sessions[0]),[]);
 const x=specimen();assert(api.validate(x));
 const [j,k]=x.home52.sessions;
 const observed=api.list(x,j);
 assert.equal(observed.length,1);assert.equal(observed[0].allowAI,false);
 assert.deepEqual(Object.keys(observed[0]).sort(),['id','kind','title','edition','revision','clause','text','ref','allowAI'].sort());
 assert(!JSON.stringify(observed).includes('Private receipt'));
 assert(!JSON.stringify(observed).includes('Local permission only'));
 observed[0].allowAI=true;assert.equal(api.list(x,j)[0].allowAI,false);
 assert.deepEqual(api.list(x,k),[]);x.active.tankId=k.tankId;
 assert.deepEqual(api.list(x,j),[]);assert.deepEqual(api.list(x,k),[]);
 api.detach(x,j.id);assert.equal(x.sources64.items.length,0);assert(api.validate(x))
});
test('malformed imports fail closed',()=>{
 for(const change of [
  x=>x.version=2,x=>x.items[0].id='bad id',x=>x.items.push({...x.items[0]}),
  x=>x.items[0].jobId='job-2',x=>x.items[0].tankId='tank-2',x=>x.items[0].standardId='VOID',
  x=>x.items[0].revision='B',x=>x.items[0].ref='Private receipt',x=>x.items[0].kind='project',
  x=>x.items[0].permissionRef=' ',x=>x.items[0].clause='',x=>x.items[0].authorised=false,
  x=>x.items[0].allowAI='false',x=>x.items[0].enabled=0,x=>x.items[0].text='X'.repeat(30001),
  x=>x.items[0].text='ABC\0DEF',x=>x.items[0].remote=true,x=>x.items[0].text='%PDF-document'
 ]){
  const s=specimen();change(s.sources64);
  assert.throws(()=>api.validate(s));assert.deepEqual(api.list(s,s.home52.sessions[0]),[])
 }
 const s=specimen();s.ai38.standards[0].edition='Other';assert.throws(()=>api.validate(s));
 s.ai38.standards=[];assert.throws(()=>api.validate(s))
});
test('desktop and mobile source controls, permissions, local file handling, per-job linkage and removal',{skip:!process.env.CHROMIUM_PATH&&'Supply CHROMIUM_PATH to run the browser checks'},async()=>{
 const browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [1280,390]){
  const p=await browser.newPage({viewport:{width,height:920}});p.setDefaultTimeout(3500);
  const requests=[],errors=[];p.on('request',r=>requests.push(r.url()));p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.setContent('<details open id="host"><summary>Local design sources</summary></details>');
  await p.addStyleTag({path:path.resolve(__dirname,'../sources64.css')});await p.addScriptTag({path:script});
  await p.evaluate(state=>{
   window.state=state;window.calls=[];let i=0;
   window.mountSource=n=>{
    const session=state.home52.sessions[n];state.active.tankId=session?.tankId;
    Review64Sources.mount(document.querySelector('#host'),{state,session,uid:()=>('SRC-'+(++i)),go:tab=>calls.push(tab),save:()=>calls.push('save'),onChange:()=>calls.push('change')});
    window.read=()=>Review64Sources.list(state,session)
   };mountSource(0)
  },fixture());
  const source=()=>p.evaluate(()=>read());
  const file=(name,text)=>p.setInputFiles('#s64-file',{name,mimeType:'text/plain',buffer:Buffer.from(text)});
  await p.click('#s64-register');assert.equal(await p.evaluate(()=>calls[0]),'Licensed Standards');
  assert(await p.isDisabled('#s64-file'));assert.equal(await p.isChecked('#s64-ai'),false);
  await p.fill('#s64-title','Project <img src=x onerror=alert()>');await p.fill('#s64-ref','Own data');
  await p.check('#s64-authorised');
  await file('not-a-text.pdf','%PDF-');await p.waitForFunction(()=>document.querySelector('#s64-error').textContent.includes('UTF-8'));
  await file('input.md','Plates per course: 12');
  await p.waitForFunction(()=>document.querySelector('#s64-text').value==='Plates per course: 12');
  await p.click('#s64-save');assert.equal((await source())[0].text,'Plates per course: 12');assert.equal((await source())[0].allowAI,false);
  assert.equal(await p.locator('.s64 img').count(),0);
  await p.click('[data-s64-act=edit]');assert.equal(await p.inputValue('#s64-ref'),'Own data');
  await p.fill('#s64-text','Plates per course: 9');await p.click('#s64-save');assert.equal((await source())[0].text,'Plates per course: 9');
  await p.selectOption('#s64-kind','standard');await p.selectOption('#s64-standard','REG-1');
  await p.fill('#s64-clause','Reserved test locator');await p.check('#s64-authorised');
  await p.click('#s64-save');assert.match(await p.textContent('#s64-error'),/permission/i);
  await p.fill('#s64-permission','Written test permission');assert(await p.isDisabled('#s64-text'));
  await p.check('#s64-authorised');await p.fill('#s64-text','Authorised fictional excerpt');
  await p.check('#s64-ai');await p.click('#s64-save');assert.equal((await source())[1].allowAI,true);
  assert(!(await p.textContent('.s64-list')).includes('Authorised fictional excerpt'));
  const toggle=p.locator('[data-s64-act=toggle]').last();
  await toggle.click();assert.equal((await source()).length,1);await toggle.click();assert.equal((await source())[1].allowAI,false);
  await p.evaluate(()=>mountSource(1));assert.deepEqual(await source(),[]);
  await p.locator('.s64-help summary').filter({hasText:'Reuse'}).click();await p.selectOption('#s64-other','SRC-2');await p.click('#s64-copy');
  assert.equal(await p.inputValue('#s64-text'),'');assert.equal(await p.inputValue('#s64-permission'),'');
  await p.fill('#s64-permission','Second permission');await p.check('#s64-authorised');
  assert.equal(await p.inputValue('#s64-text'),'Authorised fictional excerpt');assert.equal(await p.isChecked('#s64-ai'),false);
  await p.click('#s64-save');assert.equal((await source()).length,1);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
  if(process.env.SOURCE64_SHOTS)await p.screenshot({path:process.env.SOURCE64_SHOTS+'/sources64-'+width+'.png',fullPage:true});
  await p.click('[data-s64-act=remove]');assert.deepEqual(await source(),[]);
  await p.evaluate(()=>mountSource(0));assert.equal((await source()).length,2);
  await p.evaluate(()=>mountSource(2));assert.equal(await p.locator('#s64-file').count(),0);assert.deepEqual(await source(),[]);
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);await p.close()
 }}finally{await browser.close()}
});
test('job handover records and HTML omit private text and licence references',()=>{
 require('../js/job62-views.js');
 const s=specimen(),j=s.home52.sessions[0],tank=s.tanks[0];
 const payload=Job62Views.handover({state:s,tank,session:j,bundle:{geometry:{grossM3:5}}});
 for(const output of [JSON.stringify(payload),Job62Views.report(payload)]){
  assert.doesNotMatch(output,/Test excerpt|Private receipt|Local permission only|Legacy sensitive|Unlinked project text|sources64/);
 }
 assert.match(JSON.stringify(s),/Test excerpt/);
});
