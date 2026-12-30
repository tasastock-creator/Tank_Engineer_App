/* Revision 067. A design owns its asset and an independent field record.
 * Association uses immutable IDs. Never attach by a tag, name or dimensions. */
(function(root){
'use strict';
const date=()=>new Date().toISOString();
const blank=x=>x==null?'':x;
const jobs=s=>s.home52?.sessions?.filter(x=>x.project)||[];
const find=(s,id=s.active?.tankId)=>jobs(s).find(x=>x.tankId===id&&s.tanks.some(t=>t.id===id&&t.homeSessionId===x.id));
const asset=(s,row)=>s.tanks.find(t=>t.homeSessionId===row?.id&&row&&t.id===row.tankId);
const latest=s=>jobs(s).filter(r=>asset(s,r)).sort((a,b)=>(b.jobOrder||0)-(a.jobOrder||0))[0];
const standardFields={tankNumber:'tag',service:'product',diameterM:'diameter',shellHeightM:'height',maxLiquidLevelM:'level',specificGravity:'liquidDensity',constructionCode:'code',material:'material',designTempC:'designTemp',corrosionAllowanceMm:'ca',roofType:'roofType',roofRiseM:'rise'};
const labels=()=>Object.fromEntries([...TankProject59.fields,...Rev61.extra,['nozzles','Shell connections'],['roofType','Roof type'],['access','Access study'],['accessType','Access arrangement'],['siteView','Show site context'],['illustrative','Illustrative mode']]);
function select(s,id,inspectionId){
 const t=s.tanks.find(x=>x.id===id);if(!t)return false;
 const site=s.sites.find(x=>x.id===t.siteId);if(!site)return false;
 const rows=s.inspections.filter(x=>x.tankId===id).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const current=rows.find(x=>x.id===inspectionId)||rows.find(x=>x.id===t.lastInspection62)||rows.find(x=>!x.designDraft)||rows[0];
 s.active={clientId:site.clientId,siteId:t.siteId,tankId:t.id,inspectionId:current?.id||''};return true
}
function managed(s,id){return s.tanks.find(x=>x.id===id)?.homeSessionId}
function check(s){
 const tankIds=new Set(),codes=new Set(),homeIds=new Set();
 for(const t of s.tanks||[])if(t.homeSessionId){
   if(homeIds.has(t.homeSessionId))throw Error('Duplicate design link. Resolve the duplicate before importing.');
   homeIds.add(t.homeSessionId);
   const r=find(s,t.id);if(!r||!r.jobCode||!/^J-\d{4,}$/.test(r.jobCode)||codes.has(r.jobCode)||tankIds.has(t.id))throw Error('Incomplete or duplicate design link for '+t.tankNumber);
   if(!s.inspections.some(i=>i.tankId===t.id&&i.id===r.designInspectionId))throw Error('Missing design record for '+r.jobCode);
   Rev61.build(r.project);
   if(!Array.isArray(r.designHistory)||r.designHistory.length>15||r.designHistory.some(h=>!Number.isInteger(h?.n)||!Array.isArray(h.changes)||h.changes.some(c=>!Array.isArray(c)||c.length!==3)))throw Error('Invalid design history for '+r.jobCode);
   codes.add(r.jobCode);tankIds.add(t.id)
 }
 for(const r of jobs(s))if(r.tankId&&!asset(s,r))throw Error('Unmatched Home job. Original device data has been retained.');
}
const nextNumber=s=>Math.max(0,Number(s.nextJob62)||0,...jobs(s).map(r=>parseInt(String(r.jobCode).slice(2),10)||0))+1;
function create(s,row,b,uid){
 let no=nextNumber(s);
 const number=String(no).padStart(4,'0'),id=uid('ASSET'),inspectionId=uid('DRAFT');
 s.nextJob62=no;
 let client=s.clients.find(c=>c.homeGroup62);
 if(!client){client={id:uid('CUSTOMER'),name:'Home projects',homeGroup62:true,notes:'Design workspace. Assign client details before issuing.'};s.clients.push(client)}
 let site=s.sites.find(c=>c.clientId===client.id&&c.homeGroup62);
 if(!site){site={id:uid('SITE'),clientId:client.id,name:'Unassigned site',homeGroup62:true,location:''};s.sites.push(site)}
 const t={id,siteId:site.id,homeSessionId:row.id,notes:'',lastInspection62:inspectionId};
 s.tanks.push(t);
 Object.assign(row,{tankId:id,jobCode:'J-'+number,designInspectionId:inspectionId,designHistory:[],designVersion:0});
 s.inspections.push({id:inspectionId,tankId:id,date:String(row.date||date()).slice(0,10),type:'Design review',designDraft:true,inspector:'',status:'Draft',scope:'Design and evidence collection. No field inspection completed.',notes:'',reportTitle:'Design review',revision:'0',preparedBy:'',reviewedBy:'',approvedBy:'',executiveSummary:'',conclusion:''});
 (s.assetTags24??=[]).push({id:uid('TAG'),tankId:id,code:'TE-'+row.jobCode,createdAt:date()});
 return t
}
function attach(s,r,uid,opts={}){
 if(!r?.project)return;
 const base=s.home52.sessions.find(x=>x.id===r.id&&x!==r),prior=opts.previous||base;
 let t=asset(s,r);
 if(!t&&r.tankId)throw Error('Home project link is invalid. Reopen the saved job.');
 const fresh=!t;
 if(fresh&&(!r.project.tag||r.project.tag==='Concept tank')){
   r.project={...r.project,tag:'TK-'+String(nextNumber(s)).padStart(4,'0')};
 }
 const b=Rev61.build(r.project),p=b.p,old=prior?.project||(!fresh?r.project:null);
 if(!t)t=create(s,r,b,uid);
 const id=t.id;
 const changeKeys=Object.keys(labels()).filter(k=>String(blank(old?.[k]))!==String(blank(p[k])));
 const displayChange=changeKeys.length===1&&changeKeys[0]==='illustrative';
 const changed=fresh||changeKeys.length>0;
 if(changed){
   const when=opts.migrating?r.date||date():date();
   r.designHistory=Array.isArray(r.designHistory)?r.designHistory.slice(-14):[];
   if(!displayChange){
    r.designVersion=(Number(r.designVersion)||0)+1;
    const changes=fresh?[]:changeKeys.map(k=>[labels()[k],String(blank(old?.[k])).slice(0,900),String(blank(p[k])).slice(0,900)]);
    r.designHistory.push({n:r.designVersion,at:when,via:opts.via||(opts.migrating?'Recovered from Saved Work':fresh?'Created in AI Home':'Home design inputs'),changes});
    r.updatedAt=when;
    r.jobOrder=s.lastJobOrder62=Math.max(0,s.lastJobOrder62||0,...jobs(s).map(x=>x.jobOrder||0))+1;
   }
   for(const [k,v] of Object.entries(standardFields))t[k]=blank(p[v]);
   t.specificGravity=p.liquidDensity==null?'':p.liquidDensity/1000;
   t.roofRiseM=p.roofType==='Cone roof'?p.rise:'';
   t.annular=p.annular==null?'':p.annular>0?'Yes':'No';
   Object.assign(t,{bottomThicknessMm:blank(p.bottom),roofThicknessMm:blank(p.roof),metalDensity:blank(p.density),operatingTempC:blank(p.operatingTemp),designRef62:r.jobCode,
     annularThicknessMm:blank(p.annularThickness),pipeMaterial:p.pipeMaterial,pipeDensity:blank(p.pipeDensity),
     weldMethod:p.weldMethod,filterSpec:p.filterSpec,filterCount:blank(p.filterCount)});
   const syncLayout=(key,data)=>{
    let arr=s[key]??=[],l=arr.find(x=>x.tankId===id);
    if(!l){l={id:uid('LAYOUT'),tankId:id,seamRotationDeg:0,seamOffsetDeg:0};arr.push(l)}Object.assign(l,data)
   };
   syncLayout('shellLayouts',{defaultPlateCount:blank(p.plates),layoutStudy:!p.plates});
   syncLayout('floorLayouts',{plateWidthM:blank(p.floorWidth),plateLengthM:blank(p.floorLength),annular:t.annular,annularWidthM:blank(p.annular),annularThicknessMm:blank(p.annularThickness),layoutStudy:!p.floorWidth||p.annular==null});
   const courses=s.shellCourses??=[],nx=s.nozzles??=[],owns=v=>v.tankId===id&&v.designSource62===r.id;
   const thicknesses=p.thickness?p.thickness.split(',').map(Number):[];
   const freshCourses=Array.from({length:p.count||0},(_,j)=>{
    let prev=courses.find(v=>owns(v)&&v.course===j+1);
    return {...prev,id:prev?.id||uid('COURSE'),tankId:id,course:j+1,heightM:p.height/p.count,nominalMm:thicknesses[j]??thicknesses[0]??'',jointEfficiency:blank(p.eff),material:p.material,notes:prev?.notes||'',designSource62:r.id}
   });
   const entered=p.nozzles?b.spec.nozzles:[];
   const current=entered.map(v=>{
    let prev=nx.find(x=>owns(x)&&x.tag===v.tag);
    return {condition:'Unassessed',repPad:'Unconfirmed',rating:'',material:'',notes:'',type:/^(mh|man)/i.test(v.tag)?'Manway':'Shell nozzle',...prev,id:prev?.id||uid('NZ'),tankId:id,designSource62:r.id,tag:v.tag,angleDeg:v.angle,elevationM:v.z,service:v.service||'',size:'OD '+v.od+' mm',odMm:v.od,wallMm:blank(v.wall),course:p.count?Math.min(p.count,1+Math.floor(v.z*p.count/p.height)):''}
   });
   // Retain field observations when a design item is removed. Never reassign them by row number.
   const retained=nx.filter(x=>owns(x)&&!current.some(y=>y.id===x.id)&&(x.notes||x.condition&&x.condition!=='Unassessed'||x.repPad&&x.repPad!=='Unconfirmed'||x.rating||x.material));
   for(const x of retained){delete x.designSource62;x.notes='Former design connection · '+(x.notes||'')}
   (s.retiredCourseNotes62??=[]).push(...courses.filter(x=>owns(x)&&x.notes&&!freshCourses.some(y=>y.id===x.id)));
   s.shellCourses=courses.filter(x=>!owns(x)).concat(freshCourses);
   s.nozzles=nx.filter(x=>!owns(x)).concat(current);
 }
 r.project=p;r.geometry=b.geometry;r.revision='051';
 if(opts.activate!==false&&(fresh||opts.force||changed)&&s.active.tankId!==id)select(s,id);
 return b
}
function migrate(s,uid){
 const todo=jobs(s).filter(r=>!r.tankId).reverse();let recovered;
 for(const row of todo){
  try{attach(s,row,uid,{migrating:true,activate:false});recovered=row;delete row.linkError}
  catch(e){row.linkError=String(e.message).slice(0,170)}
 }
 if(recovered&&(!s.initialisedJobs62||!s.active.tankId))select(s,recovered.tankId);
 s.initialisedJobs62=true;return recovered
}
function detach(s,id){
 const r=jobs(s).find(x=>x.id===id),t=asset(s,r);if(!t)return;
 root.Records65?.detach(s,id);root.Review64Sources?.detach(s,id);delete t.homeSessionId;delete t.designRef62;
 for(let a of [...s.shellCourses,...s.nozzles])if(a.designSource62===id)delete a.designSource62;
 const next=latest(s);if(s.active.tankId===t.id&&next)select(s,next.tankId)
}
function edit(s,raw,via,uid){
 const row=find(s);if(!row)throw Error('Select a linked design first.');
 const r=structuredClone(row);r.project={...row.project,...raw};
 const b=attach(s,r,uid,{previous:row,via});
 if(r.designVersion!==row.designVersion){
  r.answer='Updated design · '+b.geometry.grossM3+' m³ gross cylindrical volume. Review the current design inputs and open engineering checks.';
  r.followup='';r.events=[...(r.events||[]).slice(-48),{label:'Design updated',status:'Complete',detail:via+' · '+r.jobCode+' · v'+r.designVersion,at:date()}]
 }
 Object.assign(row,r);return row
}
let cachedId='',cachedInput='',cachedBundle=null;
function bundle(s){
 const row=find(s);if(!row)return null;
 const key=JSON.stringify(row.project);
 if(row.id!==cachedId||key!==cachedInput){const next=Rev61.build(row.project);cachedInput=key;cachedId=row.id;cachedBundle=next}
 return cachedBundle
}
function remember(s){
 const t=s.tanks.find(x=>x.id===s.active.tankId);if(!t)return;
 if(t.homeSessionId&&s.inspections.some(i=>i.id===s.active.inspectionId&&i.tankId===t.id))t.lastInspection62=s.active.inspectionId;
}
root.Job62={jobs,find,asset,latest,select,managed,check,attach,migrate,detach,edit,bundle,remember,standardFields}
})(globalThis);
