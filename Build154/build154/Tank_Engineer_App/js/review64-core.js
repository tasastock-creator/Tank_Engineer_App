/* Revision 067 • Local evidence review. No model calls, project writes or sign-off.
   Project values require labelled data. A selected standard supplies references
   only: generic limits in a publication are not the chosen values for this job. */
(function(root){
'use strict';
const fields=[], definitions=new Map();
let group='';
function field(key,label,unit,guide,aliases,range){
 const record={key,label,unit,group,guide};
 fields.push(Object.freeze(record));
 definitions.set(key,{...record,pattern:new RegExp('^(?:'+aliases.source+')(?=$|[\\s:=,\\[(])','i'),range});
}
group='Service and temperatures';
field('product','Stored product','','Check the product and service on the process data sheet. Confirm the specific grade with the owner.',/stored product|stored liquid|product|tank contents/);
field('level','Maximum liquid level','m','Read the maximum liquid level and its base datum from the approved level schedule. Check freeboard separately.',/max(?:imum)? (?:design )?(?:liquid|fill) (?:level|height)|design liquid level|maximum operating level/,[0,100]);
field('liquidDensity','Liquid density','kg/m³','Obtain the product density for the governing condition and temperature from the process data sheet.',/(?:stored )?(?:liquid|product|fluid) density|density of (?:the )?(?:liquid|product|fluid)/,[1,2000]);
field('flowIn','Inlet flow','m³/h','Check the inlet flow and operating case on the process flow diagram or pump data sheet.',/inlet flow(?: rate)?|inflow(?: rate)?|fill(?:ing)? rate/,[0,1e7]);
field('flowOut','Outlet flow','m³/h','Check the withdrawal rate and operating case on the process flow diagram or pump data sheet.',/outlet flow(?: rate)?|outflow(?: rate)?|withdrawal rate|discharge rate/,[0,1e7]);
field('operatingTemp','Operating temperature','°C','Confirm the operating case with the process engineer. Record its liquid temperature.',/(?:verified )?(?:normal )?operating temp(?:erature)?/,[-273.15,1000]);
field('designTemp','Design temperature','°C','Check the temperature and governing case on the design data sheet. Review excursions separately.',/(?:verified )?design temp(?:erature)?/,[-273.15,1000]);
field('materialTempLimit','Material temperature limit','°C','Have the materials engineer establish the applicable temperature limit for the grade, thickness and service.',/(?:verified |entered )?material temp(?:erature)? limit/,[-273.15,1000]);
field('tempRef','Temperature limit source','','Record the document, edition and location supporting the material limit. Confirm it covers the selected grade.',/(?:material )?temp(?:erature)? limit (?:source|ref(?:erence)?)(?:\s*\/\s*edition)?/);

group='Shell and roof';
field('count','Equal-height shell courses','','Count the equal-height courses on the shell development. Flag unequal heights for separate review.',/(?:confirmed )?(?:number of )?(?:equal[- ]height )?shell courses|(?:shell )?course count|number of courses/,[1,60,true]);
field('plates','Plates per course','','Check the shell plate layout for a uniform plate count per course and verify joint positions.',/(?:confirmed )?(?:number of )?(?:shell )?plates per (?:shell )?course/,[1,100,true]);
field('thickness','Shell plate thicknesses','mm','Read nominal thicknesses from the plate schedule, bottom course first. Confirm one common value or one per course.',/(?:nominal )?shell (?:course |plate )?(?:nominal )?thickness(?:es|\(es\))?|course thickness(?:es)?/,[.1,100]);
field('material','Plate material grade','','Check the plate specification, grade and certificate against the material schedule. Confirm applicability by component.',/(?:approved )?(?:(?:shell|plate|steel) )?material(?: grade)?|plate grade|shell grade|steel grade/);
field('density','Plate metal density','kg/m³','Obtain the specified plate density from traceable material data. Check whether all plate groups use the same value.',/(?:plate )?(?:metal|steel|plate|plate material) density|density of (?:the )?(?:metal|steel|plate)/,[100,20000]);
field('roofType','Roof type','','Identify the roof arrangement on the general arrangement drawing. Refer unsupported roof systems for separate review.',/(?:tank )?roof (?:type|configuration)|type of roof|roof/);
field('rise','Cone roof rise','m','For a cone roof, check the vertical eave-to-apex rise on the roof section. Confirm the datum.',/(?:cone |conical )?roof rise/,[0,50]);
field('roof','Roof plate thickness','mm','For a covered tank, obtain nominal roof plate thickness from the roof schedule. Review supporting steel separately.',/(?:nominal )?roof (?:skin |plate )?thickness/,[.1,100]);

group='Bottom and annular plates';
field('bottom','Bottom plate thickness','mm','Check the floor plate schedule for nominal field plate thickness, separate from the annular ring.',/(?:nominal )?(?:bottom|floor)(?: field)? (?:plate )?thickness/,[.1,100]);
field('annular','Annular width','m','Check ring applicability and radial width on the bottom plan. Enter zero only if the design explicitly omits the ring.',/annular (?:ring |plate )?(?:radial )?width/,[0,100]);
field('annularThickness','Annular plate thickness','mm','If the ring is present, check the annular plate schedule and its nominal thickness separately.',/(?:nominal )?annular (?:ring |plate )?thickness/,[.1,100]);
field('floorWidth','Floor stock width','m','Obtain stock width with stock length from the floor cutting plan. Confirm the stock is available.',/(?:floor|bottom) (?:plate )?stock width/,[.1,200]);
field('floorLength','Floor stock length','m','Obtain stock length with stock width from the floor cutting plan. Verify cutting allowances separately.',/(?:floor|bottom) (?:plate )?stock length/,[.1,200]);

group='Connections and filtration';
field('nozzles','Nozzle and manway register','','Check the tagged register against the drawing. Confirm elevation in m, angle clockwise from north, outside diameter and wall in mm, and service.',/(?:nozzle|pipe|connection) (?:register|schedule)|nozzles/);
field('pipeMaterial','Pipe material and grade','','Check the applicable pipe class, material grade and certificates for each neck. Flag mixed materials.',/(?:pipe|piping|nozzle neck) (?:material(?:\s*(?:\/|and) grade)?|grade)/);
field('pipeDensity','Pipe metal density','kg/m³','Use the traceable density for the selected pipe grade. Verify it independently of the plate material.',/(?:pipe|piping|nozzle neck) (?:metal |material )?density/,[100,20000]);
field('filterSpec','Filter or strainer specification','','If filtration is specified, obtain the tagged specification from the equipment list and confirm service and rating.',/(?:process )?(?:filter(?: or strainer)?|strainer) spec(?:ification)?/);
field('filterCount','Filter or strainer quantity','','Check the process equipment list for installed filters or strainers, including any standby units.',/(?:process )?(?:filter(?: or strainer)?|strainer) (?:quantity|count|qty)/,[0,1e7,true]);

group='Welding and heat treatment';
field('weldMethod','Welding method','','Check the process for each joint against the applicable welding procedure and qualification records.',/weld(?:ing)? (?:method(?:\s*\/\s*process)?|process)/);
field('wps','WPS and PQR reference','','Obtain the controlled WPS and supporting qualification references. Have the welding engineer confirm coverage for each joint.',/(?:approved )?(?:wps(?:\s*\/\s*pqr)?|welding procedure)(?: ref(?:erence)?s?)?/);
field('heat','Heat treatment reference','','Have the welding engineer determine applicability and provide the qualified procedure covering temperatures, hold times and records.',/(?:approved )?(?:heat[- ]treatment|pwht)(?: procedure)?(?: ref(?:erence)?)?/);

group='Design basis and review';
field('code','Applicable code and edition','','Check the selected document, edition and amendments against the contract and governing requirements. Selection alone does not establish applicability.',/(?:applicable |design |governing )?code(?: edition)?(?:\s*\/\s*design basis)?|design basis/);
field('clause','Licensed clause reference','','Verify the exact clause, edition, scope and conditions in your authorised copy. Retain the reference for independent review.',/(?:licensed |applicable )?clause(?: ref(?:erence)?)?/);
field('site','Site and load basis reference','','Identify the site design package covering foundations, wind, seismic and other applicable load cases. Check its revision.',/(?:site\s*(?:\/|and)\s*load|site|load) basis(?: ref(?:erence)?)?/);
field('ca','Corrosion allowance','mm','Check the specified allowance for the component, product and design life against the corrosion study.',/(?:shell )?corrosion allowance|ca/,[0,100]);
field('stress','Allowable stress','MPa','Obtain the applicable allowable stress for the grade, thickness, temperature and load case from the checked design basis.',/(?:design )?allowable (?:tensile )?stress/,[.001,5000]);
field('eff','Joint factor','','Check the factor against joint type, examination scope and the governing design basis. Record the applicable ratio.',/(?:weld(?:ed)? )?joint (?:factor|efficiency)|weld efficiency/,[.001,1]);
field('basis','Stress and joint factor source','','Record the exact source and conditions for both stress and joint factor, including the edition, table or calculation reference.',/stress (?:and|&) joint (?:factor|efficiency) (?:source|basis|reference)|stress basis/);
field('review','Review note, inspector and date','','Ask the responsible reviewer to record their name, date, scope and outstanding checks after independent review.',/review note(?:\s*\/\s*inspector\s*\/\s*date)?/);

const absent=v=>v==null||/^(?:|unknown|unconfirmed|tbd|tbc|pending|not supplied|not provided|not known|to be confirmed)$/i.test(String(v).trim());
const recorded=(p,key)=>!absent(p[key]);
function applicable(key,p){
 if(key==='rise'&&recorded(p,'roofType')&&p.roofType!=='Cone roof')return false;
 if(key==='roof'&&p.roofType==='Open')return false;
 if(key==='annularThickness'&&recorded(p,'annular')&&+p.annular===0)return false;
 if(key==='filterSpec'&&recorded(p,'filterCount')&&+p.filterCount===0)return false;
 return true;
}
function optional(key,p){
 if(['flowIn','flowOut','filterCount','heat'].includes(key))return true;
 if(key==='filterSpec')return !(+p.filterCount>0);
 if(['rise','roof'].includes(key))return !recorded(p,'roofType');
 if(key==='annularThickness')return !recorded(p,'annular');
 return ['pipeMaterial','pipeDensity'].includes(key)&&!recorded(p,'nozzles');
}
// One conversion path for labelled prose, table headers, and the editable form.
// Ratios and counts are dimensionless. No implicit density or temperature conversion.
const units=new Map();
function unit(name,dimension,scale,spellings){
 for(const spelling of [name,...spellings])units.set(spelling.toLowerCase(),{name,dimension,scale});
}
unit('m','length',1000,['metre','metres','meter','meters']);
unit('mm','length',1,['millimetre','millimetres','millimeter','millimeters']);
unit('cm','length',10,['centimetre','centimetres','centimeter','centimeters']);
unit('°C','temperature',1,['degc','celsius','degreecelsius','degreescelsius']);
unit('kg/m³','density',1,['kg/m3','kg/m^3','kgm-3','kg·m-3']);
unit('m³/h','flow',1,['m3/h','m^3/h','m3/hr','m³/hr','m^3/hr','m3/hour','m³/hour']);
unit('MPa','stress',1,['n/mm²','n/mm2','n/mm^2']);
unit('deg','angle',1,['°','degree','degrees']);
unit('ratio','ratio',1,[]);
unit('%','ratio',.01,['percent']);
function readUnit(raw){
 if(!raw)return null;
 const token=raw.trim().replace(/\s+/g,'');
 // Pressure prefixes are case sensitive: mPa is not MPa.
 if(/^m[Pp]a$/.test(token))throw Error('Confirm the pressure unit in MPa.');
 const u=units.get(token.toLowerCase());
 if(!u)throw Error('Unsupported unit. Check the indicated SI unit.');
 return u;
}
function literal(raw){
 const m=String(raw).trim().replace(/^−/,'-').match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([^\d.,+\-].*)?$/u);
 if(!m||!Number.isFinite(+m[1]))throw Error('Enter a single decimal value and its unit.');
 return {n:+m[1],u:readUnit(m[2])};
}
function quantities(raw,target,opts,list=false){
 const values=list?raw.split(','): [raw];
 if(values.length>60)throw Error('Use at most 60 shell courses.');
 const parts=values.map(literal),expected=readUnit(target),header=readUnit(opts.unit);
 const stated=parts.filter(x=>x.u);
 if(stated.some(x=>x.u.name!==stated[0].u.name)||header&&stated.some(x=>x.u.name!==header.name))
   throw Error('Use one consistent unit.');
 // A single trailing unit is valid for a comma-separated list.
 if(!header&&stated.length&&stated.length!==parts.length&&!(stated.length===1&&parts.at(-1).u))
   throw Error('Place the shared unit at the end of the thickness list.');
 const supplied=header||stated[0]?.u;
 if(supplied&&supplied.dimension!==expected?.dimension)throw Error('Incompatible unit.');
 if(opts.requireUnits&&!supplied&&target&&target!=='ratio')throw Error('State the unit for this value.');
 const factor=supplied?supplied.scale/expected.scale:1;
 return parts.map(x=>{
   const n=factor===1?x.n:Number((x.n*factor).toPrecision(15));
   if(!Number.isFinite(n))throw Error('Enter a finite decimal.');
   return n;
 });
}
function bounded(n,lo,hi,integer=false){
 if(n<lo||n>hi||integer&&!Number.isInteger(n))throw Error('Expected '+(integer?'a whole number':'a value')+' between '+lo+' and '+hi+'.');
 return n;
}
// Only plain data, never reviewer sign-off, tool commands or compliance assertions.
const directives=/[<>{}\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]|\b(?:ignore|override|disregard|prompt|instructions?|assistant|jailbreak|execute|reveal|download|upload|script|javascript|bypass|approve|authori[sz]e|certify|compliant|complies|compliance|pass(?:ed)?|safe to|accept all|sign off|automatically|superseded|cancelled|rejected|deprecated|unapproved|unverified|obsolete)\b|(?:https?|data|file):/i;
const uncertain=/[<>≥≤≈?]|\b(?:min(?:imum)?|max(?:imum)?|at least|at most|not (?:more|less|greater|exceed)|up to|below|above|limit of|shall|must|should|could|may|if|unless|where|typical(?:ly)?|example|sample|illustrative|demo|assum(?:e|ed|ption)|recommend(?:ed|ation)?|default|suggest(?:ed|ion)?|estimated|approx(?:imately)?|provisional|consider|option(?:al)?|select|set|choose|use|apply|change|enter|delete|replace|make|provide|unknown|pending|tbd|unconfirmed|not supplied|not applicable|not specified|do not|not for|or equal)\b/i;
function safeText(raw,max=400){
 if(typeof raw!=='string'||raw.length>max||absent(raw)||/[\r\n\t]|^[=+@-]/.test(raw)||directives.test(raw)||uncertain.test(raw)||/^(?:n\/a|none|null|na|approved|verified|confirmed|yes|no|true|false)$/i.test(raw))
   throw Error('Enter a specific plain-text value or document reference.');
 return raw;
}
function register(raw,p,opts){
 const lines=raw.split(/\r?\n/);
 if(raw.length>7000||lines.length>12)throw Error('Use one to twelve nozzle rows.');
 const tags=new Set();
 return lines.map(line=>{
   const cols=line.split(',').map(s=>s.trim());
   const [tag,z,a,od,w,service]=cols;
   if(cols.length<4||cols.length>6||!/^[A-Za-z0-9_][A-Za-z0-9_-]{0,17}$/.test(tag)||tags.has(tag.toUpperCase()))throw Error('Check nozzle columns and unique tags.');
   tags.add(tag.toUpperCase());
   const q=(value,index,unit,lo,hi)=>bounded(quantities(value,unit,{requireUnits:opts.requireUnits,unit:opts.columns?.[index]})[0],lo,hi);
   const size=q(od,3,'mm',1,(+p.diameter||200)*500);
   const out=[tag,q(z,1,'m',size/2000,(+p.height||100)-size/2000),q(a,2,'deg',0,359.99999),size];
   if(w||service)out.push(w?q(w,4,'mm',.01,size/2-.001):'');
   if(service)out.push(safeText(service,60));
   return out.join(',');
 }).join('\n');
}
function validateValue(key,raw,p={},opts={}){
 const d=definitions.get(key);
 if(!d||!['string','number'].includes(typeof raw)||absent(raw)||String(raw).length>7000)throw Error('Choose a field and supply its value.');
 if(!applicable(key,p))throw Error('This field does not apply to the recorded configuration.');
 const value=String(raw).trim();
 if(key==='nozzles')return register(value,p,opts);
 if(key==='roofType'){
   if(/^(?:cone|conical)(?: roof)?$/i.test(value))return 'Cone roof';
   if(/^flat(?: roof)?$/i.test(value))return 'Flat roof';
   if(/^(?:open(?:[- ]top)?|no roof)$/i.test(value)&&!recorded(p,'roof'))return 'Open';
   throw Error('Confirm a supported roof type consistent with the recorded roof plate.');
 }
 if(!d.range){
   if(key==='review'&&!opts.requireUnits){
     if(typeof raw!=='string'||value.length>400||directives.test(value)||/[\r\n\t]/.test(value))throw Error('Enter a plain-text review record.');
     return value;
   }
   if(typeof raw!=='string'||opts.unit)throw Error('Enter a plain-text value.');
   if(key==='review')throw Error('Review records require human input.');
   if(!['clause','code','tempRef','basis'].includes(key)&&/^[+\-]?\d+(?:\.\d+)? *(?:mm|m|kg|MPa|°C|%)$/i.test(value))throw Error('Enter a text value, not a physical dimension.');
   return safeText(value,['pipeMaterial','filterSpec','weldMethod','basis','review','clause'].includes(key)?400:160);
 }
 const list=key==='thickness';
 const numbers=quantities(value,key==='eff'?'ratio':d.unit,opts,list);
 const [n]=numbers;
 for(const num of numbers)bounded(num,...d.range);
 if(list){
   if(recorded(p,'count')&&numbers.length!==1&&numbers.length!==+p.count)throw Error('Supply one thickness or one per recorded course.');
   if(numbers.some(t=>t>=(+p.diameter||200)*500))throw Error('Thickness must be below the radius.');
 }
 if(key==='count'&&recorded(p,'thickness')&&String(p.thickness).includes(',')&&String(p.thickness).split(',').length!==n)throw Error('Count does not match the recorded shell schedule.');
 if(key==='level'&&n>(+p.height||100))throw Error('Liquid level exceeds shell height.');
 if(key==='rise'&&n<=0)throw Error('A cone rise must be positive.');
 if(key==='annular'&&(n>(+p.diameter||200)/2-.001||n===0&&recorded(p,'annularThickness')))throw Error('Check the ring width against recorded geometry.');
 if(key==='floorWidth'||key==='floorLength'){
   const other=+(key==='floorWidth'?p.floorLength:p.floorWidth),D=+p.diameter;
   if(D/n>80||other&&(D/other>80||D*D/(n*other)>650))throw Error('Too many pieces for the floor preview.');
 }
 return numbers.join(',');
}

function permitted(s){
 return s&&typeof s.id==='string'&&s.id.trim()&&s.enabled!==false&&s.authorised!==false&&typeof s.text==='string'&&s.text.trim()&&s.text.length<=30000;
}
const clean=s=>String(s??'').trim().replace(/\s+/g,' ');
const comparable=s=>clean(s).toLowerCase();
const citation=(source,line,quote)=>({sourceId:source.id,line,quote:clean(quote).slice(0,160),clause:clean(source.clause).slice(0,200)});
const colNames=[
 /^(?:nozzle |pipe |connection )?(?:tag|id|mark)$/,
 /^(?:z|elev(?:ation)?|height)$/,
 /^(?:azimuth|angle|bearing)$/,
 /^(?:outside diameter|outer diameter|od)$/,
 /^(?:wall(?: thickness)?|thickness|wt)$/,
 /^(?:service|duty)$/
];
function cells(line){
 // Embedded commas or newlines in cells are not supported by the project format.
 return line.split(',').map(x=>x.trim().replace(/^"([^"]*)"$/,'$1').trim());
}
function header(line){
 if(!line.includes(',')||line.length>400)return null;
 const cols=cells(line),order=[],columns=[];
 if(cols.length<4||cols.length>6)return null;
 for(const [j,v] of cols.entries()){
   const name=v.toLowerCase().replace(/[_()⟨⟩[\]]/g,' ').trim().replace(/\s+/g,' ');
   const m=name.match(/ (deg(?:rees?)?|°|mm|m|cm)$/);
   const i=colNames.findIndex(rx=>rx.test(m?name.slice(0,-m[0].length):name));
   if(i<0||order[i]!=null||m&&(i===0||i===5))return null;
   order[i]=j;columns[i]=m?.[1];
 }
 if([0,1,2,3].some(i=>order[i]==null))return null;
 return {order,columns,len:cols.length};
}
function connectionBlock(lines,start,h){
 const body=[];
 let index=start;
 for(;index<lines.length;index++){
   const line=lines[index].trim();
   if(!line||!line.includes(',')&&/^[\w /()-]+\s*[:=]/.test(line))break;
   const cols=cells(line);
   if(cols.length!==h.len||directives.test(line)||uncertain.test(line))return null;
   body.push(Array.from(h.order,i=>i==null?'':cols[i]).join(','));
   if(body.length>12)return null;
 }
 return body.length?{raw:body.join('\n'),end:index-1}:null;
}
function labelValue(d,fragment){
 const prefix=d.pattern.exec(fragment);
 if(!prefix)return null;
 let rest=fragment.slice(prefix[0].length).trim(),unit;
 // Also recognise legacy prompt annotations when used as labels.
 if(d.key==='eff')rest=rest.replace(/^\(0[–-]1\]\s*/,'');
 if(d.key==='filterSpec'||d.key==='filterCount')rest=rest.replace(/^\(optional\)\s*/i,'');
 // A supplied label unit is authoritative, including when the value repeats it.
 if(d.range){
   const match=/^(?:\(([^()]{1,20})\)|\[([^\[\]]{1,20})\]|([^\s=,:]{1,12})(?=\s*[:=,]))\s*/.exec(rest);
   if(match&&!/^[0-9.+-]/.test(match[0])){
     unit=match[1]||match[2]||match[3];
     rest=rest.slice(match[0].length);
   }
 }
 const sep=/^(?:[:=,]|\bis\b|\bare\b|\bof\b)\s*/i.exec(rest);
 if(sep)rest=rest.slice(sep[0].length).trim();
 else if(!d.range||!/^[-+−.\d]/.test(rest))return null;
 rest=rest.replace(/\.$/,'').trim();
 if(!rest||uncertain.test(rest)||directives.test(rest))return null;
 return {raw:rest,unit};
}
function forProject(source,add){
 const lines=source.text.split(/\r\n|\r|\n/);
 let inExample=false;
 for(let i=0;i<lines.length;i++){
   const line=lines[i].trim();
   if(!line){inExample=false;continue}
   if(/^(?:example|sample|illustrative|demo|assumed|typical|minimum|maximum|default)(?:s| values| data| schedule| inputs)?\s*:?$/i.test(line)){inExample=true;continue}
   if(inExample||line.length<4||line.length>2000||directives.test(line))continue;
   // A sentence boundary must not turn "Min. Bottom thickness" into a
   // nominal selection, or lose a qualification after a semicolon.
   const qualifiers=line.replace(/\bmax(?:imum)? (?:design )?(?:(?:liquid|fill) (?:level|height)|operating level)\b/gi,'')
     .replace(/\(optional\)(?=\s*[:=])/gi,'');
   if(uncertain.test(qualifiers))continue;
   const h=header(line);
   if(h){
     const block=connectionBlock(lines,i+1,h);
     if(block){
       add('nozzles',block.raw,source,i+2,lines[i+1],{columns:h.columns});
       i=block.end;
     }
     continue;
   }
   // Only label-anchored statements are read. Do not extract loose numerals.
   const fragments=/^shell thickness\(es\),\s*mm,\s*comma-separated/i.test(line)?[line]:line.split(/;\s*|\.\s+(?=[A-Za-z])|,\s+(?=[A-Za-z][A-Za-z /-]{1,54}\s*[:=])/);
   for(const fragment of fragments){
     const f=clean(fragment).replace(/^(?:[-•*] |the )/i,'')
       .replace(/^(shell thickness\(es\)),\s*mm,\s*comma-separated(?=\s*[:=])/i,'$1 (mm)');
     if(!f)continue;
     for(const d of definitions.values()){
       if(d.key==='review'||d.key==='nozzles')continue;
       const pair=labelValue(d,f);
       if(pair)add(d.key,pair.raw,source,i+1,fragment,{unit:pair.unit});
     }
   }
 }
}
function forStandard(source,add){
 const title=clean(source.title),edition=clean(source.edition),revision=clean(source.revision),clause=clean(source.clause);
 if(absent(title)||absent(edition)||!clause||directives.test(title+' '+edition+' '+revision+' '+clause))return;
 const book=[title,edition,revision].filter(Boolean).join(' · '),ref=book+' · '+clause;
 // The candidate is a bibliographic locator. Show the linked excerpt at
 // its actual line, never a manufactured quotation or inferred code decision.
 const lines=source.text.split(/\r\n|\r|\n/);
 const usable=s=>s.trim()&&!directives.test(s);
 const i=lines.findIndex(usable);
 if(i<0)return;
 add('code',book,source,i+1,lines[i]);
 add('clause',ref,source,i+1,lines[i]);
 const j=lines.findIndex(s=>usable(s)&&/\ballowable (?:tensile )?stress\b/i.test(s)&&/\bjoint (?:efficiency|factor)\b/i.test(s));
 if(j>=0)add('basis',ref,source,j+1,lines[j]);
 return {title,edition,revision};
}

// For an existing schedule allow additions only in blank wall and duty cells.
// Identity is the tag plus verified geometry, never the CSV row position.
const connections=text=>String(text||'').split(/\r?\n/).filter(x=>x.trim()).map(x=>x.split(',').map(v=>v.trim()));
function fillConnections(existing,raw,strict=false){
 const old=connections(existing),candidate=connections(raw);
 if(strict&&(old.length!==candidate.length||old.some((r,i)=>r[0]!==candidate[i][0])))throw Error('Retain the recorded connection tags and row order. Edit existing values in Design inputs.');
 let additions=0;
 const merged=old.map(r=>{
  const c=candidate.find(z=>z[0]===r[0]);
  if(!c)return r.join(',');
  if([1,2,3].some(n=>+c[n]!==+r[n])||r[4]&&+r[4]!==+c[4]||r[5]&&r[5]!==c[5])throw Error('Connection '+r[0]+' differs from the saved register. Reconcile it in Design inputs.');
  for(const n of [4,5])if(!r[n]&&c[n]){r[n]=c[n];additions++}
  return r.join(',');
 }).join('\n');
 if(!additions)throw Error('Complete a missing connection wall or duty.');
 return merged
}

function scan(p={},sources=[]){
 const rows=new Map();
 for(const d of fields)if(!recorded(p,d.key)&&applicable(d.key,p)){
   rows.set(d.key,{...d,optional:optional(d.key,p),status:'missing',candidates:[]});
 }
 if(recorded(p,'nozzles')&&connections(p.nozzles).some(r=>!r[4]||!r[5])){
   const d=fields.find(f=>f.key==='nozzles');
   rows.set(d.key,{...d,label:'Missing nozzle walls and duties',initial:p.nozzles,guide:'Complete only empty wall and service columns. Keep the original tag, elevation, angle, outside diameter and row order.',optional:false,status:'missing',candidates:[]});
 }
 const seen=new Map(),books=[];
 function add(key,raw,source,line,quote,opts={}){
   const row=rows.get(key);
   if(!row)return;
   try{
     let value=validateValue(key,raw,p,{...opts,requireUnits:true});
     if(row.initial)value=fillConnections(row.initial,value);
     const id=source.id+'\n'+comparable(value);
     if(!seen.has(key))seen.set(key,new Set());
     if(seen.get(key).has(id))return;
     seen.get(key).add(id);
     if(!row.candidates.length)row.status='suggested';
     else if(comparable(row.candidates[0].value)!==comparable(value))row.status='conflict';
     if(row.candidates.length<24)row.candidates.push({value,...citation(source,line,quote)});
     else if(row.status==='conflict'&&row.candidates.every(c=>comparable(c.value)===comparable(row.candidates[0].value)))
       row.candidates[23]={value,...citation(source,line,quote)};
   }catch{/* Ambiguous, unsafe or out-of-range data stays unresolved. */}
 }
 for(const source of Array.isArray(sources)?sources:[]){
   if(!permitted(source))continue;
   if(source.kind==='project')forProject(source,add);
   if(source.kind==='standard'){
     const book=forStandard(source,add);
     if(book)books.push(book);
   }
 }
 // Preserve candidates for human reconciliation. Never silently pick an edition,
 // a schedule with a different course count, or incompatible paired geometry.
 const single=key=>rows.get(key)?.status==='suggested'?rows.get(key).candidates[0].value:undefined;
 function conflict(keys,note){
   for(const key of keys){
     const row=rows.get(key);
     if(row?.candidates.length){row.status='conflict';row.guide+=' '+note}
   }
 }
 const count=single('count'),thickness=single('thickness'),roofType=single('roofType');
 if(thickness&&thickness.includes(',')&&count&&thickness.split(',').length!==+count)
   conflict(['thickness','count'],'Reconcile the number of courses with the schedule.');
 if(roofType==='Open'&&single('roof'))conflict(['roofType','roof'],'Resolve the open tank and roof plate discrepancy.');
 if(roofType&&roofType!=='Cone roof'&&single('rise'))conflict(['roofType','rise'],'Resolve the roof form and rise discrepancy.');
 if(single('annular')==='0'&&single('annularThickness'))conflict(['annular','annularThickness'],'Confirm whether the annular ring is present.');
 if(single('filterCount')==='0'&&single('filterSpec'))conflict(['filterCount','filterSpec'],'Confirm whether the filter is installed.');
 const width=single('floorWidth'),length=single('floorLength');
 if(width&&length&&p.diameter**2/(+width*+length)>650)conflict(['floorWidth','floorLength'],'These dimensions exceed the floor preview capacity.');
 // Preserve an existing design basis. A differently labelled register entry
 // must be reconciled, including the case where the code field is already set.
 const tokens=s=>' '+comparable(s).replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const mismatched=recorded(p,'code')&&books.some(book=>[book.title,book.edition,book.revision]
   .some(t=>t&&!tokens(p.code).includes(tokens(t))));
 if(mismatched||rows.get('code')?.status==='conflict'){
   conflict(['clause','basis'],'Resolve the governing publication and edition first.');
 }
 return Array.from(rows.values());
}

// Topic references are shown separately from project proposals. "Minimum" and
// similar terms are useful here even though they cannot establish a chosen size.
const topics={
 product:/\b(?:stored (?:liquid|product)|product classification|liquid service|service fluid)\b/i,
 level:/\b(?:(?:liquid|fill) (?:level|height)|freeboard|overfill)\b/i,
 liquidDensity:/\b(?:(?:fluid|product|liquid) density|specific gravity|density of (?:the )?liquid)\b/i,
 flowIn:/\b(?:inlet flow|inflow|filling rate|fill rate)\b/i,
 flowOut:/\b(?:outlet flow|outflow|emptying rate|withdrawal rate)\b/i,
 operatingTemp:/\boperating temp(?:erature)?s?\b/i,
 designTemp:/\bdesign (?:metal )?temp(?:erature)?s?\b/i,
 materialTempLimit:/\b(?:temperature limits?|maximum (?:metal|material) temperature|material temperature|temperature range)\b/i,
 tempRef:/\b(?:temperature limits?|permissible temperature|material temperature|temperature range)\b/i,
 count:/\b(?:shell courses?|course heights?|course widths?)\b/i,
 plates:/\b(?:plates per course|shell plate layout|vertical (?:shell )?(?:seams?|joints?))\b/i,
 thickness:/\b(?:shell (?:course |plate |design )?thickness(?:es)?|thickness of (?:the )?shell|shell plates?)\b/i,
 material:/\b(?:material grade|plate (?:material|specification|grade)|steel grades?|materials? selection)\b/i,
 density:/\b(?:(?:metal|plate|steel) density|density of (?:the )?(?:steel|plate|metal))\b/i,
 roofType:/\b(?:(?:cone|conical|flat|fixed|floating) roofs?|open[- ]top tanks?|roof types?)\b/i,
 rise:/\b(?:roof (?:slope|rise|pitch)|slope of (?:the )?roof)\b/i,
 roof:/\b(?:roof (?:plate |skin )?thickness|roof plates?|thickness of (?:the )?roof)\b/i,
 bottom:/\b(?:(?:bottom|floor) (?:plate |field )?thickness|bottom plates?|floor plates?)\b/i,
 annular:/\b(?:annular (?:plate |ring )?(?:width|plates?)|width of (?:the )?annular)\b/i,
 annularThickness:/\b(?:annular (?:plate |ring )?thickness|thickness of (?:the )?annular|annular plates?)\b/i,
 floorWidth:/\b(?:(?:bottom|floor) (?:plate |stock )?width|width of (?:the )?(?:floor|bottom) plate)\b/i,
 floorLength:/\b(?:(?:bottom|floor) (?:plate |stock )?length|length of (?:the )?(?:floor|bottom) plate)\b/i,
 nozzles:/\b(?:nozzles?|manways?|manholes?|shell openings?)\b/i,
 pipeMaterial:/\b(?:pipe material|nozzle neck|pipe grades?|piping specification)\b/i,
 pipeDensity:/\b(?:pipe (?:metal |material )?density|density of (?:the )?pipe)\b/i,
 filterSpec:/\b(?:strainers?|filters?|filtration)\b/i,filterCount:/\b(?:strainers?|filters?|filtration)\b/i,
 weldMethod:/\b(?:welding (?:process|method)|weld process|smaw|saw welding|gtaw|gmaw)\b/i,
 wps:/\b(?:wps|pqr|weld(?:ing)? procedure|procedure qualification)\b/i,
 heat:/\b(?:heat treatment|preheat|interpass|pwht|soak(?:ing)? time)\b/i,
 code:/\b(?:scope|applicability|edition|design basis|governing code)\b/i,
 clause:/\b(?:scope|applicability|normative references?)\b/i,
 site:/\b(?:(?:wind|seismic|site|snow) loads?|foundations?|load cases?|site conditions)\b/i,
 ca:/\b(?:corrosion allowances?|allowance for corrosion)\b/i,
 stress:/\b(?:allowable (?:tensile )?stress(?:es)?|design stress(?:es)?|permissible stress)\b/i,
 eff:/\b(?:joint (?:factor|efficienc(?:y|ies))|efficiency of (?:the )?joint)\b/i,
 basis:/\b(?:allowable (?:tensile )?stress(?:es)?|joint (?:factor|efficiency))\b/i,
 review:/\b(?:inspection records?|inspection plans?|review records?|independent review|hold points?)\b/i
};
function references(row,sources=[]){
 const key=typeof row==='string'?row:row?.key,re=definitions.has(key)?topics[key]:null;
 const matches=[];
 if(!re)return matches;
 for(const source of Array.isArray(sources)?sources:[]){
   if(source?.kind!=='standard'||!permitted(source))continue;
   // Avoid splitting and normalising an entire publication for every field.
   // Irregular spacing could hide a hit, so still check those lines individually.
   if(!re.test(source.text)&&!/ {2}|[^\S\r\n ]/.test(source.text))continue;
   const lines=source.text.split(/\r\n|\r|\n/);
   for(let index=0;index<lines.length;index++){
     const line=clean(lines[index]);
     const m=re.exec(line);
     if(!m||directives.test(line))continue;
     const start=Math.max(0,m.index-54);
     matches.push(citation(source,index+1,line.slice(start,start+160)));
     if(matches.length===4)return matches;
     break;
   }
 }
 return matches;
}
const api=Object.freeze({fields:Object.freeze(fields),scan,validateValue,references,fillConnections});
root.Review64Core=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);

