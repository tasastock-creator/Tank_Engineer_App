/* R051 · desktop-only, same-origin FreeCAD controls. No executable paths,
 * macro code or general project state cross the native bridge. */
(function(root){
'use strict';
const local='http://127.0.0.1:8751',route='/__freecad66/';
let available=null,inFlight=null;
const here=()=>location.origin===local&&!root.TankAndroid;
const summary=s=>String(s??'').slice(0,440);
const fail=message=>{throw new Error(message)};
const button=(key,text)=>'<button type="button" data-fc66="'+key+'">'+text+'</button>';
const isZip=t=>/^application\/zip(?:;|$)/i.test(t);
async function send(action,body){
 if(!here())fail('Use the Tank Engineer desktop launcher to connect to FreeCAD.');
 const control=new AbortController();
 const timer=setTimeout(()=>control.abort(),action==='probe'?60000:420000);
 try{
  const response=await fetch(local+route+action,{method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',
    credentials:'omit',headers:{'Content-Type':'application/json','X-Tank-Engineer':'66'},body,signal:control.signal});
  const type=response.headers.get('content-type')||'';
  if(response.ok&&action==='build'&&isZip(type)){
   const file=await response.blob();
   const head=new Uint8Array(await file.slice(0,4).arrayBuffer());
   if(file.size<22||head[0]!==80||head[1]!==75||head[2]!==3||head[3]!==4)fail('The returned ZIP is incomplete. Check FreeCAD and retry.');
   const quantity=key=>{const v=response.headers.get('X-FreeCAD-'+key);return /^\d{1,9}$/.test(v||'')?Number(v):null};
   return {file,parts:quantity('Parts'),solids:quantity('Solids')};
  }
  if(!/^application\/json(?:;|$)/i.test(type))fail('Start the Revision 067 desktop launcher and reload this page.');
  const data=await response.json();
  if(!response.ok||!data||data.ok!==true)fail(summary(data?.error)||'The local FreeCAD operation could not finish.');
  if(action==='build'||action==='probe'&&!data.version||action==='open'&&!data.path)fail('Unexpected reply from the desktop launcher. Check the installed revision.');
  return data;
 }catch(e){
  if(control.signal.aborted)fail('FreeCAD took too long to respond. Check the launcher and retry after the current operation finishes.');
  if(e instanceof TypeError||e instanceof SyntaxError)fail('Cannot reach the local FreeCAD service. Check the desktop launcher and try again.');
  throw e;
 }finally{clearTimeout(timer)}
}
function check(force){
 if(inFlight)return inFlight;
 if(!force&&available&&Date.now()-available.time<60000)return Promise.resolve(available);
 inFlight=send('probe','{}').then(data=>({data}),e=>({error:summary(e.message)}))
 .then(state=>available={...state,time:Date.now()}).finally(()=>{inFlight=null});
 return inFlight;
}
function mount(container,b,download,isCurrent=()=>true){
 if(!container||!b?.spec||typeof download!=='function')return ()=>{};
 const desktop=here(),s=b.spec;
 const panel=document.createElement('section');
 panel.setAttribute('aria-label','FreeCAD export');panel.className='fc66';
 panel.innerHTML='<div class="fc66-title"><div class="fc66-identity">'+
 '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" stroke-width="1.6" stroke-linejoin="round" fill="none" stroke="currentColor"><path d="M16 2 29 9v14l-13 7L3 23V9Z" fill="#e0f6f0"/><path d="m3 9 13 7 13-7M16 16v14M10 5l13 7v7l-6 3"/></svg>'+
 '<div><strong>FreeCAD</strong><div data-fc66="job"></div></div></div>'+
 '<span data-fc66="status" role="status"></span></div>'+
 '<div class="fc66-description"></div>'+
 '<div class="fc66-actions">'+
 (desktop?button('open','Open in FreeCAD')+button('build','Download FCStd + STEP')+button('probe','Test connection'):'')+
 button('macro','Download macro')+'</div>'+
 '<div class="fc66-note" data-fc66="message" role="status" hidden></div>'+
 '<div class="fc66-base"><span data-fc66="basis"></span><details><summary>Setup &amp; file guide</summary>'+
 '<div class="fc66-help"><b>Connect the desktop engine</b>'+
 '<div>Install FreeCAD on your Mac or Windows PC. Start Tank Engineer with the desktop launcher on that computer, keep its window open and choose Test connection. No API key is required.</div>'+
 '<div>For a custom location, put the full path to the FreeCAD command executable on one line in <code>freecad-path.txt</code> beside the desktop launcher, or set <code>TEP_FREECAD_CMD</code> before starting it. Use a trusted local installation. Restart the launcher and test again.</div>'+
 '<b>Choose an output</b>'+
 '<div>Open in FreeCAD creates a new local FCStd document and asks the desktop application to open it. The ZIP contains Tank.FCStd, Tank.step and report.json. Make changes in Tank Engineer, approve changes and rebuild to create a new snapshot. Edits in FreeCAD stay separate.</div>'+
 '<div>Use a transfer file to move the saved design to Tank Engineer on a desktop. Alternatively, download the macro, review it and run it with the Macro menu in FreeCAD.</div></div></details></div>';
 const at=key=>panel.querySelector('[data-fc66="'+key+'"]');
 const job=at('job'),info=at('message'),status=at('status'),open=at('open'),build=at('build'),probe=at('probe'),macro=at('macro');
 const name=String(s.tag||'Tank').replace(/[^a-z0-9_-]/ig,'_').slice(0,72);
 const geometry=JSON.stringify(s);
 let disposed=false,processing=false,ready=false;
 function attached(){return !disposed&&panel.isConnected&&panel.parentNode===container}
 function current(){
  try{
   return attached()&&isCurrent()&&JSON.stringify(b.spec)===geometry&&!panel.closest('#p59_project')?.querySelector('#m63-draft:not([hidden])')
  }catch{return false}
 }
 function mark(state,text){
  panel.dataset.state=state;status.textContent=text;
 }
 function message(text='',kind=''){
  info.textContent=text;info.hidden=!text;info.dataset.kind=kind;
 }
 function busy(state){
  processing=state;panel.setAttribute('aria-busy',String(processing));
  if(desktop){probe.disabled=processing;open.disabled=build.disabled=processing||!ready}
 }
 function safe(){
  if(current())return true;
  if(attached())message('The design has changed. Apply pending edits or reopen the current job before exporting.','alert');
  return false;
 }
 function showReady(data){
  mark('ready','FreeCAD '+summary(data.version)+' ready');status.title=summary(data.engine);
 }
 async function test(force){
  if(processing||!desktop)return;
  ready=false;busy(true);mark('busy','Checking FreeCAD…');message();
  const state=await check(force);
  if(!attached())return;
  if(state.data){
   ready=true;showReady(state.data);
   if(force)message('The local geometry engine responded. You can open the model or download both CAD files.','success');
  }else{
   mark('missing','Setup needed');message(state.error+' See Setup & file guide below.','alert');
  }
  busy(false);
 }
 async function run(action){
  if(processing||!ready||!desktop||!safe())return;
  busy(true);mark('busy','Building model…');
  message('FreeCAD is creating and checking the assembly on this computer. Large tanks can take several minutes.');
  const started=Date.now();
  const clock=setInterval(()=>{
   if(!attached()){clearInterval(clock);return}
   mark('busy','Building model · '+Math.floor((Date.now()-started)/1000)+' s');
  },1000);
  try{
   const data=await send(action,JSON.stringify(root.Cad61.data(s)));
   if(!safe())return;
   if(action==='build'){
    download(data.file,name+'-R051-FreeCAD.zip','application/zip');
    const parts=data.parts!==null?' · '+data.parts+' components':'';
    const solids=data.solids!==null?' · '+data.solids+' solids':'';
    message('ZIP ready'+parts+solids+'. Extract the folder to use Tank.FCStd, Tank.step and the geometry report.','success');
   }else message('Sent '+(Number.isSafeInteger(data.parts)?data.parts+' components':'the model')+' to FreeCAD. Saved at '+summary(data.path),'success');
  }catch(e){
   if(attached())message(summary(e.message)+' You can still download the macro.','alert');
   available=null;
  }finally{
   clearInterval(clock);
   if(attached()){
    if(available?.data)showReady(available.data);else mark('retry','Check connection');
    busy(false);
   }
  }
 }
 job.textContent=[(b.transfer66?'Transfer · ':'')+(s.tag||'Tank'),'Ø '+s.D+' × '+s.H+' m'].join('  ·  ');
 panel.querySelector('.fc66-description').textContent=desktop?
   'Build the saved tank on this computer. Open a new native document or download both CAD formats and the geometry report.':
   'Use the desktop launcher for native FCStd and STEP files. Transfer the design to a computer with FreeCAD or use the macro.';
 at('basis').textContent=(s.illustrative?'Includes illustrative components':'Recorded geometry')+' · For review only';
 const actions=panel.querySelector('.fc66-actions');
 for(const extra of b.transfer66?[]:[root.Transfer66?.button?.(b),desktop?root.Transfer66?.importButton?.():null]){
  if(!extra)continue;
  extra.addEventListener('click',event=>{if(!safe()){event.stopImmediatePropagation();event.preventDefault()}},true);
  actions.append(extra);
 }
 macro.onclick=()=>{
  if(!safe())return;
  try{download(root.Cad61.macro(s),name+'-R051.FCMacro','text/plain')}
  catch(e){message(summary(e.message),'alert')}
 };
 container.replaceChildren(panel);
 if(desktop){
  probe.onclick=()=>test(true);open.onclick=()=>run('open');build.onclick=()=>run('build');test(false);
 }else mark('offline','Desktop handoff');
 return ()=>{disposed=true;panel.remove()};
}
root.FreeCAD66={mount};
})(globalThis);
