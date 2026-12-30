(function(root){'use strict';
const clean=(x,n=10000)=>String(x??'').trim().slice(0,n);
const name=x=>{let s=clean(x,80);if(!s||/[\u0000-\u001f\u007f]/.test(s))throw Error('Enter a name (1–80 characters).');return s};
const rules=[
 [/freecad|step|fcstd|fem|finite element|plate layout|nozzle|cad/i,['FreeCAD Engineering Centre','Professional CAD Exchange']],
 [/build|create|design|fabricat|new tank/i,['Tank Creator','3D Workspace','Technical Drawings','Engineering Studio','Code & Design Basis','Material Takeoff']],
 [/drawing|dxf|cad|model|3d/i,['3D Workspace','Technical Drawings','Drawing Intelligence','Drawing Revisions']],
 [/capacity|volume|dip|calculation|thickness|hydrostatic/i,['Capacity / Dip Tables','Engineering Studio','Calculation Verification Centre','UT / Thickness']],
 [/inspect|checklist|ndt|mfl|corrosion|settlement/i,['Inspection Planner','Inspection Checklist','Field Evidence','Floor / MFL','Corrosion Intelligence Pro','Settlement']],
 [/repair|risk|integrity|fitness/i,['Repair Intelligence','Risk Screening Centre','Integrity Management']],
 [/research|search|standard|api 65|code|reference/i,['Free Engineering Research','API Topic Library','Licensed Standards','Private Knowledge Centre','Engineering Compliance Centre']],
 [/report|handover|summary/i,['Reports','Report & Handover Centre']],
 [/file|document|photo|evidence/i,['Jobs & Files','Field Evidence','Private Knowledge Centre','Photos']],
 [/ai|copilot|chatgpt|manus/i,['AI Workbench','AI & Search Setup']]
];
function plan(q,nav){q=clean(q);if(!q)throw Error('Enter a question or request.');let matches=new Set;for(const [rx,list] of rules)if(rx.test(q))for(const n of list)if(nav.includes(n))matches.add(n);let lower=q.toLowerCase();for(const n of nav)if(n!=='AI Home'&&(lower.includes(n.toLowerCase())||lower===n.toLowerCase()))matches.add(n);if(!matches.size)for(const n of ['AI Engineer','Knowledge Library','Dashboard'])if(nav.includes(n))matches.add(n);const topic=/corrosion|thickness|pitting/i.test(q)?'corrosion':/settlement|foundation/i.test(q)?'settlement':/weld|fabricat/i.test(q)?'fabrication':/inspection|integrity|risk/i.test(q)?'integrity':'design';return {question:q,tools:[...matches],topic,build:/build|create|design|new tank|fabricat/i.test(q)}}
function geometry(math,tank,courses){let m=math.model(tank,courses);return {diameterM:m.D,heightM:m.H,liquidLevelM:m.L,grossM3:math.capacity(m,m.H),liquidM3:m.L===null?null:math.capacity(m,m.L),warnings:[...m.warnings,'Geometry only; no design loads, code compliance or fabrication approval.']}}
function draft(tankNumber,d,h,l,roof){let tank={tankNumber:clean(tankNumber,80),diameterM:Number(d),shellHeightM:Number(h),maxLiquidLevelM:String(l).trim()===''?null:Number(l),roofType:roof||'Unknown',roofRiseM:null};if(!tank.tankNumber||!String(d).trim()||!String(h).trim())throw Error('Enter tank name, diameter and shell height.');return tank}
const inspection=['Confirm asset identity, service and design basis.','Review prior approved inspection reports, repairs and applicable licensed edition.','Record shell, roof, bottom, foundation and nozzle observations with traceable locations.','Plan qualified NDT and settlement measurements with calibration records.','Record limitations, outstanding findings and qualified review. No inspection interval or acceptance criteria assigned.'];
function validate(x){if(x===undefined)return;if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['name','sessions'].includes(k))||typeof x.name!=='string'||x.name.length>80||!Array.isArray(x.sessions)||x.sessions.length>250||JSON.stringify(x).length>12e6)throw Error('Invalid AI Home history');let ids=new Set;for(const r of x.sessions){if(!r||typeof r.id!=='string'||ids.has(r.id)||typeof r.question!=='string'||r.question.length>10000||!Array.isArray(r.tools)||r.tools.some(t=>typeof t!=='string')||!Array.isArray(r.events)||!r.events.every(v=>v&&typeof v.label==='string'&&typeof v.status==='string'&&typeof v.at==='string')||typeof r.answer!=='string')throw Error('Invalid AI Home session');ids.add(r.id)}}
const api={clean,name,plan,geometry,draft,inspection,validate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TankHome52Core=api;
})(globalThis);
