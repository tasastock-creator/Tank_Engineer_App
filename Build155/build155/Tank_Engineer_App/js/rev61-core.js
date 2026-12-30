/* Revision 068. Non-dimensional study choices are isolated from entered data. */
(function(root){
'use strict';
const PI=Math.PI, round=v=>v==null?null:+v.toFixed(3), pad=v=>String(v).padStart(2,'0');
const extra=[['annular','Annular width (m)'],['floorWidth','Floor stock width (m)'],['floorLength','Floor stock length (m)'],['flowIn','Inlet flow (m³/h)'],['flowOut','Outlet flow (m³/h)'],['stress','Allowable stress (MPa)'],['eff','Joint factor (0–1]'],['ca','Corrosion allowance (mm)'],['basis','Stress and joint factor source'],['clause','Licensed clause reference'],['review','Review note / inspector / date'],
 ['annularThickness','Annular plate thickness (mm)'],['pipeMaterial','Pipe material / grade'],
 ['pipeDensity','Pipe metal density (kg/m³)'],['weldMethod','Welding method / process'],
 ['filterSpec','Process filter or strainer specification (optional)'],['filterCount','Filter or strainer quantity (optional)']];
const textFields=new Set(['basis','review','clause','pipeMaterial','weldMethod','filterSpec']);
const materialFields=['annularThickness','pipeMaterial','pipeDensity','weldMethod','filterSpec','filterCount'];
function extraValue(raw,key,label,D){
 const value=raw[key];
 if(materialFields.includes(key)&&value!=null){
   if(textFields.has(key)){
     if(typeof value!=='string'||value.trim().length>400||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value))throw Error(label+' must be plain text up to 400 characters.');
     return value.trim();
   }
   if(!['number','string'].includes(typeof value))throw Error('Enter a number for '+label+'.');
 }
 if(textFields.has(key))return String(value||'').trim().slice(0,400);
 const min={floorWidth:.1,floorLength:.1,stress:.001,eff:.001,annularThickness:.1,pipeDensity:100};
 const max={annular:D/2-.001,floorWidth:200,floorLength:200,stress:5000,ca:100,eff:1,annularThickness:100,pipeDensity:20000};
 const x=number(value,label,min[key]??0,max[key]??1e7);
 if(key==='filterCount'&&x!=null&&!Number.isInteger(x))throw Error('Filter quantity must be a whole number.');
 return x
}
function number(v,name,min,max,required=false){
 if(v==null||!String(v).trim()){if(required)throw Error('Enter '+name+'.');return null}
 const x=Number(v);if(!Number.isFinite(x)||x<min||x>max)throw Error(name+' must be between '+min+' and '+max+'.');return x
}
function normalize(raw){
 const p=TankProject59.normalize(raw),D=p.diameter,H=p.height;
 p.accessType=raw.accessType==='wrap'?'wrap':'tower';p.siteView=raw.siteView!==false;
 p.illustrative=raw.illustrative!==false;p.access=raw.access!==false;
 for(const [k,l] of extra)p[k]=extraValue(raw,k,l,D);
 if(p.annular===0&&p.annularThickness!=null)throw Error('Remove the annular thickness or enter a positive annular width.');
 if(!!p.floorWidth!==!!p.floorLength)throw Error('Enter both floor stock dimensions or leave both empty.');
 if(p.floorWidth&&(D/p.floorWidth>80||D/p.floorLength>80||D**2/(p.floorWidth*p.floorLength)>650))throw Error('Too many floor pieces for this preview. Use larger stock or leave both fields blank.');
 if(p.roofType==='Open'&&p.roof)throw Error('Remove the roof thickness for an open tank.');
 if(String(raw.nozzles||'').length>7000)throw Error('Nozzle list exceeds 7,000 characters.');
 if(raw.trial119&&typeof raw.trial119==='object'){
  p.trial119=Object.fromEntries(Object.keys(p).filter(k=>typeof raw.trial119[k]==='string'&&p[k]!=null&&p[k]!=='').map(k=>[k,raw.trial119[k].slice(0,500)]))
 }
 return p
}
function nozzles(p){
 if(!p.nozzles)return [];
 const tags=new Set();
 return p.nozzles.split(/\r?\n/).filter(line=>line.trim()).map((line,i)=>{
   if(i>=12)throw Error('This sheet set supports up to 12 nozzle or manway rows.');
   const a=line.split(',').map(v=>v.trim()),[tag,zz,aa,oo,ww,service='']=a;
   const name='Nozzle row '+(i+1);
   if(a.length<4||a.length>6||!/^[A-Za-z0-9_-]{1,18}$/.test(tag)||tags.has(tag.toUpperCase()))throw Error(name+' needs a unique short tag, elevation, angle, OD and optional wall and duty.');
   tags.add(tag.toUpperCase());
   const od=number(oo,name+' OD',1,p.diameter*500,true),wall=number(ww,name+' wall',.01,od/2-.001);
   return {tag,z:number(zz,name+' elevation',od/2000,p.height-od/2000,true),angle:number(aa,name+' angle',0,359.99999,true),od,wall,service:service.slice(0,60)}
 })
}
function specFor(p){
 const D=p.diameter,H=p.height,on=p.illustrative,entered=nozzles(p),example=on&&!entered.length;
 const k=Math.min(D/20,H/12,2),roof=({'Open':'open','Cone roof':'cone','Flat roof':'flat'})[p.roofType]||(on?'cone':'unknown');
 const count=p.count||(on?Math.ceil(H/2.4):0),plates=count?(p.plates||(on?12:0)):0;
 const demo=[['N1',145,1.35,350,'Inlet study'],['N2',205,2.9,250,'Outlet study'],['MH1',175,1,800,'Access study']].map(([tag,angle,z,od,service])=>({tag,angle,z:round(z*H/12),od:round(od*k),wall:null,service}));
 return {D,H,tag:p.tag,product:p.product,accessType:p.accessType,siteView:on&&p.siteView,...Object.fromEntries(materialFields.map(k=>[k,p[k]])),wps:p.wps,roof,rise:roof==='cone'?(p.roofType==='Cone roof'?p.rise:round(.08*D)):0,count,plates,level:p.level,nozzles:example?demo:entered,illustrative:on,access:on&&p.access,material:p.material,thickness:p.thickness,annular:p.annular??(on?round(.055*D):0),floorWidth:p.floorWidth||(on?Math.max(2,D/15):0),floorLength:p.floorLength||(on?Math.max(6,D/5):0),bottom:p.bottom,roofMm:p.roofType==='Unknown'?null:p.roof,operatingTemp:p.operatingTemp,designTemp:p.designTemp,materialTempLimit:p.materialTempLimit,tempRef:p.tempRef,flowIn:p.flowIn,flowOut:p.flowOut}
}
// Recompute from entered geometry only. The study display may add a provisional
// cone, floor layout and sectors, none of which contribute to these weights.
function plateSummary(p){
 const r=p.diameter/2,a=PI*r*r,shell=PI*p.diameter*p.height;
 const floor=p.annular==null?null:PI*(r-p.annular)**2;
 const roof=p.roofType==='Flat roof'?a:p.roofType==='Cone roof'?PI*r*Math.hypot(r,p.rise):null;
 const wall=p.thickness?p.thickness.split(',').map(Number):[];
 // All recorded courses have equal height. A single supplied thickness covers all.
 const mean=p.count&&wall.length?wall.reduce((total,x)=>total+x,0)/wall.length:null;
 const rows=[['Plate group','Area m²','Net kg','Status','Basis']];
 const scope='Nominal plate areas × thickness × metal density. No opening deductions, laps, waste, welding, attachments, piping or secondary steel.';
 const summary={missing:[],excluded:[],scope};
 let kg=0,known=0;
 function group(key,label,area,t,reason,excluded=false){
   const missing=[];
   if(area==null)missing.push(reason);
   if(t==null)missing.push(key==='shellKg'&&!p.count?'course count and thickness':'thickness');
   if(p.density==null)missing.push('metal density');
   if(excluded||missing.length){
     summary[key]=null;
     (excluded?summary.excluded:summary.missing).push(label);
     rows.push([label,excluded?'—':round(area),excluded?'—':null,excluded?'Excluded':'Pending',excluded?reason:'Need '+missing.join(', ')]);
     return;
   }
   const mass=area*t/1000*p.density;
   kg+=mass;known++;
   summary[key]=round(mass);
   rows.push([label,round(area),round(mass),'Calculated',(key==='shellKg'?'Mean wall ':'Plate ')+round(t)+' mm · '+p.density+' kg/m³']);
 }
 group('shellKg','Shell',shell,mean,'course layout');
 group('bottomKg','Floor field',floor,p.bottom,'annular width or explicit zero');
 group('annularKg','Annular ring',floor==null?null:a-floor,p.annularThickness,
   p.annular===0?'No annular ring recorded':'annular width',p.annular===0);
 group('roofKg','Roof skin',roof,p.roof,p.roofType==='Open'?'Open tank':'roof geometry',p.roofType==='Open');
 summary.complete=summary.missing.length===0;
 summary.subtotalKg=known?round(kg):null;
 summary.totalKg=summary.complete?summary.subtotalKg:null;
 rows.push(['Known subtotal','—',summary.subtotalKg,known+' of '+(known+summary.missing.length)+' applicable groups',
   summary.missing.length?'Pending · '+summary.missing.join(', '):'Sum before rounding individual rows']);
 rows.push(['Net plate total','—',summary.totalKg,summary.complete?'Plate inputs complete':'Pending',scope]);
 return {summary,rows}
}
function isManway(v){return /^(mh|man)/i.test(v.tag)||/\b(?:manhole|manway|access)\b/i.test(v.service)}
function connectionSummary(p,s){
 const rows=[['Item','Duty or method','OD mm','Wall mm','Bore mm','Metal mm²','kg/m','Details']],piping=[];
 // The pipe material/density fields apply only to straight tubular pipe sections.
 // A manway wall provides section geometry but does not identify pipe material.
 for(const n of p.nozzles?s.nozzles:[]){
   const {tag,od,wall,service}=n,manway=isManway(n);
   const bore=wall==null?null:od-2*wall;
   const area=bore==null?null:PI*(od-wall)*wall;
   const kgPerM=area!=null&&!manway&&p.pipeDensity&&p.pipeMaterial?area*1e-6*p.pipeDensity:null;
   const detail=manway?'Manway · section only':!p.pipeMaterial||!p.pipeDensity?'Pipe grade or density pending':
     p.pipeMaterial+' · '+p.pipeDensity+' kg/m³ · straight section only';
   piping.push({tag,service,isManway:manway,odMm:od,wallMm:wall,boreMm:round(bore),metalAreaMm2:round(area),massKgPerM:round(kgPerM),
     material:manway?null:p.pipeMaterial||null,pipeDensity:manway?null:p.pipeDensity});
   rows.push([tag,service||null,od,wall,round(bore),round(area),manway?'—':round(kgPerM),detail]);
 }
 if(!piping.length)rows.push(['Connections',null,null,null,null,null,null,'No entered connections. Illustrative openings excluded.']);
 const item=(name,value,note)=>rows.push([name,value,'—','—','—','—','—',note]);
 item('Pipe stock',p.pipeMaterial||null,p.pipeDensity==null?'Pipe density pending':p.pipeDensity+' kg/m³ · confirm material for each duty');
 item('Welding method',p.weldMethod||null,'WPS / PQR · '+(p.wps||'Pending')+' · independent review required');
 item('Heat treatment',p.heat||null,'Qualified procedure required');
 item('Filter / strainer',p.filterSpec||(p.filterCount>0?null:'—'),p.filterCount==null?'Optional · quantity unspecified':p.filterCount+' units entered · no sizing inferred');
 return {rows,piping}
}

function build(raw,options={}){
 const p=normalize(raw),s=specFor(p),{D,H,count:n,plates:m}=s,R=D/2,C=PI*D,A=PI*R*R,liquid=p.level==null?null:A*p.level;
 const hydro=p.liquidDensity==null||liquid==null?null:p.liquidDensity*9.80665*p.level/1000;
 const geometry={diameterM:D,heightM:H,grossM3:round(A*H),shellM2:round(C*H),floorM2:round(A),girthM:round(C),liquidM3:round(liquid),pressureKPa:round(hydro)};
 const missing=TankProject59.fields.filter(([k])=>!['tag','product','rise','diameter','height'].includes(k)&&!(k==='roof'&&p.roofType==='Open')&&(p[k]===null||p[k]==='')).map(v=>v[1]);
 if(p.roofType==='Unknown')missing.push('Roof geometry');
 if(!p.nozzles||s.nozzles.some(v=>!v.service))missing.push('Connection register and service duties');
 if(p.annular==null||!p.floorWidth)missing.push('Floor arrangement and annular requirement');
 if(p.annular>0&&p.annularThickness==null)missing.push('Annular plate thickness (mm)');
 if(p.filterCount>0&&!p.filterSpec)missing.push('Filter or strainer specification');
 if(p.filterSpec&&p.filterCount==null)missing.push('Filter or strainer quantity');
 if(!p.weldMethod)missing.push('Welding method / process');
 if(p.nozzles&&s.nozzles.some(v=>v.wall==null))missing.push('Recorded pipe or neck wall thicknesses (mm)');
 if(p.nozzles&&s.nozzles.some(v=>!isManway(v))&&(!p.pipeMaterial||!p.pipeDensity))missing.push('Pipe material and density for mass per metre');
 if(!p.stress||!p.eff||p.ca==null||!p.basis)missing.push('Stress, efficiency, allowance and source');
 if(!p.clause)missing.push('Applicable licensed clauses for independent review');
 const assumed=[],flags=[];
 if(p.filterSpec&&p.filterCount===0)flags.push('A filter specification is recorded with zero units. Review the quantity.');
 if(!p.count&&n)assumed.push(n+' equal shell courses');
 if(!p.plates&&m)assumed.push(m+' plates per course');
 if(p.roofType==='Unknown'&&s.illustrative)assumed.push('cone roof with '+s.rise+' m rise');
 if(!p.floorWidth&&s.floorWidth)assumed.push(round(s.floorWidth)+' × '+round(s.floorLength)+' m floor stock');
 if(s.annular)assumed.push((p.annular==null?s.annular+' m annulus with ':'')+'16 annular sectors');
 if(!p.nozzles&&s.nozzles.length)assumed.push('N1, N2 and MH1 positions and sizes');
 if(s.access)assumed.push('stairs, landing and guardrails');
 if(s.illustrative&&['flat','cone'].includes(s.roof))assumed.push('roof segmentation and secondary steel');
 const calc=[['Property','Calculation basis','Result','Units'],['Circumference','πD',round(C),'m'],['Plan area','πD²/4',round(A),'m²'],['Gross cylinder','πD²H/4',round(A*H),'m³'],['Shell surface','πDH',round(C*H),'m²'],['Per 10 mm of fill','0.01 × plan area',round(.01*A*1000),'L'],['Liquid volume','A × entered liquid level',round(liquid),'m³'],['Liquid mass','ρ × V',liquid!=null&&p.liquidDensity?round(liquid*p.liquidDensity):null,'kg'],['Static pressure at floor','ρ × 9.80665 × level / 1000',round(hydro),'kPa'],['Static liquid weight','Pressure × plan area',hydro!=null?round(hydro*A):null,'kN'],['Net flow','Inlet − outlet',p.flowIn!=null&&p.flowOut!=null?round(p.flowIn-p.flowOut):null,'m³/h']];
 const thermal=[['Review item','Value','Basis'],['Operating °C',p.operatingTemp,'Entered value'],['Design °C',p.designTemp,'Entered value'],['Upper limit °C',p.materialTempLimit,p.tempRef||'Reference pending'],['Limit minus design °C',p.materialTempLimit!=null&&p.designTemp!=null&&p.tempRef?round(p.materialTempLimit-p.designTemp):null,'Simple difference only'],['PWHT / soak',p.heat||null,'Qualified procedure required']];
 if(p.operatingTemp!=null&&p.designTemp!=null&&p.operatingTemp>p.designTemp)flags.push('Operating temperature is above the entered design temperature.');
 if(p.materialTempLimit!=null&&[p.designTemp,p.operatingTemp].some(v=>v!=null&&v>p.materialTempLimit))flags.push('An entered temperature exceeds the stated upper limit.');
 const bom=[['Part','Pieces','Surface m²','Nominal mm','Net kg','Basis']],plates=[['Plate ID','Datum °','Arc mm','Height mm','Base mm','Thickness mm','Layout']],stress=[['Course','Head m','Pressure kPa','Membrane mm incl. allowance','Entered mm']],seams=[['Seam ID','Joint family','Length m','Angle °','Elevation m','Detail']];
 const add=(id,qty,area,t,note,entered=true)=>bom.push([id,qty,round(area),t,entered&&t&&p.density?round(area*t/1000*p.density):null,note]);
 const thickness=p.thickness?p.thickness.split(',').map(Number):[];
 for(let i=0;i<(n||1);i++){
  const c='C'+pad(i+1),h=H/(n||1),z=i*h,t=thickness[i]||thickness[0]||null;
  add(n?c:'Shell',m||null,C*h,t,p.count?(p.plates?(p.trial119?.plates?'Trial layout':'Entered layout'):'Plate count unconfirmed'):(n?'Course study':'Envelope'),!!p.count);
  if(p.count){
   const head=p.level==null?null:Math.max(0,p.level-z),kpa=head==null||!p.liquidDensity?null:p.liquidDensity*9.80665*head/1000;
   stress.push([c,round(head),round(kpa),kpa!=null&&p.stress&&p.eff&&p.ca!=null&&p.basis?round(kpa*D/(2*p.stress*p.eff)+p.ca):null,t])
  }
  if(i>0)seams.push(['G'+pad(i),'Girth',round(C),'—',round(z),'WD-601']);
  for(let j=0;j<m;j++){
   let angle=round((j+(i%2)/2)*360/m);
   plates.push([c+'-P'+pad(j+1),angle,round(C/m*1000),round(h*1000),round(z*1000),t,p.count&&p.plates?'Nominal':'Illustrative']);
   seams.push([c+'-V'+pad(j+1),'Longitudinal',round(h),angle,round(z),'WD-601'])
  }
 }
 const inner=R-s.annular,pieces=Sheets61.floor(s),fieldA=PI*inner**2;
 if(pieces.length&&Math.abs(pieces.reduce((a,b)=>a+b.area,0)-fieldA)>1e-5)throw Error('Floor area reconciliation failed.');
 const floor=[['Mark','Width bound mm','Height bound mm','Area m²','Shape']];
 for(const a of pieces){let w=a.x2-a.x1,h=a.y2-a.y1;floor.push([a.tag,round(w*1000),round(h*1000),round(a.area),Math.abs(a.area-w*h)<1e-7?'Rectangle':'Curve trim']);if(Math.min(w,h)<.1)flags.push(a.tag+' has an edge envelope below 100 mm. Review stock selection.')}
 add('Floor field',pieces.length||null,fieldA,p.bottom,p.annular==null?'Annular arrangement unconfirmed':'Gross, before laps',p.annular!=null);
 if(s.annular){add('Annular ring',16,A-fieldA,p.annularThickness,p.annular==null?'Illustrative width only':p.annularThickness==null?'Independent thickness pending':'Entered plate thickness, before laps',p.annular>0);for(let i=1;i<=16;i++)floor.push(['A'+pad(i),null,round(s.annular*1000),round((A-fieldA)/16),'22.5° sector'])}
 if(['cone','flat'].includes(s.roof)){let ra=PI*R*Math.hypot(R,s.rise);add('Roof skin',s.illustrative?16:null,ra,s.roofMm,p.roofType==='Unknown'?'Illustrative envelope':'Gross envelope');if(s.illustrative)for(let i=1;i<=16;i++)floor.push(['R'+pad(i),null,round(Math.hypot(R,s.rise)*1000),round(ra/16),'Radial study'])}
 const nz=[['Tag','Duty','CL m','Angle °','OD mm','Wall mm','Position basis','Review']];
 for(const v of s.nozzles){
  let hits=[];
  for(let i=1;i<n;i++)if(Math.abs(i*H/n-v.z)<=v.od/2000)hits.push('G'+pad(i));
  for(let i=0;i<n&&m;i++)if(v.z+v.od/2000>=i*H/n&&v.z-v.od/2000<=(i+1)*H/n){
    for(let j=0;j<m;j++){
      let diff=Math.abs(v.angle-(j+(i%2)/2)*360/m);
      if(Math.min(diff,360-diff)*C/360<=v.od/2000)hits.push('C'+pad(i+1)+'-V'+pad(j+1))
    }
  }
  if(hits.length)flags.push(v.tag+' nominal OD overlaps seam '+hits.join(', ')+'. Review the layout.');
  nz.push([v.tag,v.service||'Pending',v.z,v.angle,v.od,v.wall,p.trial119?.nozzles?'Estimate':p.nozzles?'Entered':'Illustrative',hits.join(', ')||'Detail pending'])
 }
 for(let i=0;i<s.nozzles.length;i++)for(const a of s.nozzles.slice(i+1)){
   const b=s.nozzles[i],ang=Math.abs(a.angle-b.angle);
   if(Math.hypot(C*Math.min(ang,360-ang)/360,a.z-b.z)<=(a.od+b.od)/2000)flags.push(a.tag+' and '+b.tag+' nominal neck envelopes overlap.')
 }
 const qa=[['Review point','Evidence required','Recorded reference','Disposition'],['Design basis','Governing edition and project criteria',p.code||null,'Hold'],['Location and loads','Foundation, wind, seismic, uplift, venting, fire',p.site||null,'Hold'],['Materials','Grade, traceability and certificates',p.material||null,'Hold'],['Fit-up and welding','Joint details, WPS, PQR, welder qualification',p.weldMethod?('Method · '+p.weldMethod+' / WPS · '+(p.wps||'Pending')):p.wps||null,'Hold'],['Thermal cycle','PWHT applicability, rate, soak and monitoring',p.heat||null,'Hold'],['Examination','NDT plan, coverage and acceptance',p.clause||null,'Hold'],['Testing','Leak and hydrotest procedure, inspection plan',null,'Hold'],['Release','Independent qualified review and approval',p.review||null,'Hold']];
 if(p.nozzles||p.pipeMaterial||p.pipeDensity)qa.splice(-1,0,['Piping','Neck dimensions, pipe rating, reinforcement and load review',p.pipeMaterial||null,'Hold']);
 if(p.filterSpec||p.filterCount>0)qa.splice(-1,0,['Filters and strainers','Service, pressure loss, rating, compatibility and maintenance access',p.filterSpec||null,'Hold']);
 const refs=[['Standard / file','Edition','Scope / evidence'],['API 650',p.code||null,'Review applicability to new welded storage tank design'],['API 2000','7th · 2014 / reaffirmed 2020','Normal and emergency venting · §3.3'],['API 653','5th · Addendum 4, 2025','In-service inspection, repair and alteration context'],...p.sourceNotes.map(t=>[t.title,t.edition,'Local metadata only']),['Clause recorded by user',p.clause||null,'Verify against licensed edition']];
 if(p.trial119){
  const entries=Object.entries(p.trial119);
  if(entries.length){
   missing.push('Confirm '+entries.length+' trial assumptions. Verify site, material records and project duties independently.');
   qa.push(['Design estimates','Confirm red fields against project records',entries.length+' provisional inputs','Hold']);
   for(const [k,note] of entries)refs.push(['Estimate · '+k,String(p[k]),note]);
   for(const r of thermal)if(r[2]==='Entered value')r[2]='Study input · check assumptions';
  }
 }
 const {summary:materialSummary,rows:summaryRows}=plateSummary(p);
 const {rows:pipeRows,piping}=connectionSummary(p,s);
 const tables={'Engineering calculations':calc,'Material summary':summaryRows,'Piping and welding':pipeRows,'Course screening':stress,'Temperature review':thermal,'Material takeoff':bom,'Shell plate register':plates,'Floor and roof pieces':floor,'Connection schedule':nz,'Weld map':seams,'Quality plan':qa,'Standards register':refs};
 return {p,spec:s,geometry,missing,flags,assumed,tables,materialSummary,piping,sheets:options.sheets===false?[]:Sheets61.generate(s)}
}
function csv(table){
 return table.map(row=>row.map(v=>{
 let t=String(v??'Pending');if(typeof v==='string'&&/^\s*[=+@-]/.test(t))t="'"+t;
 return '"'+t.replace(/"/g,'""')+'"'
 }).join(',')).join('\r\n')+'\r\n'
}
root.Rev61={build,normalize,specFor,csv,extra};
})(globalThis);

