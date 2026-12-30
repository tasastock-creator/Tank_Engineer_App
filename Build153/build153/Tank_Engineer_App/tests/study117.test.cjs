'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:12,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Flat roof',roof:6};
const x={edition:'11',scope:'standard',nom:20,test:12,st:170,method:'one',vdpOK:true,press:0,vac:0,E:200000,nu:.3,stockL:16000,stockW:2400,kerf:5,edge:10,trim:5};
const near=(a1,b,t=1e-7)=>a(Math.abs(a1-b)<t,a1+' vs '+b);
require('../js/assembly114.js');
const model={...p,roofType:'Cone roof',rise:1,level:8};
const study={...x,assemblyMesh:'a',alpha:12,k:45,cp:480,hi:200,ho:12,gasFilm:6,groundFilm:4,groundT:20,gasT:20,inside:20,outside:20,ref:20,time:3600,solar:0,azimuth:20,wind:0,roofQ:0};
const q={...x,edition:'14',source:'synthetic reference'};
const run=(z={})=>A.calculate({p},{...q,course653:1,sg653:1,e653:1,yield653:240,tensile653:400,s653:150,localZ:0,span:340,t2:5,futureLoss:.5,profiles:'6,6,6,6,6',localBasis:'calc',...z}).rows
test('local wall uses full head and includes point and average checks',()=>{
 const r=run();a.match(r.find(v=>v[0]==='653 local wall')[2],/7.84/);a.equal(r.find(v=>v[0]==='653 local profile')[3],'Shortfall')
})
test('wrong course, profile crossing and excessive allowable stop local calculation',()=>{
 for(const z of [{localZ:1.9},{course653:2},{s653:175},{yield653:null},{e653:0}]){
 const r=run({...z,localMin:3});a.equal(r.find(v=>v[0]==='653 local wall')[2],'Pending');a(!r.some(v=>v[0]==='653 local profile'))
 }
})
test('soil integration, pressure and tie complementarity, varying active set',()=>{
 const v=Assembly114.shells({...model,level:0,bottom:10,roof:8},{...study,press:12,wind:.8,roofQ:.5,bed:20,tieN:4,tieK:100,supportMode:'soil',cycle:'ramp',endLiquid:20,endGas:80,endAir:30,endSun:500})
 for(const r of v.frames){
 const c=r.contactResult;near(c.areaM2,Math.PI*100);near(c.netKN,r.reaction[2]/1000,.00001);a.equal(c.tieForces.length,4)
 for(const [id,area,mm,kpa,kn] of c.floorReactions){a(area>0);a(kpa>=0&&kn>=0&&kpa*kn===0);near(kpa,Math.max(0,-20*mm))}
 a(r.err<1e-6)
 }
})
test('reusing Cholesky prefix reproduces full solve',()=>{
 const B=Assembly114.band(7,3)
 for(let i=0;i<7;i++){B.add(i,i,5);if(i)B.add(i,i-1,-1)}
 const C=B.copy(),raw=B.tail(3);B.factor();B.reset(3,raw);B.add(3,3,4);C.add(3,3,4)
 const v=[1,2,3,4,5,6,7];a.deepEqual(B.factor(3)(v),C.factor()(v))
})
