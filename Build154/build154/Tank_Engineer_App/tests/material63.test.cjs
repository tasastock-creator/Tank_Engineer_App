// node --test tests/material63.test.cjs
// Numerical fixtures are arbitrary test inputs, never recommended design values.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../js/sheets61.js');
global.TankProject59=require('../js/project59-core.js');
require('../js/rev61-core.js');
require('../js/job62.js');
const prompt='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Use FreeCAD and my authorised API standards.';
const raw=TankProject59.parse(prompt);
const base={...raw,count:5,plates:12,thickness:'12,10,8,8,6',density:7850,bottom:8,annular:1.1,annularThickness:10,
  roofType:'Cone roof',rise:1.6,roof:6,floorWidth:2,floorLength:6,material:'Test plate',
  weldMethod:'Test method',wps:'Fixture-WPS',filterSpec:'Trial strainer',filterCount:2,
  pipeMaterial:'Pipe fixture',pipeDensity:7850,
  nozzles:'N1,1.35,145,350,8,Inlet\nN2,2.9,205,250,6,Outlet\nMH1,1,175,800,8,Access'};
const build=patch=>Rev61.build({...base,...patch},{sheets:false});
const get=(b,k,id)=>b.tables[k].find(r=>r[0]===id);
const near=(got,expected)=>assert.equal(got,+expected.toFixed(3));
const full=build({}),A=Math.PI*100;
const shell=Math.PI*20*2.4*(12+10+8+8+6)*.001*7850;
const field=Math.PI*8.9**2*.008*7850;
const ring=(A-Math.PI*8.9**2)*.010*7850;
const cone=Math.PI*10*Math.hypot(10,1.6)*.006*7850;
test('An untouched 20 × 12 concept never assigns invented masses, neck sizes, filter counts or weld procedures',()=>{
  const b=Rev61.build(raw),s=b.materialSummary;
  assert.equal(b.sheets.length,14);assert.equal(b.spec.nozzles.length,3);
  assert.deepEqual(b.piping,[]);assert.equal(s.complete,false);
  for(const key of ['shellKg','bottomKg','annularKg','roofKg','subtotalKg','totalKg'])assert.equal(s[key],null,key);
  for(const key of ['weldMethod','pipeMaterial','filterSpec'])assert.equal(b.p[key],'');
  for(const key of ['filterCount','pipeDensity','annularThickness'])assert.equal(b.p[key],null);
  assert.equal(s.missing.length,4);assert.equal(s.excluded.length,0);
  assert.ok(b.tables['Material takeoff'].slice(1).every(r=>r[4]===null));
});
test('Independent geometry confirms equal-height shell, floor, annular and cone net plate masses',()=>{
  const s=full.materialSummary;
  near(s.shellKg,shell);near(s.bottomKg,field);near(s.annularKg,ring);near(s.roofKg,cone);
  near(s.totalKg,shell+field+ring+cone);assert.equal(s.subtotalKg,s.totalKg);
  assert.equal(s.complete,true);assert.deepEqual(s.missing,[]);
  assert.equal(get(full,'Material summary','Net plate total')[2],s.totalKg);
  assert.equal(get(full,'Material takeoff','Annular ring')[3],10);
  assert.equal(get(full,'Material takeoff','Annular ring')[4],s.annularKg);
  assert.match(s.scope,/opening deductions/);assert.match(s.scope,/piping/);
});
test('Subtotal excludes unknowns and totals require all applicable plates',()=>{
  const s=build({annularThickness:null,roof:null}).materialSummary;
  assert.deepEqual(s.missing,['Annular ring','Roof skin']);assert.equal(s.complete,false);
  assert.equal(s.totalKg,null);near(s.subtotalKg,shell+field);
  const blank=build({density:''}).materialSummary;
  assert.equal(blank.totalKg,null);assert.equal(blank.subtotalKg,null);
  assert.equal(blank.missing.length,4);
});
test('Neither study mode nor recorded-only mode may infer a missing floor split or roof shape',()=>{
  for(const illustrative of [true,false]){
    const b=build({illustrative,annular:null,roofType:'Unknown'}),s=b.materialSummary;
    assert.equal(s.bottomKg,null);assert.equal(s.annularKg,null);assert.equal(s.roofKg,null);
    near(s.subtotalKg,shell);assert.equal(s.totalKg,null);
    assert.equal(get(b,'Material takeoff','Floor field')[4],null);
    for(const key of ['Roof skin','Annular ring'])assert.equal(get(b,'Material takeoff',key)?.[4]??null,null);
  }
});
test('Explicitly open roof and zero annulus require only shell and full bottom plate',()=>{
  const b=build({annular:0,annularThickness:null,roofType:'Open',roof:null,thickness:'8',plates:null});
  const s=b.materialSummary;
  assert.equal(s.complete,true);assert.deepEqual(s.excluded,['Annular ring','Roof skin']);
  assert.equal(s.annularKg,null);assert.equal(s.roofKg,null);
  near(s.totalKg,(Math.PI*20*12+A)*.008*7850);
  const flat=build({roofType:'Flat roof',rise:null}).materialSummary;
  near(flat.roofKg,A*.006*7850);
});
test('Pipe section bore and kg/m use recorded OD, wall, grade and independent pipe density',()=>{
  const [a,b,mh]=full.piping;
  assert.equal(a.boreMm,334);assert.equal(b.boreMm,238);
  const cross=Math.PI/4*(350**2-334**2);
  near(a.metalAreaMm2,cross);near(a.massKgPerM,cross*7850/1e6);
  assert.equal(mh.massKgPerM,null);
  const changed=build({pipeDensity:2750});
  near(changed.piping[0].massKgPerM,cross*2750/1e6);
  assert.equal(changed.materialSummary.totalKg,full.materialSummary.totalKg);
  for(const missing of [{pipeDensity:null},{pipeMaterial:''}])assert.equal(build(missing).piping[0].massKgPerM,null);
  const empty=build({nozzles:'N1,1,140,250,,Duty'}).piping[0];
  assert.equal(empty.boreMm,null);assert.equal(empty.metalAreaMm2,null);assert.equal(empty.massKgPerM,null);
});
test('Optional process filter details, welding method and WPS are logged while all QA gates remain held',()=>{
  const qa=full.tables['Quality plan'].slice(1);
  assert.ok(qa.every(r=>r[3]==='Hold'));
  const weld=get(full,'Quality plan','Fit-up and welding')[2];
  assert.ok(weld.includes(base.weldMethod)&&weld.includes(base.wps));
  assert.equal(get(full,'Piping and welding','Filter / strainer')[1],base.filterSpec);
  assert.match(get(full,'Piping and welding','Filter / strainer').at(-1),/2 units/);
  assert.ok(build({filterCount:null}).missing.some(m=>m.includes('strainer quantity')));
  assert.ok(build({filterSpec:''}).missing.some(m=>m.includes('strainer specification')));
  assert.equal(build({filterSpec:'',filterCount:0}).p.filterCount,0);
  const blank=build({filterSpec:'',filterCount:null});
  assert.ok(!blank.missing.some(m=>m.includes('strainer')));
  assert.match(Rev61.csv(build({weldMethod:'=formula'}).tables['Piping and welding']),/"'=formula"/);
});
test('Invalid grades, thickness, densities and count values reject before mutation',()=>{
  for(const patch of [{filterCount:1.1},{filterCount:-1},{filterCount:Infinity},{filterCount:true},
    {annularThickness:0},{annularThickness:-2},{annularThickness:101},{annular:0},
    {pipeDensity:0},{pipeDensity:'NaN'},{pipeDensity:25000},{pipeDensity:[7850]},
    {pipeMaterial:{}},{filterSpec:'f'.repeat(401)},{weldMethod:'bad\0data'}])assert.throws(()=>build(patch));
});
test('Fast preview, exported tables and normalised job specification agree',()=>{
  const all=Rev61.build(base);
  assert.equal(full.sheets.length,0);assert.equal(all.sheets.length,14);
  assert.deepEqual(full.tables,all.tables);assert.deepEqual(full.materialSummary,all.materialSummary);
  for(const k of ['weldMethod','filterSpec','filterCount','annularThickness','pipeMaterial','pipeDensity']){
    assert.equal(full.spec[k],full.p[k]);
    assert.ok(Rev61.extra.some(pair=>pair[0]===k));
  }
  assert.ok(full.tables['Material summary'].every(r=>r.length===5));
  assert.ok(full.tables['Piping and welding'].every(r=>r.length===8));
});
test('Legacy missing fields load as blanks, job edits are tracked, and bad input leaves prior data intact',()=>{
  const s={active:{},clients:[],sites:[],tanks:[],inspections:[],shellCourses:[],nozzles:[],home52:{sessions:[]}};
  let n=0;const uid=prefix=>prefix+'-'+(++n);
  const row={id:'HOME-1',question:prompt,project:structuredClone(raw),date:'2026-12-23',answer:'',events:[],tools:[]};
  s.home52.sessions.push(row);Job62.attach(s,row,uid);
  const tank=Job62.asset(s,row);
  assert.equal(tank.annularThicknessMm,'');assert.equal(tank.filterCount,'');assert.equal(tank.pipeDensity,'');
  Job62.edit(s,base,'Test material entries',uid);
  assert.equal(row.revision,'051');assert.equal(tank.annularThicknessMm,10);assert.equal(tank.pipeDensity,7850);
  assert.equal(s.floorLayouts[0].annularThicknessMm,10);assert.equal(tank.filterCount,2);
  assert.equal(Job62.bundle(s).materialSummary.totalKg,full.materialSummary.totalKg);
  const changes=row.designHistory.at(-1).changes;
  for(const key of ['weldMethod','filterSpec','filterCount','annularThickness','pipeMaterial','pipeDensity']){
    const label=Rev61.extra.find(r=>r[0]===key)[1];
    assert.ok(changes.some(c=>c[0]===label&&c[2]===String(base[key])),key);
  }
  const before=structuredClone(s);
  assert.throws(()=>Job62.edit(s,{filterCount:-.5},'Invalid',uid));assert.deepEqual(s,before);
  Job62.edit(s,{annularThickness:null,filterCount:0,filterSpec:'',pipeDensity:null},'Remove inputs',uid);
  assert.equal(tank.annularThicknessMm,'');assert.equal(tank.filterCount,0);assert.equal(tank.pipeDensity,'');
  assert.equal(Job62.bundle(s).materialSummary.totalKg,null);
});

require('../js/local61.js');
test('Local material answers use the saved job only and keep missing totals open',()=>{
 const ask=q=>Local61.answer(q,full);
 assert(ask('Calculate my plate mass').includes('Net plate mass '+full.materialSummary.totalKg+' kg'));
 assert(ask('What is my N1 pipe bore?').includes('bore 334 mm'));
 assert(ask('Filter count and spec?').includes('Trial strainer'));
 assert(ask('Welding method').includes('Test method'));
 assert(ask('Does research automatically calculate my materials?').includes('references only'));
 const open=Local61.answer('What is the plate mass?',build({annularThickness:null}));
 assert(open.includes('Plate total pending'));assert(!open.includes('Net plate mass '+full.materialSummary.totalKg))
});
