/* Local, job-specific evidence. The register contains metadata. Reading a file
 * or processing its contents always requires a separate, deliberate action. */
(function(root){
'use strict';
const limit=30000,maxItems=160,maxTotal=1200000;
const keys=['id','jobId','tankId','kind','title','edition','revision','clause','text','ref','standardId','permissionRef','authorised','enabled','allowAI'];
const fail=m=>{throw Error(m)};
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(o,names)=>record(o)&&Object.keys(o).length===names.length&&names.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const ident=x=>typeof x==='string'&&/^[-A-Za-z0-9_]{1,160}$/.test(x);
const plain=(x,n,optional=false)=>typeof x==='string'&&x.length<=n&&(optional||!!x.trim())&&!/[\u0000-\u001f\u007f]/.test(x);
const content=x=>typeof x==='string'&&!!x.trim()&&x.length<=limit&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/.test(x)&&!/^%PDF-/i.test(x.trimStart());
const esc=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const rows=x=>Array.isArray(x)?x:[];
const items=s=>rows(s?.sources64?.items);
function linked(s,id,tankId){
 if(!ident(id)||!ident(tankId))return null;
 const jobs=rows(s?.home52?.sessions).filter(j=>j?.id===id);
 const tanks=rows(s?.tanks).filter(t=>t?.id===tankId);
 return jobs.length===1&&tanks.length===1&&jobs[0].tankId===tankId&&record(jobs[0].project)&&tanks[0].homeSessionId===id?jobs[0]:null
}
function active(s,j){
 return !!(j&&s?.active?.tankId===j.tankId&&linked(s,j.id,j.tankId))
}
function standards(s){
 const regs=rows(s?.ai38?.standards),counts=new Map();
 for(const r of regs)counts.set(r?.id,(counts.get(r?.id)||0)+1);
 return regs.filter(r=>ident(r?.id)&&counts.get(r.id)===1&&plain(r.standard,200)&&plain(r.edition,200)&&plain(r.revision??'',120,true)&&plain(r.reference,200))
}
function validate(s){
 const base=s?.sources64;
 if(base===undefined)return true;
 if(!exact(base,['version','items'])||base.version!==1||!Array.isArray(base.items)||base.items.length>maxItems)fail('Invalid evidence store or too many entries. Maximum 160 sources per device.');
 const ids=new Set(),refs=new Map(standards(s).map(x=>[x.id,x]));
 let length=0;
 for(const x of base.items){
  if(!exact(x,keys)||!ident(x.id)||ids.has(x.id)||!linked(s,x.jobId,x.tankId))fail('Invalid, duplicate or unlinked source. Check the saved job and tank.');
  ids.add(x.id);
  if(x.authorised!==true||typeof x.enabled!=='boolean'||typeof x.allowAI!=='boolean'||(!x.enabled&&x.allowAI))fail('Missing or inconsistent source permissions.');
  if(!plain(x.title,200)||!plain(x.edition,200,true)||!plain(x.revision,120,true)||!plain(x.clause,200,true)||!plain(x.ref,200)||!content(x.text))fail('Check the source title, reference and plain text. Use 1–30,000 characters.');
  if(x.kind==='standard'){
   const r=refs.get(x.standardId);
   if(!r||x.ref!==r.id||x.title!==r.standard||x.edition!==r.edition||x.revision!==(r.revision??''))fail('A linked standard or edition is missing or has changed.');
   if(!x.clause.trim()||!plain(x.permissionRef,500))fail('A clause locator and local processing permission reference are required.');
  }else if(x.kind!=='project'||x.standardId!==''||x.permissionRef!==''||x.edition!=='')fail('Invalid project evidence or publication link.');
  if((length+=x.text.length)>maxTotal)fail('Local evidence exceeds 1,200,000 characters. Remove unneeded sources first.');
 }
 return true
}
function list(s,session){
 if(!active(s,session))return [];
 try{validate(s)}catch{return []}
 return items(s).filter(x=>x.jobId===session.id&&x.tankId===session.tankId&&x.enabled)
  .map(({id,kind,title,edition,revision,clause,text,ref,allowAI})=>({id,kind,title,edition,revision,clause,text,ref,allowAI}))
}
function detach(s,id){
 if(Array.isArray(s?.sources64?.items))s.sources64.items=s.sources64.items.filter(x=>x?.jobId!==id)
}
const register='<button type="button" id="s64-register">Register a paid API standard</button>';
const guide='<details class="s64-help"><summary>Using a purchased API standard or paid AI</summary>'+
 '<ol><li>Open Licensed Standards. Enter the publication number, edition, addenda, publisher, purchase reference and licence details. Select <b>Register metadata</b>.</li>'+
 '<li>Return to this job and select <b>Authorised standard</b>. Choose the exact registered edition. Record the clause locator and permission covering local copying, storage and processing.</li>'+
 '<li>Only add text covered by that permission. Registration alone provides no rights to read, copy or process a publication. Keep restricted PDFs in the authorised viewer.</li></ol>'+
 '<p>Paid AI is a separate service configured through a private gateway in AI &amp; Search Setup. This panel sends no text to it. Never paste passwords or API keys here.</p></details>';
const format='<details class="s64-help"><summary>Text format, units and connection CSV</summary>'+
 '<p>Use one property per line, with a decimal point. Use metres for dimensions and elevation, millimetres for plate and pipe thickness and OD, degrees clockwise from north for angles and kg/m³ for density.</p>'+
 '<b>Format examples only. These values are not design recommendations.</b>'+
 '<pre>Shell courses: 5\nPlates per course: 12\nShell thicknesses (mm): 12,10,8,8,6\nRoof type: Cone roof\nRoof rise: 1.2 m\nMetal density: 7850 kg/m³</pre>'+
 '<p>For a project connection register, use the following header followed by one connection per row.</p>'+
 '<pre>tag,elevation_m,angle_deg,od_mm,wall_mm,service</pre><p>Leave out column separators inside values. Review each extracted value against its original source.</p></details>';
const input=(k,title,n,placeholder='')=>'<label>'+title+'<input id="s64-'+k+'" type="text" maxlength="'+n+'" placeholder="'+esc(placeholder)+'" autocomplete="off"></label>';
const opt=(id,title)=>'<option value="'+esc(id)+'">'+esc(title)+'</option>';
function mount(host,{state:s,session:j,save,go,uid,onChange,beforeChange}){
 if(!host)return;
 if(host.tagName==='DETAILS'&&!host.querySelector(':scope > summary')){
  const summary=document.createElement('summary');summary.textContent='Project records and authorised standards';host.prepend(summary)
 }
 const prior=host.querySelector('[data-s64-root]');if(prior)prior.remove();
 const el=document.createElement('div');el.className='s64';el.spellcheck=false;el.setAttribute('data-s64-root','');host.append(el);
 const $=k=>el.querySelector('#s64-'+k);
 const stillHere=()=>host.contains(el)&&active(s,j);
 const action=(k,fn)=>$(k).addEventListener('click',fn);
 const header='<div class="s64-top"><div><b>Local evidence'+(active(s,j)?' · '+esc(j.jobCode):'')+'</b><p>Use your own project records or text you have permission to process on this device.</p></div>'+register+'</div>'+guide;
 function registerAction(){action('register',()=>go('Licensed Standards'))}
 if(!active(s,j)){el.innerHTML=header+'<p class="s64-note">Open a saved design job to link evidence.</p>';registerAction();return}
 const note='<p class="s64-note">Full device backups include private evidence, even when disabled. The source text stays out of job ZIPs and HTML reports. After restoring a backup, re-enable each permitted source and confirm any AI permissions again. Protect backups and follow your licence terms. Removing a source here does not erase earlier backups or change applied design values.</p>';
 function render(message=''){
  if(!stillHere())return;
  try{validate(s)}catch(e){el.innerHTML=header+note+'<p role="alert">'+esc(e.message)+' Evidence processing is paused.</p>';registerAction();return}
  const mine=items(s).filter(x=>x.jobId===j.id),other=items(s).filter(x=>x.jobId!==j.id&&x.enabled);
  const title=x=>[x.title,x.edition,x.revision,x.clause].filter(Boolean).join(' · ');
  const options=standards(s).map(r=>opt(r.id,[r.standard,r.edition,r.revision,r.id].filter(Boolean).join(' · '))).join('');
  el.innerHTML=header+
   '<div class="s64-list">'+(mine.map(x=>'<div class="s64-item"><div><b>'+esc(title(x))+'</b><small>'+(x.kind==='standard'?'Standard':'Project')+' · '+esc(x.ref)+' · '+(x.enabled?'In use':'Disabled')+' · On-device AI '+(x.allowAI?'on':'off')+'</small></div><div class="s64-actions">'+
    [['edit','Review / edit'],['toggle',x.enabled?'Disable':'Enable'],['remove','Remove']].map(([k,l])=>'<button type="button" data-s64-act="'+k+'" data-id="'+esc(x.id)+'">'+l+'</button>').join('')+'</div></div>').join('')||'<p>No sources linked to this job yet.</p>')+'</div>'+
   '<div id="s64-feedback" role="status">'+esc(message)+'</div>'+
   (other.length?'<details class="s64-help"><summary>Reuse a source from another job</summary><p>Create a separate copy for this job. Check access and applicability again. No permissions transfer.</p><label>Existing source<select id="s64-other">'+opt('','Select a source')+'</select></label><button type="button" id="s64-copy">Prepare a separate copy</button></details>':'')+
   '<div class="s64-edit"><h4 id="s64-caption">Add evidence</h4>'+
   '<label>Source type<select id="s64-kind">'+opt('project','My project records')+opt('standard','Authorised standard')+'</select></label>'+
   '<div id="s64-proj" class="s64-grid">'+input('title','Document title',200,'Project data sheet')+input('ref','Document reference',200,'Drawing or record ID')+input('revision','Revision (optional)',120)+'</div>'+
   '<div id="s64-std" hidden><label>Registered edition<select id="s64-standard">'+opt('',options?'Select an edition':'Register a standard above first')+options+'</select></label>'+
   input('permission','Written permission reference for local storage and processing',500,'Publisher approval ID or licence provision')+'</div>'+
   '<label><span id="s64-locator"></span><input id="s64-clause" type="text" maxlength="200" autocomplete="off"></label>'+
   '<label class="s64-check"><input type="checkbox" id="s64-authorised"><span id="s64-terms"></span></label>'+
   '<div id="s64-import"><label>Read a UTF-8 file locally · TXT, MD or CSV up to 120 KB<input id="s64-file" type="file" accept=".txt,.md,.csv"></label>'+format+
   '<label>Evidence text · maximum 30,000 characters<textarea id="s64-text" spellcheck="false" autocomplete="off" rows="7" placeholder="Paste authorised text here or choose a local file"></textarea></label></div>'+
   '<label class="s64-check"><input type="checkbox" id="s64-ai">I have separate permission for this text to be used by on-device AI for this job. No remote access.</label>'+
   '<p id="s64-error" role="alert"></p><div class="s64-actions"><button type="button" id="s64-save">Add to this job</button><button type="button" id="s64-reset">Clear form</button></div></div>'+note;
  registerAction();
  let editing='',read=0,fromOther=null,reading=false;
  const val=k=>$(k).value.trim(),std=()=>val('kind')==='standard';
  const warn=m=>{$('error').textContent=m};
  function rights(){
   if(std()&&(!val('standard')||!val('permission')||!val('clause')))fail('Select a registered edition and enter its permission reference and clause locator first.');
   if(!$('authorised').checked)fail('Confirm the right to store and process this source locally first.');
  }
  function sync(){
   const ok=$('authorised').checked&&(!std()||!!(val('standard')&&val('permission')&&val('clause')));
   $('file').disabled=$('text').disabled=$('ai').disabled=!ok;
   if(!ok){$('ai').checked=false;read++;reading=false}
   if(ok&&fromOther){
    if(!items(s).includes(fromOther)||!fromOther.enabled){warn('This source is no longer available. Select it again.');return}
    $('text').value=fromOther.text;fromOther=null
   }
  }
  function mode(){
   reading=false;
   $('proj').hidden=std();$('std').hidden=!std();
   $('locator').textContent=std()?'Clause or table locator':'Page, sheet or section (optional)';
   $('terms').textContent=std()?'I confirm written permission to copy, store and process this specific text locally for this job.':'I own this project evidence or have permission to store and process it locally. It contains no restricted standard text.';
   $('authorised').checked=false;sync()
  }
  function current(){if(!stillHere())fail('Job changed. Reopen the intended job before updating evidence.')}
  function commit(updated,msg){
   current();
   if(beforeChange&&!beforeChange())return;
   const previous=s.sources64,next={version:1,items:updated};
   validate({...s,sources64:next});s.sources64=next;
   try{save()}catch(e){if(previous)s.sources64=previous;else delete s.sources64;throw e}
   render(msg);onChange?.()
  }
  function load(x,copy){
   if(val('text')&&!root.confirm('Replace the text in the current form?'))return;
   editing=copy?'':x.id;fromOther=copy?x:null;
   $('kind').value=x.kind;
   $('kind').disabled=true;
   for(const k of ['title','ref','revision','clause'])$(k).value=x[k];
   $('permission').value=copy?'':x.permissionRef;
   $('standard').value=x.standardId;
   $('standard').disabled=x.kind==='standard';
   $('file').value='';$('text').value=copy?'':x.text;
   $('caption').textContent=copy?'Confirm access for this job':'Review evidence';
   $('save').textContent=copy?'Add to this job':'Update and enable';
   mode();warn('');
   if(!copy){$('authorised').checked=x.authorised;sync();$('ai').checked=x.allowAI}
   $('caption').scrollIntoView({block:'center'})
  }
  mode();
  $('kind').onchange=()=>{
   $('text').value='';$('file').value='';$('permission').value='';$('clause').value='';mode()
  };
  $('standard').onchange=()=>{$('text').value='';$('file').value='';$('permission').value='';$('clause').value='';mode()};
  $('authorised').onchange=sync;
  for(const k of ['permission','clause'])$(k).oninput=()=>{if(std()){$('authorised').checked=false;sync()}};
  $('text').oninput=()=>{read++;reading=false;$('ai').checked=false;warn('')};
  $('file').onchange=async()=>{
   const file=$('file').files[0],token=++read;reading=false;
   if(!file)return;
   try{
    current();rights();
    if(!/\.(txt|md|csv)$/i.test(file.name)||file.size>120000)fail('Choose a UTF-8 TXT, MD or CSV file of 120 KB or less.');
    if(val('text')&&!root.confirm('Replace the current text with this file?'))return;
    reading=true;const bytes=await file.arrayBuffer();
    if(!stillHere()||read!==token)return;
    let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{fail('The file must use UTF-8 plain text.')}
    if(!content(text))fail('Use plain text with 1–30,000 characters. PDF and binary files are unsupported.');
    $('text').value=text;$('ai').checked=false;
    if(!std()&&!val('title'))$('title').value=file.name.slice(0,200);
    warn('')
   }catch(e){if(read===token)warn(e.message)}finally{if(read===token){reading=false;$('file').value=''}}
  };
  action('save',()=>{
   try{
    current();rights();
    if(reading)fail('Wait for the local file to finish loading before saving.');
    const r=std()?standards(s).find(r=>r.id===val('standard')):null;
    if(std()&&!r)fail('Register this edition in Licensed Standards first.');
    if(!r&&(!val('title')||!val('ref')))fail('Enter a project title and document reference.');
    if(!content($('text').value))fail('Use 1–30,000 characters of plain text. PDF and binary files are unsupported.');
    const entry={id:editing||uid('SRC64'),jobId:j.id,tankId:j.tankId,kind:val('kind'),title:r?r.standard:val('title'),edition:r?r.edition:'',revision:r?r.revision||'':val('revision'),clause:val('clause'),text:$('text').value,ref:r?r.id:val('ref'),standardId:r?r.id:'',permissionRef:r?val('permission'):'',authorised:true,enabled:true,allowAI:$('ai').checked};
    commit([...items(s).filter(x=>x.id!==editing),entry],editing?'Source updated.':'Source linked to this job.')
   }catch(e){warn(e.message)}
  });
  action('reset',()=>render());
  if(other.length){
   const sel=$('other');
   sel.closest('details').ontoggle=()=>{
    if(sel.closest('details').open)sel.innerHTML=opt('','Select a source')+other.map(x=>opt(x.id,linked(s,x.jobId,x.tankId)?.jobCode+' · '+title(x))).join('');
    else sel.innerHTML=opt('','Select a source')
   };
   action('copy',()=>{const x=other.find(x=>x.id===sel.value);if(x&&stillHere())load(x,true)})
  }
  el.querySelectorAll('[data-s64-act]').forEach(btn=>btn.onclick=()=>{
   const x=mine.find(x=>x.id===btn.dataset.id);
   if(!x||!stillHere())return;
   try{
    const operation=btn.dataset.s64Act;
    if(operation==='edit'){load(x,false);return}
    if(operation==='remove'){
     if(root.confirm('Remove this local source from '+j.jobCode+'? Existing design values and earlier backups remain unchanged.'))commit(items(s).filter(a=>a.id!==x.id),'Source removed.')
    }else commit(items(s).map(a=>a.id===x.id?{...a,enabled:!x.enabled,allowAI:false}:a),x.enabled?'Disabled. On-device AI permission cleared.':'Source enabled for local review. On-device AI remains off.')
   }catch(e){warn(e.message)}
  })
 }
 render()
}
root.Review64Sources={mount,list,validate,detach};
})(globalThis);
