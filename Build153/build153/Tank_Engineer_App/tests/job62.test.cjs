// node --test tests/job62.test.cjs
// Uses only synthetic records. No browser, server or stored user dataset required.
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../js/sheets61.js');
global.TankProject59=require('../js/project59-core.js');
global.TankHome52Core=require('../js/home52-core.js');
require('../js/rev61-core.js');
require('../js/job62.js');
const J=global.Job62,H=global.TankHome52Core;
function sequence(){
  let n=0;
  return prefix=>prefix+'-'+(++n);
}
function makeState(){
  return {
    clients:[{id:'client',name:'Existing client'}],
    sites:[{id:'site',clientId:'client',name:'Existing site'}],
    tanks:[{id:'original',siteId:'site',tankNumber:'TK-0001',diameterM:20,shellHeightM:12}],
    inspections:[{id:'original-inspection',tankId:'original',date:'2023-03-12'}],
    active:{clientId:'client',siteId:'site',tankId:'original',inspectionId:'original-inspection'},
    nozzles:[],shellCourses:[],assetTags24:[],ut:[],findings:[],home52:{name:'Test engineer',sessions:[]}
  };
}
function session(id,patch={}){
  const question='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, drawings and calculations.';
  return {id,date:'2026-12-23T10:30:00.000Z',tools:[],question,events:[],answer:'',status:'Concept review',
    project:{...TankProject59.parse(question),...patch}};
}
function fixture(patch={},id='S1'){
  const s=makeState(),uid=sequence(),row=session(id,patch);
  s.home52.sessions.push(row);
  J.attach(s,row,uid);
  return {s,uid,row,tank:J.asset(s,row)};
}
const valve='N1,1.35,145,350,8,Inlet';
const recorded={tag:'DIESEL-42',count:5,plates:12,thickness:'12,10,8,8,6',level:8.5,liquidDensity:835,
  material:'Synthetic grade',eff:.85,ca:1.5,nozzles:valve+'\nMH1,1.2,175,800,,Access',
  floorWidth:2,floorLength:6,annular:.9,roofType:'Cone roof',rise:1.2,roof:5,bottom:8,designTemp:70,operatingTemp:25};
