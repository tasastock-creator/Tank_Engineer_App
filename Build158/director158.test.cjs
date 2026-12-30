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
const co=[[0,0,0],[1,0,0],[1.1,.8,0],[0,.8,0]];
const norm=v=>Math.hypot(...v);
function fixture(finite=true,shape=[0,1,2,3],thermal=false){
 const K=B.band(24,24),U=new Float64Array(24);
 const face=B.panel(shape,co,.008,200e9,.3,'Roof',K,new Set(),null,finite);
 face.heat(Array.from({length:8},(_,i)=>thermal?38+3*i:20),20,12e-6,U);
 return (v,m=false)=>{
  const F=K.times(v),T=m?K.copy():null;
  face.correct(v,F,T);return {F:F.map((z,i)=>z-U[i]),T}
 }
}
test('Rigid rotations leave no force at 30, 90 and 130 degrees',()=>{
 for(const deg of [30,90,130]){
  const theta=deg*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta),axis=[1/3,2/3,-2/3];
  const [l,m,n]=axis;
  const v=co.flatMap(([x,y,z])=>{const a=(1-c)*(x*l+y*m+z*n);return [
   x*(c-1)+a*l+s*(m*z-n*y)+.3,y*(c-1)+a*m+s*(n*x-l*z)-.1,z*(c-1)+a*n+s*(l*y-m*x)+.7,
   ...axis.map(k=>2*k*Math.tan(theta/2))]});
  near(B.rotation158(v,true).angle,theta,1e-12);
  const F=fixture()(v).F;a(norm(F)<1e-5,'residual '+norm(F))
 }
});
test('Zero-state tangent matches tied-shear linear panel',()=>{
 const u=Array(24).fill(0),m=fixture()(u,true).T.raw,n=fixture(false)(u,true).T.raw;
 const rel=norm(m.map((v,i)=>v-n[i]))/norm(n);a(rel<1e-12,String(rel))
});
test('Loaded director tangent against central differences including temperature gradient and collapsed node',()=>{
 for(const shape of [[0,1,2,3],[0,1,2,2]]){
  const calc=fixture(true,shape,true);
  const u=Array.from({length:24},(_,i)=>Math.cos(i*.74)*(i%6>=3?.41:.027)),T=calc(u,true).T;
  let max=0;
  for(let j=0;j<u.length;j++){
   const h=1e-6, diff=s=>calc(u.map((v,i)=>v+(i===j?s*h:0))).F;
   const lo=diff(-1),hi=diff(1),fd=hi.map((v,i)=>(v-lo[i])/(2*h));
   const tv=T.times(u.map((v,i)=>+(i===j)));
   max=Math.max(max,norm(fd.map((v,i)=>v-tv[i]))/Math.max(norm(tv),1))
  }
  a(max<1e-6,'max column error '+max)
 }
});
test('Compound rotation is measured by magnitude',()=>a(B.rotation158([0,0,0,.11,.11,0],false).angle>.15));
test('No finite-rotation output for unconverted frame members',()=>{
 a.throws(()=>B.shells(model,{...study,geom121:'green',arc153:true,director158:true,frameType:'rim'}),/unframed/)
});
test('J2 contact trace has uplift, tie force, balanced reactions and consistent station history',()=>{
 const d=B.shells({...model,level:0},{...study,wind:3,press:2,geom121:'green',emis121:.8,mat150:'j2',yield150:250,hard150:1500,arc153:true,director158:true,extend156:false,supportMode:'soil',bed:50,tieN:12,tieK:80,ds153:.1});
 a(d.rows.at(-1)[1]>=1);a(d.soil158.some(r=>r[0]>0&&r[1]>0&&r[4]>0));
 a(d.soil158.every(r=>r[5]<1e-6));
 for(const h of [d.angles158,d.soil158,d.plastic157])a.equal(h.length,d.rows.length)
});
