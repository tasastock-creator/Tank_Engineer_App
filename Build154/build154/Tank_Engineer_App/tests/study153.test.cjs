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
test('Signed band solve recovers indefinite system and rejects a zero pivot',()=>{
 const M=B.band(2,2);M.add(0,0,1);M.add(1,0,2);M.add(1,1,1);
 const f=B.signed153(M,2);a.equal(f.neg,1);a.deepEqual([...f.solve(new Float64Array([5,4]))],[1,2]);a.throws(()=>B.signed153(B.band(1,1),1),/pivot/)
});
test('Continuation follows analytical descending branch through a fold',()=>{
 const d=B.arc153(6,(u,l)=>{
  const y=u[0]*100,k=100*(1-3*y*y),p=new Float64Array(6),r=p.slice();p[0]=1;r[0]=l-y+y**3;
  return {p,r,neg:Number(k<0),error:Math.abs(r[0]),solve:w=>w.map((v,i)=>i?v:v/k)}
 },u=>[100*u[0]],22,.05);
 const peak=Math.max(...d.rows.map(z=>z[1]));near(peak,2/Math.sqrt(27),.002);
 a(d.rows.at(-1)[1]<peak-.1);a(d.rows.at(-1)[3]===1);
 for(const [,l,y] of d.rows)near(l,y-y**3)
});
test('Crossing and incomplete spread',()=>{
 near(B.match153([[1,.5,-3],[2,1.5,-7]]),-5);a.equal(B.spread153([null,2,3]),null);near(B.spread153([-5,-6,-10]),50)
});
test('Cone path records balanced stations',()=>{
 const d=B.shells(model,{...study,geom121:'green',arc153:true,ds153:.1});
 a.equal(d.reason,'Reached reference load');a(d.rows.every(r=>r[6]<1e-8&&r.every(Number.isFinite)))
});
test('650 plate bearing and minimum are independent',()=>{
 const v={reaction153:110,soil153:100,width153:1000,length153:1000,plate153:12};
 a.equal(result('Column base plate',v)[3],'Screen only');a.equal(result('Column base area',v)[3],'Shortfall')
});
test('653 survey SI limits',()=>{
 const v={tilt153:120,dev153:19.01,high153:57,col153:126,height153:18};
 a.equal(result('reconstruction column',v)[3],'Shortfall');a.equal(result('reconstruction radius',v)[3],'Shortfall');
 a.equal(result('upper radius',v)[3],'Screen only');a.equal(result('reconstruction plumbness',v)[3],'Screen only')
});
test('Remote impoundment threshold and exposure',()=>{
 const v={ventMode:'normal',fall153:150,storage153:2000,largest153:2000,distance153:15,route153:'clear'};
 a.equal(result('remote impoundment',v)[3],'Review');a.equal(result('remote impoundment',{...v,route153:'risk'})[3],'Shortfall')
})