test('A project creates an independent asset, draft inspection, site, asset tag and active job',()=>{
  const {s,row,tank}=fixture();
  assert.equal(row.jobCode,'J-0001');
  assert.notEqual(tank.id,'original');
  assert.equal(tank.homeSessionId,row.id);
  assert.equal(tank.designRef62,row.jobCode);
  assert.equal(s.tanks[0].homeSessionId,undefined);
  assert.equal(s.inspections.find(i=>i.id===row.designInspectionId).designDraft,true);
  assert.equal(s.assetTags24.find(t=>t.tankId===tank.id).code,'TE-J-0001');
  assert.deepEqual(s.active,{tankId:tank.id,inspectionId:row.designInspectionId,siteId:tank.siteId,
    clientId:s.sites.find(x=>x.id===tank.siteId).clientId});
  assert.equal(J.find(s),row);assert.equal(J.latest(s),row);assert.equal(J.managed(s,tank.id),row.id);
  assert.equal(row.designVersion,1);assert.equal(row.designHistory.length,1);
  assert.equal(row.revision,'051');
  H.validate(s.home52);J.check(s);
});
test('Illustrative roof, courses, floor, level and nozzles never become field records',()=>{
  const {s,tank}=fixture();
  const b=J.bundle(s);
  assert.equal(b.spec.roof,'cone');assert.equal(b.spec.nozzles.length,3);assert.equal(b.spec.count,5);
  assert.equal(tank.roofType,'Unknown');assert.equal(tank.roofRiseM,'');assert.equal(tank.specificGravity,'');
  assert.equal(tank.maxLiquidLevelM,'');assert.equal(tank.annular,'');
  assert.equal(s.floorLayouts[0].plateWidthM,'');assert.equal(s.shellLayouts[0].defaultPlateCount,'');
  for(const k of ['shellCourses','nozzles','ut','findings'])assert.equal(s[k].length,0,k);
});
test('Entered geometry, SG, course thicknesses, layout and nozzle positions stay linked by ID',()=>{
  const {s,tank,row}=fixture(recorded);
  assert.deepEqual([tank.roofType,tank.roofRiseM,tank.maxLiquidLevelM,tank.specificGravity,tank.bottomThicknessMm,
    tank.roofThicknessMm,tank.operatingTempC,tank.designTempC,tank.corrosionAllowanceMm],
    ['Cone roof',1.2,8.5,.835,8,5,25,70,1.5]);
  assert.equal(s.shellLayouts[0].defaultPlateCount,12);assert.equal(s.floorLayouts[0].annularWidthM,.9);
  assert.deepEqual(s.shellCourses.map(x=>x.nominalMm),[12,10,8,8,6]);
  assert.ok(s.shellCourses.every(x=>x.heightM===2.4&&x.tankId===tank.id&&x.designSource62===row.id));
  assert.equal(s.nozzles.length,2);
  assert.deepEqual([s.nozzles[0].angleDeg,s.nozzles[0].elevationM,s.nozzles[0].odMm,s.nozzles[0].wallMm],[145,1.35,350,8]);
  assert.equal(s.nozzles[1].type,'Manway');
  assert.equal(s.nozzles[1].wallMm,'');
  assert.equal(s.nozzles[0].condition,'Unassessed');
});
test('Repeated tags and dimensions cannot merge two Home jobs or the old tank',()=>{
  const {s,uid,row,tank}=fixture(recorded);
  const twin=session('S2',recorded);s.home52.sessions.unshift(twin);J.attach(s,twin,uid);
  assert.notEqual(row.tankId,twin.tankId);assert.notEqual(row.designInspectionId,twin.designInspectionId);
  assert.equal(twin.jobCode,'J-0002');assert.equal(J.latest(s),twin);
  assert.equal(s.clients.length,2);assert.equal(s.sites.length,2);
  const original=structuredClone(row);
  J.edit(s,{diameter:16,height:9},'Dimension review',uid);
  assert.equal(J.bundle(s).geometry.diameterM,16);assert.deepEqual(row,original);
  assert.equal(J.select(s,tank.id),true);assert.equal(J.find(s),row);
  assert.equal(J.bundle(s).geometry.diameterM,20);
  assert.equal(J.select(s,'original'),true);assert.equal(J.bundle(s),null);
  const previous=structuredClone(s.active);
  assert.equal(J.select(s,'missing'),false);assert.deepEqual(s.active,previous);
  assert.throws(()=>J.edit(s,{height:5},'Should reject',uid),/linked design/i);
  J.check(s);
});
test('Checked input changes invalidate the geometry cache and preserve field observations',()=>{
  const {s,uid,row,tank}=fixture(recorded);
  const before=J.bundle(s),course=s.shellCourses[0],nozzle=s.nozzles[0];
  course.notes='Course UT follow-up';nozzle.condition='Review';nozzle.notes='Observed during walkdown';
  s.ut.push({id:'UT1',tankId:row.tankId,inspectionId:row.designInspectionId,current:8.21});
  J.edit(s,{diameter:22,level:0,thickness:'9'},'Design input review',uid);
  const after=J.bundle(s);
  assert.notEqual(after,before);assert.equal(after.geometry.diameterM,22);assert.equal(after.geometry.liquidM3,0);
  assert.equal(tank.diameterM,22);assert.equal(tank.maxLiquidLevelM,0);
  assert.equal(s.shellCourses[0].id,course.id);assert.equal(s.shellCourses[0].notes,course.notes);
  assert.ok(s.shellCourses.every(r=>r.nominalMm===9));
  assert.equal(s.nozzles[0].id,nozzle.id);assert.equal(s.nozzles[0].notes,nozzle.notes);assert.equal(s.nozzles[0].condition,'Review');
  assert.equal(s.ut[0].current,8.21);assert.equal(row.designVersion,2);
  assert.ok(row.designHistory.at(-1).changes.some(x=>x[1]==='20'&&x[2]==='22'));
  const latest=structuredClone(row);
  J.edit(s,{diameter:22},'Same values',uid);
  assert.deepEqual(row,latest);
});
test('Removed course notes and nozzles with field observations survive a design reduction',()=>{
  const {s,uid,row}=fixture(recorded);
  const course=s.shellCourses.at(-1),former=s.nozzles[1];
  course.notes='Former course note';former.notes='Retain this measured observation';
  const outside={id:'Other',tankId:row.tankId,tag:'N3',notes:'Manual'};
  s.nozzles.push(outside);
  J.edit(s,{count:3,thickness:'7',nozzles:''},'Reduction',uid);
  assert.equal(s.shellCourses.length,3);
  assert.ok(s.retiredCourseNotes62.some(r=>r.id===course.id&&r.notes===course.notes));
  assert.ok(s.nozzles.some(r=>r.id===former.id&&!r.designSource62&&r.notes.includes('Retain this measured observation')));
  assert.ok(s.nozzles.includes(outside));
  assert.equal(s.nozzles.filter(r=>r.designSource62===row.id).length,0);
  assert.equal(J.bundle(s).spec.nozzles.length,3,'illustrative set remains independent');
});
test('Changing the viewing mode does not revise the engineering record or generate measured rows',()=>{
  const {s,uid,row}=fixture();
  const previous=row.designVersion,order=row.jobOrder;
  J.edit(s,{illustrative:false},'Viewing preference',uid);
  assert.equal(row.designVersion,previous);assert.equal(row.jobOrder,order);
  assert.equal(J.bundle(s).spec.nozzles.length,0);assert.equal(J.bundle(s).spec.roof,'unknown');
  assert.equal(s.nozzles.length,0);assert.equal(s.shellCourses.length,0);
});
test('Invalid concurrent edits fail before mutation and the last valid geometry survives',()=>{
  const {s,uid}=fixture(recorded);
  for(const bad of [{diameter:-1},{height:7},{thickness:'10,8'},{nozzles:'broken'}, {annular:11}]){
    const before=structuredClone(s);
    assert.throws(()=>J.edit(s,bad,'Rejected change',uid));
    assert.deepEqual(s,before);
  }
  assert.equal(J.bundle(s).geometry.diameterM,20);
});
test('Selection remembers the last inspection for this asset and ignores a foreign inspection ID',()=>{
  const {s,tank}=fixture();
  const inspection={id:'field',tankId:tank.id,date:'2026-12-25'};
  s.inspections.push(inspection);
  J.select(s,tank.id,'field');J.remember(s);
  assert.equal(tank.lastInspection62,'field');
  J.select(s,'original');J.select(s,tank.id,'original-inspection');
  assert.equal(s.active.inspectionId,'field');
  s.active.inspectionId='original-inspection';J.remember(s);assert.equal(tank.lastInspection62,'field');
});
test('Older saved work migrates once in chronological order while chats remain separate',()=>{
  const s=makeState(),uid=sequence();
  const older=session('Old',{tag:'Old'}),newer=session('New',{tag:'New'}),chat=session('Chat');
  older.date='2026-11-01T11:00:00.000Z';delete chat.project;
  s.home52.sessions=[newer,chat,older];
  H.validate(s.home52);J.check(s);J.migrate(s,uid);
  assert.deepEqual([older.jobCode,newer.jobCode],['J-0001','J-0002']);
  assert.equal(chat.tankId,undefined);assert.equal(J.find(s),newer);
  assert.equal(older.designHistory[0].at,older.date);
  const before=structuredClone(s);J.migrate(s,uid);assert.deepEqual(s,before);
  J.check(s);H.validate(s.home52);
});
test('A bad historical design does not block valid jobs or create a partial asset',()=>{
  const s=makeState(),uid=sequence(),bad=session('Invalid',{height:-1}),good=session('Good');
  s.home52.sessions=[bad,good];J.migrate(s,uid);
  assert.ok(bad.linkError);assert.equal(bad.tankId,undefined);
  assert.equal(s.tanks.length,2);assert.equal(J.find(s),good);
  assert.equal(s.inspections.length,2);
});
test('Backup round-trip resolves linked projects even after switching between copied datasets',()=>{
  const one=fixture({diameter:28}),two=fixture({diameter:12});
  assert.equal(J.bundle(one.s).geometry.diameterM,28);
  const restored=JSON.parse(JSON.stringify(two.s));
  H.validate(restored.home52);J.check(restored);J.migrate(restored,two.uid);
  assert.equal(J.bundle(restored).geometry.diameterM,12);
  assert.equal(J.bundle(one.s).geometry.diameterM,28);
  assert.equal(restored.tanks.length,2);
});
test('Backup validation rejects duplicate, dangling and cross-job references',()=>{
  const {s,uid}=fixture();
  const other=session('Other');s.home52.sessions.unshift(other);J.attach(s,other,uid);
  const invalid=[
    x=>x.home52.sessions[0].jobCode=x.home52.sessions[1].jobCode,
    x=>x.home52.sessions[0].designInspectionId=x.home52.sessions[1].designInspectionId,
    x=>x.home52.sessions[0].tankId='not-found',
    x=>x.tanks[1].homeSessionId=x.tanks[2].homeSessionId,
    x=>x.tanks.splice(1,1),
    x=>x.home52.sessions[0].project.height=-1,
    x=>x.home52.sessions[0].jobCode='not-a-code'
  ];
  for(const change of invalid){const copy=structuredClone(s);change(copy);assert.throws(()=>J.check(copy))}
  const copy=structuredClone(s);copy.home52.sessions[1].id=copy.home52.sessions[0].id;
  assert.throws(()=>H.validate(copy.home52));
});
test('Deleting saved work detaches only that link, preserves field evidence and never recycles its job code',()=>{
  const {s,uid,row}=fixture(recorded);
  const other=session('Other',recorded);s.home52.sessions.unshift(other);J.attach(s,other,uid);
  const t=J.asset(s,other);
  s.ut.push({id:'keep',inspectionId:other.designInspectionId,current:9});
  J.detach(s,other.id);
  s.home52.sessions=s.home52.sessions.filter(r=>r.id!==other.id);
  assert.equal(J.find(s),row);assert.equal(J.managed(s,t.id),undefined);
  assert.ok(s.inspections.some(r=>r.id===other.designInspectionId));assert.equal(s.ut[0].current,9);
  assert.ok(!s.nozzles.some(r=>r.designSource62===other.id));
  assert.ok(s.nozzles.some(r=>r.designSource62===row.id));
  assert.ok(!s.shellCourses.some(r=>r.designSource62===other.id));
  J.check(s);
  const fresh=session('Later');s.home52.sessions.unshift(fresh);J.attach(s,fresh,uid);
  assert.equal(fresh.jobCode,'J-0003');
});

