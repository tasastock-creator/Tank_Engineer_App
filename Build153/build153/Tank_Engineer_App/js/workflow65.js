/* Revision 066. Compare presentation layouts against a saved design. */
(function(root){
'use strict';
const el=k=>document.getElementById(k), $=k=>el('wf65-'+k);
const titles={tower:'Spiral stair tower',wrap:'Shell stair',none:'Access hidden'};
const reviewSheets=[['SP-701','Site plan'],['SC-801','Section'],['AC-901','Access']];
const label=(b)=>b.illustrative?titles[b.access?b.accessType:'none']+' · '+(b.siteView?'Landscaped site':'Studio'):'Recorded geometry';
const layout=p=>({illustrative:p.illustrative!==false,access:p.access!==false,accessType:p.accessType==='wrap'?'wrap':'tower',siteView:p.siteView!==false});
const same=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
const button=(k,t,cl='')=>'<button type="button" id="wf65-'+k+'" class="'+cl+'">'+t+'</button>';
const stamp=row=>JSON.stringify([row.id,row.tankId,row.designVersion,row.project]);
let ctx,active,known=new Map(),previousState;
function guide(p){
 const inputs=[];
 if(p.roofType==='Unknown')inputs.push('roof shape');
 if(!p.nozzles)inputs.push('nozzle positions');
 if(inputs.length)return 'Confirm '+inputs.join(' and ')+' before checking clearances.';
 if(!p.count||!p.thickness)return 'Confirm shell courses and thicknesses before using the material estimate.';
 if(p.flowIn==null||p.flowOut==null)return 'Add inlet and outlet rates to animate the recorded volume balance.';
 if(p.level==null||!p.liquidDensity)return 'Confirm liquid level and density for the static pressure calculation.';
 return 'Review site loads, connection clearances and independent checks with the responsible engineer.'
}
function suggestion(p){
 if(!p.illustrative)return 'Only entered geometry is visible. Switch to an illustrative layout to compare the access and site options.';
 if(!p.access)return 'Access is hidden. Compare a tower and a shell stair before choosing a layout.';
 if(p.accessType==='wrap')return 'Check the stair path against each shell opening and nearby pipe route.';
 return 'Check the tower footprint, bridge landing and pipe clearance together.'
}
function valid(view){
 const row=Job62.find(ctx.state());
 return !!row&&ctx.state()===view.owner&&row===view.row&&stamp(row)===view.stamp&&ctx.tab()===view.tab&&!ctx.home.busy()&&!(view.tab==='AI Home'&&ctx.home.edited())
}
function dismiss(){
 const v=active;if(!v)return;
 active=null;
 if(v.raf)cancelAnimationFrame(v.raf);
 v.d.close();v.d.remove();document.body.classList.remove('wf65-lock')
}
function leave(){
 if(!active)return true;
 if(active.dirty&&!confirm('Discard these layout changes and return to the saved design?'))return false;
 dismiss();return true
}
function align(){
 const model=el('p59_model'),nav=el('navigation63');
 if(!model||!model.getClientRects().length)return;
 const y=window.scrollY+model.getBoundingClientRect().top-(nav?.offsetHeight||0)-8;
 window.scrollTo(0,Math.max(0,y))
}
function inputTab(i){
 const tab=document.querySelector('#home52 .r61-tabs [data-r61-tab="'+i+'"]');
 if(tab)tab.click()
}
function choice(v){
 const illustrative=$('examples').checked;
 const access=$('access').value,site=$('site').value;
 if(!illustrative)return {...v.base,illustrative:false};
 if(!Object.hasOwn(titles,access)||!['site','studio'].includes(site))throw Error('Choose a supported layout.');
 return {illustrative,access:access!=='none',accessType:access==='none'?v.base.accessType:access,siteView:site==='site'}
}
function selectTab(v,mode){
 v.preview=mode;
 v.d.querySelectorAll('[data-wf65-preview]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.wf65Preview)));
 show(v)
}
function show(v){
 if(active!==v||!v.bundle)return;
 const stage=$('stage'),s=v.bundle.spec;
 stage.replaceChildren();
 if(v.preview==='assembly'){
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=848;canvas.setAttribute('aria-label','Preview of the proposed tank layout');
  stage.appendChild(canvas);
  Model61.render(canvas,s,{labels:false});
  $('caption').textContent=label(v.pending)+' · Ø '+s.D+' × '+s.H+' m'
 }else{
  const sheet=v.bundle.sheets.find(x=>x.id===v.preview);
  if(!sheet)throw Error('Unable to generate the selected sheet.');
  stage.innerHTML=sheet.svg;
  $('caption').textContent=sheet.id+' · '+sheet.title
 }
}
function refresh(){
 const v=active;if(!v)return;
 const pending=choice(v);
 $('access').disabled=$('site').disabled=!pending.illustrative;
 v.dirty=!same(v.base,pending);
 v.bundle=null;
 $('apply').disabled=true;
 $('error').textContent='';
 $('stage').setAttribute('aria-busy','true');$('caption').textContent='Generating preview…';
 $('guide').textContent=suggestion(pending);
 $('change').textContent=v.dirty?'Proposed · '+label(pending):'Current · '+label(pending);
 $('apply').textContent=v.dirty?'Approve & rebuild':'Regenerate views';
 if(v.raf)cancelAnimationFrame(v.raf);
 v.raf=requestAnimationFrame(()=>{
  v.raf=0;if(active!==v)return;
  try{
   if(!valid(v))throw Error('The design changed. Close this preview and reopen the current job.');
   v.pending=pending;
   v.bundle=Rev61.build({...v.row.project,...v.pending});
   show(v);
   $('apply').disabled=false;
   $('scope').textContent='Rebuilds the 3D view and '+v.bundle.sheets.length+' A3 drawings. Materials and design inputs stay unchanged.'
  }catch(e){$('error').textContent=e.message;$('stage').replaceChildren();$('caption').textContent='Preview unavailable'}
  $('stage').setAttribute('aria-busy','false')
 })
}
function commit(){
 const v=active;if(!v||!v.bundle)return;
 try{
  if(!valid(v)||!same(v.pending,choice(v)))throw Error('The design changed. Close this preview and reopen the current job.');
  $('apply').disabled=true;
  const row=v.row,state=v.owner;
  if(v.dirty){
   // Use the canonical job edit and history logic on a private copy.
   // A layout approval must never rewrite field measurements or linked records.
   const staged=structuredClone({home52:state.home52,tanks:state.tanks,active:state.active,lastJobOrder62:state.lastJobOrder62});
   const revised=Job62.edit(staged,v.pending,'Concept layout approved',ctx.uid);
   if(!same(v.pending,layout(revised.project)))throw Error('The project could not retain the selected layout.');
   revised.answer=row.answer;revised.followup=row.followup||'';
   ctx.home.validate(staged.home52);
   const before={...row},order=state.lastJobOrder62;
   Object.assign(row,revised);state.lastJobOrder62=staged.lastJobOrder62;
   try{ctx.save()}catch(e){Object.assign(row,before);state.lastJobOrder62=order;throw e}
  }
  dismiss();ctx.home.openJob(row,0);ctx.go('AI Home');align()
 }catch(e){
  if(active){$('error').textContent=e.message;$('apply').disabled=false}
  else alert(e.message)
 }
}
function open(){
 const row=Job62.find(ctx.state());
 if(!row||active)return;
 if(ctx.home.busy()||ctx.tab()==='AI Home'&&ctx.home.edited()){
  alert('Finish the request or apply your Design inputs before changing the layout.');return
 }
 const base=layout(row.project),d=document.createElement('dialog');
 active={d,row,base,owner:ctx.state(),tab:ctx.tab(),stamp:stamp(row),dirty:false,preview:'assembly'};
 d.id='wf65-modal';d.setAttribute('aria-labelledby','wf65-heading');
 d.innerHTML='<header><div><small id="wf65-id"></small><h2 id="wf65-heading">Compare layouts</h2></div>'+button('close','Close ×')+'</header>'+
 '<div class="wf65-main"><div class="wf65-preview"><div role="group" aria-label="Preview views" class="wf65-tabs">'+
 [['assembly','3D model'],...reviewSheets].map(([k,t])=>'<button type="button" data-wf65-preview="'+k+'" aria-pressed="'+(k==='assembly')+'">'+t+'</button>').join('')+
 '</div><div id="wf65-stage"></div><p id="wf65-caption"></p></div>'+
 '<div class="wf65-fields"><small>Concept settings</small>'+
 '<label class="wf65-check"><input id="wf65-examples" type="checkbox"> Show illustrative components</label>'+
 '<label for="wf65-access">Access arrangement</label><select id="wf65-access"><option value="tower">Spiral stair tower</option><option value="wrap">Stair around shell</option><option value="none">Hide access</option></select>'+
 '<label for="wf65-site">Surroundings</label><select id="wf65-site"><option value="site">Grass and concrete apron</option><option value="studio">Studio background</option></select>'+
 '<p id="wf65-guide"></p><div class="wf65-diff"><p id="wf65-saved"></p><b id="wf65-change"></b></div>'+
 '<p id="wf65-scope"></p><p class="wf65-caution">Concept only. Check site conditions and clearances before engineering approval.</p></div></div>'+
 '<footer><div id="wf65-error" role="alert"></div><div>'+button('reset','Reset')+button('apply','Regenerate views','wf65-primary')+'</div></footer>';
 d.oncancel=e=>{e.preventDefault();leave()};
 document.body.appendChild(d);document.body.classList.add('wf65-lock');d.showModal();
 $('id').textContent=row.jobCode+'   /   '+row.project.tag+'   /   v'+row.designVersion;
 $('saved').textContent='Saved · '+label(base);
 $('close').onclick=leave;
 $('examples').onchange=refresh;
 $('site').onchange=$('access').onchange=refresh;
 $('apply').onclick=commit;
 d.querySelectorAll('[data-wf65-preview]').forEach(b=>b.onclick=()=>{if(active)selectTab(active,b.dataset.wf65Preview)});
 $('reset').onclick=()=>{
  $('access').value=base.access?base.accessType:'none';$('site').value=base.siteView?'site':'studio';
  $('examples').checked=base.illustrative;
  refresh()
 };
 $('reset').click()
}
function mount(busy=false){
 if(!ctx||!root.Job62)return;
 if(active)dismiss();
 root.Records65?.close();
 const state=ctx.state(),row=Job62.find(state),tab=ctx.tab();
 const sameDevice=previousState===state;
 const fresh=row&&sameDevice&&(!known.has(row.id)||known.get(row.id)<row.designVersion);
 previousState=state;
 if(!busy)known=new Map(Job62.jobs(state).map(j=>[j.id,j.designVersion]));
 if(tab==='Dashboard'&&row){
  const actions=document.querySelector('#job62Context .j62text > .j62actions');
  if(actions&&!actions.querySelector('#wf65-rebuild')){
   actions.insertAdjacentHTML('beforeend',button('rebuild','Compare layouts'));
   actions.querySelector('#wf65-rebuild').onclick=open
  }
  return
 }
 if(tab!=='AI Home')return;
 const main=document.querySelector('#home52 .h52-welcome #h52Question');
 if(main&&!$('hint')){
  const hint=main.closest('.h52-composer')?.nextElementSibling;
  if(hint?.matches('.h52-hint')){
   hint.id='wf65-hint';
   hint.textContent='Give the diameter and height for an automatic 3D concept and drawings. Review changes before rebuilding. External requests need your approval.'
  }
 }
 if(!row||!el('p59_project')||ctx.home.navPosition()?.id!==row.id)return;
 const side=document.querySelector('#p59_project [data-r61-panel="0"] .r61-grid > aside');
 if(!side||side.querySelector('#wf65-card'))return;
 const card=document.createElement('section');card.id='wf65-card';card.className='r61-card';
 card.innerHTML='<div class="wf65-head"><small>Concept review</small><span id="wf65-version"></span></div><h3 id="wf65-label"></h3><p id="wf65-suggestion"></p>'+
 button('open','Compare layouts & rebuild','wf65-primary')+
 '<div class="wf65-action">'+button('draw','View drawings')+button('edit','Design inputs')+'</div>'+
 '<p id="wf65-advice"></p>'+button('review','AI input review & approval →')+button('import','Import map data');
 side.prepend(card);
 const saved=layout(row.project);
 $('version').textContent='v'+row.designVersion;$('label').textContent=label(saved);
 $('suggestion').textContent=(saved.illustrative?'Illustrative only. ':'')+suggestion(saved);$('advice').textContent=guide(row.project);
 $('open').onclick=open;
 $('draw').onclick=()=>inputTab(1);
 $('edit').onclick=()=>inputTab(5);
 $('review').onclick=()=>el('rv-open')?.click();
 $('review').disabled=busy||!el('rv-open');$('open').disabled=busy;
 $('import').disabled=busy||!root.Records65;
 $('import').onclick=()=>{
  if(ctx.home.busy()||ctx.home.edited()){alert('Finish the request or apply your Design inputs before importing point data.');return}
  Records65.open(ctx,align)
 };
 if(fresh&&!busy&&ctx.home.navPosition()?.i===0)align()
}
root.Workflow65={init:c=>{ctx=c;known=new Map();previousState=null},mount,back:()=>{if(root.Records65?.back())return true;if(!active)return false;leave();return true},dirty:()=>!!active?.dirty||!!root.Records65?.dirty()}
})(globalThis);

