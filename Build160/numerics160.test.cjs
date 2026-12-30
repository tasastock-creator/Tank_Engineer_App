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
function fixture(finite=true,shape=[0,1,2,3],thermal=false,j2=false){
 const K=B.band(24,24),U=new Float64Array(24);
 const face=B.panel(shape,co,.008,200e9,.3,'Roof',K,new Set(),j2?{Y:250e6,H:1500e6}:null,finite,true);
 face.heat(Array.from({length:8},(_,i)=>thermal?38+3*i:20),20,12e-6,U);
 return (v,m=false)=>{
  const F=K.times(v),T=m?K.copy():null;
  face.correct(v,F,T);return {F:F.map((z,i)=>z-U[i]),T}
 }
}
test('Projected shear · rigid rotations leave no force at 30, 90 and 130 degrees',()=>{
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
test('Projected shear · loaded elastic and J2 director tangent against central differences including temperature gradient and collapsed node',()=>{
 for(const j2 of [false,true]) for(const shape of [[0,1,2,3],[0,1,2,2]]){
  const calc=fixture(true,shape,true,j2);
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
test('Hydrostatic equivalent nodal forces preserve total pressure and first moment',()=>{
 const rho=840,h=3,w=4;
 for(const top of [0,100,50000]){
  const mid=top+rho*9.80665*h/2;
  const f0=B.wallHead160(mid,h,rho,true)*w*h/2,f1=B.wallHead160(mid,h,rho,false)*w*h/2;
  near(f0+f1,mid*w*h,1e-8);
  near(f1*h,w*(top*h*h/2+rho*9.80665*h**3/6),1e-8)
 }
});
test('Affine simple shear on a skew element leaves the unprojected internal forces unchanged',()=>{
 const u=co.flatMap(([x,y])=>[.002*y,0,0,0,0,0]);
 const K=B.band(24,24),old=B.panel([0,1,2,3],co,.008,200e9,.3,'Roof',K,new Set(),null,true),rhs=new Float64Array(24);
 old.heat(Array(8).fill(20),20,12e-6,rhs);
 const f=K.times(u);old.correct(u,f);
 const g=fixture()(u).F;
 a(norm(g.map((v,i)=>v-f[i]))/norm(f)<1e-12)
});
test('Spherical constraint resolves both sides of an analytical snap-through',()=>{
 const d=B.arc153(6,(y,l)=>{
  const z=100*y[0],f=l-z+z**3,g=100*(1-3*z*z);
  return {solve:b=>[b[0]/g,0,0,0,0,0],p:[1,0,0,0,0,0],error:Math.abs(f),r:[f,0,0,0,0,0],neg:+(g<0)}
 },y=>[100*y[0],0,0],100,.025,1,false,true,true);
 a.equal(B.folds156(d.rows).length,1);a(d.rows.at(-1)[1]<0);
 near(Math.max(...d.rows.map(r=>r[1])),2/Math.sqrt(27),.0004);
 let v=0,g=0;
 for(const row of d.rows){near(Math.hypot(row[1]-v,row[2]-g),row.at(-1),1e-8);v=row[1];g=row[2]}
});
test('Ordered comparison distinguishes paths identical up to the first maximum',()=>{
 const make=z=>({bias159:0,target158:2,rows:[.5,1,.5,.25].map(l=>[0,l]),probes159:[1,2,3,z].map(q=>Array(49).fill(q))});
 const a1=make(4),b1=make(4),c1=make(12);
 near(B.path160([a1,b1]).maxGap,0);
 const q=B.path160([a1,c1]);a(q.maxGap>5);a(q.issues.includes('Paths diverge at matched travel'));
 near(q.rows.at(-1)[0],Math.min(...q.end));
 c1.probes159.pop();a(B.path160([a1,c1]).issues.length)
});
test('First crossing and travel comparison cannot equate unequal terminal histories',()=>{
 const a1={bias159:0,target158:1,rows:[[1,.2],[2,.5]],probes159:[Array(49).fill(1),Array(49).fill(3)]};
 const b1={...a1,rows:[[1,.2]],probes159:a1.probes159.slice(0,1)};
 const cmp=B.path160([a1,b1]);a(cmp.issues.includes('Unequal path coverage'));near(cmp.maxGap,0)
});
