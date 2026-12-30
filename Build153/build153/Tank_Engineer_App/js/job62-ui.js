/* Tank Engineer Pro · R051 · unified job navigation */
window.Job62UI=function(ctx){
'use strict';
const el=id=>document.getElementById(id),E=TankProject59.esc,J=Job62;
const jump=(tab,label=tab)=>'<button type="button" data-jump-job="'+E(tab)+'">'+E(label)+'</button>';
const home=(n,label,main=false)=>'<button type="button" data-job-home="'+n+'" class="'+(main?'primary':'')+'">'+E(label)+'</button>';
const short=x=>String(x||'').slice(0,10);
const dimensions=p=>'Ø '+p.diameter+' × '+p.height+' m';
const who=r=>[r.jobCode,r.project.tag,r.project.product,dimensions(r.project)].join(' · ');
const fmt=n=>Number(n).toLocaleString('en-ZA',{maximumFractionDigits:3});
const view=(a)=>a==null||a===''?'Pending':E(a);
const shared=new Set(['AI & Search Setup','Device Protection','Project Security & Sync','Public Standards Centre','Licensed Standards','Knowledge Library','Private Knowledge Centre','API Topic Library','Historical Library','Release Readiness']);
const fleet=new Set(['Tank Farm Command','Executive Dashboard','Asset Register','Jobs & Files','3D Tank Farm Designer','Tank Farm Operations','Tank Creator']);
const deck=(rows,title)=>'<details class="j62fold"><summary>'+E(title)+'</summary><div class="j62scroll"><table><thead><tr>'+rows[0].map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+view(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
const changes=r=>[['Version','Date','Source','Input','Previous','Current'],...(r.designHistory||[]).slice().reverse().flatMap(h=>(h.changes?.length?h.changes:[['Initial design','','']]).map(c=>['v'+h.n,short(h.at),h.via,...c]))];
const mark=(r)=>E(r.jobCode)+' &nbsp; / &nbsp; V'+Number(r.designVersion);
function disclosure(r,b,s,state,tank){
 const assignment='<details class="j62fold"><summary>Assign this job to a client and site</summary><div class="j62line"><select aria-label="Client and site" id="job62Site">'+state.sites.map(a=>'<option value="'+E(a.id)+'" '+(a.id===tank.siteId?'selected':'')+'>'+E((state.clients.find(c=>c.id===a.clientId)?.name||'Unknown client')+' / '+a.name)+'</option>').join('')+'</select><button id="job62Assign">Assign job</button>'+jump('Asset Register','Manage sites')+'</div><p>Create clients and sites in Asset Register. A reassignment keeps all inspections with this job.</p></details>';
 const links=[['Inspections','Inspections','inspections'],['Photos','Photos','photos'],['Findings','Findings','findings'],['UT / Thickness','UT','ut'],['Repairs','Repairs','repairs'],['Floor / MFL','Floor','floor'],['Nozzles','Openings','nozzles'],['Drawings','Attached drawings','drawings']];
 const pending=[...b.missing,...b.flags].map(x=>'<li>'+E(x)+'</li>').join('');
 return '<details class="j62links" id="job62Details"><summary>Job details, records &amp; change history</summary><div class="j62body"><p>'+E(r.question)+'</p><b>Selected record</b> · '+E(s.inspections.map(i=>[i.date,i.type,i.status].filter(Boolean).join(' · ')).join(', ')||'None')+
 '<div class="j62actions">'+links.map(([k,l,name])=>jump(k,l+' ('+(s[name]?.length||0)+')')).join('')+jump('Reports','Find job records')+jump('Report & Handover Centre','Handover')+'</div>'+
 assignment+'<b>Design and review</b><div class="j62actions">'+home(0,'3D & animation')+home(1,'Drawing pack')+home(2,'Metalwork')+home(3,'Calculations')+home(4,'Standards & QA')+home(5,'Design inputs')+home(6,'Activity & AI')+jump('FreeCAD Engineering Centre','FreeCAD')+
 '<button type="button" data-job-pack>Design ZIP ↓</button><button type="button" class="primary" id="job62Combined">Job handover ZIP ↓</button></div><p>The handover adds the selected inspection, field record index and design history. Media files stay on this device.</p>'+
 (pending?'<details class="j62fold"><summary>Outstanding checks ('+(b.missing.length+b.flags.length)+')</summary><ul>'+pending+'</ul></details>':'')+
 (b.assumed.length?'<details class="j62fold"><summary>Illustrative model details ('+b.assumed.length+')</summary><ul>'+b.assumed.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul></details>':'')+
 deck(changes(r),'Design history · last 15 versions')+'<button type="button" class="small" id="job62Diff">Export change history CSV</button></div></details>'
}
function specific(tab,b){
 if(tab==='Drawings')return '<div class="j62extra"><b>Generated drawing set</b> · Preliminary · '+jump('Technical Drawings','Preview & print')+b.sheets.map((f,i)=>'<div class="j62line"><span>'+E(f.id+' · '+f.title)+'</span><button data-jsheet="'+i+'" data-kind="svg">SVG</button><button data-jsheet="'+i+'" data-kind="dxf">DXF</button></div>').join('')+'</div>';
 const pages={'Nozzles':['Connection schedule'],'Calculations':['Engineering calculations','Course screening','Temperature review'],'Floor / MFL':['Floor and roof pieces'],'Digital Model':['Shell plate register'],'UT / Thickness':['Course screening'],'Tank Data':['Material takeoff','Connection schedule'],'Inspection Planner':['Quality plan'],'Inspection Checklist':['Quality plan'],'Repairs':['Weld map'],'Visual Inspection':['Connection schedule'],'Governance':['Standards register']};
 if(!pages[tab])return '';
 return '<div class="j62extra">'+pages[tab].map(key=>deck(b.tables[key],'Design · '+key+' ('+(b.tables[key].length-1)+')')).join('')+
 ((tab==='Tank Data'||tab==='Nozzles')?'<div class="j62line"><span>Use design inputs to edit linked courses, roof and connections together. Field notes stay with this job.</span>'+home(5,'Edit design')+'</div>':'')+'</div>'
}
function bindEdits(state,tab,row,tank,inspection,bar){
 const open=()=>{if(J.find(state)!==row)return;ctx.home.openJob(row,5);ctx.go('AI Home')};
 const guide=node=>{node.readOnly=true;node.title='Edit in design inputs';node.onclick=open};
 const reroute=(node,title)=>{if(node){node.textContent=title;node.className='small';node.onclick=open}};
 for(const e of document.querySelectorAll('[data-tank-field],[data-entity^="tank:"]')){
  const k=e.dataset.tankField||e.dataset.entity.split(':')[1],field=J.standardFields[k];
  if(['annular','roofType','roofRiseM'].includes(k)){guide(e);continue}
  if(!field)continue;
  e.oninput=null;
  e.onchange=()=>{
   if(J.find(state)!==row||!e.isConnected)return;
   try{
    if(e.validity?.badInput)throw Error('Enter a number.');
    if(k==='tankNumber'&&!e.value.trim())throw Error('Enter a tank reference.');
    J.edit(state,{[field]:k==='specificGravity'&&e.value!==''?Number(e.value)*1000:e.value},tab,ctx.uid);
    ctx.save();e.value=tank[k]??'';
    // Keep keyboard focus and pending clicks. Refresh the job header and dependent values in place.
    const b=J.bundle(state);paint(state,tab,row,tank,inspection,bar,b);
    picker(state,row);
    for(const c of document.querySelectorAll('[data-course]')){
      const [key,id]=c.dataset.course.split(':'),v=state.shellCourses.find(x=>x.id===id);
      if(v&&key!=='notes')c.value=v[key]??''
    }
    ctx.notice(E(row.jobCode)+' · v'+row.designVersion+' saved. Home, model and drawings updated.')
   }catch(err){e.value=tank[k]??'';ctx.notice(E(err.message),'warn')}
  }
 }
 if(tab==='Asset Register'){
  for(const e of document.querySelectorAll('[data-entity^="client:"],[data-entity^="site:"]')){
    const reserved=e.dataset.entity.startsWith('client:')?state.clients.find(c=>c.id===state.active.clientId)?.homeGroup62:state.sites.find(a=>a.id===tank.siteId)?.homeGroup62;
    if(reserved){e.readOnly=true;e.title='Shared placeholder. Assign this job to its own client and site.';e.onclick=()=>{el('job62Details').open=true;el('job62Site').closest('details').open=true;el('job62Site').focus()}}
  }
 }
 if(tab==='Tank Data'){
  reroute(el('addCourse'),'Edit shell courses');
  document.querySelectorAll('[data-course]').forEach(c=>{if(!c.dataset.course.startsWith('notes:'))guide(c)});
  document.querySelectorAll('[data-del-course]').forEach(c=>reroute(c,'Edit'))
 }
 if(tab==='Nozzles'){
  if(el('addNozzle'))el('addNozzle').textContent='+ Field opening';
  const owned=new Set(state.nozzles.filter(x=>x.designSource62===row.id).map(x=>x.id));
  document.querySelectorAll('[data-nozzle]').forEach(c=>{
   const [k,id]=c.dataset.nozzle.split(':');
   if(owned.has(id)&&['tag','size','course','angleDeg','elevationM','service'].includes(k))guide(c)
  });
  document.querySelectorAll('[data-del-nozzle]').forEach(c=>{if(owned.has(c.dataset.delNozzle))reroute(c,'Edit')})
 }
}
function choose(s,id){
 if(J.select(s,id)){ctx.save();ctx.render();window.scrollTo(0,0)}
}
function picker(s,row){
 const box=el('job62Picker');if(!box)return;
 const latest=J.latest(s),name=document.querySelector('.context small');
 if(name)name.textContent=row?'ACTIVE JOB · '+row.jobCode:'ACTIVE TANK';
 if(row){
   el('miniClient').textContent=row.project.product+' · '+dimensions(row.project);
   el('miniSite').textContent=[s.clients.find(c=>c.id===s.active.clientId)?.name,s.sites.find(a=>a.id===s.active.siteId)?.name].filter(Boolean).join(' / ')
 }
 box.hidden=!latest;if(!latest){box.innerHTML='';return}
 const list=J.jobs(s).filter(r=>J.asset(s,r)).sort((a,b)=>b.jobOrder-a.jobOrder);
 const extra=s.tanks.filter(t=>!t.homeSessionId);
 const opt=(id,txt)=>'<option value="'+E(id)+'" '+(s.active.tankId===id?'selected':'')+'>'+E(txt)+'</option>';
 box.innerHTML='<label for="job62Switch">Switch job or asset</label><select id="job62Switch">'+(!s.active.tankId?'<option value="">Select a job</option>':'')+'<optgroup label="Home jobs">'+list.map(r=>opt(r.tankId,(r===latest?'Latest · ':'')+who(r))).join('')+'</optgroup>'+(extra.length?'<optgroup label="Other assets">'+extra.map(t=>opt(t.id,[t.tankNumber,t.service,s.sites.find(x=>x.id===t.siteId)?.name].filter(Boolean).join(' · '))).join('')+'</optgroup>':'')+'</select>';
 el('job62Switch').onchange=e=>choose(s,e.target.value)
}
function paint(state,tab,r,tank,inspection,bar,b){
 const latest=J.latest(state),dash=tab==='Dashboard';
 const switcher=latest&&latest!==r?'<div class="j62latest"><div><small>LATEST HOME JOB</small><b>'+E(who(latest))+'</b></div><button type="button" id="job62Latest">Switch to latest →</button></div>':'';
 bar.innerHTML=switcher;
 if(r){
  const p=b.p;
  const line=E(p.tag)+' · '+E(p.product)+' &nbsp; '+E(dimensions(p));
  const info='<small>'+(r===latest?'LATEST HOME JOB':'ACTIVE HOME JOB')+' &nbsp; / &nbsp; '+mark(r)+'</small>';
  const scope=tab==='Executive Dashboard'?'Job overview':shared.has(tab)?'Shared library or settings':fleet.has(tab)?'Fleet & device workspace':inspection?.designDraft?'Design review':'Active inspection';
  const visual=dash?'<button type="button" class="j62preview" data-jump-job="3D Workspace" aria-label="View the linked assembly"><canvas id="job62Thumb" width="560" height="330"></canvas><span>Open 3D ↗</span></button>':'';
  const title=dash?'<h2>'+line+'</h2><p>'+fmt(b.geometry.grossM3)+' m³ gross volume &nbsp; · &nbsp; '+b.sheets.length+' drawing sheets &nbsp; · &nbsp; Updated '+E(short(r.updatedAt))+'</p>'+
    '<p class="j62warning">Preliminary · '+b.missing.length+' inputs pending'+(b.flags.length?' · '+b.flags.length+' checks flagged':'')+(b.assumed.length?' · Includes illustrative components':'')+'</p>':'<b>'+line+'</b><span class="j62scope"> · '+scope+'</span>';
  const mass=b.materialSummary;
  const materials=dash&&mass?'<div class="m63-status"><b>'+(mass.complete?'Net plate mass · '+fmt(mass.totalKg)+' kg':mass.subtotalKg==null?'Plate mass pending':'Partial plate mass · '+fmt(mass.subtotalKg)+' kg')+'</b><button id="nav63Materials" type="button">'+(mass.complete?'Review inputs':'Review missing inputs')+' →</button></div>':'';
  const controls=dash?home(0,'Open Home job',true)+jump('Technical Drawings','Drawings')+home(5,'Design inputs')+jump('Reports')+'<button data-job-pack>Design ZIP ↓</button><button id="job62New">＋ New job</button>':home(0,'Open job')+home(5,'Edit inputs');
  bar.insertAdjacentHTML('beforeend','<section id="job62Context" data-job-id="'+E(r.id)+'" class="'+(dash?'j62dash':'j62compact')+'"><div class="j62header"><div class="j62text"><div>'+info+title+materials+'</div><div class="j62actions">'+controls+'</div></div>'+visual+'</div>'+disclosure(r,b,Job62Views.scope(state,tank,inspection),state,tank)+specific(tab,b)+'</section>');
  const valid=()=>bar.isConnected&&J.find(state)===r&&J.bundle(state)===b;
  const on=(q,fn)=>bar.querySelectorAll(q).forEach(n=>n.onclick=()=>{if(n.isConnected&&valid())fn(n.dataset)});
  on('[data-jump-job]',d=>ctx.go(d.jumpJob));on('[data-job-home]',d=>{ctx.home.openJob(r,+d.jobHome);ctx.go('AI Home')});
  on('[data-job-pack]',()=>ctx.home.exportJob(r));
  on('#job62Assign',()=>{
    const site=state.sites.find(x=>x.id===el('job62Site').value);
    if(!site||tank.siteId===site.id)return;
    if(!state.clients.some(c=>c.id===site.clientId))return ctx.notice('The selected client is missing.','danger');
    tank.siteId=site.id;
    J.select(state,tank.id,inspection?.id);ctx.save();ctx.render();ctx.notice(E(r.jobCode)+' assigned to '+E(site.name)+'.')
  });
  on('#job62Combined',()=>{
   const d=Job62Views.handover({state,tank,inspection,bundle:b,session:r});
   ctx.home.exportJob(r,[
    {name:'handover/selected-inspection.html',body:Job62Views.report(d)},
    {name:'handover/job-records.json',body:JSON.stringify(d,null,2)},
    {name:'handover/design-history.csv',body:Rev61.csv(changes(r))}
   ])
  });
  on('#job62Diff',()=>ctx.download(Rev61.csv(changes(r)),r.jobCode+'-change-history.csv','text/csv'));
  on('#nav63Materials',()=>{ctx.home.openJob(r,5);ctx.go('AI Home');requestAnimationFrame(()=>{const n=el('m63-next');if(n&&!n.disabled&&n.isConnected&&!n.hidden)n.click();else el('m63-preview')?.scrollIntoView({block:'center'})})});
  on('#job62New',()=>{ctx.home.openJob(null);ctx.go('AI Home')});
  on('[data-jsheet]',d=>{const f=b.sheets[+d.jsheet];ctx.download(f[d.kind],r.jobCode+'-v'+r.designVersion+'-'+f.id+'.'+d.kind,d.kind==='svg'?'image/svg+xml':'application/dxf')});
  if(dash)Model61.render(el('job62Thumb'),b.spec,{azimuth:125,elevation:23});
 }
 if(el('job62Latest'))el('job62Latest').onclick=()=>choose(state,latest.tankId)
}
function clear(){if(el('job62Bar'))el('job62Bar').innerHTML=''}
function mount(state,tab,tank,inspection){
 const bar=el('job62Bar');if(!bar||tab==='AI Home')return;
 const session=J.find(state);picker(state,session);
 if(tab==='Asset Register'&&J.latest(state)){
  const target=el('content')?.querySelector('.panel');
  if(target)target.insertAdjacentHTML('beforeend','<p class="muted">Client and site names are shared by every tank there. To move a single Home job, open its Job details above and choose Assign this job.</p>');
 }
 const broken=J.jobs(state).filter(r=>r.linkError);
 if(!J.latest(state)&&!broken.length)return;
 const bundle=J.bundle(state);
 paint(state,tab,session,tank,inspection,bar,bundle);
 if(broken.length&&(tab==='Dashboard'||tab==='Jobs & Files'))bar.insertAdjacentHTML('beforeend','<div class="studio-warning">'+broken.length+' saved design(s) could not be linked. Reopen them in Saved Work to review the inputs. '+E(broken[0].linkError)+'</div>');
 if(!session)return;
 if(bundle?.p?.trial119){
   const host=bar.querySelector('#job62Context')||bar;
   host.insertAdjacentHTML('beforeend',Live119.note(bundle.p)+Live119.guide(/Inspection|UT|Repairs/.test(tab)?4:/Fabrication|Weld/.test(tab)?2:3));
   for(const id of ['cvD','cvBasis','cvRho','cvH','lL','lRho','bMaterial','bAllow','bTemp'])el(id)?.classList.add('estimate119')
 }
 Job62Views.mount({...ctx,state,tab,tank,inspection,session,bundle,content:el('content')});
 bindEdits(state,tab,session,tank,inspection,bar)
}
return {clear,mount}
};
