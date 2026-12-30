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
test('650 drip extension, slope and material stress path',()=>{
 const v={drip121:3,over121:74,rise121:83,group121:'high'};
 a.equal(result('Drip ring extension',v)[3],'Shortfall');a.equal(result('Drip ring gauge',v)[3],'Screen only');
 a.equal(result('Default bottom slope',v)[3],'Shortfall');a.match(A.calculate({p},{...q,...v}).rows.find(r=>r[0].includes('Annular route'))[2],/lap exception/)
})
test('653 protection requires explicit classification',()=>{
 const v={inService:'uniform',rtbc:3,rtip:4,or653:5,topRate:.1,underRate:.1};
 a.equal(result('general bottom',v),undefined);a.equal(result('general bottom',{...v,bottom121:'none'})[3],'Shortfall');
 a.equal(result('general bottom',{...v,bottom121:'both'})[3],'Review')
})
test('2000 fire relief area thresholds and independent normal device credit',()=>{
 const v={ventMode:'normal',hex121:'yes',fireMode:'area',wetArea:260,fireP:7,fireF:1,normal121:500,extra121:19409};
 a.match(result('hexane-like fire',v)[2],/^19910 /);a.equal(result('additional fire',v)[3],'Shortfall');
 a.match(result('hexane-like fire',{...v,fireP:8})[1],/Eq 16/);
 a.match(result('hexane-like fire',{...v,wetArea:12})[2],/^3955 /);
 a.equal(result('hexane-like fire',{...v,wetArea:1})[2],'Pending')
})
test('membrane residual derivative matches consistent tangent and uniaxial analytic force',()=>{
 const {band,panel}=Assembly114,K=band(24,24),T=band(24,24),fixed=new Set();
 const el=panel([0,1,2,3],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],.01,2e11,0,'test',K,fixed);
 const zero=()=>new Float64Array(24);el.heat(zero(),0,0,zero());const u=zero();u[6]=u[12]=.001;
 const F=zero();el.correct(u,F,T);
 near(K.times(u)[6]+F[6],.5*.01*2e11*(.001+.5e-6)*1.001,1e-6);
 u[8]=.003;u[14]=-.002;
 const evaluate=a=>{const r=zero();el.correct(a,r);return r};
 const M=band(24,24),d=u.map((_,i)=>Math.sin(i));el.correct(u,zero(),M);
 const h=1e-7,l=evaluate(u.map((v,i)=>v-h*d[i])),r=evaluate(u.map((v,i)=>v+h*d[i]));
 M.times(d).forEach((v,i)=>near(v,(r[i]-l[i])/(2*h),.02))
})
test('nonlinear assembly with radiation and stress recovery',()=>{
 const v={...study,geom121:'green',emis121:.8,inside:23};
 const d=Assembly114.shells(model,v);a(d.history.every(h=>h.newton>0&&h.radSteps>0&&h.err<1e-5&&h.momentError<.001));
 a.throws(()=>Assembly114.shells(model,{...v,emis121:1.1}),/emissivity/);a.throws(()=>Assembly114.shells(model,{...v,assemblyMesh:'d'}),/12–28/)
})
test('radiative cooling decreases wall peak and leaves equilibrium isothermal',()=>{
 const wall={...model,roofType:'Open'},z={...study,solar:500};
 const calc=v=>Assembly114.shells(wall,v).history.at(-1).insideMax;
 near(calc({...study,emis121:1}),20);a(calc({...z,emis121:.85})<calc(z))
})
test('non-positive tangent stops the heated cone study',()=>{
 a.throws(()=>Assembly114.shells(model,{...study,assemblyMesh:'b',solar:250,geom121:'green',emis121:.8}),/step .*tangent/)
})
test('nonlinear floor separation and tension-only ties balance dead weight',()=>{
 const d=Assembly114.shells({...model,level:0},{...study,geom121:'green',supportMode:'soil',bed:20,tieN:4,tieK:100,wind:4,emis121:.8});
 const weight=Object.values(d.masses).reduce((a,b)=>a+b)*9.80665/1000;
 for(const h of d.history){
  const r=h.contactResult;
  a(r.openNodes>0&&r.peakTieKN>0);near(r.soilKN-r.tieKN,weight,.0001);
  for(const [,area,z,pressure,tie] of r.floorReactions){a(area>0);a(pressure*tie===0);if(z>0)near(pressure,0);else near(tie,0)}
 }
})
test('subdividing a load increment recovers the coarse heated cone case',()=>{
 const d=Assembly114.shells(model,{...study,solar:250,geom121:'green',emis121:.8});
 a.equal(d.history[0].substeps,8);a(d.history.every(r=>r.err<1e-5&&r.momentError<.001))
})
