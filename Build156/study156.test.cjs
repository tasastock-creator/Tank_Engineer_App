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
const result=(name,v)=>A.calculate({p:model},{...q,...v}).rows.find(r=>r[0].includes(name));
const B=Assembly114;
test('Supported cone nominal allowance and scope',()=>{
 const v={type156:'supported',ca156:1,calc156:4};
 a.equal(result('Supported plate',v)[3],'Screen only');
 a.equal(result('Supported plate',{...v,calc156:5.1})[3],'Shortfall');
 a.equal(result('Supported plate',{...v,edition:'11'})[2],'Pending')
});
test('Roof confidence margin and hole override',()=>{
 const v={avg118:2.3,unc156:.2,holeRoof118:'no'};
 a.equal(result('653 survey',v)[3],'Recheck measurements');
 a.equal(result('653 survey',{...v,avg118:5,holeRoof118:'yes'})[3],'Shortfall')
});
test('Direct vent plateau and pilot exclusion',()=>{
 const v={vent156:'vacuum',pa156:2,pb156:2,flowA156:1,flowB156:3};
 a.match(result('plateau pair',v)[2],/possible/);
 a.equal(result('plateau basis',{...v,flowB156:1})[2],'Pending');
 a.equal(result('bench exception',{method155:'rate',vent156:'pilot'})[2],'Pending')
});
test('Thermal history detects transient mismatch even if final state matches',()=>{
 const f=(seconds,z)=>({seconds,displacement:[[0,0,z]],peak:2}),v={frames:[f(1,2),f(2,3)]};
 a.deepEqual(B.compare156(v,{frames:[f(1,1),f(2,3)]}).map(r=>r[1]),[50,0]);
 a.throws(()=>B.compare156(v,{frames:[f(0,1),f(2,3)]}))
});
test('Bracket load peaks and valleys with a flat summit',()=>{
 a.deepEqual(B.folds156([1,2,2,1,2].map((v,i)=>[i,v])).map(r=>r.slice(0,3)),[['Maximum',0,3],['Minimum',2,4]])
});
test('Continuation across cubic snap-through',()=>{
 const r=B.arc153(6,(u,l)=>{
  const x=u[0]*100, k=100*(1-3*x*x), load=x-x*x*x;
  return {solve:b=>[b[0]/k,0,0,0,0,0],r:[l-load],p:[1],neg:+(k<0),error:Math.abs(l-load)}
 },u=>[u[0],0,0],200,.03,2);
 near(B.folds156(r.rows)[0][3],2/Math.sqrt(27),.001);
});
