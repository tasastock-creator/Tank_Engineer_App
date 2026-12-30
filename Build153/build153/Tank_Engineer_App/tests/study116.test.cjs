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
const rows=(z={},v={})=>A.calculate({p:{...p,...v}},{...q,...z}).rows;
const find=(r,k)=>r.find(v=>v[0].includes(k));
test('projection, slope, lap and allowable limits',()=>{
 const r=rows({projection:50,toe:40,floorRise:83,lapMin:300,sy14:210,su14:400});
 a.equal(find(r,'Trimmed')[3],'Shortfall');a.equal(find(r,'Sloped')[3],'Shortfall');a.equal(find(r,'Three-plate')[3],'Screen only');a.match(find(r,'stress basis')[2],/140 \/ 157.5/)
});
test('unstiffened cone eligibility and area, alternative dome',()=>{
 const z={roofCase:'cone',roofB:1,roofU:1.33,roofE:200000,roofCA:1,jointA:100,jointFy:240};
 a(find(rows(z,model),'Self-supporting'));
 const r=rows(z,{...model,rise:5});a.match(find(r,'5.10.5 · cone')[2],/7.325/);a.equal(find(r,'Roof joint')[3],'Shortfall');
 a.match(find(rows({...z,roofCase:'dome',curve:20}),'dome option')[2],/6.657/);
});
test('653 profile rejects missing and short samples, selects lowest mean',()=>{
 const z={t2:5,localMin:6,futureLoss:.5,span:340,profiles:'7,7,7,7,7/5,6,5,6,5'};
 a.equal(find(rows(z),'653 local profile')[3],'Shortfall');
 for(const v of [{span:300},{profiles:'5,6,7,8'},{profiles:'4,5,5,5,5'}])a.equal(find(rows({...z,...v}),'653 profile')[2],'Pending')
});
for(const [wetArea,fireP,watts] of [[10,2,631500],[18.6,2,224200*18.6**.566],[93,2,630400*93**.338],[260,7,4129700],[260,7.1,43200*260**.82]])test('fire area '+wetArea+' pressure '+fireP,()=>{
 const r=rows({ventMode:'normal',fireMode:'area',wetArea,fireP});near(parseFloat(find(r,'Table 3 · Q')[2]),watts,.001)
});
test('double containment excludes compounded reduction and invalid area',()=>{
 const z={ventMode:'double',allArea:200,exposed:100,fireP:104,wetArea:300,fireMode:'area',fireQ:1};
 a.equal(find(rows(z),'containment')[2],'0.625');a.equal(find(rows(z),'Table 3')[2],'Pending');a.equal(find(rows({...z,insMode:'calc'}),'Double wall')[2],'Pending')
});
const seismic={sug:'II',sdsE:.33,afE:.1,aiE:.12,acE:.06,avE:0,wpE:31000,wsE:750,wrE:200,wfE:230,xsE:6,xrE:12};
test('Annex E first mode, freeboard threshold and positive ringwall and slab moments',()=>{
 const r=rows(seismic);near(parseFloat(find(r,'first slosh')[2]),1.8*.578*Math.sqrt(20/Math.tanh(3.68*12/20)),.001);
 a.equal(find(r,'E.66')[3],'Shortfall');a.equal(find(rows({...seismic,sdsE:.329}),'E.66')[3],'Review');
 a.equal(r.filter(v=>v[0].includes('E.6.1.4')).length,6);
 const [a1,a2]=find(r,'E.6.1.5')[2].split(' / ').map(parseFloat);a(a2>a1&&a1>0);
 a(!find(rows({...seismic,aiE:null}),'E.6.1 · base'))
});
test('24 m water and tall ratio, 37 m deck excluded from fixed analysis',()=>{
 for(const diameter of [24,10]){
  const r=rows({...seismic,nom:diameter,xrE:14},{diameter,height:14,liquidDensity:1000});a(parseFloat(find(r,'E.6.1 · base')[2])>0)
 }
 a.throws(()=>Assembly114.shells({...model,diameter:37,height:15},{...study,deck:'external'}))
});
test('ambient cycle and insulation resistance preserve heat balance',()=>{
 const z={...study,cycle:'wave',endAir:90,endGas:20,endLiquid:20,endSun:0,timeSteps:'40'};
 const run=v=>Assembly114.shells(model,{...z,...v});
 const base=run({}),ins=run({blanket:80,blanketK:.04});
 a(base.frames[4].energyResidual<1e-5);a(Math.max(...ins.frames[4].outer)<Math.max(...base.frames[4].outer));
 a.throws(()=>run({blanket:20}));a.throws(()=>run({endSun:null}))
});
test('study identity rejects stale or modified data',async()=>{
 const data=Assembly114.shells(model,study),basis={p:model,x:study,job:'abc',version:3};
 const v={solverID:Assembly114.solverID,...basis,data,metrics:[Assembly114.metricsOf(data)]};
 v.checksum=await Assembly114.digest(JSON.stringify(v));a(await Assembly114.verifyStudy(v,basis));await a.rejects(Assembly114.verifyStudy(v,{...basis,version:4}));
 v.data.frames[2].peak=0;await a.rejects(Assembly114.verifyStudy(v,basis))
});
test('soil reaction, open nodes and tension-only ties under pressure',()=>{
 const z={...study,press:12,supportMode:'soil',bed:20,tieN:4,tieK:100,wind:.8,roofQ:.5};
 const r=Assembly114.shells({...model,level:0,bottom:10,roof:8},z);
 const low=Assembly114.shells({...model,level:0,bottom:10,roof:8},{...z,press:10}).frames.at(-1);
 a.equal(low.contactResult.openNodes,0);a.equal(low.contactResult.peakTieKN,0);
 const h=r.frames.at(-1);a(h.err<1e-7);a(h.contactResult.openNodes>0&&h.contactResult.peakTieKN>0);
 const flat=Assembly114.shells(model,{...z,press:0,tieN:0});a.equal(flat.frames[0].contactResult.peakTieKN,0);
 for(const v of [{tieN:5},{bed:0},{tieK:0},{assemblyMesh:'invalid'}])a.throws(()=>Assembly114.shells(model,{...z,...v}))
});
test('uniform film step matches exact lumped transient with refinement',()=>{
 const m={...model,bottom:10,roof:10},z={...study,hi:10,ho:10,groundFilm:10,gasFilm:10,groundT:50,inside:50,outside:50,gasT:50};
 const exact=50-30*Math.exp(-20*3600/(.01*7850*480));
 const e=['10','20','40'].map(timeSteps=>{
 const r=Assembly114.shells(m,{...z,timeSteps}),v=r.frames.at(-1);
 const expected=50-30/(1+20*3600/(.01*7850*480*Number(timeSteps)))**Number(timeSteps);
 for(const y of v.inner.concat(v.outer))near(y,expected,.00001);
 return Math.abs(exact-v.temperature[0])
 });
 a(e[2]<e[1]&&e[1]<e[0]&&e[2]<.25)
});
