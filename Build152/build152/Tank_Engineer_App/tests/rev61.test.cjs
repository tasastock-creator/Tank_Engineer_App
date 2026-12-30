/* node --test tests/rev61.test.cjs
 * Cross-check the application path from the user's request through the geometry,
 * registers and drawings. All entered data in this suite are synthetic fixtures. */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../js/sheets61.js');
global.TankProject59=require('../js/project59-core.js');
require('../js/rev61-core.js');

const query='Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Give a set of animated Visuals as well shoeing liquid flow and Heat tolerances, Use FreeCAD and my authorised API standards.';
const raw=TankProject59.parse(query);
const build=patch=>Rev61.build({...raw,...patch});
const demo=build({});
const fixed={
  tag:'TEST-002',illustrative:false,count:5,plates:12,thickness:'10,8,8,6,6',
  level:10,liquidDensity:835,density:7850,bottom:8,roofType:'Flat roof',roof:6,
  annular:.8,floorWidth:2,floorLength:6,stress:125,eff:.85,ca:1,basis:'Synthetic input source',
  nozzles:'T1,1.2,10,350,8,Inlet\nT2,2.95,90,200,6,Outlet',flowIn:500,flowOut:275
};
const entered=build(fixed);
const rows=(out,key)=>out.tables[key].slice(1);
const get=(out,key,id)=>rows(out,key).find(row=>row[0]===id);
const calc=(out,key)=>get(out,'Engineering calculations',key)[2];
const rounded=x=>+x.toFixed(3);
const approx=(a,b,tolerance=.00051)=>assert.ok(Math.abs(a-b)<tolerance,String(a)+' differs from '+String(b));

