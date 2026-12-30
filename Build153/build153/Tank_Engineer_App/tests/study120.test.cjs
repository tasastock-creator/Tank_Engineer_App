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
test('directional flux and coupled time history',()=>{
 const z={...study,timeSteps:'20',solar:500,sunAz120:90,sunEl120:30},d=Assembly114.shells(model,z);
 a.equal(d.history.length,20);a.equal(d.frames.length,10);near(d.frames[0].peak,d.history[1].peak);
 near(Assembly114.metricsOf(d)[2],Math.max(...d.history.map(h=>h.peak)));
 a.throws(()=>Assembly114.shells(model,{...z,sunEl120:91}));
 a.notDeepEqual(d.frames[9].outer,Assembly114.shells(model,{...z,sunAz120:270}).frames[9].outer)
})
test('pad checks, clearance and missing force',()=>{
 const z={hole118:200,wall118:10,pad120:500,pt120:8,leg120:8,inD120:200,inL120:6,allow120:120,allowI120:120,force120:100,forceI120:500,toe120:149,adj120:9};
 const rows=v=>A.calculate({p:model},{...q,...z,...v}).rows;
 const find=(name,v)=>rows(v).find(r=>r[0]===name)[3];
 a.equal(find('Outer fillet'),'Screen only');a.equal(find('Inner fillet'),'Shortfall');a.equal(find('Adjacent openings'),'Review');a.equal(find('Adjacent openings',{toe120:150}),'Screen only');a.equal(find('Pad welds',{force120:null}),'Review')
})
test('653 critical zone lower and upper bounds',()=>{
 const result=(lower120,cz120)=>A.calculate({p:model},{...q,lower120,cz120}).rows.find(r=>r[0].includes('critical zone'));
 a.equal(result(4,2.49)[3],'Shortfall');a.equal(result(5.6,2.8)[3],'Review');a.equal(result(10,3)[3],'Review');a.equal(result(10,undefined)[2],'Pending')
})
test('2000 grade cap, pressure boundary and double wall rejection',()=>{
 const find=(label,ventMode='normal')=>A.calculate({p:model},{...q,ventMode,fireMode:'ground',wetArea:10,fireP:7}).rows.find(r=>r[0].includes(label));
 a.equal(find('vertical wetted')[2],'574.283 m²');a.equal(find('Table 3 · Q')[2],'4129700 W');a.equal(find('Table 3 · Q','double'),undefined)
})
