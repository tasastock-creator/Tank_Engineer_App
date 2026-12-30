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
const {band,stability,eigen151,compare151,shells}=Assembly114;
test('first mode for coupled analytical two-coordinate problem',()=>{
 const k=band(2,2),g=band(2,2);k.add(0,0,4);k.add(1,1,4);g.add(0,1,2);
 const b=stability(k,g),m=eigen151(k,g,2,b);near(m.ratio,2);near(m.vector[0],-m.vector[1],1e-6);a(m.rel<1e-6)
})
test('no shape for positive geometric stiffness',()=>{
 const k=band(2,2),g=band(2,2);for(let i=0;i<2;i++){k.add(i,i,2);g.add(i,i,3)}
 a.equal(eigen151(k,g,2,stability(k,g)),null)
})
test('assembly mode normalisation, restraint and solver residual',()=>{
 const d=shells(model,{...study,buck150:'yes'}),r=d.criticalFactor,m=r.mode;
 a(m.residual<1e-6);near(m.factor,1.8661371465827339,1e-6);near(Math.hypot(...m.shape[m.peak]),1);
 d.nodes.forEach((v,i)=>{if(v[2]===0)near(m.shape[i][2],0)})
})
test('mesh sensitivity, bound and missing mode warnings',()=>{
 const c=compare151([{lo:1.8,hi:1.81,mode:{}},{lo:.8,hi:.81,mode:{}},{lo:.6,hi:.61}]);
 a.match(c.message,/Mesh sensitive/);a.match(c.message,/withheld/);a.match(c.message,/Stiffness/);
 a.match(compare151([{lo:128,hi:null},{lo:128,hi:null}]).message,/inconclusive/)
})