test('Original command generates the 20 m × 12 m diesel study without promoting assumptions to recorded facts',()=>{
  assert.equal(raw.product,'Diesel');
  assert.equal(demo.p.roofType,'Unknown');
  for(const key of ['annular','floorWidth','count','plates','rise','level','density','liquidDensity'])assert.equal(demo.p[key],null,key);
  const s=demo.spec;
  assert.deepEqual([s.D,s.H,s.roof,s.rise,s.count,s.plates,s.access,s.annular,s.floorWidth,s.floorLength],
    [20,12,'cone',1.6,5,12,true,1.1,2,6]);
  assert.deepEqual(s.nozzles.map(n=>[n.tag,n.angle,n.z,n.od,n.wall]),
    [['N1',145,1.35,350,null],['N2',205,2.9,250,null],['MH1',175,1,800,null]]);
  assert.equal(demo.p.nozzles,'');
  assert.ok(rows(demo,'Connection schedule').every(v=>v[6]==='Illustrative'));
  assert.ok(demo.assumed.some(v=>v.includes('1.1 m annulus')));
  assert.ok(demo.assumed.some(v=>v.includes('N2')));
  assert.deepEqual(demo.flags,[]);
  assert.equal(raw.count,null);
});
test('Gross geometry, dip increment and missing properties remain distinguishable',()=>{
  assert.deepEqual(demo.geometry,{diameterM:20,heightM:12,grossM3:3769.911,shellM2:753.982,
    floorM2:314.159,girthM:62.832,liquidM3:null,pressureKPa:null});
  approx(calc(demo,'Per 10 mm of fill'),Math.PI*100*10);
  for(const key of ['Liquid volume','Liquid mass','Static pressure at floor','Static liquid weight','Net flow']){
    assert.equal(calc(demo,key),null,key);
  }
  assert.equal(rows(demo,'Course screening').length,0);
  assert.ok(rows(demo,'Material takeoff').every(r=>r[4]===null));
  assert.ok(demo.missing.some(s=>s.includes('Roof geometry')));
  assert.ok(demo.missing.some(s=>s.includes('licensed')));
  assert.ok(demo.missing.some(s=>s.includes('liquid level')));
});
test('Five equal courses have 60 unique plate marks, 60 vertical seams and four girths',()=>{
  const plates=rows(demo,'Shell plate register'),seams=rows(demo,'Weld map');
  assert.equal(plates.length,60);
  assert.equal(new Set(plates.map(p=>p[0])).size,60);
  assert.equal(seams.filter(s=>s[1]==='Longitudinal').length,60);
  assert.equal(seams.filter(s=>s[1]==='Girth').length,4);
  assert.deepEqual(plates[0],['C01-P01',0,5235.988,2400,0,null,'Illustrative']);
  assert.deepEqual(plates[12],['C02-P01',15,5235.988,2400,2400,null,'Illustrative']);
  assert.deepEqual(plates.at(-1).slice(0,5),['C05-P12',330,5235.988,2400,9600]);
  assert.deepEqual(get(demo,'Weld map','C02-V01').slice(2,5),[2.4,15,2.4]);
  approx(plates.reduce((sum,r)=>sum+r[2]*r[3]/1e6,0),Math.PI*20*12,.0001);
});
test('Trimmed floor, annular sectors and sloped roof reconcile independently',()=>{
  const pieces=rows(demo,'Floor and roof pieces');
  const subset=key=>pieces.filter(row=>row[0].startsWith(key));
  assert.equal(subset('A').length,16);assert.equal(subset('R').length,16);
  assert.ok(subset('B').some(r=>r.at(-1)==='Curve trim'));
  assert.ok(subset('B').some(r=>r.at(-1)==='Rectangle'));
  const area=group=>group.reduce((sum,r)=>sum+r[3],0);
  approx(area(subset('B')),Math.PI*8.9**2,.015);
  approx(area(subset('A')),Math.PI*(100-8.9**2),.009);
  approx(area(subset('R')),Math.PI*10*Math.hypot(10,1.6),.009);
  assert.equal(get(entered,'Material takeoff','Annular ring')[4],null);
  assert.equal(get(entered,'Material takeoff','Floor field')[4],rounded(Math.PI*9.2**2*.008*7850));
});
test('Recorded-only mode suppresses unknown features, including unentered plates, roof and nozzles',()=>{
  const out=build({illustrative:false});
  assert.deepEqual(out.assumed,[]);
  assert.deepEqual([out.spec.roof,out.spec.rise,out.spec.access,out.spec.annular,out.spec.floorWidth,out.spec.count,out.spec.plates],
    ['unknown',0,false,0,0,0,0]);
  for(const name of ['Connection schedule','Floor and roof pieces','Shell plate register','Weld map']){
    assert.equal(rows(out,name).length,0,name);
  }
  assert.deepEqual(rows(out,'Material takeoff').map(r=>r[0]),['Shell','Floor field']);
  const open=build({roofType:'Open',access:false,annular:0,count:3,plates:8,nozzles:'A,1.1,12,100,,Drain'});
  assert.equal(open.spec.roof,'open');assert.equal(open.spec.access,false);assert.equal(open.spec.annular,0);
  assert.equal(open.spec.nozzles.length,1);assert.equal(open.spec.nozzles[0].tag,'A');
  assert.equal(rows(open,'Shell plate register').length,24);
  assert.ok(!rows(open,'Material takeoff').some(r=>/Roof|Annular/.test(r[0])));
  assert.ok(!open.missing.some(t=>/Roof thickness/i.test(t)));
});
test('Recorded geometry replaces demo connections and drives plate masses, liquid head and net flow',()=>{
  const out=entered;
  assert.deepEqual(out.spec.nozzles.map(n=>[n.tag,n.service,n.od,n.wall]),[['T1','Inlet',350,8],['T2','Outlet',200,6]]);
  assert.ok(rows(out,'Connection schedule').every(row=>row[6]==='Entered'));
  assert.ok(rows(out,'Shell plate register').every(row=>row[6]==='Nominal'));
  assert.deepEqual(rows(out,'Course screening').map(r=>r[4]),[10,8,8,6,6]);
  assert.deepEqual(rows(out,'Course screening').map(r=>r[1]),[10,7.6,5.2,2.8,.4]);
  assert.equal(get(out,'Material takeoff','C01')[4],rounded(Math.PI*20*2.4*.010*7850));
  assert.equal(get(out,'Material takeoff','Roof skin')[4],rounded(Math.PI*100*.006*7850));
  const pressure=835*9.80665*10/1000;
  approx(out.geometry.pressureKPa,pressure);
  approx(out.geometry.liquidM3,Math.PI*100*10);
  approx(calc(out,'Liquid mass'),Math.PI*100*10*835);
  approx(calc(out,'Static liquid weight'),pressure*Math.PI*100);
  assert.equal(calc(out,'Net flow'),225);
  approx(get(out,'Course screening','C01')[3],pressure*20/(2*125*.85)+1);
  assert.ok(out.missing.some(t=>t.includes('licensed')));
  assert.ok(rows(out,'Quality plan').every(r=>r[3]==='Hold'));
});
test('Zero and blank inputs behave differently. Missing stress inputs withhold the membrane screen',()=>{
  const empty=build({...fixed,level:0,flowIn:0,flowOut:0,ca:0});
  assert.equal(empty.geometry.liquidM3,0);assert.equal(empty.geometry.pressureKPa,0);
  assert.equal(calc(empty,'Net flow'),0);
  assert.ok(rows(empty,'Course screening').every(r=>r[1]===0&&r[2]===0&&r[3]===0));
  for(const key of ['basis','ca','stress','eff','liquidDensity','level']){
    const out=build({...fixed,[key]:'',flowIn:''});
    assert.ok(rows(out,'Course screening').every(r=>r[3]===null),key);
    assert.equal(calc(out,'Net flow'),null);
  }
});
test('Temperature source, user clause, and private metadata remain review evidence only',()=>{
  const data={operatingTemp:60,designTemp:55,materialTempLimit:50,heat:'Procedure 02',review:'QA test',
    clause:'User entered reference',sourceNotes:[{title:'Local source',edition:'A',note:'DO NOT EXPORT THIS NOTE'}]};
  const a=build(data),b=build({...data,tempRef:'Fixture 5'});
  assert.equal(get(a,'Temperature review','Limit minus design °C')[1],null);
  assert.equal(get(b,'Temperature review','Limit minus design °C')[1],-5);
  assert.ok(b.flags.some(t=>/above.*design/.test(t)));
  assert.ok(b.flags.some(t=>/exceeds.*limit/.test(t)));
  assert.deepEqual(get(b,'Standards register','Local source'),['Local source','A','Local metadata only']);
  assert.doesNotMatch(JSON.stringify(b.tables),/DO NOT EXPORT THIS NOTE/);
  assert.equal(get(b,'Quality plan','Release')[3],'Hold');
});
test('Seam and neck clash flags respect stagger, girth elevation and north wraparound',()=>{
  const out=build({...fixed,nozzles:'N1,2.4,0,350,8,Inlet\nN2,2.41,359.9,200,6,Outlet\nN3,3.5,15,100,,Drain'});
  assert.match(get(out,'Connection schedule','N1')[7],/G01/);
  assert.match(get(out,'Connection schedule','N2')[7],/C01-V01/);
  assert.match(get(out,'Connection schedule','N3')[7],/C02-V01/);
  assert.ok(out.flags.some(f=>/neck envelopes overlap/.test(f)));
  assert.ok(!entered.flags.some(f=>/overlap/.test(f)));
});
test('Invalid measurements, impossible geometry and unsupported counts reject before export',()=>{
  for(const patch of [
    {diameter:0},{height:null},{diameter:201},{height:101},{height:Infinity},{level:-.01},{level:12.1},
    {count:2.5},{count:61},{plates:101},{roofType:'Undocumented'},{roofType:'Open',roof:6},
    {roofType:'Cone roof',rise:0},{count:3,thickness:'10,8'},{count:3,thickness:'10,,8'},
    {thickness:'12'},{liquidDensity:0},{density:0},{eff:1.01},{eff:0},{ca:-1},{ca:101},
    {flowIn:-1},{flowOut:'NaN'},{stress:0},{stress:5001},{operatingTemp:-274},{annular:10},
    {annular:-.2},{floorWidth:.2},{floorLength:6},{floorWidth:.1,floorLength:.1}
  ])assert.throws(()=>build(patch),Error,JSON.stringify(patch));
});
test('Connection import requires unique short marks, complete coordinates and valid openings',()=>{
  for(const value of [
    'N1,1.5,20','N1,1.5,30,200,5,Fill,extra','N1,,30,200','N1,1.5,,200',
    'N1,1,0,200\nn1,5,90,120','<>bad,2,0,300','N1,0.05,0,600','N1,11.98,0,600',
    'N1,6,360,200','N1,6,-1,200','N1,6,0,0','N1,6,10,200,100','A'.repeat(7001),
    Array.from({length:13},(_,i)=>'N'+i+',3,'+i*20+',100').join('\n')
  ])assert.throws(()=>build({nozzles:value}),Error,value.slice(0,60));
  const marks=Array.from({length:12},(_,i)=>'N'+i+',1.1,'+i*30+',100,,Test');
  const out=build({nozzles:marks.join('\r\n')});
  assert.equal(rows(out,'Connection schedule').length,12);
});
test('CSV quotes embedded separators and formula-like text while preserving negative numbers and missing values',()=>{
  const csv=Rev61.csv([['A "quote", item','multi\nline',null,0,-1.5],['=A1','  +B2','@name','-value']]);
  assert.equal(csv,'"A ""quote"", item","multi\nline","Pending","0","-1.5"\r\n"\'=A1","\'  +B2","\'@name","\'-value"\r\n');
});
function checkDxf(sheet){
  assert.match(sheet.svg,/viewBox="0 0 1680 1188"/);
  assert.match(sheet.svg,/NOT FOR CONSTRUCTION/);
  assert.doesNotMatch(sheet.svg+sheet.dxf,/\b(?:NaN|Infinity|undefined)\b/);
  const lines=sheet.dxf.trim().split(/\r?\n/);
  assert.equal(lines.length%2,0);
  assert.equal(lines.at(-1),'EOF');
  assert.equal(lines[lines.indexOf('$INSUNITS')+2],'4');
  const min=lines.indexOf('$EXTMIN'),max=lines.indexOf('$EXTMAX'),entities=lines.indexOf('ENTITIES');
  assert.ok(min>0&&max>min&&entities>max);
  let coords=0;
  for(let i=entities+1;i<lines.length;i+=2){
    const code=Number(lines[i]);
    if(![10,11,20,21].includes(code))continue;
    const index=code>15?4:2,value=Number(lines[i+1]);
    const lo=Number(lines[min+index]),hi=Number(lines[max+index]);
    assert.ok(value>=lo-.01&&value<=hi+.01,sheet.id+' group '+code+' at '+value+' exceeds ['+lo+', '+hi+']');
    coords++;
  }
  assert.ok(coords>100,sheet.id);
}
test('Six generated drawings retain finite millimetre coordinates within declared DXF limits, including minimum and maximum sizes',()=>{
  for(const output of [demo,entered,build({diameter:.1,height:.1}),build({diameter:200,height:100}),
    build({illustrative:false,count:60,plates:100})]){
    assert.deepEqual(output.sheets.map(s=>s.id),['GA-101','SH-201','BT-301','RF-401','NZ-501','WD-601','SP-701','SC-801','AC-901','NP-502','AG-602','PL-702','CF-802','MT-902']);
    for(const sheet of output.sheets)checkDxf(sheet);
  }
});
test('A blank service duty stays on the missing-input list even when all coordinates exist',()=>{
  const out=build({...fixed,nozzles:'N1,1.2,15,250,8,Inlet\nN2,2.85,95,250,8'});
  assert.equal(get(out,'Connection schedule','N2')[1],'Pending');
  assert.ok(out.missing.some(v=>/service|dut(y|ies)/i.test(v)),'Missing service duty must remain visible');
  assert.ok(!entered.missing.some(v=>/service|dut(y|ies)/i.test(v)));
});
test('An opening wider than seam pitch reports every affected vertical, including across 0°',()=>{
  const out=build({...fixed,plates:100,nozzles:'MH1,1.2,0,1500,10,Access'});
  // Pitch = 0.62832 m. At z=1.2 m a 0.75 m radius reaches both adjacent seams.
  const review=get(out,'Connection schedule','MH1')[7];
  for(const seam of ['C01-V100','C01-V01','C01-V02'])assert.ok(review.includes(seam),review+' must include '+seam);
  assert.doesNotMatch(review,/C01-V03|C01-V99|G01/);
});
