/* Build 154 • Revision 067. Project-bound views and field record handover.
 * scope() supplies filtered arrays for legacy readers. Never persist this view
 * or use it as an export. Handover records are explicitly allow-listed below.
 */
(function(root){
'use strict';
const arr=x=>Array.isArray(x)?x:[];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const entered=x=>x!=null&&String(x).trim()!=='';
const known=x=>entered(x)&&Number.isFinite(Number(x));
const positive=x=>known(x)&&Number(x)>0;
const tidy=x=>entered(x)?String(x):'Not recorded';
const fmt=x=>Number.isFinite(x)?String(+x.toFixed(3)):'Pending';
const closed=new Set(['Returned to Service','Verified','Completed','NDE Verified','Closed']);
const onlyInspection=new Set(['findings','repairs','ut','floor','photos','drawings','checklist','scans','settlement','attachments','studioEvidence','aiQuestionReports','solutionReports','researchReports']);
function scope(state,tank,inspection){
  const out={...state};delete out.sources64;delete out.records65;
  const tid=tank?.id, iid=tid&&inspection?.tankId===tid?inspection.id:null;
  function belongs(r,key){
    if(!r||!tid||r.tankId&&r.tankId!==tid)return false;
    if(onlyInspection.has(key)||r.inspectionId)return !!iid&&r.inspectionId===iid;
    return r.tankId===tid;
  }
  for(const [k,v] of Object.entries(state)){
    if(Array.isArray(v))out[k]=v.filter(r=>belongs(r,k));
  }
  out.tanks=tid?[tank]:[];
  out.inspections=iid?[inspection]:[];
  out.sites=arr(state.sites).filter(s=>s.id&&s.id===tank?.siteId);
  out.clients=arr(state.clients).filter(c=>c.id&&c.id===out.sites[0]?.clientId);
  out.settings={...state.settings};
  if(!belongs(out.settings.whatIf24))delete out.settings.whatIf24;
  // An imported licensed source may contain private text. No body in local matches.
  const restricted=new Set(arr(state.licensedStandards).map(v=>v.id));
  for(const k of ['knowledge','sources'])out[k]=arr(out[k]).map(r=>restricted.has(r.id)?{id:r.id,title:r.title,type:'CODE',verified:false,content:'Reference only'}:r);
  for(const k of ['findings','ut','repairs','floor','settlement','photos','drawings','scans','attachments','checklist','shellCourses','nozzles','auditTrail24','actions24','inspectionPlans','costRecords24','riskAssessments24','studioEvidence','studioRevisions'])out[k]=arr(out[k]);
  return out;
}
function counts(s){
  const compared=s.ut.filter(x=>positive(x.current)&&positive(x.requiredMinimum));
  const checked=s.checklist.filter(x=>entered(x.status)&&x.status!=='Not Inspected');
  const evidence=[
    checked.length>0,
    s.findings.some(x=>entered(x.description)||entered(x.recommendation)),
    s.ut.some(x=>positive(x.current)),
    s.floor.some(x=>positive(x.utMin)||known(x.mflLossPct)&&Number(x.mflLossPct)>0),
    !!(s.photos.length||s.studioEvidence.length)
  ].filter(Boolean).length;
  const risk=s.riskAssessments24.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];
  const score=risk&&[risk.pof,risk.cof].every(x=>positive(x)&&+x<=5&&Number.isInteger(+x))?risk.pof*risk.cof:null;
  return {evidence,score,compared:compared.length,low:compared.filter(x=>+x.current<=+x.requiredMinimum).length,
    open:s.repairs.filter(x=>!closed.has(x.status)).length,checked:checked.length,
    actions:s.actions24.filter(x=>x.status!=='Closed').length};
}
function health(state,tank,inspection){
  const n=counts(scope(state,tank,inspection)).evidence;
  return n?n+'/5 evidence groups':null;
}
// Compact field definitions are shared by both downloads and local search.
// Photo, drawing and scan content stays in the browser. Export only the index.
const fields={
 findings:['Findings','Findings','id area item location description dimensions status recommendation photoRef'],
 ut:['UT readings','UT / Thickness','id course location elevationM nominal previous previousDate current currentDate requiredMinimum gridRef notes'],
 floor:['Floor and MFL','Floor / MFL','id zone side nominal mflLossPct utMin action notes'],
 settlement:['Settlement surveys','Settlement','id date points notes'],
 repairs:['Repairs','Repairs','id findingId component description priority status approvalStage nde reference outcome'],
 checklist:['Checklist','Inspection Checklist','id group item status notes findingId'],
 photos:['Photo index','Photos','id ref name caption createdAt location notes'],
 drawings:['Sketch index','Drawings','id title type date notes'],
 attachments:['Attachment index','Jobs & Files','id name type size addedAt'],
 scans:['Scan index','Auto Scan','id name date docType status'],
 studioEvidence:['Field evidence','Field Evidence','id method date location ut loss note'],
 shellCourses:['Shell courses','Tank Data','course heightM nominalMm material jointEfficiency notes'],
 nozzles:['Registered openings','Nozzles','tag type size service course angleDeg elevationM rating material condition repPad notes'],
 inspectionPlans:['Inspection plans','Inspection Planner','id type dueDate scope status priority effectiveness'],
 actions24:['Actions','Management Intelligence','id action owner dueDate status priority'],
 riskAssessments24:['Risk reviews','Integrity Management','id date pof cof inspectionEffectiveness notes'],
 workpacks24:['Repair workpacks','Repair Intelligence','id repairId scope status materials nde'],
 compliance24:['Compliance review','Governance','id subject status evidence'],
 studioRevisions:['Drawing revisions','Drawing Revisions','id label revision date notes'],
};
const labels={utMin:'UT minimum (mm)',current:'Current (mm)',previous:'Previous (mm)',nominal:'Nominal (mm)',requiredMinimum:'Entered minimum (mm)',mflLossPct:'MFL loss (%)',elevationM:'Elevation (m)',heightM:'Height (m)',nominalMm:'Nominal (mm)',points:'Points (mm)',angleDeg:'Angle (°)',ut:'UT (mm)',loss:'Loss (%)',id:'ID',nde:'NDE',pof:'PoF',cof:'CoF',size:'Size',tankNumber:'Tank',shellHeightM:'Shell height (m)',diameterM:'Diameter (m)',maxLiquidLevelM:'Max level (m)',grossM3:'Gross cylinder (m³)',shellM2:'Shell area (m²)',floorM2:'Floor area (m²)',liquidM3:'Liquid volume (m³)',pressureKPa:'Head (kPa)'};
const title=k=>labels[k]||k.replace(/([A-Z])/g,' $1').replace(/^./,x=>x.toUpperCase());
function select(row,list){
  const out={};
  for(const k of list.split(' ')){
    const v=row?.[k];
    if(k==='points'&&Array.isArray(v))out[k]=v.map(n=>known(n)?+n:null);
    else out[k]=['number','boolean','string'].includes(typeof v)&&entered(v)?v:null;
  }
  return out;
}
function handover({state,tank,inspection,bundle,session}){
  if(!tank?.id||!session?.id||session.tankId&&session.tankId!==tank.id||tank.homeSessionId&&tank.homeSessionId!==session.id)throw Error('Select a linked project first.');
  const s=scope(state,tank,inspection),records={};
  for(const [k,[,,keys]] of Object.entries(fields))records[k]=arr(s[k]).map(r=>select(r,keys));
  return {
    format:'Tank Engineer • Job handover',appRevision:'007',generatedAt:new Date().toISOString(),
    scope:'One linked tank and selected inspection. Media references only. Review required before use.',
    jobId:session.id,jobCode:session.jobCode||null,designVersion:session.designVersion||null,client:s.clients[0]?.name||null,site:s.sites[0]?.name||null,
    tank:select(tank,'id tankNumber service diameterM shellHeightM maxLiquidLevelM specificGravity material constructionCode roofType'),
    inspection:s.inspections.length?select(inspection,'id date type status designDraft inspector scope notes reportTitle revision preparedBy reviewedBy executiveSummary conclusion'):null,
    design:select(bundle?.geometry,'grossM3 shellM2 floorM2 liquidM3 pressureKPa'),
    review:{assumptions:arr(bundle?.assumed).filter(x=>typeof x==='string'),missing:arr(bundle?.missing).filter(x=>typeof x==='string'),flags:arr(bundle?.flags).filter(x=>typeof x==='string')},
    counts:counts(s),records
  };
}
const display=x=>Array.isArray(x)?x.map(tidy).join(', '):tidy(x);
function report(d){
  const detail=row=>'<dl>'+Object.entries(row).map(([k,v])=>'<div><dt>'+esc(title(k))+'</dt><dd>'+esc(display(v))+'</dd></div>').join('')+'</dl>';
  const recs=Object.entries(fields).map(([k,[h]])=>{
    const rows=d.records[k];
    if(!rows.length)return '';
    return '<section><h2>'+h+' · '+rows.length+'</h2>'+rows.map((r,i)=>'<article><b>'+esc(r.id||r.tag||h+' '+(i+1))+'</b>'+detail(Object.fromEntries(Object.entries(r).filter(([key,v])=>key!=='id'&&v!=null)))+'</article>').join('')+'</section>';
  }).join('');
  const warnings=Object.entries(d.review).map(([key,rows])=>'<h3>'+esc(title(key))+' · '+rows.length+'</h3>'+(rows.length?'<ul>'+rows.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'<p>None listed.</p>')).join('');
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(d.tank.tankNumber)+' • Job handover</title><style>body{font:15px/1.45 Arial,sans-serif;max-width:980px;margin:24px auto;color:#142f3c;padding:16px;overflow-wrap:anywhere}header{border-top:5px solid #11796d}h1,h2,h3{break-after:avoid;margin-bottom:.45em}h2{font-size:20px;border-bottom:1px solid #b7c8c6}article{break-inside:avoid;border:1px solid #dce4e6;border-radius:6px;padding:12px;margin:12px 0}dt,small{font-size:12px;color:#476974}dd{white-space:pre-wrap;margin:0}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}aside{background:#fff5df;padding:12px}p{margin:.5em 0}@media print{body{font-size:10pt;margin:0;padding:0}h2{font-size:14pt}article{padding:7px}}</style><header><p>TANK ENGINEER PRO  ·  REVISION 067  /  JOB HANDOVER</p><h1>'+esc(d.tank.tankNumber)+' · '+esc(d.tank.service||'Tank')+'</h1><p>'+esc(d.client||'Client pending')+' · '+esc(d.site||'Site pending')+'</p><small>'+esc(d.jobCode||d.jobId)+' · Design '+esc(d.designVersion||'pending')+' / '+esc(d.generatedAt)+'</small></header><aside>Preliminary record, subject to review. '+esc(d.scope)+' No fitness-for-service, code or construction approval.</aside><h2>Asset register</h2>'+detail(d.tank)+'<h2>Inspection and document control</h2>'+(d.inspection?detail(d.inspection):'<p>No inspection selected.</p>')+'<h2>Design snapshot</h2>'+detail(d.design)+warnings+'<h2>Recorded evidence</h2><p>'+d.counts.checked+' checklist entries inspected. '+d.counts.compared+' thickness readings have a recorded minimum. '+d.counts.low+' at or below that minimum. '+d.counts.open+' open repair records.</p>'+(recs||'<p>No linked records yet.</p>')+'<p>Attachments, private standards, credentials and other project histories are excluded. Keep this file private.</p></html>';
}
function mount(ctx){
  const {content,tab,tank,inspection,bundle,state,go,download}=ctx;
  if(!content||!tank?.id||!ctx.session?.id)return;
  const s=scope(state,tank,inspection),n=counts(s);
  const el=id=>content.querySelector('#'+id);
  const set=(node,txt)=>{if(node)node.textContent=txt};
  const note=(node,txt)=>{if(node){node.className='note';node.textContent=txt;}};
  const card=(name,val,why='')=>'<div class="card"><small>'+esc(name)+'</small><h2>'+esc(val)+'</h2><p>'+esc(why)+'</p></div>';
  const section=document.createElement('section');
  section.dataset.jobView62=tab;
  function install(html,before=true){
    content.querySelectorAll('[data-job-view62]').forEach(node=>node.remove());
    section.innerHTML=html;
    if(before)content.prepend(section);else content.append(section);
    section.querySelectorAll('[data-jump62]').forEach(btn=>btn.onclick=()=>go(btn.dataset.jump62));
  }
  function coverage(){return n.evidence?n.evidence+'/5':'Unassessed';}
  const titleText=[ctx.session.jobCode,tidy(tank.tankNumber)].filter(Boolean).join(' · '),iText=s.inspections.length?[inspection.date,inspection.type,inspection.status].filter(Boolean).join(' · '):'No inspection selected';
  if(tab==='Dashboard'){
    const cards=content.querySelector('.cards');
    const progress=cards?.querySelector('.hero .progress');
    if(progress)note(progress,n.evidence?'Evidence groups recorded '+n.evidence+' / 5':'No field evidence recorded');
    const target=cards?.querySelectorAll('.card');
    if(target?.length>=4&&target[0].classList.contains('hero')){
      set(target[2].querySelector('h2'),n.open);
      set(target[2].querySelector('p'),'Active inspection');
      set(target[3].querySelector('h2'),n.compared?n.low:'—');
      set(target[3].querySelector('p'),n.compared?n.compared+' readings compared':'No paired readings and minimums');
    }
    if(!positive(tank.specificGravity))content.querySelectorAll('.summaryStrip .pill').forEach(node=>{if(/^SG\s/.test(node.textContent))set(node,'SG pending');});
  }
  if(tab==='Inspections'&&s.inspections[0]?.designDraft){
    install('<div class="note">This is a design review for '+esc(titleText)+'. Use New inspection to keep the field visit and design review separate.</div>');
  }
  if(tab==='Repairs'){
    // Preserve recorded legacy statuses when they are absent from the current workflow.
    content.querySelectorAll('select[data-repair^="status:"]').forEach(control=>{
      const r=s.repairs.find(row=>row.id===control.dataset.repair.split(':')[1]);
      if(r?.status&&![...control.options].some(o=>o.value===r.status))control.add(new Option(r.status,r.status,true,true));
    });
  }
  if(tab==='Calculations'){
    const D=+tank.diameterM,H=+tank.shellHeightM,h=tank.maxLiquidLevelM,sg=tank.specificGravity;
    const valid=positive(D)&&positive(H)&&known(h)&&+h>=0&&+h<=H;
    const V=valid?Math.PI*D*D*h/4:null,M=valid&&positive(sg)?V*sg:null;
    const cards=content.querySelectorAll('.cards .card');
    set(cards[0]?.querySelector('h2'),V==null?'Pending':fmt(V)+' m³');
    set(cards[1]?.querySelector('h2'),M==null?'Pending':fmt(M)+' t');
    set(content.querySelector('.codeblock'),['Diameter '+tidy(tank.diameterM)+' m','Liquid level '+tidy(h)+' m','Specific gravity '+tidy(sg),'Cylinder volume = π × D² × liquid level / 4','Volume '+(V==null?'pending valid dimensions and level':fmt(V)+' m³'),'Approximate liquid mass '+(M==null?'pending level and SG':fmt(M)+' t')].join('\n'));
  }
  if(tab==='Integrity Management'&&el('addRisk24')&&n.score==null){
    const grid=content.querySelector('.riskGrid24');
    grid?.querySelectorAll('.active').forEach(node=>node.classList.remove('active'));
    set(grid?.parentElement.querySelector('h2'),'Risk unassessed');
  }
  if(tab==='Field & NDT'&&el('runDQ24')&&!s.ut.some(v=>positive(v.current))){
    note(el('runDQ24').closest('.panel')?.querySelector('.success'),'No measured UT readings to check yet.');
  }
  if(tab==='Tank Farm Command'){
    install('<div class="note">Fleet view includes every tank on this device. Use the project dashboard or Reports for '+esc(titleText)+' only. Opening another asset changes the working context.</div>');
  }
  if(tab==='Executive Dashboard'){
    const fees=s.costRecords24.filter(r=>known(r.actual)),total=fees.reduce((a,r)=>a+Number(r.actual),0);
    const due=s.inspectionPlans.filter(r=>r.dueDate&&r.status!=='Completed'&&r.dueDate<new Date().toISOString().slice(0,10));
    // The linked executive view replaces the read-only portfolio aggregate only.
    content.querySelectorAll(':scope > .platformHero24,:scope > .cards,:scope > .twoPane24').forEach(e=>e.remove());
    install('<div class="panel"><h3>Job overview · '+esc(titleText)+'</h3><p class="muted">'+esc(iText)+'</p><div class="cards">'+
      card('EVIDENCE GROUPS',coverage(),'Checklist, findings, UT, floor and photos or field evidence')+
      card('RECORDED RISK',n.score==null?'Unassessed':n.score+'/25','Entered probability × consequence')+
      card('OVERDUE PLANS',due.length,'Open inspection plans')+
      card('ACTUAL REPAIR COST',fees.length?'R '+total.toLocaleString():'Pending','Recorded amounts only')+'</div><p>'+n.open+' open repairs · '+n.actions+' open actions · '+s.findings.length+' findings</p><div class="toolbar"><button data-jump62="Inspection Planner">Inspection planner</button><button data-jump62="Repair Intelligence">Repair review</button><button data-jump62="Reports">Job handover</button><button data-jump62="Tank Farm Command">Whole fleet</button></div></div>');
  }
  if(!['Reports','Jobs & Files','Report & Handover Centre'].includes(tab))return;
  if(tab==='Jobs & Files'){
    const jobs=el('saveJobAs')?.closest('.panel');
    set(jobs?.querySelector('h3'),'Full workspace backups');
    set(jobs?.querySelector('p'),'The .tankjob file includes all clients, tanks and local data on this device. Opening a backup replaces the workspace. Use the job handover above for this inspection only.');
    set(el('saveJobAs'),'Save all data as…');set(el('saveJob'),'Save all data');set(el('openJob'),'Open backup…');
    set(el('attachmentList')?.closest('.panel')?.nextElementSibling?.querySelector('h3'),'Backups made from this job');
  }
  if(tab==='Reports'){
    content.querySelectorAll('.engineeringStamp').forEach(node=>{
      if(/^BUILD [0-9]+/.test(node.textContent))node.textContent=node.textContent.replace(/^BUILD [0-9]+/,'REVISION 067');
    });
    content.querySelectorAll('h3').forEach(node=>{if(/^Build [0-9]+ /.test(node.textContent))node.textContent=node.textContent.replace(/^Build [0-9]+ /,'');});
    const evidenceTile=el('integrityPdf24')?.closest('.reportTile13');
    set(evidenceTile?.querySelector('b'),'Integrity review · evidence groups');
    const knownRisk=n.score!==null?('Recorded risk '+n.score+'/25'):'Risk unassessed';
    set(el('integrityPdf24')?.closest('.panel')?.querySelector('.muted'),'Selected inspection and tank-level records. '+knownRisk+'. Counts show evidence coverage only.');
    set(el('exportJSON'),'Back up all device data');set(el('importJSON'),'Restore all device data');
    set(el('integrityPdf24')?.closest('.reportTile13')?.querySelector('.count13'),coverage());
    set(el('governancePdf24')?.closest('.reportTile13')?.querySelector('.count13'),s.auditTrail24.length);
  }
  if(tab==='Report & Handover Centre')set(el('rpJSON'),'Export tank history JSON');
  const index=[];
  for(const [k,[h,page,keys]] of Object.entries(fields))for(const row of arr(s[k])){
    const values=Object.values(select(row,keys)).filter(entered).join(' · ');
    if(values)index.push({title:h,page,values});
  }
  install('<div class="panel"><div class="sectionTitle"><div><h3>Job handover · '+esc(titleText)+'</h3><p class="muted">'+esc(iText)+'</p></div><span class="pill">Revision 067</span></div>'+
    '<div class="summaryStrip">'+[['Findings',s.findings.length],['UT points',s.ut.length],['Floor records',s.floor.length],['Repairs',s.repairs.length],['Photos',s.photos.length]].map(([k,v])=>'<span class="pill">'+v+' '+k+'</span>').join('')+'</div>'+
    '<p>Includes this tank’s register, selected inspection, review items and evidence index. Media files and other jobs are excluded. Keep downloads private.</p>'+
    '<div class="toolbar"><button class="primary" id="jobHTML62">Download job handover</button><button id="jobJSON62">Job records JSON</button><button data-jump62="Inspections">Select inspection</button></div>'+
    '<details style="margin-top:12px"><summary>Search job records ('+index.length+')</summary><label>Search names, IDs and recorded values<input id="jobSearch62" type="search" autocomplete="off" placeholder="Search this job"></label><div id="jobMatches62" aria-live="polite"></div></details></div>');
  const results=el('jobMatches62'),search=el('jobSearch62');
  function show(){
    const words=search.value.trim().toLowerCase().split(/\s+/);
    const rows=index.filter(r=>words.every(w=>(r.title+' '+r.values).toLowerCase().includes(w)));
    results.innerHTML='<p class="muted">'+(rows.length>30?'First 30 of ':'')+rows.length+' matches</p>'+rows.slice(0,30).map(r=>'<div class="jobCard"><button class="small" data-jump62="'+esc(r.page)+'">'+esc(r.title)+'</button> '+esc(r.values.slice(0,240))+'</div>').join('');
    results.querySelectorAll('button').forEach(btn=>btn.onclick=()=>go(btn.dataset.jump62));
  }
  search.oninput=show;show();
  function save(type){
    // Read active field values at click time. Discard stale controls after navigation.
    if(!content.contains(section)||state.active?.tankId&&state.active.tankId!==tank.id)return;
    const d=handover(ctx);
    const stem=[d.jobCode||'job',tidy(tank.tankNumber),d.inspection?.date||inspection?.id||'design','R051','handover'].join('_').replace(/[^a-z0-9_-]/gi,'_');
    if(type==='html')download(report(d),stem+'.html','text/html');
    else download(JSON.stringify(d,null,2),stem+'.json','application/json');
  }
  el('jobHTML62').onclick=()=>save('html');el('jobJSON62').onclick=()=>save('json');
}
root.Job62Views={mount,scope,health,handover,report};
})(typeof window==='undefined'?globalThis:window);
