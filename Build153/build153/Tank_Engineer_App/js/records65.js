/* Revision 066. Local inspection overlays. Never infer a measured location
 * from a course, zone, finding, illustration or staged example. */
(function(root){
'use strict';
const header='point_id,surface,metric,angle_deg,elevation_m,x_m,y_m,value,unit,date';
const units={ut:'mm',loss:'%',temp:'C',stress:'MPa',deviation:'mm'};
const maxPoints=50000,maxRows=10000,maxBytes=2000000;
const fail=message=>{throw Error(message)};
const text=(s,max=120)=>typeof s==='string'&&s.length<=max&&!!s.trim()&&!/[\x00-\x1f\x7f<>\u202a-\u202e\u2066-\u2069]/.test(s);
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const bounded=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
const number=x=>typeof x==='number'?x:typeof x==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x.trim())?Number(x):NaN;
const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const geometry=p=>({diameter:p.diameter,height:p.height,roofType:p.roofType||'Unknown',rise:p.roofType==='Cone roof'?p.rise:null});
const validGeometry=g=>exact(g,['diameter','height','roofType','rise'])&&bounded(g.diameter,.1,200)&&bounded(g.height,.1,100)&&['Unknown','Open','Cone roof','Flat roof'].includes(g.roofType)&&(g.roofType==='Cone roof'?bounded(g.rise,0,50)&&g.rise>0:g.rise===null);
const fits=(saved,now,surface)=>saved.diameter===now.diameter&&saved.height===now.height&&(surface!=='roof'||saved.roofType===now.roofType&&saved.rise===now.rise);
const items=s=>s?.records65?.items||[];
const linked=(s,jobId,tankId,inspectionId)=>text(jobId,160)&&text(tankId,160)&&text(inspectionId,160)
 &&s.home52?.sessions?.some(j=>j.project&&j.id===jobId&&j.tankId===tankId)
 &&s.tanks?.some(t=>t.id===tankId&&t.homeSessionId===jobId)
 &&s.inspections?.some(i=>i.id===inspectionId&&i.tankId===tankId);
const current=(s,j)=>j?.project&&j.tankId===s?.active?.tankId&&linked(s,j.id,j.tankId,s.active.inspectionId);
const matches=(s,j,b)=>b?.jobId===j.id&&b.tankId===j.tankId&&b.inspectionId===s.active.inspectionId;
function reason(p,g){
 if(!text(p.label,80))return 'Enter a point ID of up to 80 plain characters.';
 if(!day(p.date))return 'Enter a valid date in YYYY-MM-DD format.';
 if(!Object.hasOwn(units,p.metric))return 'Choose ut, loss, temp, stress or deviation.';
 if(!Number.isFinite(p.value)||Math.abs(p.value)>1e9)return 'Enter a finite decimal value within ±1,000,000,000.';
 if(p.metric==='ut'&&p.value<=0)return 'UT thickness must be positive.';
 if(p.metric==='loss'&&!bounded(p.value,0,100))return 'Loss must be 0–100%.';
 if(p.metric==='temp'&&p.value < -273.15)return 'Temperature cannot be below absolute zero.';
 if(p.metric==='stress'&&p.value<0)return 'Equivalent stress must be non-negative.';
 if(p.surface==='shell'){
  if(!bounded(p.a,0,360)||!bounded(p.b,0,g.height))return 'Use a shell angle of 0–360° and an elevation of 0–'+g.height+' m.'
 }else if(p.surface==='floor'||p.surface==='roof'){
  if(p.surface==='roof'&&!['Flat roof','Cone roof'].includes(g.roofType))return 'Enter the actual flat or cone roof in Design inputs before mapping roof points.';
  if(!Number.isFinite(p.a)||!Number.isFinite(p.b)||Math.hypot(p.a,p.b)>g.diameter/2+1e-9)return 'Enter X and Y in metres inside the '+g.diameter/2+' m radius.'
 }else return 'Choose shell, floor or roof.'
}
const key=p=>JSON.stringify([p.label,p.surface,p.metric,p.date]);
function parse(csv,project){
 const g=geometry(project);
 if(!validGeometry(g))fail('Check the tank dimensions and roof geometry first.');
 if(typeof csv!=='string'||csv.length>maxBytes)fail('Use a CSV of up to 2 MB.');
 const lines=csv.trim().split(/\r\n?|\n/);
 // No free text columns. Accept simple spreadsheet quotation, reject embedded
 // delimiters or line breaks rather than silently changing field positions.
 const cells=(line,i)=>line.split(',').map(c=>{
  const t=c.trim();if(!t.includes('"'))return t;
  if(!/^"[^"]*"$/.test(t))fail('Row '+i+' uses unsupported quotation. Use simple comma-separated fields.');
  return t.slice(1,-1).trim()
 });
 if(cells(lines.shift(),1).join(',')!==header)fail('Use the displayed header in order on the first line.');
 if(!lines.length||lines.length>maxRows)fail('Use 1–10,000 data rows per file.');
 const seen=new Set();
 return lines.map((line,i)=>{
  const err=m=>fail('Row '+(i+2)+' · '+m),r=cells(line,i+2);
  if(r.length!==10)err('Expected 10 columns. Use decimal points and leave unused fields empty.');
  const [label,surface,metric,angle,z,x,y,v,unit,date]=r,shell=surface==='shell';
  if(shell?(x||y):(angle||z))err(shell?'Leave X and Y blank for the shell.':'Leave angle and elevation blank for floor and roof.');
  const p={label,surface,metric,a:number(shell?angle:x),b:number(shell?z:y),value:number(v),date};
  const error=reason(p,g);if(error)err(error);
  if(unit!==units[metric]&&!(metric==='temp'&&unit==='°C'))err('Use '+units[metric]+' for '+metric+'.');
  if(seen.has(key(p)))err('Duplicate point, surface, metric and date.');seen.add(key(p));return p
 })
}
function validate(s){
 const db=s?.records65;if(db===undefined)return true;
 if(!exact(db,['version','items'])||db.version!==1||!Array.isArray(db.items)||db.items.length>500)fail('Invalid map store. Up to 500 batches can be saved on this device.');
 const ids=new Set(),seen=new Set();let count=0;
 for(const b of db.items){
  if(!exact(b,['id','jobId','tankId','inspectionId','source','geometry','points'])||!text(b.id,160)||ids.has(b.id)||!text(b.source)||!validGeometry(b.geometry)||!linked(s,b.jobId,b.tankId,b.inspectionId))fail('Invalid or unlinked map batch. Check its job, tank and inspection.');
  ids.add(b.id);
  if(!Array.isArray(b.points)||!b.points.length||b.points.length>maxRows||(count+=b.points.length)>maxPoints)fail('Use up to 10,000 points per file and 50,000 total map imports on this device.');
  for(const p of b.points){
   if(!exact(p,['label','surface','metric','a','b','value','date'])||typeof p.metric!=='string'||reason(p,b.geometry))fail('Invalid stored point in '+b.source+'.');
   const k=JSON.stringify([b.jobId,b.inspectionId,b.source,key(p)]);
   if(seen.has(k))fail('This reference already contains the same point, surface, metric and date. Check the saved batch.');
   seen.add(k)
  }
 }
 return true
}
function detach(s,jobId){
 if(Array.isArray(s?.records65?.items))s.records65.items=s.records65.items.filter(b=>b.jobId!==jobId)
}
function from(s,j){
 if(!current(s,j))return [];
 const g=geometry(j.project);if(!validGeometry(g))return [];
 const R=g.diameter/2,records=[],inspection=s.active.inspectionId;
 function add(p,source){
  if(!text(source,180)||reason(p,g))return;
  const {surface,metric,a,b,label,value,date}=p;
  const az=(a%360)*Math.PI/180,shell=surface==='shell';
  const x=shell?R*Math.sin(az):a,y=shell?R*Math.cos(az):b;
  const z=shell?b:surface==='floor'?0:g.height+(g.rise||0)*Math.max(0,1-Math.hypot(x,y)/R);
  records.push({surface,metric,x,y,z,value,label,date,source})
 }
 const linkedBatch=b=>b&&b.tankId===j.tankId&&b.inspectionId===inspection&&Array.isArray(b.rows);
 const maps=(Array.isArray(s.pro33?.maps)?s.pro33.maps:[]).filter(linkedBatch);
 const accepted=new Set(maps.map(b=>b.ref).filter(Boolean));
 for(const b of Array.isArray(s.advanced27?.imports)?s.advanced27.imports:[]){
  if(!linkedBatch(b)||accepted.has(b.id)||!['UT','MFL'].includes(b.kind)||!text(b.id))continue;
  for(const r of b.rows){
   if(!r||r.kind!==b.kind||/^EXAMPLE$/i.test(r.zone)||/demonstration only/i.test(r.notes))continue;
   add({label:r.pointId,surface:'floor',metric:b.kind==='UT'?'ut':'loss',a:r.xM,b:r.yM,value:r.value,date:r.date},'Staged '+b.kind+' · '+b.id)
  }
 }
 for(const b of maps){
  if(!text(b.ref))continue;
  for(const r of b.rows)if(r&&['shell','floor'].includes(r.surface))
   add({label:r.tag,surface:r.surface,metric:'ut',a:r.a,b:r.b,value:r.thickness,date:r.date},'Digital twin · '+b.ref)
 }
 for(const r of Array.isArray(s.ut)?s.ut:[]){
  if(!r||r.inspectionId!==inspection||r.tankId&&r.tankId!==j.tankId||/document intelligence/i.test(r.notes))continue;
  const where=String(r.location||'').trim().match(/^(?:azimuth\s*)?(\d+(?:\.\d+)?)\s*(?:°|deg(?:rees?)?)$/i);
  if(!where)continue;
  add({label:r.gridRef||r.id,surface:'shell',metric:'ut',a:number(where[1]),b:number(r.elevationM),value:number(r.current),date:r.currentDate},'UT register')
 }
 let valid=false;try{valid=validate(s)}catch{/* Quarantine invalid imports. */}
 if(valid)for(const b of items(s))if(matches(s,j,b))for(const p of b.points)if(fits(b.geometry,g,p.surface))add(p,'CSV · '+b.source);
 return records.reverse().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,maxPoints)
}

