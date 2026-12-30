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
test('Elastic energy study traces eight stations and reaches equilibrium',()=>{
 const d=Assembly114.shells(model,{...study,geom121:'green',path152:'energy'});
 a.equal(d.trace152.length,8);d.trace152.forEach((v,i)=>{a.equal(v[0],(i+1)/8);a(v.every(Number.isFinite))});
 a(d.history.every(h=>h.err<1e-5&&h.momentError<.001));
 const ordinary=Assembly114.shells(model,{...study,geom121:'green'});
 near(d.history.at(-1).peak,ordinary.history.at(-1).peak,1e-4)
});
test('Path rejects incompatible constitutive model',()=>a.throws(()=>Assembly114.shells(model,{...study,geom121:'green',path152:'energy',mat150:'j2',yield150:250,hard150:1500}),/Green elastic/));
test('Scattered pit thresholds and unverified distribution',()=>{
 const v={scattered152:'yes',net152:8,pit152:4,sum152:50};
 a.equal(result('pit ligament',v)[3],'Screen only');a.equal(result('pit extent',v)[3],'Screen only');
 a.equal(result('pit ligament',{...v,pit152:3.99})[3],'Shortfall');a.equal(result('pit extent',{...v,sum152:51})[3],'Shortfall');
 a.equal(result('pit evidence',{...v,scattered152:''})[2],'Pending')
});
test('Cone roof equal bays and lateral exception',()=>{
 const v={bracing152:'solid',depth152:376,radius152:10,count152:24,ca118:1,fy118:235,load118:1};
 a.match(result('Cone rafter restraint',v)[2],/Exclude/);a.equal(result('Cone rafter bays',v)[3],'Shortfall');
 a.equal(result('Cone rafter bays',{...v,count152:48})[3],'Screen only')
});
test('Fire sensitivity removes environmental credit',()=>{
 const v={ventMode:'normal',hex121:'yes',fireMode:'area',wetArea:260,fireP:7,fireF:.5,fireCap:11000};
 a.equal(result('bare tank sensitivity',v)[3],'Shortfall');a.match(result('bare tank sensitivity',v)[2],/8910/)
})
