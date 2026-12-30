'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:12,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Cone roof',rise:1,roof:6};
const x={edition:'14',scope:'standard',source:'synthetic',nom:20,test:12,st:170,method:'one',vdpOK:true,press:0,vac:0,E:200000,nu:.3,stockL:16000,stockW:2400,kerf:5,edge:10,trim:5};
const row=(name,v,b=p)=>A.calculate({p:b},{...x,...v}).rows.find(r=>r[0]===name);
const near=(x,y,t=.00051)=>a.ok(Math.abs(x-y)<t,x+' vs '+y);
const value=(...args)=>parseFloat(row(...args)[2]);
test('650 stepped diameter deducts minimum inventory and reserve on the correct courses',()=>{
 const v={heel158:1,reserve158:1},b={...p,count:2,level:9,thickness:'10,6'};
 near(value('650 storage maximum',v,b),Math.PI*(6*9.99**2+3*9.994**2));
 near(value('650 storage working',v,b),Math.PI*(5*9.99**2+2*9.994**2));
 a.equal(row('650 storage basis',{...v,reserve158:9},b)[2],'Pending');
 a.equal(row('650 storage basis',{...v,edition:'11'},b)[2],'Pending')
});
test('650 V conversion once and supported roof rule',()=>{
 const v={gust158:190,basis158:'reviewed',roof158:'other'};
 near(value('650 wind action · shell',v),.89);
 near(value('650 wind action · roof',v),1.48);
 near(value('650 wind action · velocity',{...v,basis158:'asce'}),148.2);
 near(value('650 wind action · roof',{...v,roof158:'supported'}),0);
 a.equal(row('650 wind action · reconciliation',{...v,qs:2})[2],'Pending')
});
const s={serviceType158:'existing',survey158:'8,8,8,8,8,8',joints158:'1',future158:'1',yield158:235,tensile158:400,sg158:1};
test('653 service includes loss but test uses measured wall and the correct course stresses',()=>{
 const v={...s,joints158:'.7,1,1,1,1,1'};
 near(value('653 hydro course 1',v),.3+188.8*.7*8/98);
 near(value('653 hydro course 3',v),4.3+207.6*8/98);
 a.equal(row('653 hydro controlling',v)[3],'Shortfall');
 a.equal(row('653 service review · controlling',v)[3],'Shortfall');
 near(value('653 service review · controlling',v),.3+171.6*.7*7/98);
 near(value('653 hydro controlling',{...v,future158:'2'}),value('653 hydro controlling',v))
});
test('653 local evaluation uses the local datum without the 300 mm course offset',()=>{
 const v={...s,pointCourse158:1,pointZ158:1.5,pointT158:3};
 near(value('653 hydro controlling',v),1.5+188.8*3/98);
 a.equal(row('653 hydro controlling',{...v,pointZ158:2}),undefined);
 a.equal(row('653 hydro local',{...v,pointZ158:2})[2],'Pending')
});
test('653 incomplete shell and survey evidence blocks controlling result',()=>{
 for(const patch of [{survey158:'8,8,,8,8,8'},{joints158:'0'},{future158:''},{serviceType158:'other'},{yield158:500},{nom:70}]){
  a.equal(row('653 hydro',{...s,...patch})[2],'Pending');
  a.equal(row('653 hydro controlling',{...s,...patch}),undefined)
 }
 a.equal(row('653 service review · controlling',{...s,future158:'6'})[3],'Shortfall')
});
const v={ventCheck158:'yes',ventMode:'normal',volume:100,lat:30,coolC:4,ventR:1,pumpOut:210,pumpIn:60,airEq:1.25,vpress:5,inCap:300,outCap:100};
test('2000 thermal and transfer capacity with volatility boundary',()=>{
 near(value('2000 transfer · discharge',v),300-4*100**.7);
 near(value('2000 transfer · filling',v),(100-.32*100**.9)/1.25);
 near(value('2000 transfer · filling',{...v,vpress:5.01}),(100-.32*100**.9)/2.5);
 a.equal(row('2000 transfer · discharge',v)[3],'Shortfall');
 a.match(row('2000 transfer · discharge',{...v,inCap:30})[2],/Thermal deficit/);
 a.equal(row('2000 transfer basis',{...v,ventMode:'special'})[2],'Pending')
});
test('2000 emergency vent bank distinguishes normal credit and one unavailable',()=>{
 const b={...v,normalBank158:'150,150',fireBank158:'400',hex121:'yes',fireMode:'area',wetArea:2,fireP:0,fireF:1};
 near(value('2000 fire bank · all available',b),92);
 near(value('2000 fire bank · one unavailable',b),-308);
 a.equal(row('2000 fire bank evidence',{...b,normalBank158:'150,'})[2],'Pending')
});
