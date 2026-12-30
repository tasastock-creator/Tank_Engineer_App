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
test('Snow sectors conserve plan load through wrap and mesh changes',()=>{
 for(const n of [12,20,28,36])for(const snowAxis155 of [0,45,179,356]){
  const v={...q,snow155:'sector',snowAxis155,ground155:1};
  near(B.snowLoad155(model,v,n).reduce((a,b)=>a+b,0)/n,.84*135/360);
  near(B.snowLoad155({...model,rise:2},v,n).reduce((a,b)=>a+b,0)/n,.84*1.5*135/360)
 }
});
test('Imperfections preserve support and apex, sign and units',()=>{
 near(B.roofOffset155(0,10,0,2,3,0),0);near(B.roofOffset155(10,10,0,2,3,0),0);
 near(B.roofOffset155(5,10,Math.PI/3,2,3,0),-.002);
 a.throws(()=>B.shells(model,{...study,offset155:1,axis155:20,wave155:4,geom121:'green'}),/sectors per wave/);
 a.throws(()=>B.shells(model,{...study,offset155:1,axis155:20,wave155:1}),/unframed/)
});
test('Perturbed geometry comparative fields and energy',()=>{
 const v={...study,geom121:'green',offset155:1,wave155:2,axis155:5,path152:'adaptive'};
 const d=B.shells(model,v);a(d.history.every(h=>Number.isFinite(h.potential155)));
 near(B.compareRoof155(d,d).max.at(-1),0)
});
test('Snow equivalent force added once',()=>{
 const v={...study,...q,ground155:.2,snowAxis155:359};
 const d=B.shells(model,v),e=B.shells(model,{...v,snow155:'sector'});
 near((e.frames[0].reaction[2]-d.frames[0].reaction[2])/1000,.2*.84*Math.PI*100*135/360,1e-4)
});
test('653 repair checks require structural data for high loading',()=>{
 const v={repair155:'supported',gauge155:6,allow155:2,live155:1.2};
 a.equal(result('replacement plate',v)[3],'Shortfall');
 a.equal(result('replacement analysis',{...v,live155:1.21})[2],'Pending');
 a.equal(result('replacement analysis',{...v,repair155:'self'})[2],'Pending')
});
test('PV leakage method endpoints and missing vent size band',()=>{
 const v={method155:'rate',size155:150,set155:2,observed155:1.5,rate155:.014};
 a.equal(result('bench leakage',v)[3],'Shortfall');
 a.equal(result('bench leakage',{...v,rate155:.013})[3],'Screen only');
 a.equal(result('bench evidence',{...v,size155:175})[2],'Pending');
 a.equal(result('bench leakage',{...v,method155:'pressure',observed155:1.6})[3],'Screen only')
});
test('Adaptive secant predictor reaches load and records potential',()=>{
 const d=B.shells(model,{...study,predict155:'yes',path152:'fine',geom121:'green'});
 near(d.trace152.at(-1)[0],1);
 a(d.history.every(v=>v.err<1e-5&&Number.isFinite(v.potential155)))
})
