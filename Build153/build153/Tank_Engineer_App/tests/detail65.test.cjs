const {test}=require('node:test');
const assert=require('node:assert/strict');
globalThis.TankProject59=require('../js/project59-core.js');
for(const fname of ['sheets61','rev61-core','detail65'])require('../js/'+fname+'.js');
const build=changes=>Rev61.build({tag:'TK-002',diameter:20,height:12,product:'Diesel',...changes},{sheets:false});
const draw=Detail65.generate;
test('Individual outside development has exact net geometry and a 1:1 DXF with neck datum',()=>{
  const b=build(),d=draw(b,'C01-P05');
  assert.ok(Math.abs(d.w-20000*Math.PI/12)<1e-8);
  assert.equal(d.h,2400);assert.equal(d.start,120);assert.equal(d.z,0);
  assert.equal(d.points.length,1);
  const n=d.points[0];assert.equal(n.tag,'N1');assert.equal(n.r,175);
  assert.ok(Math.abs(n.x-Math.PI*20000*25/360)<1e-8);
  assert.equal(n.y,1350);assert.equal(n.edge,false);
  assert.ok(d.dxf.includes('LINE\r\n8\r\nPLATE\r\n10\r\n0\r\n20\r\n2400\r\n30\r\n0\r\n11\r\n5235.988'));
  assert.ok(d.dxf.includes('CIRCLE\r\n8\r\nNECK\r\n10\r\n4363.323\r\n20\r\n1350\r\n30\r\n0\r\n40\r\n175'));
  assert.ok(d.dxf.endsWith('0\r\nEOF\r\n'));
  assert.match(d.svg,/PRELIMINARY.+NOT FOR CONSTRUCTION/);assert.match(d.svg,/Allowances excluded/);
  assert.match(d.svg,/Illustrative layout/);assert.match(d.svg,/No cut sizes assigned/);
  assert.doesNotMatch(d.svg+d.dxf,/NaN|Infinity|undefined/);
});
test('Full register reconciles to the cylinder and carries the entered wall thickness per course',()=>{
  const b=build({count:5,plates:12,thickness:'12,10,9,8,7',illustrative:false});
  let area=0;
  for(const [id] of b.tables['Shell plate register'].slice(1)){
    const p=draw(b,id);area+=p.area;
    assert.equal(p.t,[12,10,9,8,7][p.course]);assert.equal(p.layout,'Nominal');
    assert.equal(p.start,30*p.plate+15*(p.course%2));
  }
  assert.ok(Math.abs(area-20*12*Math.PI)<1e-8);
  const d=draw(b,'C02-P12');
  assert.ok(d.svg.includes('10 mm'));assert.ok(d.svg.includes('C02-P11 / C02-P01'));
  assert.ok(d.svg.includes('345°'));assert.ok(d.svg.includes('15°'));
  assert.throws(()=>draw(b,'C00-P00'),RangeError);
  assert.throws(()=>draw(build({illustrative:false}),'C01-P01'),RangeError);
});
test('Seam overlaps, north wrap, job updates and unsafe text are handled explicitly',()=>{
  const b=build();b.spec.nozzles=[{tag:'<edge>',angle:0,z:2.4,od:250}];
  b.spec.tag='Tank <script> & Y';
  const left=draw(b,'C01-P01'),right=draw(b,'C01-P12'),wrapped=draw(b,'C02-P12');
  assert.equal(left.points[0].x,0);assert.equal(left.points[0].y,2400);
  assert.ok(Math.abs(right.points[0].x-right.w)<1e-8);
  assert.ok(Math.abs(wrapped.points[0].x-wrapped.w/2)<1e-8);
  for(const d of [left,right,wrapped]){
    assert.equal(d.points.length,1);assert.ok(d.points[0].edge);
    assert.doesNotMatch(d.svg,/<script>|<edge>/);
    assert.match(d.svg,/&lt;edge&gt;/);
  }
  assert.notEqual(draw(build({diameter:25}),'C01-P01').w,left.w);
});