// Exercise the real Home send/save handlers with a delayed in-memory provider.
// The supplied DOM double isolates session state from styling and navigation.
function deferredHome(){
  const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
  const uid=sequence(),forms={home52:{hidden:false},h52Send:{},h52New:{},h52Cancel:{},h52Question:{value:session('prompt').question},
    h52Mode:{value:'free'},h52Free:{value:'auto'},h52Local:{checked:true},h52Web:{checked:false},h52Files:{files:[]}};
  let state=makeState(),resolveProvider;
  const env={document:{getElementById:id=>forms[id]||null,querySelectorAll:()=>[]},structuredClone,confirm:()=>true,
    alert:message=>{throw Error(message)},Job62:J,TankHome52Core:H,TankAI38Core:require('../js/ai38-core.js'),TankProject59,Rev61,Local61:{answer:()=>''},
    TankProject59UI:()=>({clear(){},select(){},result:()=>'',generated:Rev61.build}),console};
  env.window=env;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/home52-ui.js'),'utf8'),env);
  const home=env.TankHome52({state:()=>state,uid,nav:()=>['AI Home','Dashboard','3D Workspace'],isHome:()=>false,
    save(){},local:()=>({answer:'Local'}),connected:()=>true,ask:()=>new Promise(resolve=>{resolveProvider=resolve})});
  home.show();
  const send=()=>{forms.h52Send.onclick();assert.equal(resolveProvider,undefined);assert.ok(J.find(state)?.project);forms.h52Question.value='Please review my current tank design.';return forms.h52Send.onclick()};
  return {uid,home,forms,send,get state(){return state},replace:s=>{state=s},
    finish:()=>resolveProvider({provider:'Synthetic',answer:'Late answer based on old geometry.'})};
}
test('A delayed AI reply never rolls back a newer linked design or regenerates another asset',async()=>{
  const d=deferredHome(),request=d.send(),s=d.state;
  assert.equal(s.tanks.length,2);
  const before=J.find(s);
  assert.equal(before.designVersion,1);
  J.edit(s,{diameter:25,level:5,count:3,plates:10},'While waiting',d.uid);
  d.finish();await request;
  const after=J.find(s);
  assert.equal(after.designVersion,2);
  assert.equal(after.project.diameter,25);assert.equal(after.geometry.diameterM,25);
  assert.equal(after.geometry.liquidM3,+((25/2)**2*Math.PI*5).toFixed(3));
  assert.equal(J.asset(s,after).diameterM,25);assert.equal(s.shellCourses.length,3);assert.equal(s.tanks.length,2);
  J.check(s);
});
test('Home cancellation suppresses a late reply, preserving the saved draft for review',async()=>{
  const d=deferredHome(),request=d.send();
  d.forms.h52Cancel.onclick();
  const saved=structuredClone(J.find(d.state));assert.equal(saved.status,'Cancelled');
  d.finish();await request;
  assert.equal(JSON.stringify(J.find(d.state)),JSON.stringify(saved));
  assert.doesNotMatch(J.find(d.state).answer,/Late answer/);
});
test('Switching jobs during an in-flight request keeps the newly selected tank active',async()=>{
  const d=deferredHome(),request=d.send(),s=d.state;
  const other=session('Other',{diameter:14});s.home52.sessions.unshift(other);
  J.attach(s,other,d.uid);d.home.openJob(other);
  d.finish();await request;
  assert.equal(J.find(s),other);assert.equal(J.bundle(s).geometry.diameterM,14);
  assert.doesNotMatch(other.answer,/Late answer/);
});
test('An asynchronous completion cannot write through a restored dataset even when IDs and versions match',async()=>{
  const d=deferredHome(),request=d.send();
  const restored=structuredClone(d.state);
  restored.home52.sessions[0].answer='Restored backup answer';
  d.replace(restored);
  const before=JSON.stringify(restored);
  d.finish();await request;
  assert.equal(JSON.stringify(restored),before);
});
test('A deleted job cannot reappear when a provider response arrives',async()=>{
  const d=deferredHome(),request=d.send(),s=d.state;
  const r=J.find(s);
  J.detach(s,r.id);s.home52.sessions=[];
  d.finish();await request;
  assert.equal(s.home52.sessions.length,0);assert.equal(s.tanks.length,2);
  assert.equal(J.managed(s,r.tankId),undefined);J.check(s);
});
test('Superseded local file reads cannot attach content to a new request',async()=>{
  const d=deferredHome();
  let release;
  d.forms.h52Files.isConnected=true;
  d.forms.h52Files.files=[{name:'prior.txt',size:100,text:()=>new Promise(resolve=>{release=resolve})}];
  const read=d.forms.h52Files.onchange();d.forms.h52New.onclick();
  release('Evidence from another job');await read;
  const request=d.send();d.finish();await request;
  assert.deepEqual(J.find(d.state).project.sourceNotes,[]);
});
test('Full import validation checks connection syntax and design history shape',()=>{
  const {s}=fixture(recorded);
  const invalid=structuredClone(s);J.find(invalid).project.nozzles='MALFORMED';
  assert.throws(()=>J.check(invalid),/nozzle/i);
  const broken=structuredClone(s);J.find(broken).designHistory[0].changes=['unstructured'];
  assert.throws(()=>J.check(broken),/history/i);
});
test('Reattaching an unchanged linked design is idempotent and a missing counter resumes the existing sequence',()=>{
  const {s,row,uid}=fixture(recorded);
  const previous=structuredClone(s);J.attach(s,row,uid);
  assert.deepEqual(s,previous);
  delete s.nextJob62;
  const next=session('Next');s.home52.sessions.unshift(next);J.attach(s,next,uid);
  assert.equal(next.jobCode,'J-0002');assert.equal(next.project.tag,'TK-0002');J.check(s);
});
