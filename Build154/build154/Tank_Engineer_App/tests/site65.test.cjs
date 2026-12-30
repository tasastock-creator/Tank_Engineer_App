'use strict';
const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm');
require('../js/site65');
const base={D:20,H:12,count:5,plates:12,roof:'cone',rise:1.6,access:true,illustrative:true,accessType:'tower',siteView:true,
 nozzles:[{tag:'N1',angle:145,z:1.35,od:350,service:'Inlet study'},{tag:'N2',angle:205,z:2.9,od:250,service:'Outlet study'},{tag:'MH1',angle:175,z:1,od:800,service:'Access study'}]};
const layout=spec=>Site65({spec,mode:'layout'});
test('R007 tower, bridge, site and connection placement basis',()=>{
 const x=layout(base);
 a.equal(x.A,28);a.equal(x.F,4);a.equal(x.steps,68);a.equal(x.towerOffset,3.2);a.equal(x.outerR,1.30);
 a.equal(x.bridgeWidth,1.2);a.deepEqual(x.pipes,base.nozzles.slice(0,2));
 a.equal(x.manway.tag,'MH1');a.ok(x.instrument);
 a.equal(layout({...base,nozzles:[...base.nozzles,{tag:'N3',angle:171,z:1,od:180}]}).manway,null);
 a.deepEqual(layout({...base,illustrative:false}).pipes,[]);
 a.equal(layout({...base,D:4,H:5}).k,2/3);
 a.equal(layout({...base,D:120,H:90}).F,12);
});
test('R007 portable site geometry has finite spatial vertices and bounded draw complexity',()=>{
 const site=vm.runInNewContext('('+Site65.toString()+')');
 function check(spec){
  let name,triangles=0;const boxes={};
  const part=(key,layer)=>{name=key;boxes[name]={layer,low:Infinity,high:-Infinity}};
  const vertex=pt=>{a.ok(pt.every(Number.isFinite));const b=boxes[name];b.low=Math.min(b.low,pt[2]);b.high=Math.max(b.high,pt[2])};
  const bar=(p,q,r,c,n=6,r2=r,cap=true)=>{a.ok(r>0&&r2>0);vertex(p);vertex(q);triangles+=2*n+(cap?2*n-4:0)};
  const polar=(a,r,z)=>[r*Math.sin(a*Math.PI/180),r*Math.cos(a*Math.PI/180),z];
  const quad=(p,q,x,y)=>{[p,q,x,y].forEach(vertex);triangles+=2};
  const ring=(a,b,r,z,size,c,n,end,ns=5)=>{vertex([0,r,z]);triangles+=n*ns*2};
  const wall=(a,b,r,z,w)=>{vertex([0,r,z]);triangles+=2};
  const pipes=site({spec,part,bar,polar,quad,ring,wall,closed:true,top:5});
  for(const v of Object.values(boxes))a.ok(Number.isFinite(v.low+v.high));
  return {names:Object.keys(boxes).join('\n'),pipes,boxes,triangles}
 }
 const x=check(base);
 a.match(x.names,/Spiral flight 4/);a.match(x.names,/Tower transfer bridge/);a.match(x.names,/Inlet line N1/);a.match(x.names,/Instrument|instrument/);
 a.ok(x.triangles<25000);a.equal(x.boxes['LP · Tower transfer bridge'].high,13.1);
 a.doesNotMatch(check({...base,accessType:'wrap'}).names,/Spiral flight/);
 a.equal(check({...base,illustrative:false}).triangles,0);
 a.ok(check({...base,H:95,D:200}).triangles<45000);
});
test('R007 generated OBJ and offline viewer retain the illustrated site only in the selected mode',()=>{
 const model=require('../js/model61');
 const obj=model.obj(base);a.match(obj,/Spiral_flight_4/);a.match(obj,/Inlet_line_N1/);a.doesNotMatch(obj,/Infinity|NaN/);
 const viewer=model.viewer(base);a.match(viewer,/globalThis\.Site65=/);a.match(viewer,/"accessType":"tower"/);
 const recorded=model.obj({...base,access:false,illustrative:false,siteView:false});
 a.doesNotMatch(recorded,/Spiral_flight|Inlet_line|Service_vent|Instrument|Anchor_chair/)
});