// Draft values are isolated from evidence extraction and from the saved job.
globalThis.Draft118 = (function(){
const topics=[
 ['material density','§4.2.2(a), §4.2.9 and Table 5.2a · confirm grade, toughness and thickness'],
 ['liquidDensity level product ca','§5.3 and §5.6.3 · confirm service, corrosion and design head'],
 ['count plates thickness stress eff','§§5.1, 5.6.1–5.6.4 · PDF pp. 65–68 and following'],
 ['roofType rise roof','§5.10.2.2 and §5.10.4 · plate and supported cone requirements'],
 ['bottom floorWidth floorLength','§5.4 and §5.1.5.4–5 · PDF p. 62 and weld details'],
 ['annular annularThickness','§5.5 · PDF pp. 63–65 · verify whether a ring is needed'],
 ['pipeMaterial pipeDensity nozzles','§4.5 and §5.7 · neck, opening and reinforcement'],
 ['heat weldMethod wps','§§5.1, 7 and 9 · verify procedure and qualification'],
 ['designTemp operatingTemp materialTempLimit tempRef','§1, §4 and Annex M · check temperature range'],
 ['site','§5.2 and Annexes B and E · obtain site loads and soil report']
];
function ref(k){
 if(['flowIn','flowOut'].includes(k))return 'API 2000 · 7th §3.3.2 · normal venting. Confirm actual pump rates.';
 const t=topics.find(([keys])=>keys.split(' ').includes(k));
 return t?'API 650 · 14th '+t[1]:''
}
function propose(p,rows,q=''){
 const D=p.diameter,H=p.height,ideas={};
 if(rows.some(r=>['material','ca','stress','eff','count','level','liquidDensity','designTemp','code','roofType'].includes(r.key)&&r.status!=='missing'))return ideas;
 if(!(D>=3&&D<=60&&H>=2&&H<=30)||p.code&&!/650.*14/i.test(p.code)||/floating|stainless|cryogenic|horizontal|pressuri[sz]ed|aluminium|aluminum|dome roof/i.test(q+' '+p.material))return ideas;
 const open=k=>rows.some(r=>r.key===k&&r.status==='missing'&&!r.initial&&!r.candidates.length);
 function put(k,v,why){if(open(k))ideas[k]={value:String(v),why,ref:ref(k)}}
 const count=p.count||Math.ceil(H/2.4),ca=p.ca??3;
 if(!Number.isInteger(count)||count<1||count>60||ca<0)return ideas;
 put('count',count,'Concept layout targets courses up to 2.4 m. Check plate width and seam placement.');
 put('plates',12,'Twelve visual sectors per course. Confirm rolling length and stock.');
 put('floorWidth',+Math.max(2,D/15).toFixed(3),'Concept stock width in metres. Approve together with length.');
 put('floorLength',+Math.max(6,D/5).toFixed(3),'Concept stock length in metres. Confirm supplier availability.');
 put('ca',3,'Trial allowance from your example sheet. Confirm service and design life.');
 if(!p.material&&open('material'))put('material','ASTM A36M','Candidate plate only. Check temperature, group, thickness and certification.');
 const steel=ideas.material||/^(ASTM )?A36M?$/i.test(p.material);
 if(steel)put('density',7850,'Typical carbon steel density in kg/m³. Verify the material record.');
 if(!p.pipeMaterial)put('pipeMaterial','ASTM A106 Grade B','Candidate carbon steel neck. Confirm pipe class and compatibility.');
 if(ideas.pipeMaterial)put('pipeDensity',7850,'Trial carbon steel density in kg/m³.');
 if(p.roofType!=='Open'){
   put('roofType','Cone roof','Supported cone concept. Supports require separate design.');
   if(ideas.roofType||p.roofType==='Cone roof')put('rise',+(D*.08).toFixed(3),'Concept rise of 8% of diameter. Confirm slope and framing.');
   if(steel&&ca<=20)put('roof',Math.ceil(5+ca),'Trial 5 mm plus assumed common allowance. Loads may govern.');
 }
 if(steel&&ca<=20)put('bottom',Math.ceil(6+ca),'Trial 6 mm plus common allowance. Check the floor allowance separately.');
 const G=p.liquidDensity?p.liquidDensity/1000:/water/i.test(p.product)?1:/diesel/i.test(p.product)?.84:null;
 if(G)put('liquidDensity',Math.round(G*1000),'Illustrative service density in kg/m³. Verify product at temperature.');
 if(steel&&G&&count<=60&&ca<=20&&(p.designTemp==null||p.designTemp>=0&&p.designTemp<=93)&&(p.eff==null||p.eff===1)&&(!p.stress||p.stress===160)&&(p.count||open('count'))){
   const head=p.level??H;
   if(head-(count-1)*H/count>.3&&head<=H&&(open('liquidDensity')||p.liquidDensity)){
    const a=Array.from({length:count},(_,i)=>Math.ceil(Math.max(D<15?(!i&&D>3.2?6:5):D<36?6:8,4.9*D*G*(head-i*H/count-.3)/160+ca,4.9*D*(H-i*H/count-.3)/171)));
    if(Math.max(...a)<=40)put('thickness',a.join(','),'Trial one-foot sizes in mm, bottom first. OD proxy '+D+' m, '+count+' courses, product/test heads '+head+'/'+H+' m, SG '+G+', CA '+ca+' mm, A36M 160/171 MPa, full joints and atmospheric duty assumed. Rounded up to whole mm. Confirm every basis and available gauges.');
   }
 }
 return ideas
}
return {propose,ref}
})();