// All edits stay local until the reviewed batch is explicitly saved.
let view;
const $=id=>document.getElementById('rec65-'+id);
const dirty=()=>!!view&&!!($('text').value.trim()||$('ref').value.trim()||view.reading);
function close(){
 if(!view)return;view.d.close();view.d.remove();view=null;document.body.classList.remove('wf65-lock')
}
function back(){
 if(!view)return false;
 if(!dirty()||confirm('Discard the unsaved map import?'))close();
 return true
}
function open(ctx,align){
 if(view)return;
 const s=ctx.state(),j=Job62.find(s);
 if(!current(s,j)){alert('Select this job and one of its inspections to import points.');return}
 const inspection=s.active.inspectionId,record=s.inspections.find(i=>i.id===inspection);
 const v=view={d:document.createElement('dialog'),ticket:0,reading:false};
 const d=v.d,g=geometry(j.project),version=j.designVersion;
 d.id='rec65';d.setAttribute('aria-labelledby','rec65-heading');
 d.innerHTML='<header><div><h2 id="rec65-heading">Import map data</h2><small id="rec65-job"></small></div><button id="rec65-close" type="button">Close ×</button></header>'+
 '<div class="rec65-body"><p>Use measured or externally calculated values with a known location. This import checks the format and tank bounds. Verify the datum, units and source independently.</p>'+
 '<div id="rec65-list"></div>'+
 '<label for="rec65-ref">Survey, instrument or analysis reference</label><input id="rec65-ref" maxlength="120" autocomplete="off" placeholder="Source and revision">'+
 '<label for="rec65-file">Local CSV file or paste below</label><input id="rec65-file" type="file" accept=".csv,.txt,text/csv,text/plain">'+
 '<details open><summary>CSV format · up to 10,000 points per file</summary>'+
 '<code>'+header+'</code><button type="button" id="rec65-header">Insert header</button>'+
 '<p><b>shell</b> uses angle clockwise from north (0–360°) and elevation above floor (m). <b>floor</b> and <b>roof</b> use X east and Y north from centre (m). Leave unused columns blank. Roof points require a recorded roof profile.</p>'+
 '<p>Use <b>ut</b> (mm), <b>loss</b> (%), <b>temp</b> (C), <b>stress</b> (equivalent, MPa) or <b>deviation</b> (signed mm). Dates use YYYY-MM-DD. Use decimal points.</p></details>'+
 '<textarea id="rec65-text" rows="4" spellcheck="false" aria-label="CSV readings" placeholder="'+header+'"></textarea>'+
 '<p id="rec65-preview" role="status"></p><p class="rec65-hint">Local to this job and inspection. No AI upload. Keep your original source files.</p></div>'+
 '<footer><div role="alert" id="rec65-error"></div><div><button type="button" id="rec65-validate">Check data</button><button type="button" id="rec65-save" disabled>Save & view map</button></div></footer>';
 document.body.appendChild(d);document.body.classList.add('wf65-lock');d.showModal();
 $('job').textContent=[j.jobCode,j.project.tag,record.type,record.date,inspection].filter(Boolean).join(' · ');
 d.oncancel=e=>{e.preventDefault();back()};$('close').onclick=back;
 const run=fn=>{try{$('error').textContent='';fn()}catch(e){if(view===v)$('error').textContent=e.message;else alert(e.message)}};
 const check=()=>{
  if(view!==v||ctx.state()!==s||Job62.find(s)!==j||!current(s,j)||s.active.inspectionId!==inspection||j.designVersion!==version||ctx.home.busy()||ctx.home.edited()||ctx.tab()!=='AI Home'||JSON.stringify(geometry(j.project))!==JSON.stringify(g))fail('The job or inspection changed. Close this panel and reopen the saved job.')
 };
 const reset=()=>{v.batch=null;$('error').textContent='';$('save').disabled=true;$('preview').textContent=''};
 const write=(next,show)=>{
  check();validate({...s,records65:next});
  const before=s.records65;s.records65=next;
  try{ctx.save()}catch(e){
   if(before===undefined)delete s.records65;else s.records65=before;
   fail('Could not save the point data. Check available local storage. '+e.message)
  }
  close();ctx.home.openJob(j,0);ctx.go('AI Home');align?.();
  if(show)document.querySelector('#p59_model [data-thermal65]')?.click()
 };
 for(const b of items(s).filter(x=>matches(s,j,x))){
  const r=document.createElement('div'),msg=document.createElement('span'),remove=document.createElement('button');
  const hidden=b.points.filter(p=>!fits(b.geometry,g,p.surface)).length;
  msg.textContent=b.source+' · '+b.points.length+' points'+(hidden?' · '+hidden+' hidden after geometry change':'');
  remove.type='button';remove.textContent='Delete';remove.dataset.rec65Delete=b.id;
  remove.onclick=()=>run(()=>{
   check();
   if(confirm('Delete the local map batch “'+b.source+'”?'+(dirty()?' Unsaved imports will be discarded.':'')))write({version:1,items:items(s).filter(x=>x!==b)},false)
  });
  r.append(msg,remove);$('list').appendChild(r)
 }
 $('header').onclick=()=>{
  if(!$('text').value.trimStart().startsWith(header)){$('text').value=header+'\n'+$('text').value;reset()}
  $('text').focus()
 };
 $('text').oninput=$('ref').oninput=reset;
 $('file').onchange=async()=>{
  reset();const file=$('file').files[0];if(!file)return;
  if(file.size>maxBytes){$('error').textContent='Use a CSV file up to 2 MB.';return}
  if($('text').value.trim()&&$('text').value.trim()!==header&&!confirm('Replace the pasted rows with this file?')){$('file').value='';return}
  const ticket=++v.ticket;v.reading=true;
  $('text').value='';$('text').disabled=$('validate').disabled=$('header').disabled=true;
  try{
   const csv=await file.text();
   if(view===v&&ticket===v.ticket)$('text').value=csv
  }catch(e){if(view===v&&ticket===v.ticket)$('error').textContent='Cannot read file. '+e.message}
  finally{if(view===v&&ticket===v.ticket){v.reading=false;$('text').disabled=$('validate').disabled=$('header').disabled=false;$('file').value=''}}
 };
 $('validate').onclick=()=>run(()=>{
  reset();check();
  const source=$('ref').value.trim();
  if(!text(source))fail('Enter a plain source reference of up to 120 characters.');
  const points=parse($('text').value,j.project);
  const b={id:ctx.uid('MAP65'),jobId:j.id,tankId:j.tankId,inspectionId:inspection,geometry:g,source,points};
  validate({...s,records65:{version:1,items:[...items(s),b]}});
  const groups=new Map();
  for(const p of points){
   const name=p.surface+' '+p.metric,entry=groups.get(name)||{n:0,min:Infinity,max:-Infinity,unit:units[p.metric]};
   entry.n++;entry.min=Math.min(entry.min,p.value);entry.max=Math.max(entry.max,p.value);groups.set(name,entry)
  }
  const dates=points.map(p=>p.date).sort();
  $('preview').textContent=points.length+' valid rows · '+dates[0]+(dates.at(-1)!==dates[0]?' to '+dates.at(-1):'')+'\n'+
   Array.from(groups,([name,b])=>name+' × '+b.n+' · '+b.min+(b.min===b.max?'':' to '+b.max)+' '+b.unit).join('\n');
  v.batch=b;v.csv=$('text').value;$('save').disabled=false;
  $('preview').scrollIntoView({block:'nearest'})
 });
 $('save').onclick=()=>run(()=>{
  if(!v.batch||v.csv!==$('text').value||v.batch.source!==$('ref').value.trim()){reset();fail('Check the edited data first.')}
  write({version:1,items:[...items(s),v.batch]},true)
 })
}
root.Records65={header,parse,from,validate,detach,open,dirty,back,close}
})(globalThis);

