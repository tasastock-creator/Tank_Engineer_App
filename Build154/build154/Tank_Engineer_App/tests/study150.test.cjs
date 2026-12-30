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
const {j2,band,stability,shells}=Assembly114;
test('elastic limit and pure shear J2 return',()=>{
 const E=200e9,nu=.3,Y=250e6,G=E/2.6;
 near(j2([.0001,-.00003,0],E,nu,Y,0).s[0],20e6,1e-5);
 const r=j2([0,0,.01],E,nu,Y,0);
 near(r.s[2],Y/Math.sqrt(3),1e-4);
 near(r.next.p,(.01-Y/Math.sqrt(3)/G)/Math.sqrt(3));
 const unload=j2(r.next.ep,E,nu,Y,0,r.next);near(unload.s[2],0);near(unload.next.p,r.next.p)
})
test('hardening tangent matches finite differences after prior yielding',()=>{
 const args=[200e9,.27,180e6,2e9],prior=j2([.002,.001,.003],...args).next;
 const e=[.004,.001,.006],v=[.6,-.5,1],solve=h=>j2(e.map((x,i)=>x+h*v[i]),...args,prior);
 const h=1e-8;solve(0).tan(v).forEach((x,i)=>near(x/1e9,(solve(h).s[i]-solve(-h).s[i])/(2*h*1e9),1e-5));a(solve(0).next.p>prior.p)
})
test('first singular pencil from analytical two-mode solution',()=>{
 const K=band(2,2),M=band(2,2);K.add(0,0,4);K.add(1,1,4);M.add(0,1,2);
 const r=stability(K,M);a(r.lo<=2&&r.hi>=2&&r.hi-r.lo<.0001)
})
test('unsupported cone is mesh sensitive',()=>{
 const r=['a','b'].map(assemblyMesh=>shells(model,{...study,assemblyMesh,buck150:'yes'}).criticalFactor);
 a(r[0].lo>1&&r[1].hi<1)
})
test('plastic history accumulates, no material substitution',()=>{
 const v={...study,geom121:'green',mat150:'j2',yield150:35,hard150:2000};
 const d=shells({...model,roofType:'Open'},v);
 a(d.history[0].plasticMax>0);a(d.history.every((r,i,h)=>!i||r.plasticMax>=h[i-1].plasticMax));
 a.throws(()=>shells(model,{...v,yield150:null}),/yield/)
})
test('thermal column reaction and ideal Euler check',()=>{
 const z={...study,areaCol150:10000,inertiaCol150:120000000,kCol150:1,tempCol150:20},d=shells(model,z);
 near(d.column.euler,Math.PI**2*2e11*.00012/169/1000);
 near(d.masses.Column,13*.01*7850);a(d.history[0].columnKN>0);
 a.throws(()=>shells(model,{...z,supportMode:'soil',bed:20,tieN:0}),/column/)
})
test('API 650 joined plate limits, bolt spacing, root area and seismic attachment',()=>{
 const v={inner150:7,outer150:8,bolts150:21,dbolt150:30,bca150:4,root150:500,uplift150:1260,ballow150:120,bfy150:240,seis150:420};
 a.equal(result('Inside shell fillet',v)[3],'Shortfall');a.equal(result('Outside shell fillet',v)[3],'Screen only');
 a.equal(result('Anchor tension',v)[3],'Screen only');a.equal(result('Anchor spacing',{...v,bolts150:20})[3],'Shortfall');
 a.match(result('Seismic attachment demand',v)[2],/^60 kN/)
})
test('653 annular screen rejects higher SG and insufficient remaining gauge',()=>{
 const v={ring150:'standard',diam150:20,head150:8,orig150:10,rem150:5,ringloss150:1,sg150:.85};
 a.equal(result('653 annular plate',v)[3],'Shortfall');a.equal(result('653 annular plate',{...v,sg150:1})[2],'Pending')
})
test('2000 largest outage and insufficient data',()=>{
 const v={ventMode:'normal',lat:30,volume:100,coolC:3,ventR:1,pumpOut:50,bankIn150:'90,200'};
 a.equal(result('In isolation',v)[3],'Shortfall');a.equal(result('In isolation',{...v,bankIn150:'200,200'})[3],'Review');a.equal(result('In isolation',{...v,bankIn150:'200,'})[2],'Pending')
})
