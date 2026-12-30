'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:12,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Cone roof',rise:1,roof:6};
const x={edition:'14',scope:'standard',source:'synthetic',nom:20,test:12,st:170,method:'one',vdpOK:true,press:0,vac:0,E:200000,nu:.3,stockL:16000,stockW:2400,kerf:5,edge:10,trim:5};
const row=(name,v,b=p)=>A.calculate({p:b},{...x,...v}).rows.find(r=>r[0]===name);
const near=(x,y,t=.00051)=>a.ok(Math.abs(x-y)<t,x+' vs '+y);
const value=(...args)=>parseFloat(row(...args)[2]);
const miss=(...args)=>a.equal(row(...args)?.[2],'Pending',args[0]);
const plan={plan159:'survey',rise159:350,change159:300};
test('650 §7.3.7.6 top course boundary, partial fills, minimum surveys and full-level hold',()=>{
 near(value('650 fill duration',plan),24+10000/460+2000/300);
 a.equal(row('650 fill stage 1',plan)[3],'Review');
 a.equal(row('650 fill stage 2',plan)[3],'Shortfall');
 a.equal(value('650 fill readings',plan),8);
 a.equal(value('650 floor grid',plan),4);
 const v={...plan,test:8,hold159:36};
 near(value('650 fill duration',v),36+8000/460);
 a.equal(row('650 fill stage 2',v),undefined);
 a.equal(value('650 fill stage 1',v,{...p,count:1}),300);
 a.equal(row('650 fill reading set',plan)[3],'Review');
 a.equal(row('650 fill reading set',{...plan,change159:300.01})[3],'Shortfall')
});
test('650 §7.3.7.6 22 mm bottom gauge includes the slower upper third',()=>{
 const b={...p,thickness:'22,20,18,16,14,10'};
 near(value('650 fill duration',plan,b),24+4000/460+4000/300+4000/230);
 a.equal(value('650 fill stage 3',plan,b),230);
 miss('650 fill duration',{...plan,hold159:23});
 for(const patch of [{edition:'11'},{test:12.01},{installed:11990}])miss('650 fill basis',{...plan,...patch})
});
const filled={mode159:'fill',base159:'0,0,0,0,0,0,0,0',now159:'0,-2,-4,-6,-8,-10,-12,-14'};
test('650 paired stations include wraparound, report uniform movement, retain alerts for sparse surveys',()=>{
 const v=filled;
 a.match(row('650 movement · adjacent',v)[1],/8–1/);
 near(value('650 movement · adjacent',v),140/(20*Math.PI/8));
 a.equal(row('650 movement · stop',v)[3],'Shortfall');
 a.equal(row('650 movement · stop',{...v,now159:Array(8).fill(-50).join()}),undefined);
 a.equal(row('650 movement · stop',{...v,now159:Array(8).fill(-51).join()})[3],'Shortfall');
 const sparse={...v,base159:'2,2,2,2',now159:'-60,-60,-60,-60'};
 miss('650 elevations',sparse); a.equal(row('650 movement · stop',sparse)[3],'Shortfall');
 miss('650 movement readings',{...v,base159:'1,2,,4,5,6,7,8'})
});
const sample=({n=8,tilt=30,amp=2}={})=>({...filled,base159:Array(n).fill(0).join(),mode159:'service',fit159:'valid',fy159:240,now159:Array.from({length:n},(_,i)=>100+tilt*Math.sin(i*2*Math.PI/n)+amp*Math.cos(4*Math.PI*i/n)).join()});
test('653 cosine fit removes uniform offset and tilt, retains cyclic neighbour deflection',()=>{
 const v=sample();
 near(value('653 tilt fit',v),900/904,1e-7);
 near(value('653 settlement limit',v),5500*(Math.PI*20/8)**2*240/(200000*12),1e-6);
 a.match(row('653 settlement limit',v)[2],/peak 2 mm/);
 near(value('653 tilt · governing station',sample({amp:0})),0);
 const high=sample({tilt:160,amp:45});
 a.equal(row('653 settlement limit',high)[3],'Shortfall')
});
test('653 poor fit, exclusions, uniform readings and sparse or odd stations do not yield a limit',()=>{
 const v=sample();
 miss('653 settlement limit',sample({tilt:0}));
 miss('653 settlement limit',{...v,fit159:'other'});
 miss('653 tilt fit',sample({tilt:0,amp:0}));
 miss('653 tilt readings',sample({n:9}));
 miss('653 tilt readings',v,{...p,diameter:25});
 a.equal(value('653 station count',v,{...p,diameter:25}),10);
 a.equal(row('653 settlement limit',sample({n:10,tilt:10,amp:0}),{...p,diameter:25})[3],'Review')
});
const air={device159:'cover',dp159:1.5,atm159:100,area159:100,k159:1.4,temp159:300,mass159:29,z159:1,demand159:2000};
const Q=(d,vac=false)=>{const inlet=vac?100:100+d,out=vac?100-d:100,r=out/inlet;return 125.15*inlet*100*Math.sqrt(3.5*(r**(10/7)-r**(12/7))/(29*300))};
const vent=(vac=false)=>({...air,device159:vac?'vacuum':'pressure',low159:1,high159:4,flows159:[1,2,3,4].map(d=>Q(d,vac)*(.5+.1*(vac?1-d/100:100/(100+d)))).join()});
test('2000 Eq.25 subcritical full-lift cover, no automatic credit when unsupported',()=>{
 near(value('2000 air bench theory',air),Q(1.5),1e-6);
 near(value('2000 cover flow',air),Q(1.5)/2,1e-6);
 a.equal(row('2000 cover flow',air)[3],'Shortfall');
 miss('2000 air bench basis',{...air,k159:1});
 miss('2000 air bench ratio',{...air,dp159:100});
 miss('2000 air bench ratio',{...vent(true),dp159:50});
 a.ok(value('2000 air bench theory',{...air,dp159:.000001})>0)
});
test('2000 four-device pressure and vacuum fitted coefficients use absolute pressures and 95% factor',()=>{
 for(const vac of [false,true]){
  const v=vent(vac),k=.5+.1*(vac?.985:100/101.5);
  near(value('2000 valve fit',v),k,1e-7);
  near(value('2000 valve capacity',v),.95*k*Q(1.5,vac),1e-6);
  a.equal(row('2000 valve capacity',{...v,dp159:1,demand159:100})[3],'Review')
 }
});
test('2000 valve tests with outliers, missing evidence or extrapolated demands withhold credit',()=>{
 const outliers=[1,2,3,4].map(d=>Q(d)*(d===2?.8:.5)).join();
 for(const patch of [{flows159:outliers},{flows159:'1,2,3,'},{low159:4},{dp159:4.1},{dp159:.99}]){
  const v={...vent(),...patch};
  miss('2000 valve fit',v);a.equal(row('2000 valve capacity',v),undefined)
 }
});
