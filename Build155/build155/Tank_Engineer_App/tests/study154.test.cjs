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
test('Field difference detects a shifted peak with equal maxima',()=>{
 const a1=[[1,0,0],[0,0,0]],b1=[[0,0,0],[1,0,0]];
 near(B.difference154(a1,b1).pct,100*Math.SQRT2);a.equal(B.difference154(a1,a1).peak,0);
 a.throws(()=>B.difference154(a1,[]),/mesh/)
});
test('Adaptive passes reach exact reference load and balance ten frames',()=>{
 for(const path152 of ['adaptive','fine']){
  const d=B.shells(model,{...study,path152,geom121:'green',solar:250,emis121:.8});
  a.equal(d.trace152.at(-1)[0],1);a.equal(d.frames.length,10);
  a(d.trace152.every((r,i)=>r.length===9&&r.every(Number.isFinite)&&r[0]>(i?d.trace152[i-1][0]:0)));
  a(d.history.every(r=>r.err<1e-5&&r.momentError<.001));
 }
});
test('Adaptive restart rejects contact and plasticity',()=>{
 for(const params of [{mat150:'j2',yield150:250,hard150:2000},{supportMode:'soil',bed:100,tieN:0}])
 a.throws(()=>B.shells(model,{...study,...params,path152:'adaptive',geom121:'green'}),/Green elastic/)
});
test('650 wear plate assembly checks',()=>{
 const v={wear154:6,weld154:5,guide154:74,attachment154:'other'};
 a.equal(result('protection plate',v)[3],'Screen only');
 for(const tag of ['weld','guide','movement'])a.equal(result('protection '+tag,v)[3],'Shortfall')
});
test('653 ringwall and unringed tolerances',()=>{
 const v={peak154:13.1,band154:25,base154:'incline',local154:3,global154:7};
 a.equal(result('geometry peaking',v)[3],'Shortfall');a.equal(result('geometry banding',v)[3],'Screen only');
 a.equal(result('geometry overall',v)[3],'Shortfall');a.equal(result('geometry overall',{...v,base154:'plain'})[3],'Screen only')
});
test('2000 bore status independent of area and pressure loss margin',()=>{
 const v={inlet154:100,bore154:8000,full154:'no',lossIn154:1,lossOut154:2,drop154:3,budget154:5};
 a.equal(result('installation bore',v)[3],'Shortfall');a.equal(result('installation losses',v)[3],'Shortfall');
 a.equal(result('installation bore',{...v,full154:'yes'})[3],'Screen only');
 a.equal(result('installation losses',{...v,drop154:null})[2],'Pending')
})
