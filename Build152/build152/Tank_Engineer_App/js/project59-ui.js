/* Command Centre / coordinated review workbench */
window.TankProject59UI=function(ctx){
'use strict';
const E=TankProject59.esc,R=Rev61,$=id=>document.getElementById(id);
const fmt=x=>x==null?'Pending':x.toLocaleString('en-ZA',{maximumFractionDigits:3}).replace(/,/g,'.');
const tabs=['3D assembly','Drawings','Metalwork','Engineering','Standards & QA','Design inputs','Activity & AI'];
const actions=(...items)=>'<div class="r61-actions">'+items.join('')+'</div>';
const button=(id,l,primary='')=>'<button type="button" id="'+id+'" class="'+(primary?'h52-primary':'')+'">'+E(l)+'</button>';
const block=(title,html)=>'<section class="r61-card"><h3>'+E(title)+'</h3>'+html+'</section>';
const list=items=>'<ul>'+items.map(i=>'<li>'+E(i)+'</li>').join('')+'</ul>';
const table=rows=>'<div class="r61-table"><table><thead><tr>'+rows[0].map(v=>'<th>'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(v=>(typeof v==='number'?'<td class="m63-number">':'<td>')+E(v??'Pending')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length===1?'<p>Enter the required geometry in Design inputs to populate this schedule.</p>':'')+'</div>';
const heading=b=>E(b.p.product==='Unconfirmed'?b.p.tag:b.p.product+' storage tank');
const warning='Concept only · Independent engineering review required before fabrication.';
const notice=b=>b.assumed.length?'Illustrative geometry includes '+b.assumed.join(', ')+'.':'Only the recorded tank envelope and entered geometry are shown. Connection details, welds and layouts are schematic.';
const limits='No cutting or weld allowances, overlap, openings, scrap, supports, hardware, piping loads or reinforcement sizing. Mass estimates cover entered plate data only. Dimensions are nominal.';
const membrane='Static liquid membrane screening only. t (mm) = p (kPa) × D (m) ÷ (2 × stress (MPa) × joint factor) + allowance (mm). Uses head at each entered course base. This excludes code minima, design point offsets, test conditions, temperature derating, wind, seismic, buckling and foundation checks.';
let dirty=false,activeTab=0,projectId='',cleanup=null,cache=null,cacheKey='',page=0;
function clear(){if(cleanup)cleanup();cleanup=null}
function generated(raw){let key=JSON.stringify(raw);if(key!==cacheKey||!cache){cache=R.build(raw);cacheKey=key}return cache}
function preview(s,o={labels:true}){
 const c=document.createElement('canvas');c.width=1440;c.height=960;Model61.render(c,s,o);return c.toDataURL('image/png')
}
function drawings(b,size='A3'){
 const paper={A0:[1189,841],A1:[841,594],A2:[594,420],A3:[420,297],A4:[297,210]};
 if(!Object.hasOwn(paper,size))size='A3';
 const [w,h]=paper[size],scaled=size!=='A3';
 return '<!doctype html><html><head><meta charset="utf-8"><title>Tank Engineer Pro · R065 · '+size+'</title><style>@page{size:'+w+'mm '+h+'mm;margin:0}body{margin:0}article{width:100%;aspect-ratio:420/297;break-after:page}article:last-child{break-after:auto}svg{display:block;width:100%;height:100%}@media print{article{width:'+w+'mm;height:'+(h-.5)+'mm}}</style></head><body>'+b.sheets.map(h=>'<article>'+(scaled?h.svg.replace('UNITS  /  A3 PRIMARY VIEW','SCALED PRINT  /  '+size).replace(/mm   •   1 : [\d.]+/g,'mm   •   DO NOT SCALE'):h.svg)+'</article>').join('')+'</body></html>'}
function report(b,img){
 const {p,spec:s}=b;
 return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+heading(b)+' · R065</title><style>body{font:14px/1.5 system-ui;color:#183342;max-width:1140px;margin:auto;padding:3vw}h1{font-size:32px}small{color:#007866;font-weight:700}h3{border-top:2px solid #195664;padding-top:12px;break-after:avoid}img{max-width:100%;width:800px}table{border-collapse:collapse;width:100%}td,th{font-size:12px;padding:6px;text-align:left;border:1px solid #bacacd;overflow-wrap:anywhere}th{background:#edf4f5}td.m63-number{white-space:nowrap;font-variant-numeric:tabular-nums}tr{break-inside:avoid}svg{max-width:100%;height:auto}article{break-before:page} @page{size:A3 landscape;margin:12mm}@media print{body{padding:0;max-width:none}img{width:48%}article svg{width:390mm;height:270mm}}</style></head><body><small>TANK ENGINEER PRO &nbsp; / &nbsp; MECHANICAL &nbsp; / &nbsp; REVISION 065</small><h1>'+heading(b)+' · Ø '+s.D+' × '+s.H+' m</h1><strong>'+warning+'</strong><p>'+E(p.tag)+' · '+E(notice(b))+'</p>'+Live119.web(b.p)+'<img alt="Study model" src="'+img+'"><p>'+limits+'</p>'+block('Geometry review',list(b.flags.length?b.flags:['No nominal conflicts detected by the limited geometry screen. Check all clearances independently.']))+block('Open inputs',list(b.missing))+guide118(3)+guide118(4)+block('Engineering basis','<p>'+membrane+'</p><p>Flow animation illustrates a volume balance. Thermal review compares entered temperatures. No CFD, heat-transfer simulation or automated licensed clause verification.</p>')+Object.entries(b.tables).map(([k,v])=>block(k,guide118(/material|weld|pipe/i.test(k)?2:/course|calculation/i.test(k)?3:1)+table(v))).join('')+b.sheets.map(h=>'<article>'+h.svg+'</article>').join('')+'</body></html>'
}
const csvName=t=>t.toLowerCase().replaceAll(' ','-')+'.csv';
function files(b){
 const img=preview(b.spec),items=[],add=(name,body)=>items.push({name,body});
 add('START-HERE.txt','TANK ENGINEER PRO  /  REVISION 065\n'+warning+'\n'+notice(b)+'\n'+limits+'\n\nOpen assembly.html locally for an interactive view. Open A3-sheets.html and use landscape A3, 100% scale, zero margins. Verify the printed scale. DXF geometry is in mm. OBJ is in metres. Use Open CAD transfer in Tank Engineer desktop to load FreeCAD-transfer.json and create native files. Alternatively run Tank-R065.FCMacro in FreeCAD. Inspect the regenerated model before use. No source files, private excerpts or AI conversation are included.\n');
 if(window.Transfer66) add('FreeCAD-transfer.json',Transfer66.encode(b));
 add('assembly.html',Model61.viewer(b.spec));add('Tank-R065.FCMacro',Cad61.macro(b.spec));add('assembly.obj',Model61.obj(b.spec));
 add('A3-sheets.html',drawings(b));add('engineering-report.html',report(b,img));
 for(const f of b.sheets){add('drawings/'+f.id+'.svg',f.svg);add('drawings/'+f.id+'.dxf',f.dxf)}
 for(const [name,rows] of Object.entries(b.tables))add('schedules/'+csvName(name),R.csv(rows));
 const {sourceNotes,...inputs}=b.p;
 add('design-basis.json',JSON.stringify({revision:'051',inputs,displayGeometry:b.spec,calculated:b.geometry,plateMass:b.materialSummary,piping:b.piping,illustrative:b.assumed,openInputs:b.missing,flags:b.flags,warning},null,2));return items
}

// The material preview uses the same calculation path as the export, without rebuilding CAD.
const matFields={density:'Metal density',count:'Course count',thickness:'Shell thickness',bottom:'Floor thickness',annular:'Annular width',annularThickness:'Annular thickness',roofType:'Roof geometry',rise:'Roof rise',roof:'Roof thickness'};
function needed(p){
 const keys=['density','count','thickness','bottom','annular'];
 if(p.annular>0)keys.push('annularThickness');
 if(p.roofType==='Unknown')keys.push('roofType');
 else if(p.roofType!=='Open'){if(p.roofType==='Cone roof')keys.push('rise');keys.push('roof')}
 return keys.filter(k=>p[k]==null||p[k]===''||p[k]==='Unknown')
}
function focusInput(key){
 const el=$('r61_'+key);
 if(!el)return false;
 el.focus({preventScroll:true});el.scrollIntoView({block:'center'});return true
}
const massText=kg=>kg==null?'Pending':fmt(kg)+' kg';
function massSummary(b){
 const m=b.materialSummary,p=b.p,keys=needed(p);
 const rows=[['Shell',m.shellKg],['Floor field',m.bottomKg],['Annular ring',m.annularKg,p.annular===0],['Roof',m.roofKg,p.roofType==='Open']];
 const pendingPipe=p.nozzles&&b.piping?.some(v=>!v.isManway&&v.massKgPerM==null);
 const pipe=p.nozzles&&b.piping?.length?'<h4>Connections</h4>'+b.piping.map(v=>'<div><span>'+E(v.tag)+(v.boreMm!=null?' · '+fmt(v.boreMm)+' mm bore':'')+'</span><b>'+(v.isManway?'Manway':v.massKgPerM==null?'Pending':fmt(v.massKgPerM)+' kg/m')+'</b></div>').join(''):'';
 return '<div class="m63-total"><small>'+(m.complete?'NET PLATE MASS':'KNOWN PLATES · SUBTOTAL')+'</small><strong>'+massText(m.complete?m.totalKg:m.subtotalKg)+'</strong></div>'+
 '<div class="m63-lines">'+rows.map(([name,v,na])=>'<div><span>'+name+'</span><b>'+(na?'Excluded':massText(v))+'</b></div>').join('')+'</div>'+
 (keys.length?'<h4>Needed for plate mass</h4><div class="m63-chips">'+keys.map(key=>'<button type="button" data-m63-focus="'+key+'">'+matFields[key]+' ↗</button>').join('')+'</div>':'<p>Plate inputs recorded. Verify material certificates and allowances separately.</p>')+
 '<h4>From the dimensions</h4><div class="m63-lines"><div><span>Shell area</span><b>'+fmt(b.geometry.shellM2)+' m²</b></div><div><span>Floor area</span><b>'+fmt(b.geometry.floorM2)+' m²</b></div>'+pipe+'</div>'+
 (pendingPipe?'<p>For pipe mass per metre, enter the pipe grade, density and wall for each tubular connection.</p>':'')+
 '<p>Plate mass uses nominal area × thickness × density. Excludes openings, overlaps, waste, welds, pipes and fittings. Illustrative parts never fill blank inputs.</p>'
}
function overview(b){
 const m=b.materialSummary,keys=needed(b.p);
 return '<div class="m63-overview"><div><small>'+(m.complete?'NET PLATE MASS':'KNOWN PLATES · SUBTOTAL')+'</small><strong>'+massText(m.complete?m.totalKg:m.subtotalKg)+'</strong></div><p>'+
 (keys.length?'For the plate total, enter '+keys.map(k=>matFields[k].toLowerCase()).join(', ')+'.':'Plate mass covers the entered shell, floor and applicable annular and roof plates. Review net quantities before ordering.')+
 '</p><button type="button" data-r61-tab="5" data-m63-start="'+(keys[0]||'material')+'">Edit materials →</button></div>'
}
function guide118(i){
 const topics=['Shell §5.6 · openings §5.7 · access §5.8.10 · roof §5.10','Seams §5.1 · bottom §5.4 · annulus §5.5 · nozzle weld spacing §5.7.3','Plates §4.2 · necks §4.5 · welds §§5.1 and 9','Loads §5.2 · shell §5.6 · wind §§5.9, 5.11 · seismic Annex E · anchors §5.12','Scope §1 · fabrication §6 · erection §7 · examination §8 · welding §9','Materials §4 · design §5 · data sheet Annex L','Design basis §§1, 4 and 5'];
 return '<p style="font-size:13px;line-height:1.5;color:#185b54"><b>Reference guide · API 650, 14th</b> · '+topics[i]+(i>=3?'<br>API 653, 5th A4 · §4 suitability and §6 inspection. API 2000, 7th · §3.3.2 normal and §3.3.3 emergency venting.':'')+'<br>Use API Library to check scope and edition. Topic references do not establish compliance.</p>'
}
const inputs=b=>{
 const p=b.p,fields=new Map([...TankProject59.fields,...R.extra]),field=k=>{
 if(k==='roofType')return '<label>Roof geometry<select name="roofType" id="r61_roofType">'+['Unknown','Cone roof','Flat roof','Open'].map(v=>'<option'+(p[k]===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const str=['tag','product','thickness','material','code','site','wps','heat','tempRef','basis','clause','review','pipeMaterial','filterSpec','weldMethod'].includes(k);
 const size=k==='thickness'?700:R.extra.some(([key])=>key===k)?400:160;
 return '<label>'+E(fields.get(k))+'<input name="'+k+'" id="r61_'+k+'" type="'+(str?'text':'number')+'" '+(str?'maxlength="'+size+'"':'step="any"')+' value="'+E(p[k]??'')+'"></label>'
 };
 const estimate=k=>{
 const reason=p.trial119?.[k];
 const hold={wps:'Qualified WPS and PQR required',heat:'Confirm PWHT with the welding engineer',site:'Supply location, wind, seismic and foundation basis',review:'Independent reviewer and date required',tempRef:'Supply verified grade and temperature reference',materialTempLimit:'Obtain grade-specific temperature limit'}[k];
 return '<div class="field119">'+field(k).replace('Approved material grade','Plate grade · verify').replace('Verified operating','Operating').replace('Verified design','Design').replace('Confirmed equal-height','Equal-height').replace('Confirmed plates','Plates')+'<small id="why119-'+k+'">'+E(reason||(!p[k]&&hold)||'')+'</small>'+Live119.link(k)+'</div>'
 };
 const group=(id,name,a,guide='',after='')=>'<section class="r61-card" id="m63-'+id+'"><h3>'+E(name)+'</h3>'+(guide?'<p>'+guide+'</p>':'')+'<div class="r61-form">'+a.map(estimate).join('')+'</div>'+after+'</section>';
 const shortcuts=[['diameter','Tank'],['material','Plates'],['pipeMaterial','Pipework'],['liquidDensity','Fluid'],['weldMethod','Welding'],['code','References']];
 const connections='<h4>Shell connections</h4>'+Live119.links('nozzles spacing')+'<p>Add up to 12 connections. Measure elevation to the centreline and angle clockwise from north. The first row drives the detail sheet. OD is the outside diameter.</p>'+
 '<div id="m63-rows"></div>'+actions(button('m63-add','＋ Add connection'))+
 '<label class="m63-csv">Paste or edit rows · tag, elevation (m), angle (°), OD (mm), wall (mm), duty<textarea id="r61_nozzles" rows="3" maxlength="7000" name="nozzles" placeholder="Tag,elevation,angle,OD,wall,duty">'+E(p.nozzles)+'</textarea></label>'+
 '<p>Row edits and pasted data stay in sync. Wall and duty may be blank. Enter OD, wall, pipe grade and pipe density for kg/m. Manways show section geometry only. Verify reinforcement, flange data and piping loads independently.</p>';
 return '<form id="r61-edit">'+(!p.trial119?'<button type="button" id="seed119">Estimate missing design inputs</button>':'')+
 '<div class="m63-start"><p>Red fields are estimates. Change a value to override it. The model and drawing update as you type. Apply to save and refresh exports. Verify material grades, thicknesses, welding procedures or filter sizes.</p>'+button('m63-next','Next missing input →')+'</div>'+
 '<div class="m63-links">'+shortcuts.map(([key,label])=>'<button type="button" data-m63-focus="'+key+'">'+label+'</button>').join('')+'</div>'+
 '<div class="m63-columns"><div class="r61-card" id="m63-preview"><h3>Live design preview</h3><div id="summary119"></div><canvas id="model119" width="680" height="410" style="width:100%"></canvas><details><summary>Live drawing · general arrangement</summary><div id="sheet119"></div></details><h3>Live material estimate</h3><div id="m63-calc" aria-live="polite">'+massSummary(b)+'</div></div><div class="m63-groups">'+
 group('tank','01   /   Tank and roof',['tag','product','diameter','height','level','roofType','rise','count','plates'],'Select the actual roof type. Enter rise only for a cone. Shell courses are equal in height.')+
 group('metal','02   /   Plate materials',['material','density','thickness','bottom','roof','annular','annularThickness','floorWidth','floorLength'],'Enter one shell thickness for all courses or a comma-separated list from bottom to top. Use a decimal point. Enter 0 for annular width only if there is no ring. Both stock dimensions are needed for the floor layout.')+
 group('pipe','03   /   Pipework and filters',['pipeMaterial','pipeDensity','filterSpec','filterCount'],'Record the specified pipe material separately. Enter 0 filters only if the project has none.',connections)+
 group('fluid','04   /   Fluid and static membrane inputs',['liquidDensity','flowIn','flowOut','stress','eff','ca','basis'])+
 group('weld','05   /   Temperature and welding',['weldMethod','wps','heat','operatingTemp','designTemp','materialTempLimit','tempRef'],'Record the actual welding process and procedure references. This entry does not qualify a procedure or verify a heat cycle.')+
 group('review','06   /   Design and review references',['code','site','clause','review'],'','<label class="m63-access"><input type="checkbox" name="access" '+(p.access?'checked':'')+'> Show example access steelwork in illustrative view</label>')+
 '</div></div><div class="r61-save"><button type="button" id="m63-status"></button><span id="r61-error" role="alert"></span><button class="h52-primary" type="submit">Apply and rebuild</button></div></form>'
}
// CSV stays the canonical value for old projects, paste workflows and rebuilds.
function connectionEditor(edit,changed){
 const area=edit.elements.nozzles,rows=$('m63-rows'),add=$('m63-add');
 const names=['Tag','Elevation m','Angle °','OD mm','Wall mm','Duty'];
 function paint(){
  const lines=area.value.split(/\r?\n/).filter(a=>a.trim()).map(a=>a.split(',').map(v=>v.trim()));
  const invalid=lines.length>12||lines.some(a=>a.length>6);
  add.disabled=invalid||lines.length>=12;
  if(invalid){rows.innerHTML='<p class="r61-alert">Correct the pasted list below before editing rows. Use at most 12 rows and 6 columns.</p>';return}
  rows.innerHTML=lines.map((a,i)=>'<div class="m63-row">'+names.map((title,j)=>'<label>'+title+'<input aria-label="Connection '+(i+1)+' '+title+'" data-m63-col="'+j+'" type="text" '+(j>0&&j<5?'inputmode="decimal" ':'')+'maxlength="'+(j===0?18:60)+'" value="'+E(a[j])+'"></label>').join('')+'<button type="button" aria-label="Remove connection '+(i+1)+'" data-m63-remove="'+i+'">Remove</button></div>').join('')
 }
 function toCSV(){
  area.value=Array.from(rows.querySelectorAll('.m63-row'),row=>Array.from(row.querySelectorAll('input'),el=>el.value).join(',')).join('\n');
  add.disabled=rows.children.length>=12||!!rows.querySelector('input:invalid')
 }
 add.onclick=()=>{
  area.value=area.value.trim()+(area.value.trim()?'\n':'')+',,,,,';
  paint();rows.lastElementChild?.querySelector('input')?.focus();changed()
 };
 rows.onclick=e=>{if(e.target.hasAttribute('data-m63-remove')){e.target.parentElement.remove();toCSV();if(!rows.querySelector('input:invalid'))paint();changed()}};
 rows.oninput=e=>{
  const el=e.target;el.setCustomValidity(el.value.includes(',')?'Remove the comma from this cell. Use the paste box for comma-separated values.':'');
  toCSV()
 };
 area.oninput=paint;paint()
}
function references(s){
 let records=[...(s.research?.rows||[]),...(s.aiSources||[])];
 return records.length?block('Public metadata and AI references',records.map(r=>{
 let label=E([r.title,r.publisher,r.year].filter(Boolean).join(' · ')),href='';
 try{const u=new URL(r.url);if(u.protocol==='https:')href=u.href}catch{}
 return '<p>'+(href?'<a rel="noreferrer noopener" target="_blank" href="'+E(href)+'">'+label+'</a>':label)+'</p>'}).join('')+'<p>Bibliographic metadata or AI-supplied links. Verify each source and its applicability.</p>'):''
}
function result(s,name,running,composer){
 let b;try{b=generated(s.project)}catch(e){return '<main class="r61">'+button('h52New','New request')+block('Could not reopen saved geometry','<p>'+E(e.message)+'</p>'+button('p60_rerun','Rebuild from original request'))+'</main>'}
 if(projectId!==s.id){activeTab=page=0;projectId=s.id}
 const {spec:t,p,geometry:g}=b;
 const metric=(v,l)=>'<div><small>'+E(l)+'</small><strong>'+E(v)+'</strong></div>';
 const tables=names=>names.map(k=>block(k,table(b.tables[k])+actions('<button type="button" data-r61-csv="'+k+'">Export CSV ↓</button>'))).join('');
 const banner='<div class="r61-banner"><b>'+(t.illustrative?'Illustrative assembly':'Recorded geometry')+'</b> · '+warning+' '+(b.flags.length?'<strong>'+b.flags.length+' geometry or temperature flag(s)</strong>':'')+'</div>';
 const tool=(n)=>'<button type="button" data-h52-go="'+E(n)+'">'+E(n)+' ↗</button>';
 let panels=[
 '<div class="r61-grid"><section id="p59_model"></section><aside>'+block('Model basis','<p>'+E(notice(b))+'</p><div class="r61-data"><span>Shell courses</span><b>'+(t.count||'Pending')+'</b><span>Shell plates</span><b>'+(t.count*t.plates||'Pending')+'</b><span>Connections</span><b>'+(t.nozzles.length||'Pending')+'</b><span>Roof</span><b>'+E(t.roof)+'</b></div>'+actions('<button data-r61-tab="5">Edit inputs</button>','<button data-r61-tab="1">View sheets →</button>'))+block('CAD & model files','<p>Use the FreeCAD panel below for native files, setup and desktop transfer.</p>'+actions(button('r61-fc','FreeCAD →',true),button('r61-macro','FreeCAD macro ↓'),button('r61-obj','OBJ ↓'),button('r61-view','Offline viewer ↓')))+ '</aside></div><div id="fc66-home"></div>',
 block('Drawing register',actions('<select aria-label="Drawing" id="r61-sheet">'+b.sheets.map((f,i)=>'<option value="'+i+'" '+(page===i?'selected':'')+'>'+E(f.id+'  /  '+f.title)+'</option>').join('')+'</select>',button('r61-minus','−'),button('r61-fit','Fit'),button('r61-plus','＋'),button('r61-svg','SVG ↓'),button('r61-dxf','DXF ↓'),'<select id="size65" aria-label="Print format">'+['A0','A1','A2','A3','A4'].map(size=>'<option '+(size==='A3'?'selected':'')+'>'+size+'</option>').join('')+'</select>',button('r61-print','Print set'))+'<p>A3 is the original sheet size. Other print sizes are scaled previews. Use the written dimensions.</p><div class="r61-paper" id="r61-paper"></div>')+'<div id="detail65"></div>',
 overview(b)+'<p>'+limits+'</p>'+tables(['Material summary','Material takeoff','Piping and welding','Connection schedule','Shell plate register','Floor and roof pieces','Weld map']),
 overview(b)+'<details class="r61-card m63-check"><summary>Material summary and piping calculations</summary>'+['Material summary','Piping and welding'].map(k=>'<h4>'+E(k)+'</h4>'+table(b.tables[k])).join('')+'</details>'+tables(['Engineering calculations','Course screening'])+block('Basis and limitations','<p>'+membrane+'</p><p>Calculations use entered liquid level and density. Gross volume assumes a perfect cylinder. Confirm usable capacity, deadwood, bottom profile and freeboard separately.</p>')+tables(['Temperature review'])+actions(tool('Calculation Verification Centre'),tool('Structural Load Cases'),tool('Capacity / Dip Tables')),
 block('Open engineering inputs',list(b.missing)+actions('<button data-r61-tab="5">Add design inputs →</button>',tool('Licensed Standards'),tool('Engineering Compliance Centre')))+tables(['Quality plan','Standards register'])+block('Source scope','<p>Check the licensed edition, addenda, design basis and applicable clauses with a qualified reviewer. Registered titles do not establish compliance.</p>'+p.sourceNotes.map(r=>'<details><summary>'+E(r.title)+'</summary><p>'+E(r.note)+'</p></details>').join('')),
 inputs(b),
 block('Request from '+(name?'the project owner':'the engineer'),'<p>'+E(s.question)+'</p>')+block('Assistant · '+(s.aiProvider||'Local'),'<div class="r61-pre">'+E(s.answer||'Preparing the result…')+'</div>')+references(s)+block('Engineering activity',table([['Time','Step','Status','Result'],...s.events.map(v=>[new Date(v.at).toLocaleTimeString(),v.label,v.status,v.detail])]))+block('Linked tools',actions(...s.tools.map(tool)))
 ];
 return '<main id="p59_project" class="r61"><div class="r61-top"><div><small>DESIGN REVIEW &nbsp; / &nbsp; R065 &nbsp; · &nbsp; '+(s.jobCode?E(s.jobCode+' / '+b.p.tag+' · v'+s.designVersion)+' &nbsp; · &nbsp; ':'')+name+'</small><h1>'+heading(b)+' <span>Ø '+t.D+' × '+t.H+' m</span></h1></div>'+actions(button('h52New','＋ New request'),button('calc74','Calculation Centre'),button('p59_fc','FreeCAD'),button('p59_report','Report ↓'),button('p59_zip','Project ZIP ↓',true))+'</div>'+
 '<div class="r61-metrics">'+metric(fmt(g.grossM3)+' m³','Gross volume')+metric(fmt(g.shellM2)+' m²','Shell surface')+metric(fmt(g.girthM)+' m','Circumference')+metric(String(b.sheets.length).padStart(2,'0')+'  /  A3','Drawing sheets')+'<label>Display basis<select id="r61-mode"><option value="demo">Illustrative assembly</option><option value="recorded" '+(!t.illustrative?'selected':'')+'>Recorded geometry</option></select></label></div>'+banner+
 (b.flags.length?'<div class="r61-alert">'+list(b.flags)+'</div>':'')+
 (running?'<p role="status">Processing optional AI or public research… '+button('h52Cancel','Cancel pending request')+'</p>':'')+
 ([s.error,s.alert].filter(Boolean).map(x=>'<p class="r61-alert" role="alert">'+E(x)+'</p>').join(''))+
 Live119.note(p)+'<div class="web119">'+Live119.web(p)+'</div>'+
 '<nav aria-label="Review tools" class="r61-tabs">'+tabs.map((t,i)=>'<button data-r61-tab="'+i+'" aria-pressed="'+(activeTab===i)+'">'+t+'</button>').join('')+'</nav>'+
 '<div class="r61-alert" id="m63-draft" hidden>Unsaved edits in Design inputs. Preview only. Apply changes before exporting or leaving this job. <button type="button" data-r61-tab="5">Return to edits</button></div>'+
 panels.map((v,i)=>'<section class="r61-panel" data-r61-panel="'+i+'" '+(i!==activeTab?'hidden':'')+'>'+Live119.guide(i)+v+'</section>').join('')+
 '<section class="r61-follow"><h3>Ask about this project</h3><p>'+E(s.aiProvider||'Local')+' · Only your typed question can go to a connected provider.</p>'+(s.followup?'<div class="r61-pre">'+E(s.followup)+'</div>':'')+composer+'</section></main>'
}
function bind(raw,apply){
 let b=generated(raw),s=b.spec;const download=ctx.download;
 function on(id,fn){$(id).onclick=()=>{try{fn()}catch(e){alert(e.message)}}}
 let zoom=1;dirty=false;
 $('p59_project').addEventListener('click',ev=>{
  if(dirty&&ev.target.closest('#p59_zip,#p59_report,#calc74,#p59_fc,#r61-macro,#r61-print,#r61-view,#r61-svg,#r61-dxf,[data-r61-csv]')){
   ev.preventDefault();ev.stopImmediatePropagation();alert('Apply the current design before exporting or opening calculations.')
  }
 },true);
 const update=()=>{let c=$('r61-paper');c.innerHTML=b.sheets[page].svg;let svg=c.querySelector('svg');svg.style.width=zoom*100+'%';svg.style.maxWidth='none';svg.style.height='auto';c.scrollTop=c.scrollLeft=0};
 function view(i){
 clear();activeTab=i;$('m63-draft').hidden=!dirty||i===5;
 document.querySelectorAll('[data-r61-panel]').forEach(el=>el.hidden=+el.dataset.r61Panel!==i);
 document.querySelectorAll('.r61-tabs [data-r61-tab]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.r61Tab===i)));
 if(!i){
   const model=Model61.mount($('p59_model'),s),cad=window.FreeCAD66?.mount($('fc66-home'),b,download,()=>!dirty&&activeTab===0&&b===cache);
   cleanup=()=>{model?.();cad?.()}
 }
 if(i===1){update();if(!$('detail65').childElementCount)window.Detail65?.mount($('detail65'),b,download)}
 }
 document.querySelectorAll('[data-r61-tab]').forEach(el=>el.onclick=()=>{
   const i=+el.dataset.r61Tab;
   if(dirty&&i!==5){clearTimeout(timer);refresh();if($('r61-error').textContent)return}view(i);window.Navigation63?.section(i);
   if(el.dataset.m63Start)focusInput(el.dataset.m63Start)
 });
 document.querySelectorAll('[data-r61-csv]').forEach(el=>el.onclick=()=>download(R.csv(b.tables[el.dataset.r61Csv]),csvName(el.dataset.r61Csv),'text/csv'));
 view(activeTab);

 const edit=$('r61-edit'),calc=$('m63-calc'),status=$('m63-status'),nextInput=$('m63-next');
 const initial=b,overrides=new Set();
 const draft=()=>{
  const obj={...initial.p,...Object.fromEntries(new FormData(edit)),access:edit.elements.access.checked};
  return initial.p.trial119?Live119.seed(obj,'',overrides):obj
 };
 if($('seed119'))$('seed119').onclick=()=>{try{
  const next=generated(Live119.seed(draft()));
  if(!next.p.trial119)return alert('Check the supported service and dimensions.');
  if(confirm('Create a new study revision with missing inputs estimated? Existing entries are retained.')){dirty=false;apply(next)}
 }catch(e){alert(e.message)}};
 function render119(v){
  $('summary119').textContent='Ø '+v.p.diameter+' × '+v.p.height+' m · '+v.geometry.grossM3+' m³ gross · '+(v.geometry.pressureKPa??'—')+' kPa at floor';
  Model61.render($('model119'),v.spec,{labels:true});
  $('sheet119').innerHTML=v.sheets[0].svg;
  for(const el of edit.querySelectorAll('input,select,textarea')){
   const key=el.name||(el.hasAttribute('data-m63-col')?'nozzles':'');
   if(!key)continue;
   const why=v.p.trial119?.[key];
   el.classList.toggle('estimate119',!!why);
   if(why&&el.name&&el.value!==String(v.p[key])){el.value=v.p[key];if(key==='nozzles'){el.oninput();for(const inp of edit.querySelectorAll('[data-m63-col]'))inp.classList.add('estimate119')}}
   if(initial.p.trial119?.[key]&&$('why119-'+key)){
    $('why119-'+key).textContent=why||'Manual override · verify';
    if(!why&&!overrides.has(key)&&v.p[key]==null)el.value=''
   }
  }
 }

 const markSummary=v=>{
  const m=v.materialSummary;
  status.textContent=(dirty?'Draft · ':'')+(m.complete?'Plate mass ':'Subtotal ')+massText(m.complete?m.totalKg:m.subtotalKg)+' ↑';
  nextInput.hidden=!needed(v.p).length
 };
 const refresh=()=>{
  if(!edit.isConnected)return;
  try{
   const invalid=edit.querySelector('input:invalid');
   if(invalid)throw Error(invalid.validationMessage);
   const v=R.build(draft());markSummary(v);render119(v);b=v;s=v.spec;
   $('detail65').replaceChildren();
   const aside=document.querySelector('#p59_project aside .r61-data');
   if(aside)aside.querySelectorAll('b').forEach((el,i)=>{el.textContent=[s.count,s.count*s.plates,s.nozzles.length,s.roof][i]});
   const note=document.querySelector('#p59_project .assumptions119');if(note)note.outerHTML=Live119.note(v.p);
   
   for(const i of [2,3,4]){
    const panel=document.querySelector('[data-r61-panel="'+i+'"]');
    let live=panel.querySelector('.live119');if(!live){live=document.createElement('div');live.className='live119';panel.prepend(live)}
    for(const child of panel.children)if(child!==live)child.hidden=true;
    const names=[[],[],['Material summary','Material takeoff','Piping and welding','Connection schedule','Shell plate register','Floor and roof pieces','Weld map'],['Engineering calculations','Course screening','Temperature review'],['Quality plan','Standards register']][i];
    live.innerHTML=Live119.guide(i)+names.map(k=>block(k,table(v.tables[k]))).join('')
   }
   document.querySelector('#p59_project .r61-top h1').textContent=v.p.tag+' · Ø '+v.p.diameter+' × '+v.p.height+' m · Draft';
   document.querySelectorAll('.r61-metrics strong').forEach((el,i)=>{if(i<3)el.textContent=[v.geometry.grossM3+' m³',v.geometry.shellM2+' m²',v.geometry.girthM+' m'][i]});
   
   calc.innerHTML=massSummary(v);
   $('r61-error').textContent=''
  }catch(err){
   calc.innerHTML='<p class="r61-alert">'+E(err.message)+'</p>';
   status.textContent='Preview paused ↑';$('r61-error').textContent=err.message;
   nextInput.hidden=true
  }
 };
 let timer;
 function changed(ev){
  if(ev?.target?.name&&ev.target.type!=='checkbox')ev.target.classList.remove('estimate119');
  const key=ev?.target?.name||'nozzles';overrides.add(key);
  if(key==='roofType'&&edit.elements.roofType.value!=='Cone roof')edit.elements.rise.value='';
  if(key==='roofType'&&edit.elements.roofType.value==='Open')edit.elements.roof.value='';
  
  dirty=true;clearTimeout(timer);
  status.textContent='Updating estimate…';timer=setTimeout(refresh,160)
 }
 connectionEditor(edit,changed);markSummary(b);edit.oninput=changed;render119(b);
 nextInput.onclick=()=>focusInput(needed(draft())[0]);
 edit.onclick=e=>{if(e.target.dataset.m63Focus)focusInput(e.target.dataset.m63Focus)};
 status.onclick=()=>$('m63-preview').scrollIntoView({block:'start'});

 $('r61-mode').onchange=e=>{
 if(dirty){alert('Apply your changes in Design inputs before switching.');e.target.value=s.illustrative?'demo':'recorded';view(5);window.Navigation63?.section(5);return}
 apply(generated({...b.p,illustrative:e.target.value==='demo'}))
 };
 edit.onsubmit=e=>{e.preventDefault();try{
 clearTimeout(timer);
 const next=generated(draft());activeTab=0;dirty=false;
 try{apply(next)}catch(error){dirty=true;activeTab=5;throw error}
 window.Navigation63?.section(0);$('p59_project')?.scrollIntoView()
 }catch(err){refresh();$('r61-error').textContent=err.message}};
 $('r61-sheet').onchange=e=>{page=+e.target.value;zoom=1;update()};
 on('r61-plus',()=>{zoom=Math.min(8,zoom*1.5);update()});on('r61-minus',()=>{zoom=Math.max(1,zoom/1.5);update()});on('r61-fit',()=>{zoom=1;update()});
 on('r61-svg',()=>download(b.sheets[page].svg,b.sheets[page].id+'.svg','image/svg+xml'));on('r61-dxf',()=>download(b.sheets[page].dxf,b.sheets[page].id+'.dxf','application/dxf'));
 on('r61-print',()=>{let w=window.open('','_blank');if(!w)throw Error('Allow a print window to print the drawings.');w.document.write(drawings(b,$('size65').value));w.document.close();w.focus();w.print()});
 on('p59_zip',()=>download(TankProject59.zip(files(b)),'Tank_Engineering_REV_065.zip','application/zip'));
 on('p59_report',()=>download(report(b,preview(s)),'Tank_Engineering_REV_065.html','text/html'));
 const locate=()=>{if(activeTab!==0){view(0);window.Navigation63?.section(0)}$('fc66-home').scrollIntoView({block:'center'})};
 on('r61-fc',locate);on('p59_fc',locate);
 on('r61-macro',()=>download(Cad61.macro(s),'Tank-R065.FCMacro','text/plain'));on('r61-view',()=>download(Model61.viewer(s),'assembly.html','text/html'));on('r61-obj',()=>download(Model61.obj(s),'assembly.obj','text/plain'));
}
return {generated,result,bind,clear,references,files,activeSection:()=>activeTab,isDirty:()=>dirty,focusInput,select:(id,i)=>{projectId=id;activeTab=i;page=0}}
};

