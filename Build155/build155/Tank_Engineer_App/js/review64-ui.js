/* Revision 068. A job's evidence register is separate from the design.
 * Only a second, explicit action commits the reviewed patch through Job62. */
(function(root){
'use strict';
const C=root.Review64Core,S=root.Review64Sources;
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,cl='')=>'<button type="button" id="rv-'+id+'" class="'+cl+'">'+esc(label)+'</button>';
const at=id=>$('rv-'+id), set=(id,text)=>{if(at(id))at(id).textContent=text};
const bind=(id,fn)=>{if(at(id))at(id).onclick=fn};
const statusLabels={suggested:'Proposed',conflict:'Resolve conflict',missing:'Needs input'};
const title=s=>[s?.title,s?.edition,s?.revision,s?.clause].filter(Boolean).join(' · ');
let ctx,snapshot,view;
const job=()=>Job62.find(ctx.state());
function validate(state){
 const known=new Set(C.fields.map(f=>f.key));
 for(const r of state.home52?.sessions||[]){
  const items=r.inputReviews64;
  if(items===undefined)continue;
  if(!Array.isArray(items)||items.length>15||items.some(x=>!Number.isInteger(x?.version)||x.version<1||x.version>r.designVersion||!Number.isFinite(Date.parse(x.at))||typeof x.reviewer!=='string'||x.reviewer.length>80||!Array.isArray(x.decisions)||x.decisions.length>known.size||x.decisions.some(d=>!known.has(d?.key)||typeof d.origin!=='string'||d.origin.length>700||!Number.isInteger(d.line)||d.line<0)))throw Error('Invalid input review history.');
 }
}
function sourcesFor(row){
 const docs=S.list(ctx.state(),row);
 // A brief is local project evidence only. It is never submitted to a model here.
 if(row.question?.trim())docs.unshift({id:'brief:'+row.id,title:'Home request',kind:'project',text:row.question,allowAI:false});
 return docs;
}
function fingerprint(row,docs){
 return JSON.stringify([row.id,row.tankId,row.designVersion,row.project,docs]);
}
function current(s){
 const r=job();
 return r&&s===snapshot&&ctx.state()===s.state&&s.stamp===fingerprint(r,sourcesFor(r))
}
function clearScan(){snapshot?.control?.abort();snapshot=null}
function scan(row,force=false){
 const state=ctx.state(),docs=sourcesFor(row),stamp=fingerprint(row,docs);
 if(!force&&snapshot?.state===state&&snapshot.stamp===stamp)return snapshot;
 clearScan();
 const rows=C.scan(row.project,docs),standards=docs.filter(d=>d.kind==='standard');
 const draft=row.project.trial119?{}:Draft118.propose(row.project,rows,row.question);
 for(const f of rows){f.refs=C.references(f,standards);f.draft=draft[f.key]}
 const score={conflict:0,suggested:1,missing:2};
 rows.sort((a,b)=>score[a.status]-score[b.status]||Number(!a.refs.length)-Number(!b.refs.length)||Number(a.optional)-Number(b.optional));
 const s=snapshot={state,stamp,docs,rows,id:row.id,control:new AbortController(),ai:[],message:'Checking on-device AI…',
  proposed:rows.filter(x=>x.status==='suggested').length,conflicts:rows.filter(x=>x.status==='conflict').length,books:standards.length};
 const local=Review64AI.classify(rows,docs);
 s.ai=local;
 const progress=msg=>{if(snapshot===s){s.message=msg;if(view?.s===s)set('engine',msg)}};
 Review64AI.run(row.project,rows,docs,{signal:s.control.signal,onProgress:progress}).then(result=>{
  if(!current(s))return;
  s.ai=[...result.suggestions,...local.filter(l=>!result.suggestions.some(x=>x.key===l.key&&x.sourceId===l.sourceId&&x.line===l.line))];
  const detail=result.status.startsWith('No installed')?'No additional browser language model installed.':result.status;
  progress((docs.some(d=>d.allowAI)?'Offline topic classifier found '+local.length+' possible match'+(local.length===1?'':'es')+'. ':'')+detail);if(view?.s===s)showAI(s)
 }).catch(()=>progress('On-device AI unavailable. The local evidence search is complete.'));
 return s
}
function label(s){
 return [(Object.keys(job()?.project?.trial119||{}).length+s.rows.filter(f=>f.draft).length)+' red estimates',s.proposed+' proposed',s.conflicts?s.conflicts+' conflict'+(s.conflicts===1?'':'s'):'',s.books+' standard excerpt'+(s.books===1?'':'s')].filter(Boolean).join(' · ')
}
function paint118(s){
 const host=$('draft118');if(!host)return;
 const a=s.rows.filter(f=>f.draft);
 host.hidden=!a.length;
 host.innerHTML='<b style="color:#af1622">Estimate only · </b>'+a.map(f=>esc(f.label)+' <strong style="color:#af1622">'+esc(f.draft.value+' '+f.unit)+'</strong>').join(' · ')+'<br>Review inputs to edit, check sources and approve. Estimates stay outside saved calculations until applied.';
}
function refresh(s){paint118(s);
 document.querySelectorAll('[data-rv64-label]').forEach(el=>{el.textContent=label(s)});
}
function mount(busy=false){
 if(!ctx||!C||!S)return;
 const tab=ctx.tab(),isHome=tab==='AI Home',row=job();
 if(view)close();
 if(!row){clearScan();return}
 if(snapshot?.id!==row.id)clearScan();
 if(isHome&&(!document.querySelector('#p59_project')||ctx.home.navPosition()?.id!==row.id))return;
 if(busy||ctx.home.busy())return;
 const block=isHome?document.querySelector('#p59_project .r61-top'):document.querySelector('#job62Context .j62text > .j62actions');
 const setup=['Licensed Standards','AI & Search Setup'].includes(tab);
 if(!block&&!setup)return;
 const s=scan(row);
 if(block&&!block.querySelector('[data-rv64]')){
  const el=document.createElement(isHome?'div':'button');
  el.setAttribute('data-rv64','');
  if(isHome){
   el.className='rv64-notice';
   el.innerHTML='<div><b>AI input review</b><small data-rv64-label></small></div>'+button('open','Review inputs →','rv-primary');
   block.after(el);
   if(row.project.trial119){
    const b=document.createElement('button');b.textContent='Edit red estimates';b.id='edit119';b.onclick=()=>document.querySelector('[data-r61-tab="5"]').click();el.prepend(b)
   }
   const preview=document.createElement('div');preview.id='draft118';preview.style.cssText='flex:1 0 100%;font-size:13px';el.appendChild(preview);paint118(s);at('open').onclick=()=>open();
   const h=document.querySelector('#r61-edit .m63-start');
   if(h&&!at('design')){h.insertAdjacentHTML('afterbegin',button('design','AI input review'));bind('design',()=>open())}
  }else{
   el.type='button';el.className='rv64-jump';el.innerHTML='AI input review <span data-rv64-label></span>';
   el.onclick=()=>open();block.appendChild(el)
  }
 }
 if(setup&&$('content')&&!at('return')){
  const e=document.createElement('div');e.className='rv64-notice';
  e.innerHTML='<b>'+esc(row.jobCode)+' · '+esc(row.project.tag)+'</b>'+button('return',tab==='Licensed Standards'?'Link permitted evidence →':'Return to input review →','rv-primary');
  $('content').prepend(e);bind('return',()=>open(tab==='Licensed Standards'))
 }
 refresh(s)
}
function close(){
 if(!view)return;
 const d=view.d;view=null;d.close?.();d.remove();document.body.classList.remove('rv64-lock')
}
function leave(){
 if(view?.touched&&!confirm('Discard your unapplied review edits? The saved design and linked sources will be kept.'))return false;
 close();return true
}
function navigate(tab){
 if(!leave())return;
 ctx.go(tab);
 const isKey=tab==='AI & Search Setup',field=isKey?(ctx.connected()?'ai38Provider':'ai38URL'):'lsStd';
 $(field)?.scrollIntoView({block:'center'});$(field)?.focus({preventScroll:true})
}
function history(r){
 const list=r.inputReviews64||[];
 if(!list.length)return '';
 return '<details class="rv-audit"><summary>Review history · '+list.length+'</summary>'+list.slice().reverse().map(h=>'<h4>v'+h.version+' · '+esc(h.reviewer)+' · '+esc(new Date(h.at).toLocaleString())+'</h4>'+h.decisions.map(d=>'<p><b>'+esc(C.fields.find(x=>x.key===d.key)?.label)+'</b> · '+esc(d.origin)+(d.line?' · line '+d.line:'')+'</p>').join('')).join('')+'<p>See the job change history for previous and revised values.</p></details>'
}
function open(expand=false){
 if(!job()||view)return;
 if(ctx.home.busy()||ctx.tab()==='AI Home'&&ctx.home.edited()){alert('Finish the current request or save your Design inputs before reviewing.');return}
 const r=job(),s=scan(r);
 const d=document.createElement('dialog');d.id='rv64';d.setAttribute('aria-labelledby','rv-title');
 view={s,d,r,touched:false};
 d.innerHTML='<header><div><small>'+esc(r.jobCode)+' &nbsp;/&nbsp; '+esc(r.project.tag)+' &nbsp;/&nbsp; v'+r.designVersion+'</small><h2 id="rv-title">AI input review</h2></div>'+button('close','Close ×')+'</header>'+
 '<div id="rv-scroll"><div id="rv-review"><div class="rv-slab"><div class="rv-stat" id="rv-stat"></div><div class="rv-tools">'+
 button('add','Link evidence','rv-primary')+button('standards','Add paid API standard')+button('key','Paid AI key')+'</div>'+
 '<p id="rv-engine" role="status"></p><p id="rv-rights"></p></div>'+
 '<details id="rv-sources"><summary>Project records &amp; authorised sources</summary><div id="rv-library"></div></details>'+
 history(r)+
 '<details id="rv-assist"><summary>Ask a free or paid AI about missing information</summary><div id="rv-help"></div></details>'+
 '<div class="rv-filter"><input id="rv-search" type="search" placeholder="Find an input or topic" aria-label="Find an input or topic"><select id="rv-filter" aria-label="Review status"></select></div>'+
 '<p class="rv-sub" id="rv-shown"></p><div id="rv-list"></div></div><div id="rv-preview" hidden></div></div>'+
 '<footer><div id="rv-msg" role="alert"></div><div class="rv-tools"><span id="rv-n" aria-live="polite"></span>'+button('back','← Edit choices')+button('next','Preview changes →','rv-primary')+button('apply','Apply approved & rebuild','rv-primary')+'</div></footer>';
 document.body.appendChild(d);document.body.classList.add('rv64-lock');
 d.oncancel=e=>{e.preventDefault();leave()};bind('close',leave);
 bind('add',()=>{at('sources').open=true;at('sources').scrollIntoView({block:'start'})});
 bind('standards',()=>navigate('Licensed Standards'));bind('key',()=>navigate('AI & Search Setup'));
 bind('next',preview);bind('back',()=>stage(false));bind('apply',apply);
 at('search').oninput=filter;at('filter').onchange=filter;
 S.mount(at('library'),{beforeChange:()=>!view?.touched||confirm('Changing the sources will reset your pending choices and edits. Refresh the review?'),state:ctx.state(),session:r,save:ctx.save,go:navigate,uid:ctx.uid,onChange:()=>{
  if(!view||view.d!==d)return;
  const had=view.touched;view.s=scan(r,true);view.touched=false;refresh(view.s);renderRows();at('sources').open=true;
  at('sources').scrollIntoView({block:'start'});if(had)set('msg','Sources changed. Review your choices again before applying.');
 }});
 renderRows();d.showModal();at('scroll').scrollTop=0;
 if(expand)at('add').click();
}
function cite(s,x){
 const doc=s.docs.find(d=>d.id===x.sourceId);
 const loc=title(doc)+(doc?.kind==='project'&&doc.ref?' · '+doc.ref:'');
 return '<b>'+esc(loc)+'</b>'+(x.line?' · line '+x.line:'')+'<q>'+esc(x.quote)+'</q>'
}
function card(f,s){
 const k=f.key,proposal=f.status==='suggested'?f.candidates[0]?.value:f.initial||f.draft?.value||'';
 const control=k==='roofType'?'<select id="rv-i-roofType"><option value="">Choose roof</option>'+['Cone roof','Flat roof','Open'].map(v=>'<option '+(proposal===v?'selected':'')+'>'+v+'</option>').join('')+'</select>':
  k==='nozzles'?'<textarea rows="4" id="rv-i-nozzles" maxlength="7000" placeholder="Tag, elevation m, angle °, OD mm, wall mm, duty">'+esc(proposal)+'</textarea>':
  '<input id="rv-i-'+k+'" value="'+esc(proposal)+'" maxlength="700" type="text" placeholder="'+esc(f.unit?'Enter in '+f.unit:'Enter a value')+'" autocomplete="off">';
 const candidates=f.candidates.map((c,i)=>'<div class="rv-candidate">'+(f.status==='conflict'?'<button type="button" data-select="'+i+'">Use '+esc(c.value)+'</button>':'')+cite(s,c)+'</div>');
 return '<article class="rv-item '+f.status+'" id="rv-row-'+k+'"><div class="rv-topic"><span>'+esc(f.group)+'</span><b>'+statusLabels[f.status]+'</b></div>'+
 '<label for="rv-i-'+k+'">'+esc(f.label)+(f.unit?' ('+esc(f.unit)+')':'')+'</label><p>'+esc(f.guide)+(f.optional?' <em>When applicable.</em>':'')+'</p>'+
 (candidates.length?(f.status==='suggested'?candidates.shift():'')+(candidates.length?'<details '+(f.status==='conflict'?'open':'')+'><summary>'+candidates.length+' source matches</summary>'+candidates.join('')+'</details>':''):'')+
 (f.refs.length?'<details class="rv-cites"><summary>Related standard passages · '+f.refs.length+'</summary>'+f.refs.map(x=>'<div class="rv-candidate">'+cite(s,x)+'</div>').join('')+'</details>':'')+'<div id="rv-ai-'+k+'"></div>'+
 (f.draft?'<p style="color:#ad1422"><b>Estimate · </b>'+esc(f.draft.why)+'</p>':'')+(Draft118.ref(k)?'<p><strong>Reference guide · </strong>'+esc(Draft118.ref(k))+'</p>':'')+
 Live119.link(k)+'<div class="rv-value">'+control+'<label class="rv-approve"><input type="checkbox" id="rv-ok-'+k+'"> Approve</label></div>'+
 '<div class="rv-hint" id="rv-error-'+k+'" role="status"></div></article>'
}
function showAI(s){
 for(const f of s.rows){
  const n=at('ai-'+f.key);if(!n)continue;
  n.innerHTML=s.ai.filter(x=>x.key===f.key).map(x=>'<div class="rv-candidate"><b>AI match · </b>'+esc(x.reason)+'<br>'+cite(s,x)+'</div>').join('')
 }
 filter()
}
function renderRows(){
 const {s,r}=view;
 set('engine',s.message);set('rights',(s.books?'Check each match against the full authorised edition. ':'No project excerpt linked. Installed reference guides remain available. Register your publication and link a permitted excerpt. ')+'Only selected inputs change. Approval here is for a preliminary model. Independent engineering review remains required.');
 set('stat',label(s)+' · '+s.rows.length+' blank fields including optional items');
 at('list').innerHTML=s.rows.map(f=>card(f,s)).join('');
 at('filter').innerHTML=[['all','All open fields'],['estimate','Red estimates'],['suggested','Proposed values'],['conflict','Conflicts'],['missing','Needs input'],['matches','Standard & AI matches'],['approved','Approved']].map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');
 at('search').value='';
 for(const f of s.rows){
  const k=f.key,i=at('i-'+k),a=at('ok-'+k),el=at('row-'+k);
  if(f.draft)i.style.cssText='color:#af1622!important;font-weight:700;background:#fff6f6';a.disabled=!i.value.trim();
  i.oninput=()=>{view.touched=true;a.checked=false;a.disabled=!i.value.trim();delete i.dataset.chosen;set('error-'+k,'');count()};
  el.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{
    const j=Number(b.dataset.select);i.value=f.candidates[j].value;i.oninput();i.dataset.chosen=String(j);i.focus()
  });
  a.onchange=()=>{
    view.touched=true;
    try{if(a.checked)C.validateValue(k,i.value,r.project);set('error-'+k,'')}
    catch(e){a.checked=false;set('error-'+k,e.message)}
    count()
  }
 }
 showAI(s);stage(false);assist()
}
function filter(){
 if(!view)return;
 const term=at('search').value.trim().toLowerCase(),mode=at('filter').value;
 let n=0;
 for(const r of view.s.rows){
  const ok=mode==='all'||mode===r.status||mode==='estimate'&&r.draft||mode==='matches'&&(r.refs.length||view.s.ai.some(x=>x.key===r.key))||mode==='approved'&&at('ok-'+r.key).checked;
  const show=!!(ok&&[r.label,r.group,r.unit,r.guide,Draft118.ref(r.key),r.draft?.why,...r.candidates.map(x=>x.value),...r.refs.map(x=>x.quote)].join(' ').toLowerCase().includes(term));
  at('row-'+r.key).hidden=!show;if(show)n++;
 }
 set('shown',n?n+' fields shown. Edit the value, then tick Approve. Editing clears approval.':view.s.rows.length?'No matching fields. Change the search or filter.':'No blank fields for this configuration. Confirm the engineering checks separately.')
}
function chosen(){return view.s.rows.filter(f=>at('ok-'+f.key).checked)}
function count(){
 const n=chosen().length;set('n',n+' approved');at('next').disabled=!n;set('msg','');
 for(const f of view.s.rows)at('row-'+f.key).classList.toggle('approved',at('ok-'+f.key).checked)
}
function stage(review){
 for(const id of ['review','next'])at(id).hidden=review;
 for(const id of ['preview','back','apply'])at(id).hidden=!review;
 count();at('n').hidden=review&&window.innerWidth<470;
 if(!review)view.plan=null;
 at('scroll').scrollTop=review?0:view.prevScroll||0
}
function plan(){
 const {s,r}=view;
 if(!current(s)||ctx.home.busy()||ctx.tab()==='AI Home'&&ctx.home.edited())throw Error('The job or evidence has changed. Close and reopen this review.');
 const patch={},decisions=[],rows=chosen();
 if(!rows.length)throw Error('Approve at least one input to preview.');
 for(const f of rows){
  const i=at('i-'+f.key);
  try{patch[f.key]=C.validateValue(f.key,i.value,r.project);if(f.initial)C.fillConnections(f.initial,patch[f.key],true)}
  catch(e){throw Error(f.label+' — '+e.message)}
  const c=f.status==='conflict'?f.candidates[+i.dataset.chosen]:f.candidates[0];
  const match=c&&c.value===i.value.trim(),doc=match?s.docs.find(d=>d.id===c.sourceId):null;
  const origin=f.draft?(i.value.trim()===f.draft.value?'Accepted estimate · ':'Edited estimate · ')+f.draft.value+' · '+f.draft.why+' · '+f.draft.ref:doc?title(doc)+(doc.kind==='project'&&doc.ref?' · '+doc.ref:''):f.candidates.length?'Owner edit':'Owner entry';
  decisions.push({key:f.key,origin:origin.slice(0,700),line:doc?c.line:0})
 }
 const dependencies={thickness:['count','liquidDensity','material','ca','level','stress','eff','designTemp','code'],roof:['ca','roofType','material'],bottom:['ca','material'],rise:['roofType'],density:['material'],pipeDensity:['pipeMaterial']};
 for(const f of rows)if(f.draft&&patch[f.key]===f.draft.value){
  const changed=(dependencies[f.key]||[]).find(k=>Object.hasOwn(patch,k)&&patch[k]!==s.rows.find(t=>t.key===k)?.draft?.value);
  if(changed)throw Error('Basis changed for '+f.label+'. First apply the changed inputs without this estimate, then reopen Review inputs for a fresh estimate.');
 }
 const p={...r.project,...patch};
 for(const k of Object.keys(patch))C.validateValue(k,patch[k],p);
 if(p.rise!=null&&p.roofType!=='Cone roof')throw Error('Select a cone roof together with a confirmed rise.');
 if(p.annularThickness!=null&&!(+p.annular>0))throw Error('Confirm the annular width with the ring thickness.');
 if(p.filterSpec&&p.filterCount!=null&&+p.filterCount===0)throw Error('Resolve the filter specification and zero quantity.');
 const b=Rev61.build(p,{sheets:false});
 for(const k in patch)if(String(b.p[k])!==patch[k])throw Error('Check '+k+' for unsupported length or formatting. No changes applied.');
 return {patch,decisions,b,stamp:JSON.stringify([s.id,r.designVersion,patch,decisions])}
}
function preview(){
 try{
  const a=plan(),{r}=view,b=a.b,m=b.materialSummary;
  const mass=m.complete?m.totalKg:m.subtotalKg;
  const diff=a.decisions.map(x=>{
   const f=C.fields.find(v=>v.key===x.key);
   return '<div class="rv-diff"><b>'+esc(f.label)+'</b><p>'+esc(r.project[f.key]||'Unspecified')+' → <strong>'+esc(a.patch[x.key])+' '+esc(f.unit)+'</strong></p><small>'+esc(x.origin)+(x.line?' · line '+x.line:'')+'</small></div>'
  }).join('');
  at('preview').innerHTML='<h3>Confirm changes · v'+r.designVersion+' → v'+(r.designVersion+1)+'</h3><p>Only these inputs will be saved to '+esc(r.jobCode)+'. Review the recalculated concept before rebuilding.</p>'+diff+
   '<div class="rv-slab"><b>After rebuild</b><p>'+esc(b.geometry.grossM3)+' m³ gross volume · '+(mass!=null?esc(mass)+' kg '+(m.complete?'net plate estimate':'partial plate estimate'):'Plate mass pending')+'</p><p>'+esc(m.scope)+'</p></div>'+
   '<h4>'+b.missing.length+' engineering checks still open</h4><ul>'+[...b.missing,...b.flags].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
   '<p>For concept review only. Verify code applicability, assumptions and fabrication details independently before use.</p>';
  view.prevScroll=at('scroll').scrollTop;view.plan=a.stamp;stage(true)
 }catch(e){set('msg',e.message)}
}
function apply(){
 if(!view?.plan)return;
 try{
  const a=plan();if(a.stamp!==view.plan)throw Error('The approved list changed. Preview it again.');
  const state=ctx.state(),before=job().designVersion;
  // Test the complete rebuild, linkage, history and storage limits before changing live state.
  const next=structuredClone(state),r=Job62.edit(next,a.patch,'AI input review',ctx.uid);
  if(r.designVersion!==before+1)throw Error('There are no new inputs to save.');
  r.inputReviews64=[...(r.inputReviews64||[]).slice(-14),{at:new Date().toISOString(),version:r.designVersion,reviewer:state.home52.name||'Device owner',decisions:a.decisions}];
  validate(next);ctx.home.validate(next.home52);
  for(const k of ['home52','tanks','nozzles','shellCourses','shellLayouts','floorLayouts','retiredCourseNotes62','lastJobOrder62'])if(k in next)state[k]=next[k];
  const updated=job();ctx.save();close();clearScan();ctx.home.openJob(updated,0);ctx.go('AI Home');
  $('p59_project')?.scrollIntoView({block:'start'})
 }catch(e){if(view)set('msg',e.message);else alert(e.message)}
}
function assist(){
 const s=view.s;
 // The actual outgoing prompt is a checklist of fixed field names only.
 const topics=C.fields.filter(f=>s.rows.some(row=>row.key===f.key&&row.status!=='suggested')).map(f=>f.label);
 const prompt='For a preliminary storage tank review, list which project documents or responsible specialists to consult for these topics. Give one short question per topic. Do not supply engineering values, code clauses, design approvals or acceptance criteria. Topics are '+topics.join(', ')+'.';
 const el=at('help');
 el.innerHTML='<p>Optional gateway advice. Only the displayed question is sent. Linked records, excerpts and project values stay on this device. Provider replies cannot change any inputs.</p>'+
  '<details><summary>Preview outgoing question</summary><p>'+esc(prompt)+'</p></details>'+
  '<div class="rv-tools"><select id="rv-route" aria-label="Choose AI route"><option value="auto">Free first · automatic</option><option value="ollama">Free · gateway Ollama</option><option value="openai">Paid · OpenAI</option><option value="gemini">Paid · Gemini</option><option value="mistral">Paid · Mistral</option><option value="groq">Paid · Groq</option><option value="openrouter">Paid · OpenRouter</option><option value="cloudflare">Paid · Cloudflare</option></select>'+
  button('ask','Request checklist')+button('connect','AI & Search Setup')+'</div><p id="rv-answer" role="status"></p>';
 bind('connect',()=>navigate('AI & Search Setup'));
 if(!topics.length){at('ask').disabled=true;set('answer','No outstanding topics.')}
 else if(!ctx.connected())set('answer','Connect your owner gateway in AI & Search Setup for this option. Local search works offline.');
 bind('ask',async()=>{
  if(!ctx.connected()){set('answer','Connect your private gateway in AI & Search Setup first.');return}
  const route=at('route').value,paid=!['auto','ollama'].includes(route);
  if(!confirm((paid?'Approve ONE potentially billable request to '+route+'?':'Send this free-only request via your configured gateway?')+'\n\n'+prompt))return;
  at('ask').disabled=at('route').disabled=true;set('answer','Requesting review questions…');
  try{
   const reply=await ctx.ask(prompt,paid?'paid':'free',route,true,paid);
   if(view?.s===s&&current(s))set('answer','Advisory checklist · '+(reply.provider||route)+'\n'+String(reply.answer).slice(0,10000)+'\n'+(reply.notice||''))
  }catch(e){
   if(view?.s===s)set('answer',e.message+(paid?'':' No paid request was made. Check your free quota or select another route.'))
  }finally{if(view?.s===s)at('ask').disabled=at('route').disabled=false}
 })
}
root.Review64UI={init:context=>{ctx=context},mount,validate,back:()=>{if(!view)return false;leave();return true},dirty:()=>!!view?.touched};
})(globalThis);
