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
test('Rafter count and spacing cap',()=>{
 const v={radius157:10,count157:29,fy157:235,load157:1,loss157:1,type156:'supported'};
 a.equal(result('Rafter ring',v)[3],'Shortfall');
 a.equal(result('Rafter ring',{...v,count157:30})[3],'Screen only');
 a.equal(result('Rafter ring',{...v,count157:30.2})[2],'Pending');
 a.equal(result('Rafter ring',{...v,edition:'11'})[2],'Pending')
});
test('Floating roof pitting projection',()=>{
 const v={pit157:2,years157:10,rate157:.2,floating157:'internal',defect157:'no'};
 a.equal(result('floating projection',v)[3],'Shortfall');
 a.equal(result('floating projection',{...v,years157:9})[3],'Review');
 a.equal(result('floating damage',{defect157:'yes'})[3],'Shortfall')
});
test('Full lift only',()=>{
 const v={lift157:'yes',theory157:100,need157:50};
 a.equal(result('full lift',v)[3],'Screen only');
 a.equal(result('full lift',{...v,need157:51})[3],'Shortfall');
 a.equal(result('full lift',{...v,lift157:'no'})[2],'Pending')
});
test('J2 commits only accepted stations and limits rotation',()=>{
 const d=B.shells(model,{...study,geom121:'green',emis121:.8,mat150:'j2',yield150:45,hard150:1500,arc153:true,extend156:true,ds153:.1});
 a.equal(d.rows.length,d.plastic157.length);a(d.plastic157.at(-1)>0);
 a(d.plastic157.every((v,i,V)=>!i||v>=V[i-1]));
 a(d.rows.every(r=>r[6]<1e-8));a.equal(d.reason,'Rotation limit')
});
