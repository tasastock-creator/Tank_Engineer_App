function savedLabel160(r){
 return r.project?[(r.jobCode||'Design'),r.project.tag,r.project.product,'Ø '+r.project.diameter+' × '+r.project.height+' m'].join(' · '):r.question.slice(0,100)
}
function savedWork(){
 const rows=D().sessions;
 return '<main class="h52-welcome"><h1>Saved Work</h1><p>Open a saved engineering session or delete it from this device. Downloaded files and Dashboard assets are not deleted.</p>'+btn('h52SavedBack','Back to AI Home')+
 '<div class="h52-history saved160"><div id="savedNotice160" role="status"></div>'+
 (rows.length?'<div class="savedBar160"><label><input id="selectAll160" type="checkbox">Select all</label><span id="count160" aria-live="polite"></span><button type="button" id="deleteSelected160" disabled>Delete selected</button></div>'+
 rows.map(r=>'<article class="h52-card"><label><input type="checkbox" data-pick160="'+E(r.id)+'"><b>'+E(savedLabel160(r))+'</b></label><p>'+E(r.question.slice(0,180))+'</p><small>'+E(r.date?.slice(0,10))+' · '+E(r.status)+'</small><div class="h52-actions"><button type="button" data-h52-history="'+E(r.id)+'">Open work</button><button type="button" data-h52-delete="'+E(r.id)+'">Delete work</button></div></article>').join('')+
 '<dialog id="remove160" aria-labelledby="heading160" aria-describedby="impact160"><h2 id="heading160"></h2><ol id="names160"></ol><p id="impact160">This permanently removes the listed sessions, their design histories and job-specific source and measurement links from this device. Dashboard assets and downloaded files stay in place.</p><div id="problem160" role="alert"></div><div class="h52-actions"><button type="button" id="cancel160" autofocus>Cancel</button><button type="button" id="confirm160">Delete</button></div></dialog>':'<p>No saved work yet.</p>')+'</div></main>'
}
function bindSaved160(){
 const all=$('selectAll160');if(!all)return;
 const boxes=[...$('home52').querySelectorAll('[data-pick160]')],del=$('deleteSelected160'),dialog=$('remove160');
 const chosen=()=>boxes.filter(b=>b.checked).map(b=>b.dataset.pick160);
 function refresh(){
  const n=chosen().length;
  all.indeterminate=n>0&&n<boxes.length;all.checked=n===boxes.length;
  del.disabled=n===0;$('count160').textContent=n+' of '+boxes.length+' selected';
  boxes.forEach(b=>b.closest('article').classList.toggle('checked160',b.checked))
 }
 all.onchange=()=>{for(const b of boxes)b.checked=all.checked;refresh()};
 for(const b of boxes)b.onchange=refresh;
 refresh();
 const ok=$('confirm160'),cancel=$('cancel160'),problem=$('problem160');
 let working=false,selection,source,stamp;
 function ask(ids){
  if(!ids.length||working||active)return;
  source=ctx.state();stamp=source.savedAt26;
  selection=new Set(ids);
  const list=$('names160');list.replaceChildren();
  for(const r of D().sessions)if(selection.has(r.id)){
   const li=document.createElement('li');li.textContent=savedLabel160(r);list.append(li)
  }
  if(list.childElementCount!==ids.length||selection.size!==ids.length)return;
  problem.textContent='';$('heading160').textContent='Delete '+ids.length+' saved session'+(ids.length===1?'':'s')+'?';
  if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
  cancel.focus()
 }
 dialog.oncancel=e=>{if(working)e.preventDefault()};
 cancel.onclick=()=>{if(!working){selection=null;if(dialog.close)dialog.close();else dialog.removeAttribute('open')}};
 ok.onclick=async()=>{
  if(working||!selection||!dialog.open||!dialog.isConnected)return;
  working=ok.disabled=cancel.disabled=true;ok.textContent='Deleting…';
  try{
   if(ctx.state()!==source||stamp!==source.savedAt26)throw Error('Saved work changed. Cancel and select your sessions again.');
   const next=structuredClone(source),remaining=next.home52.sessions.filter(r=>!selection.has(r.id));
   if(next.home52.sessions.length-remaining.length!==selection.size)throw Error('The selection changed. Reopen Saved Work.');
   for(const id of selection)Job62.detach(next,id);
   next.home52.sessions=remaining;
   C.validate(next.home52);
   await ctx.deleteSaved(next);
  }catch(e){
   problem.textContent='Deletion failed. '+e.message;working=ok.disabled=cancel.disabled=false;ok.textContent='Delete';return
  }
  epoch++;attachments=[];
  if(selection.has(session?.id)){session=null;draft=null;text=''}
  if(dialog.close)dialog.close();
  if(ctx.isHome()&&savedOpen){
   show();const notice=$('savedNotice160');
   if(notice){notice.textContent='Deleted '+selection.size+' saved session'+(selection.size===1?'':'s')+'.';notice.scrollIntoView({block:'center'})}
  }
 };
 del.onclick=()=>ask(chosen());
 for(const b of $('home52').querySelectorAll('[data-h52-delete]'))b.onclick=()=>ask([b.dataset.h52Delete]);
}
