const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../js/sheets61.js');
const api=globalThis.Sheets61;
const t={D:20,H:12,count:5,plates:12,annular:.95,floorWidth:2,floorLength:6,roof:'cone',rise:1.6,access:true,illustrative:true,
  nozzles:[{tag:'N1',angle:145,z:1.35,od:350},{tag:'N2',angle:205,z:2.4,od:250},{tag:'MH1',angle:175,z:1,od:800}]};
const sheets=api.generate(t);
test('Fourteen self-contained sheets with revision, status, real mm dimensions and DXFs',()=>{
  assert.deepEqual(sheets.map(s=>s.id),['GA-101','SH-201','BT-301','RF-401','NZ-501','WD-601','SP-701','SC-801','AC-901','NP-502','AG-602','PL-702','CF-802','MT-902']);
  for(const {id,svg,dxf} of sheets){
    assert.ok(svg.startsWith('<svg ')&&svg.endsWith('</svg>'),id);
    assert.match(svg,/NOT FOR CONSTRUCTION/);
    assert.match(svg,/>051<\/text>/);
    assert.match(svg,/Ø 20000 × 12000 mm/);
    assert.doesNotMatch(svg+dxf,/NaN|undefined|Infinity|<script|<image|href=/);
    assert.ok(dxf.includes('$INSUNITS\r\n70\r\n4\r\n'));
    assert.ok(dxf.endsWith('0\r\nEOF\r\n'));
  }
  const numberSets=dxf=>dxf.split('\r\n0\r\nCIRCLE\r\n').slice(1).map(i=>i.match(/\r\n40\r\n([^\r]+)/)?.[1]);
  assert.ok(numberSets(sheets[0].dxf).includes('10000'));
  assert.ok(numberSets(sheets[2].dxf).includes('9050'));
  assert.ok(numberSets(sheets[4].dxf).includes('175'));
  assert.match(sheets[1].svg,/62831.9/);
  assert.match(sheets[1].svg,/C05-P12/);
  assert.match(sheets[3].svg,/318.155/);
  assert.match(sheets[4].svg,/5735.8/);
  assert.match(sheets[4].svg,/-8191.5/);
});
test('Disc clipping conserves area for odd and even bands, tiny edge pieces and overlength stock',()=>{
  const field=api.floor(t);
  assert.equal(field.length,30);
  assert.equal(field[0].tag,'B001');
  assert.equal(field.at(-1).tag,'B030');
  for(const [D,annular,floorWidth,floorLength] of [[20,.95,2,6],[18,0,2,6],[30,.8,2.4,7],[8,.2,10,15],[31.33,.706,1.8,4.3]]){
    const pieces=api.floor({D,annular,floorWidth,floorLength});
    assert.ok(pieces.every(q=>q.area>0&&q.area<=floorWidth*floorLength+1e-8));
    assert.ok(Math.abs(pieces.reduce((a,b)=>a+b.area,0)-Math.PI*(D/2-annular)**2)<1e-8);
  }
  assert.deepEqual(api.floor({D:20}),[]);
});
test('Missing course, floor, roof and nozzle inputs remain explicit',()=>{
  const sheets=api.generate({D:20,H:12,roof:'unknown',count:0,plates:0});
  for(const m of sheets)assert.doesNotMatch(m.svg+m.dxf,/NaN|undefined|Infinity/);
  assert.match(sheets[1].svg,/SCHEDULE PENDING/);
  assert.match(sheets[2].svg,/DIVISIONS PENDING/);
  assert.match(sheets[3].svg,/ROOF TYPE UNCONFIRMED/);
  assert.match(sheets[4].svg,/NO CONNECTION SUPPLIED/);
  assert.match(sheets[5].svg,/SEAM MAP PENDING/);
  assert.throws(()=>api.generate({D:0,H:12}),RangeError);
});
test('Escaping, rotated work and high-count recorded data',()=>{
  const spec={...t,tag:'A<script>X & Y',material:'<i>\n0\nENDSEC',roof:'flat',count:16,plates:36,thickness:'12',nozzles:Array.from({length:12},(_,i)=>({tag:'N'+(i+1),angle:i*30,od:220,z:1.2,wall:8}))};
  for(const sheet of api.generate(spec)){
    assert.doesNotMatch(sheet.svg,/<script|<i>/);
    assert.match(sheet.svg,/&lt;script&gt;/);
    assert.doesNotMatch(sheet.svg+sheet.dxf,/NaN|undefined|Infinity/);
    assert.equal(sheet.dxf.split('\r\nENDSEC\r\n').length,4);
  }
});
test('A3 shell schedule retains every course and keeps annotations inside the frame',()=>{
  for(const count of [17,40,41,60]){
    const sheet=api.generate({...t,count,plates:12,thickness:Array.from({length:count},(_,i)=>10+i/100).join(',')})[1];
    assert.ok(sheet.svg.includes('C'+count+'</text>'));
    assert.ok(sheet.svg.includes('>'+String(10+(count-1)/100)+'</text>'));
    const ys=Array.from(sheet.svg.matchAll(/<text x="(?:12|13|14|15|16)\d\d" y="([\d.]+)"/g),m=>+m[1]);
    assert.ok(ys.length>count&&Math.max(...ys)<1188);
  }
  for(const bad of [{count:61},{plates:101},{count:1.5},{level:13},{annular:10}])
    assert.throws(()=>api.generate({...t,...bad}),RangeError);
});
test('Small shells keep projection symbols and accessories in bounds',()=>{
  const ga=api.generate({...t,D:.1,H:.1,count:1,annular:.005,rise:.008,nozzles:[{tag:'N1',angle:270,z:.05,od:50}]})[0];
  for(const [,u,v,r] of ga.svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.-]+)"/g)){
    assert.ok(+u-r>0&&+u+(+r)<1680&&+v-r>0&&+v+(+r)<1188);
  }
});
