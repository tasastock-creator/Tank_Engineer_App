// Linked design modules use the same generated bundle as Home. Display assumptions
// belong only to the coordinated preview, never to editable engineering records.
window.DesignTools62=function(ctx){
 'use strict';
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const $=id=>document.getElementById(id),active=()=>ctx.bundle?.()||null;
 const file=(body,name,type)=>ctx.download(body,String(ctx.tank()?.tankNumber||'tank').replace(/[^a-z0-9_-]/gi,'_')+'_'+name,type);
 const btn=(id,label,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+E(label)+'</button>';
 const panel=(label,body)=>'<section class="panel studio-panel"><h3>'+E(label)+'</h3>'+body+'</section>';
 const actions=content=>'<div class="toolbar studio-actions">'+content+'</div>';
 const warning=b=>'<div class="studio-warning"><strong>'+E(b.p.tag)+' · Preliminary design</strong> · '+
    (b.assumed.length?'Illustrative only · '+E(b.assumed.join(', '))+'.':'Uses entered geometry. Details remain schematic.')+
    ' Independent review required before fabrication.'+
    (b.flags.length?'<ul>'+b.flags.map(v=>'<li>'+E(v)+'</li>').join('')+'</ul>':'')+'</div>';
 const links=(...names)=>actions(names.map(n=>'<button type="button" data-job-go="'+E(n)+'">'+E(n)+' ↗</button>').join(''));
 const summary=(pairs)=>'<div class="studio-grid">'+pairs.map(([k,v])=>'<div class="studio-stat"><small>'+E(k)+'</small><strong style="overflow-wrap:anywhere">'+E(v==null||v===''?'Pending':v)+'</strong></div>').join('')+'</div>';
 function stock(b){
  const p=b.p;
  return summary([['Plate material',p.material],['Plate density (kg/m³)',p.density],
    ['Shell thicknesses (mm)',p.thickness],['Floor field (mm)',p.bottom],
    ['Annular thickness (mm)',p.annular===0?'No ring':p.annularThickness],['Roof skin (mm)',p.roofType==='Open'?'Open top':p.roof]]);
 }
 function pipe(b){
  const p=b.p;
  return summary([['Pipe material',p.pipeMaterial],['Pipe density (kg/m³)',p.pipeDensity],['Weld method',p.weldMethod],
   ['WPS / PQR reference',p.wps],['Filter specification',p.filterSpec],['Filter count',p.filterCount]]);
 }
 function schedules(b,...names){
  return names.filter(name=>b.tables[name]).map(name=>{
   const [headers,...rows]=b.tables[name];
   const count=rows.length, cap=200;
   return panel(name, (count?'<div class="tableWrap" style="max-height:390px;overflow:auto"><table class="table studio-table"><thead><tr>'+
      headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.slice(0,cap).map(r=>'<tr>'+r.map((x,i)=>'<td data-label="'+E(headers[i])+'">'+E(x??'Pending')+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></div>'+actions('<button type="button" data-job-table="'+E(name)+'">Export '+E(name.toLowerCase())+' CSV</button>'+
      (count>cap?'<span>First '+cap+' shown · CSV includes all '+count+'</span>':'')):'<p>Enter the required job data to populate this schedule.</p>'));
  }).join('');
 }
 function sheets(b,ids=null,revisions=false){
  const choices=b.sheets.filter(f=>!ids||ids.includes(f.id));
  if(!choices.length)return '';
  return panel('Coordinated drawings',actions('<label style="min-width:0;flex:1 1 310px">Drawing<select style="max-width:100%" id="jobSheet62">'+
    choices.map(f=>'<option value="'+E(f.id)+'">'+E(f.id+' · '+f.title)+'</option>').join('')+'</select></label>'+
    btn('sheetLess62','−')+btn('sheetFit62','Fit')+btn('sheetMore62','＋'))+
    '<div id="drawSheet" style="overflow:auto;max-height:78vh;background:white;border:1px solid #d4e2e5"></div>'+
    actions(btn('dxExport','DXF (mm)',true)+btn('svgExport','SVG')+btn('drawPrint','Print A3')+btn('sheetAll62','A3 set · HTML')+(revisions?btn('drawSave','Save revision'):'')));
 }
 function printable(sheets){
  return '<!doctype html><html><head><meta charset="utf-8"><title>Preliminary drawing set</title>'+
   '<style>@page{size:A3 landscape;margin:0}body{margin:0}article{break-after:page;aspect-ratio:420/297}article:last-child{break-after:auto}svg{display:block;width:100%;height:100%}@media print{article{width:420mm;height:296.8mm}}</style></head><body>'+
   sheets.map(f=>'<article>'+f.svg+'</article>').join('')+'</body></html>';
 }
 function guard(b){
  const owner=ctx.tank()?.id, inputs=JSON.stringify(b.p);
  return ()=>{
   const current=active();
   if(ctx.tank()?.id!==owner||!current||JSON.stringify(current.p)!==inputs)throw Error('Active job changed. Reopen this workspace before exporting.');
   return current;
  };
 }
 function bind(b){
  const current=guard(b);
  const run=fn=>()=>{try{fn(current())}catch(err){ctx.notice?.(E(err.message),'danger')}};
  document.querySelectorAll('[data-job-go]').forEach(el=>el.onclick=()=>ctx.go(el.dataset.jobGo));
  document.querySelectorAll('[data-job-table]').forEach(el=>el.onclick=run(job=>{
   const key=el.dataset.jobTable;
   file(Rev61.csv(job.tables[key]),key.toLowerCase().replaceAll(' ','-')+'.csv','text/csv');
  }));
  const select=$('jobSheet62');
  if(!select)return;
  const chosen=job=>job.sheets.find(f=>f.id===select.value);
  let zoom=1;
  const update=job=>{
    const box=$('drawSheet'),sheet=chosen(job);
    box.innerHTML=sheet.svg;
    const drawing=box.querySelector('svg');
    Object.assign(drawing.style,{display:'block',width:(zoom*100)+'%',maxWidth:'none',height:'auto',maxHeight:'none'});
    box.scrollTop=box.scrollLeft=0;
  };
  select.onchange=run(job=>{zoom=1;update(job)});
  for(const [id,factor] of [['sheetLess62',1/1.5],['sheetFit62',0],['sheetMore62',1.5]]){
   $(id).onclick=run(job=>{zoom=Math.min(8,Math.max(1,zoom*factor));update(job)});
  }
  for(const [id,ext,type] of [['dxExport','dxf','application/dxf'],['svgExport','svg','image/svg+xml']]){
    $(id).onclick=run(job=>{const f=chosen(job);file(f[ext],f.id+'.'+ext,type)});
  }
  $('sheetAll62').onclick=run(job=>file(printable(job.sheets),'A3-set.html','text/html'));
  $('drawPrint').onclick=run(job=>{
    const w=window.open('','_blank');
    if(!w)throw Error('Allow the print window or save the A3 set and print it locally.');
    w.document.write(printable([chosen(job)]));w.document.close();w.focus();w.print();
  });
  if($('drawSave'))$('drawSave').onclick=run(job=>{
    const f=chosen(job),revision=prompt('Revision identifier','A')?.trim();
    if(!revision)return;
    const s=ctx.state(),tankId=ctx.tank().id;
    s.studioRevisions??=[];
    if(s.studioRevisions.some(r=>r.tankId===tankId&&r.kind===f.id&&r.revision===revision))throw Error('A revision with this identifier already exists for this sheet.');
    s.studioRevisions.push({id:ctx.uid('DR'),tankId,kind:f.id,revision,date:new Date().toISOString(),label:f.id+' · '+f.title,svg:f.svg,dxf:f.dxf});
    ctx.save();ctx.notice('Saved the selected sheet and its DXF for this job.');
  });
  update(b);
 }
 // Engineering forms consume entered inputs only. The preview spec can include
 // illustrative plates, liquid studies and accessories that do not belong here.
 function enteredModel(){
   const b=active();if(!b)return null;
   const p=b.p,D=p.diameter,H=p.height;
   const t=p.thickness?p.thickness.split(',').map(Number):[];
   const courses=Array.from({length:p.count||0},(_,i)=>({
     course:i+1,heightM:H/p.count,z0:i*H/p.count,z1:(i+1)*H/p.count,
     plates:p.plates,nominalMm:t[i]??t[0]??null,assumed:false
   }));
   return {D,H,R:D/2,area:Math.PI*D*D/4,circ:Math.PI*D,L:p.level,courses,
     type:p.roofType,rise:p.rise,warnings:[]};
 }
 return {active,guard,warning,summary,stock,pipe,schedules,sheets,bind,links,file,enteredModel};
};

window.TankStudio = function(ctx){
'use strict';
const M=TankMath,S=()=>ctx.state(),T=()=>ctx.tank(),I=()=>ctx.inspection(),E=ctx.esc,$=id=>document.getElementById(id),v=id=>$(id)?.value??'',fmt=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—',filename=()=>String(T()?.tankNumber||'tank').replace(/[^a-z0-9_-]/gi,'_'),download=(data,ext,type)=>ctx.download(data,filename()+'_'+ext,type);
let kind='ga',yaw=.65,pitch=.42,zoom=1,selected='',calcRows=[],dipRows=[],materialRows=[],scenarioKey='',fieldError='';
const linked=DesignTools62(ctx);
let dispose=null;
function clear(){
 if(dispose)dispose();
 dispose=null;
 calcRows=[];materialRows=[];dipRows=[];scenarioKey='';
}
const tabs=['Tank Creator','3D Workspace','Technical Drawings','Engineering Studio','Capacity / Dip Tables','Material Takeoff','Field Evidence','Drawing Revisions'];
const note='PRELIMINARY · Engineering review required. Not a construction, calibration, fitness-for-service or code acceptance document.';
const panel=(title,body)=>'<section class="panel studio-panel"><h3>'+title+'</h3>'+body+'</section>';
const header=(title,sub)=>'<div class="studio-hero"><small>DESIGN & ENGINEERING WORKSPACE</small><h2>'+title+'</h2><p>'+sub+'</p></div>';
const warn=(s=note)=>'<div class="studio-warning">'+E(s)+'</div>';
const btn=(id,label,primary=false)=>'<button id="'+id+'" '+(primary?'class="primary"':'')+'>'+label+'</button>';
const input=(id,label,value='',type='number',attrs='')=>'<label>'+label+'<input id="'+id+'" type="'+type+'" value="'+E(value)+'" '+attrs+'></label>';
const options=(id,label,items,current)=>'<label>'+label+'<select id="'+id+'">'+items.map(x=>'<option '+(x===current?'selected':'')+'>'+E(x)+'</option>').join('')+'</select></label>';
const grid=body=>'<div class="studio-grid">'+body+'</div>';
const row=body=>'<div class="toolbar studio-actions">'+body+'</div>';
const table=(headers,rows)=>'<div class="tableWrap"><table class="table studio-table"><thead><tr>'+headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+E(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const csv=(headers,rows)=>[headers,...rows].map(r=>r.map(x=>'"'+String(x??'').replace(/^[\s]*[=+@-](?!\d+(?:\.\d+)?$)/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');
const model=()=>linked.enteredModel()||M.model(T(),S().shellCourses.filter(c=>c.tankId===T()?.id),S().shellLayouts?.find(c=>c.tankId===T()?.id));
const nozzles=()=>S().nozzles.filter(n=>n.tankId===T()?.id);
const floor=()=>S().floorLayouts?.find(n=>n.tankId===T()?.id)||{};
const safe=fn=>{try{return fn()}catch(e){return warn(e.message)}};
const modelWarnings=m=>m.warnings.map(s=>warn(s)).join('');
const stat=(label,value)=>'<div class="studio-stat"><small>'+E(label)+'</small><strong>'+E(value)+'</strong></div>';
function creator(){
 return header('Tank creator','Create an asset, its first inspection and a complete shell course schedule in one step.')+panel('New vertical cylindrical tank',grid(input('tcNumber','Tank number','','text','required maxlength="80"')+input('tcService','Stored product','','text')+input('tcD','Diameter (m)',20,'number','min=".1" step="any"')+input('tcH','Shell height (m)',12,'number','min=".1" step="any"')+input('tcLevel','Maximum liquid level (m)',11,'number','min="0" step="any"')+input('tcSG','Specific gravity',1,'number','min=".01" step="any"')+options('tcRoof','Roof type',['Fixed cone roof','Fixed dome roof','Flat roof','Floating roof','Open top'],'Fixed cone roof')+input('tcRise','Roof rise (m)',1,'number','min="0" step="any"')+input('tcCh','Typical course height (m)',2.4,'number','min=".1" step="any"')+input('tcPlates','Plates per course',12,'number','min="1" max="100" step="1"')+input('tcThick','Nominal plate thicknesses (mm, bottom up; comma separated or blank)','','text')+input('tcMaterial','Material / specification','','text')+input('tcClient','Client name',ctx.client()?.name||'','text')+input('tcSite','Site name',ctx.site()?.name||'','text')+input('tcCode','Construction code / edition','','text')+input('tcDate','Inspection date',ctx.today(),'date'))+row(btn('tcCreate','Create tank & open 3D',true))+warn('Planning geometry only. No material, thickness or structural adequacy is selected automatically. Blank thicknesses stay unknown.'));
}
function createTank(){
 const tno=v('tcNumber').trim(),D=M.positive(v('tcD')),H=M.positive(v('tcH')),ch=M.positive(v('tcCh')),L=M.numeric(v('tcLevel')),sg=M.positive(v('tcSG')),pc=M.positive(v('tcPlates')),rise=M.numeric(v('tcRise')),date=v('tcDate'),client=v('tcClient').trim(),site=v('tcSite').trim(),roof=v('tcRoof'),thick=v('tcThick').trim()?v('tcThick').split(',').map(M.positive):[];
 if(!tno||!client||!site||!date||!D||!H||D>1000||H>1000||!ch||Math.ceil(H/ch)>100||L===null||L<0||L>H||!sg||!pc||!Number.isInteger(pc)||pc>100||rise===null||rise<0||rise>H*3||(/cone|dome/i.test(roof)&&rise<=0)||thick.some(x=>x===null))throw Error('Enter valid tank, client, site, date, dimensions, level, course height, plate count and optional positive thickness values.');
 const count=Math.ceil(H/ch-1e-10);if(thick.length&&thick.length!==count)throw Error('Supply exactly '+count+' thickness values, or leave blank.');
 const s=S();let c=s.clients.find(x=>x.name.toLowerCase()===client.toLowerCase()),si=c&&s.sites.find(x=>x.clientId===c.id&&x.name.toLowerCase()===site.toLowerCase());if(si&&s.tanks.some(x=>x.siteId===si.id&&String(x.tankNumber).toLowerCase()===tno.toLowerCase()))throw Error('Tank number already exists at this site.');
 if(!c){c={id:ctx.uid('C'),name:client};s.clients.push(c)}if(!si){si={id:ctx.uid('S'),clientId:c.id,name:site};s.sites.push(si)}
 const t={id:ctx.uid('T'),siteId:si.id,tankNumber:tno,service:v('tcService'),diameterM:D,shellHeightM:H,maxLiquidLevelM:L,specificGravity:sg,roofType:roof,roofRiseM:rise,material:v('tcMaterial'),constructionCode:v('tcCode')};
 const i={id:ctx.uid('I'),tankId:t.id,date,type:'Initial survey',status:'In Progress',reportTitle:'Tank Inspection Report',revision:'0',notes:''};
 s.tanks.push(t);s.inspections.push(i);s.shellLayouts??=[];s.shellLayouts.push({id:ctx.uid('SL'),tankId:t.id,defaultPlateCount:pc,seamOffsetDeg:0});for(let j=0;j<count;j++)s.shellCourses.push({id:ctx.uid('SC'),tankId:t.id,course:j+1,heightM:Math.min(ch,H-j*ch),nominalMm:thick[j]??'',material:t.material,jointEfficiency:'',notes:'Created from design schedule — verify'});
 s.active={clientId:c.id,siteId:si.id,tankId:t.id,inspectionId:i.id};ctx.save();ctx.go('3D Workspace');ctx.notice('Created '+E(tno));
}
function view3d(){return safe(()=>{
 const b=linked.active();
 if(b)return header('3D workspace','Orbit the job assembly, inspect its layers or export the current design.')+
   linked.summary([['Diameter',b.spec.D+' m'],['Shell height',b.spec.H+' m'],['Gross volume',b.geometry.grossM3+' m³'],['Product',b.p.product]])+
   '<div id="jobAssembly62" style="min-width:0"></div>'+linked.warning(b)+
   row(btn('exportObj','Export OBJ',true)+btn('exportPng','Save PNG')+btn('jobViewer62','Offline viewer')+btn('jobMacro62','FreeCAD macro'))+
   linked.links('Technical Drawings','Material Takeoff','FreeCAD Engineering Centre')+
   '<details><summary>Design materials and connections</summary>'+linked.stock(b)+linked.pipe(b)+linked.schedules(b,'Material summary','Piping and welding')+'</details>';
 const m=model();return header('Interactive 3D model','Explore the tank envelope; drag to rotate, select a surface, or isolate the roof and shell.')+grid(stat('Diameter',fmt(m.D)+' m')+stat('Shell height',fmt(m.H)+' m')+stat('Gross cylinder',fmt(m.area*m.H,1)+' m³')+stat('Courses',m.courses.length))+panel('Tank envelope', '<div class="studio-view"><canvas id="modelCanvas" width="900" height="540" aria-label="Rotatable tank model"></canvas></div>'+row('<label><input id="showShell" type="checkbox" checked> Shell</label><label><input id="showRoof" type="checkbox" checked> Roof</label><label><input id="showLiquid" type="checkbox"> Liquid plane</label><label><input id="showNozzles" type="checkbox" checked> Nozzle markers</label>'+btn('viewReset','Reset')+btn('viewLeft','Rotate left')+btn('viewRight','Rotate right')+btn('viewTop','Top view')+btn('viewPlus','Zoom +')+btn('viewMinus','Zoom −'))+'<p id="surfacePick" class="studio-selection">Select a surface for its details.</p>'+row(btn('exportObj','Export OBJ',true)+btn('exportPng','Save PNG')))+modelWarnings(m)+warn('Envelope model only; nozzle markers indicate recorded circumferential location, not physical nozzle geometry. No structural or weld details.');});}
function paint(){
 const canvas=$('modelCanvas');if(!canvas)return;const m=model(),c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 c.fillStyle='#eef4f5';c.fillRect(0,0,W,H);const sc=zoom*Math.min(W/(m.D*1.25),H/((m.H+m.rise+m.D*.5)*1.15)),mid=(m.H+m.rise)/2;
 const proj=([x,y,z])=>{let a=x*Math.cos(yaw)-y*Math.sin(yaw),b=x*Math.sin(yaw)+y*Math.cos(yaw),k=z-mid;return [W/2+a*sc,H/2-(k*Math.cos(pitch)-b*Math.sin(pitch))*sc,b*Math.cos(pitch)+k*Math.sin(pitch)]};
 const faces=M.faces(m,{shell:$('showShell').checked,roof:$('showRoof').checked,liquid:$('showLiquid').checked}).map(f=>({...f,p:f.v.map(proj)})).sort((a,b)=>a.p.reduce((s,p)=>s+p[2],0)/a.p.length-b.p.reduce((s,p)=>s+p[2],0)/b.p.length);
 faces.forEach(f=>{c.beginPath();f.p.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');let mid=f.v.reduce((a,p)=>[a[0]+p[0]/f.v.length,a[1]+p[1]/f.v.length],[0,0]);let angle=Math.atan2(mid[1],mid[0]),lit=f.part.startsWith('Course')?.83+.17*Math.cos(angle+1.2):.94+.06*Math.cos(angle+1.2);let color=f.part===selected?'#f0ac52':shade(f.color,lit);c.fillStyle=color;c.fill();c.strokeStyle=color;c.lineWidth=1.05;c.stroke();});
 if($('showNozzles')?.checked&&$('showShell').checked){for(const n of nozzles()){let a=M.numeric(n.angleDeg),z=M.numeric(n.elevationM);if(a===null||z===null||z<0||z>m.H||n.type==='Roof nozzle')continue;let theta=a*Math.PI/180,x=m.R*Math.sin(theta),y=m.R*Math.cos(theta);if(x*Math.sin(yaw)+y*Math.cos(yaw)<=0)continue;let p=proj([x,y,z]);c.beginPath();c.arc(p[0],p[1],5,0,2*Math.PI);c.fillStyle='#ffeab9';c.fill();c.strokeStyle='#714e27';c.stroke();c.fillStyle='#13343f';c.font='bold 12px Arial';c.fillText(String(n.tag||'Nozzle'),p[0]+9,p[1]-5);}}c.fillStyle='#203846';c.font='bold 18px Arial';c.fillText(T().tankNumber+'  /  '+m.type.toUpperCase()+'  /  PRELIMINARY',20,27);canvas._faces=faces;
}
function wire3d(){
 const b=linked.active();
 if(b){
   linked.bind(b);
   const current=linked.guard(b),box=$('jobAssembly62');
   dispose=Model61.mount(box,b.spec);
   window.Transfer66?.after(box,b,ctx,current);
   const canvas=box.querySelector('canvas');
   canvas.id='modelCanvas';
   $('exportObj').onclick=()=>download(Model61.obj(current().spec),'assembly.obj','text/plain');
   $('exportPng').onclick=()=>{
     current();
     const a=document.createElement('a');a.download=filename()+'_assembly.png';a.href=canvas.toDataURL();a.click();
   };
   $('jobViewer62').onclick=()=>download(Model61.viewer(current().spec),'assembly.html','text/html');
   $('jobMacro62').onclick=()=>download(Cad61.macro(current().spec),'assembly.FCMacro','text/plain');
   return;
 }
 let cn=$('modelCanvas');if(!cn)return;paint();let last=null,drag=false;
 cn.onpointerdown=e=>{cn.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];drag=false;};
 cn.onpointermove=e=>{if(!last)return;let dx=e.clientX-last[0],dy=e.clientY-last[1];if(Math.abs(dx)+Math.abs(dy)>2)drag=true;yaw+=dx*.012;pitch=Math.max(-.65,Math.min(1.56,pitch+dy*.012));last=[e.clientX,e.clientY];paint()};
 cn.onpointerup=e=>{last=null;if(drag)return;let r=cn.getBoundingClientRect(),x=(e.clientX-r.left)*cn.width/r.width,y=(e.clientY-r.top)*cn.height/r.height;
 const inside=p=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])hit=!hit}return hit;};let f=cn._faces.slice().reverse().find(f=>inside(f.p));selected=f?.part||'';let course=model().courses.find(c=>selected.startsWith('Course '+c.course+' ')||selected==='Course '+c.course);$('surfacePick').textContent=course?selected+' · '+fmt(course.z0)+'–'+fmt(course.z1)+' m · '+(M.positive(course.nominalMm)||'unknown')+' mm nominal':selected||'No surface selected';paint()};
 cn.onpointercancel=()=>{last=null};
 ['showShell','showRoof','showLiquid','showNozzles'].forEach(x=>$(x).onchange=paint);const act=(id,fn)=>$(id).onclick=()=>{fn();paint()};act('viewReset',()=>{yaw=.65;pitch=.42;zoom=1;selected=''});act('viewLeft',()=>yaw-=.35);act('viewRight',()=>yaw+=.35);act('viewTop',()=>pitch=1.56);act('viewPlus',()=>zoom=Math.min(3,zoom*1.15));act('viewMinus',()=>zoom=Math.max(.4,zoom/1.15));$('exportObj').onclick=()=>download(M.obj(model()),'envelope.obj','text/plain');$('exportPng').onclick=()=>{let a=document.createElement('a');a.download=filename()+'_3D.png';a.href=cn.toDataURL();a.click()};
}
const names={ga:'General arrangement',shell:'Shell development',bottom:'Bottom plate schematic',roof:'Roof plate schematic'};
function svg(e,m,label){let xs=[],ys=[];e.forEach(a=>{if(a.type==='line'){xs.push(a.x1,a.x2);ys.push(a.y1,a.y2)}else if(a.type==='circle'){xs.push(a.x-a.r,a.x+a.r);ys.push(a.y-a.r,a.y+a.r)}else{xs.push(a.x,a.x+a.text.length*a.h*.65);ys.push(a.y,a.y+a.h)}});let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),p=m.D*.08,w=x1-x0+2*p,h=y1-y0+2*p;const X=x=>x-x0+p,Y=y=>y1-y+p;let colors={OUTLINE:'#1b3745',SEAMS:'#78939e',DIM:'#506b76',NOZZLE:'#a84c20',LIQUID:'#1893bd',TEXT:'#23434f'};let body=e.map(a=>{let col=colors[a.layer]||'#333',sw=m.D/400;if(a.type==='line')return '<line x1="'+X(a.x1)+'" y1="'+Y(a.y1)+'" x2="'+X(a.x2)+'" y2="'+Y(a.y2)+'" stroke="'+col+'" stroke-width="'+sw+'" '+(a.layer==='LIQUID'?'stroke-dasharray="'+sw*5+' '+sw*3+'"':'')+'/>';if(a.type==='circle')return '<circle cx="'+X(a.x)+'" cy="'+Y(a.y)+'" r="'+a.r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'"/>';return '<text x="'+X(a.x)+'" y="'+Y(a.y)+'" fill="'+col+'" font-size="'+a.h+'" font-family="Arial">'+E(a.text)+'</text>'}).join('');return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+(h+m.D*.13)+'" width="100%" role="img" aria-label="'+E(label)+'"><rect width="100%" height="100%" fill="white"/>'+body+'<text x="'+p+'" y="'+(h+m.D*.045)+'" font-size="'+m.D/55+'" fill="#203846" font-family="Arial">'+E(T().tankNumber+' | '+label+' | PRELIMINARY — NOT FOR CONSTRUCTION')+'</text></svg>'}
function drawingData(){let m=model();return {m,e:M.drawing(m,kind,nozzles(),floor()),label:names[kind]}}
function drawings(){return safe(()=>{
 const b=linked.active();
 if(b)return header('Technical drawings','Select a sheet from the active design. All fourteen sheets use the same geometry as the 3D assembly.')+
   linked.sheets(b,null,true)+linked.warning(b)+linked.links('Drawing Revisions','3D Workspace','Fabrication & Weld Maps','Nozzle / Manway Details');
 const {m,e,label}=drawingData();return header('Technical drawings','Parametric 2D drawings from the same geometry as the 3D model.')+panel('Drawing sheet',row(Object.entries(names).map(([k,n])=>'<button data-draw-kind="'+k+'" class="'+(kind===k?'primary':'')+'">'+n+'</button>').join(''))+'<div class="studio-drawing" id="drawSheet">'+svg(e,m,label)+'</div>'+row(btn('dxExport','DXF (mm)',true)+btn('svgExport','SVG')+btn('drawPrint','Print / PDF')+btn('drawSave','Save revision')))+modelWarnings(m)+warn('Generated centerline/envelope schematic. DXF uses millimetres. Plate seam grids are indicative; validate dimensions, openings, joints and cutting layouts before fabrication.');});}
function printSheet(html,title){let p=window.open('','_blank');if(!p)throw Error('Allow popups for print.');p.document.write('<!doctype html><html><head><title>'+E(title)+'</title><style>@page{size:A4 landscape;margin:10mm}body{font:14px Arial;color:#17242d}svg{width:100%;max-height:170mm}h1{font-size:18px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd;padding:5px;text-align:left}</style></head><body><h1>'+E(title)+'</h1>'+html+'<p>'+E(note)+'</p></body></html>');p.document.close();p.focus();p.print();}
function bindDraw(){const b=linked.active();if(b)return linked.bind(b);document.querySelectorAll('[data-draw-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.drawKind;ctx.render()});const d=drawingData();$('dxExport').onclick=()=>download(M.dxf(d.e),kind+'.dxf','application/dxf');$('svgExport').onclick=()=>download(svg(d.e,d.m,d.label),kind+'.svg','image/svg+xml');$('drawPrint').onclick=()=>printSheet(svg(d.e,d.m,d.label),T().tankNumber+' — '+d.label);$('drawSave').onclick=()=>{const revision=prompt('Revision identifier (e.g. A, 01)','A');if(!revision?.trim())return;S().studioRevisions??=[];if(S().studioRevisions.some(r=>r.tankId===T().id&&r.kind===kind&&r.revision===revision.trim()))throw Error('This revision already exists. Choose a new identifier.');S().studioRevisions.push({id:ctx.uid('DR'),tankId:T().id,kind,revision:revision.trim(),date:new Date().toISOString(),label:d.label,svg:svg(d.e,d.m,d.label),dxf:M.dxf(d.e)});ctx.save();ctx.notice('Drawing revision saved.');};}
function revisions(){const rows=(S().studioRevisions||[]).filter(r=>r.tankId===T()?.id);return header('Drawing revision history','Save immutable-by-workflow snapshots of preliminary drawings. Stored locally; not tamper-proof.')+panel('Saved sheets',rows.length?rows.map(r=>'<div class="jobCard"><b>'+E(r.label)+' · Rev '+E(r.revision)+'</b><p>'+E(r.date)+'</p>'+row('<button data-revision-svg="'+E(r.id)+'">SVG</button><button data-revision-dxf="'+E(r.id)+'">DXF</button>')+'</div>').join(''):'No revisions saved. Use Technical Drawings → Save revision.');}
function engineering(){return safe(()=>{
 const b=linked.active(),p=b?.p,m=model(),sg=b?(p.liquidDensity==null?null:p.liquidDensity/1000):M.positive(T().specificGravity),L=b?p.level:m.L,vol=L===null?null:M.capacity(m,L);return header('Engineering studio','Transparent SI-unit hydrostatic calculations and settlement statistics.')+grid(stat('Gross capacity',fmt(m.area*m.H,1)+' m³')+stat('Operating volume',fmt(vol,1)+' m³')+stat('Product mass',fmt(vol!==null&&sg?vol*sg:null,1)+' t')+stat('Base pressure',fmt(L!==null&&sg?9.80665*sg*L:null)+' kPa'))+(b?linked.schedules(b,'Engineering calculations','Course screening','Temperature review','Material summary')+
 linked.summary([['Stress and joint source',p.basis],['Design reference',p.code],['Design temperature °C',p.designTemp],['Heat treatment',p.heat]])+
 linked.links('Code & Design Basis','Structural Load Cases','Capacity / Dip Tables')+
 warn('The tables above use saved design inputs. The manual screening below is a separate trial and cannot approve the design.'):'')+
 panel('Membrane screening (not API minimum thickness)',grid(input('esSG','Specific gravity',sg??'','number','step="any"')+input('esL','Liquid height (m)',L??'','number','step="any"')+input('esS','Engineer-specified allowable stress (MPa)',p?.stress??'','number','step="any"')+input('esE','Engineer-specified joint factor (0–1]',p?.eff??'','number','step="any"')+input('esCA','Allowance (mm)',b?p.ca??'':T().corrosionAllowanceMm??'','number','min="0" step="any"'))+row(btn('esRun','Run screening',true)+btn('esCSV','Export screening CSV'))+'<p>Hydrostatic pressure p = 9.80665 × SG × head (kPa); ideal thin-wall membrane estimate = p × D / (2 × stress × joint factor) + allowance (mm). Head is measured from each course base.</p><div id="esResults"></div>'+warn('Not API 650/653 required thickness. Excludes code minimums, one-foot/variable-point rules, hydrotest, wind/seismic, buckling, openings, fatigue and other loads. No automatic safe fill height or pass/fail.'))+panel('Settlement survey summary',safe(()=>{let p=ctx.settlement()?.points;if(!p?.length)return 'No settlement survey in this inspection.';let a=M.settlement(p);return grid(stat('Minimum',fmt(a.min)+' mm')+stat('Maximum',fmt(a.max)+' mm')+stat('Range',fmt(a.range)+' mm')+stat('Mean',fmt(a.mean)+' mm'))+table(['Station (ordered)','Reading mm','Relative to mean mm','Next − current mm'],p.map((x,j)=>[j+1,x,fmt(a.residual[j]),fmt(a.adjacent[j])]))+warn('Descriptive statistics only; no tilt fit or API settlement acceptance.');}))+modelWarnings(m);});}
function bindEngineering(){
 const b=linked.active(),current=b?linked.guard(b):()=>null;
 if(b)linked.bind(b);
 calcRows=[];scenarioKey='';
 for(const id of ['esSG','esS','esE','esCA','esL'])$(id).oninput=()=>{calcRows=[];$('esResults').textContent='Inputs changed. Run the screening again.'};
 const headers=['Course','Assumed','Head m','Pressure kPa','Membrane estimate mm','Nominal mm'];$('esRun').onclick=()=>{try{if(b&&!current().p.count)throw Error('Enter the course schedule in the job before screening.');let m=model();calcRows=M.screen(m,v('esSG'),v('esS'),v('esE'),v('esCA'),v('esL')).map(c=>[c.course,c.assumed?'Yes':'No',fmt(c.head),fmt(c.p),fmt(c.estimate,3),c.nominal??'Unknown']);scenarioKey=[T().id,v('esSG'),v('esS'),v('esE'),v('esCA'),v('esL')].join('|');$('esResults').innerHTML=table(headers,calcRows)}catch(e){calcRows=[];$('esResults').textContent=e.message}};$('esCSV').onclick=()=>{current();if(!calcRows.length||scenarioKey!==[T().id,v('esSG'),v('esS'),v('esE'),v('esCA'),v('esL')].join('|'))throw Error('Run current screening inputs first.');download(csv(['Tank','Method','SG','Liquid height m','Stress MPa','Joint factor','Allowance mm',...headers],calcRows.map(r=>[T().tankNumber,'Preliminary membrane estimate',v('esSG'),v('esL'),v('esS'),v('esE'),v('esCA'),...r])),'membrane_screen.csv','text/csv');};}
function dipView(){return safe(()=>{const b=linked.active();let m=model();return header('Capacity & dip table','Generate a theoretical vertical-cylinder height-to-volume lookup.')+(b?linked.summary([['Design diameter',b.p.diameter+' m'],['Shell height',b.p.height+' m'],['Gross volume',b.geometry.grossM3+' m³'],['Design liquid volume',b.geometry.liquidM3==null?null:b.geometry.liquidM3+' m³']])+linked.links('Engineering Studio','Survey Calibration'):'')+panel('Dip table settings',grid(input('dipStep','Increment (mm)',100,'number','step="any" min="1"')+input('dipLevel',b?'Entered design liquid height (m)':'Current measured liquid height (m)',b?b.p.level??'':m.L??'','number','step="any"'))+row(btn('dipRun','Generate table',true)+btn('dipCSV','Download CSV'))+'<div id="dipResult"></div>'+warn('Ideal cylinder only. Not a certified strapping/calibration table. Excludes deadwood, tilt, bottom irregularities, floating-roof displacement and temperature.'));});}
function wireDip(){const b=linked.active(),current=b?linked.guard(b):()=>null;if(b)linked.bind(b);let h=['Height (mm)','Volume (m³)','Volume (L)'];const run=()=>{try{current();let m=model(),l=M.numeric(v('dipLevel'));dipRows=M.dip(m,Number(v('dipStep'))/1000).map(([a,b])=>[fmt(a*1000,3),fmt(b,3),fmt(b*1000,1)]);$('dipResult').innerHTML=(l===null?'':grid(stat('Volume at entered level',fmt(M.capacity(m,l),3)+' m³')))+table(h,dipRows.slice(0,300))+(dipRows.length>300?'<p>Preview first 300 rows. CSV contains all '+dipRows.length+' rows.</p>':'');}catch(e){dipRows=[];$('dipResult').textContent=e.message}};$('dipRun').onclick=run;$('dipCSV').onclick=()=>{run();if(dipRows.length)download(csv(h,dipRows),'theoretical_dip.csv','text/csv')};run();}
function takeoff(){return safe(()=>{const b=linked.active();model();return header('Material takeoff','Estimate steel envelope area and mass using entered thicknesses.')+(b?linked.warning(b)+linked.stock(b)+linked.schedules(b,'Material summary','Material takeoff')+
 linked.pipe(b)+linked.schedules(b,'Piping and welding','Shell plate register','Floor and roof pieces')+
 linked.links('Fabrication & Weld Maps','Nozzle / Manway Details','Technical Drawings'):'')+
 panel(b?'Trial quantities · saved job unchanged':'Quantity inputs',grid(input('matD','Density (kg/m³)',b?b.p.density??'':7850,'number','min="1" step="any"')+input('matRoof','Roof plate thickness (mm)',b?.p.roof??'','number','min="0" step="any"')+input('matBottom','Bottom plate thickness (mm)',b?.p.bottom??'','number','min="0" step="any"')+(b?input('matAnnular','Annular plate thickness (mm)',b.p.annularThickness??'','number','min="0" step="any"'):'')+input('matPrice','Budget rate (ZAR/kg)','','number','min="0" step="any"'))+row(btn('matRun','Calculate',true)+btn('matCSV','Export quantities CSV'))+'<div id="matResult"></div>'+warn(b?'Trial costs use the known plate subtotal only. Pipe mass per metre requires actual lengths to determine mass. Filters, fittings, welds, waste, supports, coatings and labour are excluded.':'Net envelope quantities; no overlap, waste, stiffeners, annular thickness differences, supports, nozzles, coating, welds or labour. Dome surface omitted. Missing thicknesses are not included in mass totals.'));});}
function wireMat(){
 const b=linked.active();
 if(b){
  linked.bind(b);
  const current=linked.guard(b);
  function run(){
   try{
    const p=current().p;
    const trial=Rev61.build({...p,density:v('matD'),roof:v('matRoof'),bottom:v('matBottom'),annularThickness:v('matAnnular')},{sheets:false});
    const rows=trial.tables['Material takeoff'],parts=rows.slice(1),summary=trial.materialSummary,price=M.numeric(v('matPrice'));
    if(price!=null&&price<0)throw Error('Enter a nonnegative budget rate.');
    const mass=summary.subtotalKg;
    $('matResult').innerHTML=grid(stat('Known plate subtotal',mass==null?'Pending':fmt(mass,2)+' kg')+
      stat('Net plate total',summary.totalKg==null?'Pending':fmt(summary.totalKg,2)+' kg')+
      stat('Cost of known plates',mass!=null&&price!=null?'R '+fmt(mass*price):'Pending'))+
      (summary.missing.length?warn('Pending plate groups · '+summary.missing.join(', ')):'')+
      table(rows[0],parts.map(r=>r.map(x=>x??'Pending')));
    return rows;
   }catch(err){$('matResult').textContent=err.message;return null}
  }
  $('matRun').onclick=run;
  $('matCSV').onclick=()=>{const rows=run();if(rows)download(Rev61.csv(rows),'trial_takeoff.csv','text/csv')};
  for(const id of ['matD','matRoof','matBottom','matAnnular','matPrice'])$(id).oninput=()=>{$('matResult').textContent='Inputs changed. Calculate again.'};
  run();return;
 }
 let h=['Component','Surface m²','Nominal mm','Plate count (indicative)','Mass kg'];const run=()=>{try{let m=model(),r=M.materials(m,v('matRoof'),v('matBottom'),v('matD')),mass=r.reduce((a,b)=>a+(b.mass||0),0),missing=r.filter(x=>x.mass===null).length,price=M.numeric(v('matPrice'));materialRows=r.map(x=>[x.part,fmt(x.surface),x.thick??'Unknown',x.qty??'—',fmt(x.mass,1)]);$('matResult').innerHTML=grid(stat('Known mass only',fmt(mass,1)+' kg')+stat('Unquantified rows',missing)+stat('Known material cost',price!==null&&price>=0?'R '+fmt(mass*price):'—'))+table(h,materialRows);}catch(e){materialRows=[];$('matResult').textContent=e.message}};$('matRun').onclick=run;$('matCSV').onclick=()=>{run();if(materialRows.length)download(csv(h,materialRows),'envelope_takeoff.csv','text/csv')};run();}
function evidence(){
 const rows=(S().studioEvidence||[]).filter(r=>r.inspectionId===I()?.id&&r.tankId===T()?.id);
 return header('Field evidence capture','Record mapped floor indications, visual observations, photos and optional GPS. All saved on this device.')+panel('Add inspection evidence', I()?grid(options('evType','Method',['Visual','MFL','UT','Other'],'Visual')+input('evLoc','Location / plate reference','','text')+input('evX','Floor X from centre (m, east)','','number','step="any"')+input('evY','Floor Y from centre (m, north)','','number','step="any"')+input('evLoss','MFL estimated loss (%)','','number','step="any" min="0" max="100"')+input('evUT','UT prove-up minimum (mm)','','number','step="any" min="0"')+options('evSide','Indication side',['Unknown','Top','Bottom'],'Unknown')+input('evNote','Observation / action','','text'))+'<label>Photo (optional)<input id="evPhoto" type="file" accept="image/*" capture="environment"></label>'+row(btn('evGPS','Capture GPS (optional)')+btn('evClearGPS','Clear GPS'))+'<p id="evGPSStatus">GPS not recorded.</p>'+row(btn('evAdd','Save evidence',true)):'Create or select an inspection first.')+panel('Evidence register',row(btn('evCSV','Export register CSV'))+(rows.length?rows.map(r=>'<div class="jobCard ev-card"><b>'+E(r.id+' · '+r.method+' · '+r.location)+'</b><p>'+E(r.note)+'</p><p class="muted">'+E('Loss '+(r.loss??'—')+'% · UT '+(r.ut??'—')+' mm · '+r.side+' · '+r.date)+'</p>'+(r.gps?'<p>'+E('GPS '+r.gps.lat+', '+r.gps.lon+' (±'+r.gps.accuracy+' m)')+'</p>':'')+(r.photo?'<img alt="Recorded field evidence" src="'+E(r.photo)+'">':'')+'<button data-evidence-delete="'+E(r.id)+'">Delete record</button></div>').join(''):'No field evidence recorded.')+safe(()=>{let m=model(),points=rows.filter(r=>Number.isFinite(r.x)&&Number.isFinite(r.y));let p=points.map(r=>'<circle cx="'+(200+180*r.x/m.R)+'" cy="'+(200-180*r.y/m.R)+'" r="5" fill="#bc4b30"/><text x="'+(208+180*r.x/m.R)+'" y="'+(200-180*r.y/m.R)+'" font-size="9">'+E(r.location)+'</text>').join('');return '<h3>Floor location map</h3><svg viewBox="0 0 400 410" class="evidence-map"><circle cx="200" cy="200" r="180" fill="#eff5f6" stroke="#325561" stroke-width="2"/><path d="M20 200 H380 M200 20 V380" stroke="#9db4bd" stroke-dasharray="5 5"/><text x="200" y="14" text-anchor="middle" font-size="12">N / +Y</text>'+p+'</svg>'}))+warn('MFL loss is an indication, not verified remaining thickness. Use qualified UT prove-up and engineering review. GPS is optional and may be inaccurate indoors; only capture it with site authorization.');
}
function wireEvidence(){let gps=null;if($('evAdd')){$('evGPS').onclick=()=>{if(!navigator.geolocation){$('evGPSStatus').textContent='GPS unavailable.';return}navigator.geolocation.getCurrentPosition(p=>{gps={lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),accuracy:Math.round(p.coords.accuracy)};$('evGPSStatus').textContent='GPS captured ±'+gps.accuracy+' m.'},e=>{$('evGPSStatus').textContent='GPS unavailable: '+e.message},{enableHighAccuracy:true,timeout:10000})};$('evClearGPS').onclick=()=>{gps=null;$('evGPSStatus').textContent='GPS not recorded.'};$('evAdd').onclick=async()=>{let location=v('evLoc').trim(),x=M.numeric(v('evX')),y=M.numeric(v('evY')),loss=M.numeric(v('evLoss')),ut=M.numeric(v('evUT')),method=v('evType'),note=v('evNote'),file=$('evPhoto').files[0],side=v('evSide'),t=T(),i=I();if(!location||!i||(x===null)!==(y===null)||(loss!==null&&(loss<0||loss>100))||(ut!==null&&ut<=0))throw Error('Enter a location, both or neither coordinates, valid loss percentage and positive UT if provided.');if(x!==null&&Math.hypot(x,y)>model().R)throw Error('Coordinates are outside the tank floor.');let photo='';if(file){if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)||file.size>8*1024*1024)throw Error('Choose a JPEG, PNG, WebP or GIF image up to 8 MB.');photo=await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}S().studioEvidence??=[];S().studioEvidence.push({id:ctx.uid('EV'),tankId:t.id,inspectionId:i.id,method,location,x,y,loss,ut,side,note,photo,gps,date:new Date().toISOString()});ctx.save();ctx.render();};}
 $('evCSV').onclick=()=>{let rows=(S().studioEvidence||[]).filter(r=>r.tankId===T()?.id&&r.inspectionId===I()?.id);download(csv(['ID','Method','Location','X m','Y m','MFL loss %','UT mm','Side','Notes','Date','Latitude','Longitude','Accuracy m','Photo stored'],rows.map(r=>[r.id,r.method,r.location,r.x,r.y,r.loss,r.ut,r.side,r.note,r.date,r.gps?.lat,r.gps?.lon,r.gps?.accuracy,r.photo?'Yes':'No'])),'field_evidence.csv','text/csv')};document.querySelectorAll('[data-evidence-delete]').forEach(b=>b.onclick=()=>{if(confirm('Delete this evidence record?')){S().studioEvidence=S().studioEvidence.filter(r=>r.id!==b.dataset.evidenceDelete);ctx.save();ctx.render()}});
}
const views={'Tank Creator':creator,'3D Workspace':view3d,'Technical Drawings':drawings,'Engineering Studio':engineering,'Capacity / Dip Tables':dipView,'Material Takeoff':takeoff,'Field Evidence':evidence,'Drawing Revisions':revisions};
function bind(page){
 const init={'Tank Creator':()=>$('tcCreate').onclick=createTank,'3D Workspace':wire3d,'Technical Drawings':bindDraw,'Engineering Studio':bindEngineering,'Capacity / Dip Tables':wireDip,'Material Takeoff':wireMat,'Field Evidence':wireEvidence,'Drawing Revisions':()=>{document.querySelectorAll('[data-revision-svg]').forEach(b=>b.onclick=()=>{let r=S().studioRevisions.find(r=>r.id===b.dataset.revisionSvg);download(r.svg,r.kind+'_rev_'+r.revision.replace(/[^\w-]/g,'_')+'.svg','image/svg+xml')});document.querySelectorAll('[data-revision-dxf]').forEach(b=>b.onclick=()=>{let r=S().studioRevisions.find(r=>r.id===b.dataset.revisionDxf);download(r.dxf,r.kind+'_rev_'+r.revision.replace(/[^\w-]/g,'_')+'.dxf','application/dxf')})}};
 try{init[page]?.()}catch(e){if(!document.querySelector('.studio-warning'))ctx.notice(E(e.message),'warn')}
 document.querySelectorAll('#content button').forEach(b=>{const old=b.onclick;if(old)b.onclick=async e=>{try{await old.call(b,e)}catch(err){ctx.notice(E(err.message||'Operation failed.'),'danger')}}});
}
return {tabs,views,bind,clear};
};
