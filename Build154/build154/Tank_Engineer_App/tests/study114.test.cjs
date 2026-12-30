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
test('14th one foot and hydro',()=>{const c=A.shell(p,q);near(c[0].td,8.8796);near(c[0].tt,6.744705882);a.equal(c[5].need,6)});
test('14th incomplete, wrong route or stack blocked',()=>{for(const d of [{source:''},{installed:11999},{method:'vdp',vdpOK:false},{press:1},{scope:'other'}])a.throws(()=>A.shell(p,{...q,...d}))});
test('14th annulus differs from historical formula',()=>{
 const rows=A.calculate({p:{...p,annular:1,annularThickness:10}},{...q,annBasis:'general',annYield:300,clear:700}).rows;
 const r=rows.find(r=>r[0].includes('14th §5.5.2'));a.equal(r[3],'Shortfall');a.match(r[2],/778\./)
});
const extra=t=>{const rows=[];A.supplemental(p,t,(...r)=>rows.push(r));return rows};
test('653 external and UT capped separately',()=>{
 const z=extra({inService:'uniform',lossRate:.2,now:10,minimum:6}).filter(r=>r[0].includes('§6.3'));a.equal(z[0][2],'5 y');a.equal(z[1][2],'10 y');
 a.equal(extra({inService:'uniform',lossRate:.2,now:6,minimum:6}).find(r=>r[0]==='653 · loss')[3],'Shortfall')
});
const vent={ventMode:'normal',volume:1000,lat:30,coolC:4,ventR:1,pumpIn:50,pumpOut:45,vpress:5,airEq:1,fireQ:1e6,fireF:1,latent:2e5,relK:400,mol:100,fireCap:100};
test('2000 vapour cutoff and air conversion',()=>{
 const flow=v=>parseFloat(extra(v).find(r=>r[0].endsWith('air out'))[2]);
 near(flow(vent),50+.32*1000**.9,.001);near(flow({...vent,vpress:5.01}),100+.32*1000**.9,.001);
 a.equal(extra({...vent,deck:'external'})[0][2],'Pending')
});
test('2000 fire Eq14 SI',()=>{const r=extra(vent).find(r=>r[0].startsWith('External'));near(parseFloat(r[2]),9066);a.equal(r[3],'Shortfall')});
test('isothermal energy, gravity and product balance',()=>{
 const a1=Assembly114.solve(model,study),z=a1.frames.at(-1);
 for(const v of z.temperature)near(v,20);
 const mass=Math.PI*(100*.008+20*12*.01+10*Math.hypot(10,1)*.006)*7850;
 near(z.reaction[2],9.80665*(mass+100*Math.PI*8*840),.01);
 near(z.reaction[0],0,.01);a(z.err<1e-8);a.equal(a1.frames.length,10)
});
test('uniform free thermal strain and lumped thermal step',()=>{
 const uniform={...model,roofType:'Flat roof',rise:0,roof:10,bottom:10,level:0};
 const base={...study,hi:20,ho:20,gasFilm:20,groundFilm:20};
 const hot=Assembly114.solve(uniform,{...base,inside:70,outside:70,gasT:70,groundT:70}).frames.at(-1),cold=Assembly114.solve(uniform,base).frames.at(-1);
 const T=70-50/(1+360*40/(7850*.01*480))**10;
 near(hot.temperature[1],T);near(hot.displacement[25][0]-cold.displacement[25][0],.012*10*(T-20),1e-5)
});
test('24 m water, stepped courses, wind and thermal gradient',()=>{
 const r=Assembly114.solve({...model,diameter:24,height:14,liquidDensity:1000,thickness:'14,12,12,10,10,8'},{...study,wind:1,azimuth:0,solar:220,inside:65});
 const end=r.frames.at(-1);near(end.reaction[0],Math.PI*12*14*1000/2,.01);a(Math.max(...end.temperature)>40);a(Math.abs(end.balance)<1e-4)
});
test('floating roof, unknown film and unsupported pressure condition blocked',()=>{
 for(const d of [{deck:'external'},{gasFilm:null},{vac:1},{assemblyMesh:''}])a.throws(()=>Assembly114.solve({...model,diameter:37,height:15},{...study,...d}))
});
test('disconnected matrix rejected',()=>a.throws(()=>Assembly114.band(3,2).factor()));
test('Annex K.1 reference · first three rounded test values within 0.01 mm',()=>{
 const c=A.shell({...p,count:8,diameter:85,height:19.2,level:19.2,stress:208,thickness:'38',liquidDensity:1000,ca:0},{...q,method:'vdp',nom:85,test:19.2,st:208});
 [37.15,34.64,26.26].forEach((v,i)=>near(c[i].tt,v,.01))
});
test('653 bottom projection with independent top and underside loss',()=>{
 const r=extra({inService:'uniform',rtbc:8,rtip:9,or653:5,topRate:.2,underRate:.1}).find(a=>a[0].includes('4.4.5.1'));a.equal(r[2],'6.5 mm')
});
