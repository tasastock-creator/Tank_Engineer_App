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
test('14th ring and wind',()=>{
 const rows=A.calculate({p:{...p,annular:1,annularThickness:8,roofType:'Open'}},{...q,ringCA:3,annBasis:'general',wind10:1.48,windWall:'gross',ringFy:210}).rows;
 const find=k=>rows.find(r=>r[0]===k);
 a.equal(find('Annular gauge')[3],'Shortfall');a.match(find('Top girder')[2],/274/);a.match(find('Unstiffened height')[2],/33.48/);
});
test('653 pits at limit and over limit',()=>{
 for(let v of [50,51])a.equal(A.calculate({p},{...q,pitMode:'wide',pitLeft:4,pitT:8,pitSum:v}).rows.find(r=>r[0].includes('scattered'))[3],v===50?'Review':'Shortfall')
});
test('2000 insulation and invalid ratio',()=>{
 const run=insArea=>A.calculate({p},{...q,ventMode:'normal',insMode:'calc',insArea,allArea:100,insH:4,insL:100,insK:.05,lat:20,volume:200,coolC:4,ventR:1}).rows;
 a.equal(run(100).find(r=>r[0].includes('insulation'))[2],'0.11111');
 a.equal(run(50).find(r=>r[0].includes('insulation'))[2],'0.55556');a(!run(101).some(r=>r[0].includes('Thermal in')))
});
test('panel constant strain and free thermal expansion',()=>{
 let pts=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],s=Assembly114.panel([0,1,2,3],pts,.01,2e11,.3,'test',{add(){}},new Set());
 const run=(ex,ey,dt)=>{s.heat(Array(8).fill(dt),0,1e-5,Array(24).fill(0));return s.recover(pts.flatMap(([x,y])=>[x*ex,y*ey,0,0,0,0]),Array(24).fill(0))};
 near(run(.001,-.0003,0),200);near(run(.001,.001,100),0)
});
test('isothermal assembly, heat balance, spatial gradient and equilibrium',()=>{
 for(const inside of [20,60]){
 const frames=Assembly114.shells(model,{...study,inside,timeSteps:'20'}).frames;a.equal(frames.length,10);
 for(const v of frames){a(v.err<1e-7&&Math.abs(v.balance)<.01&&v.energyResidual<1e-5);if(inside===20)for(let t of v.inner.concat(v.outer))near(t,20);else a(Math.max(...v.inner)>Math.max(...v.outer))}
 }
});
test('rim, rafters, cross sections, mass and reactions',()=>{
 const framed={...study,frameType:'both',rimWidth:50,rimDepth:100,rafWidth:30,rafDepth:150,solar:300};
 const r=Assembly114.shells(model,framed);a.equal(r.members.length,24);
 near(r.masses.Rafters,4*Math.sqrt(101)*.03*.15*7850);
 for(const f of r.frames){a(f.err<1e-7);a(f.members.every(t=>t>=0&&Number.isFinite(t)))}
 a.throws(()=>Assembly114.shells(model,{...framed,rafWidth:0}));
 a.throws(()=>Assembly114.shells({...model,roofType:'Open'},framed))
})
test('load states with contact loss, sliding and missing data',()=>{
 const run=(EmptyU,EmptyF)=>A.calculate({p,materialSummary:{totalKg:1000,shellKg:1000}},{...q,caseRef:'test',extra:0,muBase:.4,allowBase:10,baseD:21,EmptyScale:1,EmptyU,EmptyF,EmptyM:0}).rows.filter(a=>a[0].includes('rigid base'));
 a.equal(run(20,0)[0][3],'Contact loss');a.equal(run(0,5)[0][3],'Shortfall');a.equal(run(0,0)[1][2],'Pending')
})
test('qualified minimum and grade limit comparison',()=>{
 const v=A.calculate({p},{...q,matSource:'example',limSd:140,limSt:170,limGauge:11,mdmt:-20,qualT:-10}).rows;
 a.equal(v.find(r=>r[0]==='Material evidence')[3],'Shortfall')
})
