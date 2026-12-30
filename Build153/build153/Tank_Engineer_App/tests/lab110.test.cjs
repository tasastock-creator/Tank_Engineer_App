'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),a=require('../js/lab110');
global.TankProject59=require('../js/project59-core');
require('../js/sheets61');require('../js/rev61-core');require('../js/analysis74');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,level:12,density:7850,bottom:8,annular:1,annularThickness:10,floorLength:5,floorWidth:1.8};
const b=Rev61.build(p,{sheets:false});
test('Edition lock prevents applying historical 11th to future designs',()=>{
 for(const edition of ['12','13','15',''])assert.throws(()=>Analysis74.shell(p,{edition}),/implemented edition/)
 assert.throws(()=>Analysis74.shell(p,{edition:'14',method:'vdp'}),/Cite the grade/)
});
test('UT conservative short and long intervals and margin',()=>{
 const rows=a.integrity(p,{prev:8,now:7,years:2,priorOlder:9,ageOlder:8,unc:.1,minimum:6,target:2});
 assert.equal(rows[1][2],'0.6 mm/year');assert.equal(rows[3][2],'1.5 years');assert.equal(rows[4][2],'-0.3 mm')
});
test('survey sinusoidal component removed',()=>{
 const r=a.profile('2,1,-1,-2,-1,1');assert(Math.abs(r.tilt-2)<1e-8);assert(r.peak<1e-8);
 assert.throws(()=>a.profile('1,2,3'))
});
test('horizontal rigid fit with height shift',()=>{
 const answer=a.survey('0,0,0,1,2,3\n1,0,0,1,3,3\n0,1,0,0,2,3');
 [90,1,2,3,0,0].forEach((v,i)=>assert(Math.abs(answer[i]-v)<1e-8))
});
test('floor stock layout is contained, separated and area reconciles',()=>{
 const q=a.shop(b,{sheetL:12000,sheetW:2500,edge:6,kerf:5,floorTrim:4});
 assert(q.files.length>2);let area=0;
 for(const s of q.sheets)for(const [i,t] of s.parts.entries()){
  area+=t.area;
  assert(t.u>=6&&t.v>=6&&t.u+t.w<=11994&&t.v+t.h<=2494);
  for(const z of s.parts.slice(0,i))assert(z.u+z.w+5<=t.u||z.v+z.h+5<=t.v)
 }
 assert(Math.abs(area-Math.PI*81)<1e-5)
});
test('reject mismatched run, invalid conditions and nonuniform wall',()=>{
 assert.throws(()=>a.spec({...p,thickness:'6,8,8,8,8,8'},{}),/uniform/);
 assert.throws(()=>a.spec(p,{}));
 assert.throws(()=>a.read({job:'B'},{job:'A',study:{}}),/another job/)
});
test('seismic SRSS force and moment',()=>{
 const r=a.design(b,{imp:1000,conv:1000,zi:2,zc:2,ai:3,ac:4});
 assert.equal(r.find(v=>v[0].includes('SRSS'))[2],'5 kN / 10 kN·m')
});
