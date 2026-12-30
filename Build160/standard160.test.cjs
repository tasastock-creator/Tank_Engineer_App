'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:12,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Cone roof',rise:1,roof:6};
const x={edition:'14',scope:'standard',source:'synthetic',nom:20,test:12,st:170,method:'one',vdpOK:true,press:0,vac:0,E:200000,nu:.3,stockL:16000,stockW:2400,kerf:5,edge:10,trim:5};
const row=(name,v,b=p)=>A.calculate({p:b},{...x,...v}).rows.find(r=>r[0]===name);
const near=(x,y,t=.00051)=>a.ok(Math.abs(x-y)<t,x+' vs '+y);
const value=(...args)=>parseFloat(row(...args)[2]);
const miss=(...args)=>a.equal(row(...args)?.[2],'Pending',args[0]);
const F={cone160:'supported',press:4,shellN160:900000,roofN160:100000,fyF160:240,fArea160:20000,frag160:'yes',op160:1,mdl160:9000000,mdlr160:1000000,mws160:500000,eRoof160:'top',sdRoof160:120,caRoof160:1,roofMin160:6};
const status=(...args)=>row(...args)[3];
test('650 F.1, F.2 · signed gauge uplift, density-dependent head, independent course design',()=>{
 near(value('650 F uplift',F),400000*Math.PI);
 a.equal(status('650 F uplift',F),'Shortfall');
 near(value('650 F head',F),12+4/(9.8*.84));
 near(value('650 F head · course 1',F),4.9*20*11.7*.84/140+20*4/280+2);
 near(value('650 F head · course 6',F),4.9*20*1.7*.84/140+20*4/280+2);
 a.equal(row('650 F openings',{...F,press:2}),undefined);
 miss('650 F head · courses',{...F,method:'vdp'});
 miss('Shell sizing',F);
 miss('650 F anchorage',{...F,cone160:'anchored'});
});
test('650 Annex F · invalid editions, inconsistent dimensions, vacuum and elevated temperature withhold',()=>{
 for(const v of [{edition:'11'},{press:18.01},{press:0},{vac:.1},{nom:22},{source:''},{deck:'internal'}])miss('650 F scope',{...F,...v});
 miss('650 F scope',F,{...p,designTemp:94});
 near(value('650 F uplift',{...F,press:18}),1800000*Math.PI);
 a.equal(row('650 F scope',{}),undefined);
});
test('650 F.4.1, F.5.1 and F.7 · junction, required area and failure use the correct pressure bases',()=>{
 near(value('650 F junction',F),6.3175);
 near(value('650 F area',F),12275);
 near(value('650 F failure',F),1.6*6.3175-.1865);
 near(value('650 F margin',F),.8*(1.6*6.3175-.1865));
 a.equal(row('650 F failure',{...F,frag160:'no'}),undefined);
 miss('650 F junction',{...F,fyF160:null});
 a.equal(status('650 F area',{...F,fArea160:10000}),'Shortfall');
});
test('650 F.4.2 · combination factor floor, signed negative reserve and three self-supporting cases',()=>{
 near(value('650 F base',F),6500000*8/(Math.PI*1e3*20**3*.4));
 a.equal(status('650 F base',{...F,mws160:8000000}),'Shortfall');
 const self={...F,cone160:'self',mw160:2000000,mf160:3000000};
 near(value('650 F base',self),Math.min(5800000,5000000/.4,6500000/.4)*8/(Math.PI*1e3*20**3));
 miss('650 F base',{...self,op160:5});
 miss('650 F base',{...self,mw160:0});
});
test('650 F.6.1 · cone angle, top lap, full RT butt, structural minimum and missing efficiency',()=>{
 near(value('650 F plate',{...F,press:5}),(5-1/Math.PI)*10*Math.sqrt(101)/(120*.35)+1);
 a.equal(status('650 F plate',F),'Shortfall');
 near(value('650 F plate',{...F,eRoof160:'full'}),6);
 miss('650 F plate',{...F,eRoof160:''});
 a.equal(status('650 F weld',{...F,press:8},{...p,roof:15}),'Shortfall');
});
const B={edge160:'lap',radE160:1200,be160:100,bew160:60,angleE160:30,depthE160:78,extra160:3};
test('653 B.3.3 · internal single-pass bulge threshold and invalid geometry',()=>{
 const v={local160:'single',radB160:1000,depthB160:31};
 near(value('653 local bottom',v),31);
 a.equal(status('653 local bottom',v),'Review');
 a.equal(status('653 local bottom',{...v,depthB160:31.01}),'Shortfall');
 miss('653 local bottom',{...v,local160:'other'});
 miss('653 local bottom',{...v,radB160:10001});
});
test('653 B.3.4 · angled, radial, parallel, butt welds, measured and projected limits',()=>{
 near(value('653 edge weld',B),80);
 near(value('653 edge forecast',B),81);
 a.equal(status('653 edge forecast',B),'Shortfall');
 a.equal(status('653 edge weld',B),'Review');
 near(value('653 edge weld',{...B,angleE160:70}),60);
 near(value('653 edge weld',{...B,angleE160:20}),100);
 near(value('653 edge weld',{...B,edge160:'butt',angleE160:null}),100);
 near(value('653 edge examination',B),60);
 a.match(row('653 edge examination',{...B,depthE160:45})[2],/Inspection/);
 near(value('653 edge repair',B),50);
 for(const v of [{angleE160:91},{be160:59},{radE160:2000},{depthE160:-1}])miss('653 edge repair',{...B,...v});
 miss('653 edge forecast',{...B,extra160:null});
});
const I={gas160:'one',ventMode:'normal',volume:1000,lat:30,coolC:4,ventR:.75,pumpIn:100,pumpOut:70,vpress:3,airEq:1,supply160:130,stock160:50};
test('2000 F.2 · independently check all levels, thermal demand, pumping and reserve capacities',()=>{
 for(const [i,gas160] of ['one','two','three'].entries()){
  const v={...I,gas160},prefix='2000 inert level '+(i+1);
  near(value(prefix+' flow',v),70+[.1,.2,.5][i]*3*1000**.7);
  near(value(prefix+' reserve',v),40*(i+1));
  a.equal(status(prefix+' flow',v),i?'Shortfall':'Review');
  a.equal(status(prefix+' reserve',v),i?'Shortfall':'Review');
 }
 for(const v of [{ventMode:'double'},{pumpIn:null},{pumpOut:null},{lat:91},{ventR:0},{airEq:0}])miss('2000 inert basis',{...I,...v});
});
test('2000 F.3 · common supply 20% equality, no excess reduction and no malformed data fallback',()=>{
 const v={...I,group160:Array(4).fill('1000,100,40').join('/'),reduce160:'half',normal160:15};
 near(value('2000 inert common flow',v),15+(470+.3*1000**.7)/2);
 near(value('2000 inert common reserve',v),100);
 const big={...v,group160:v.group160.replace('1000','1001')};
 near(value('2000 inert common reserve',big),200);
 a.match(row('2000 inert common',big)[1],/denied/);
 for(const q of [{group160:'100,,3'},{normal160:null},{group160:'0,3,4'},{reduce160:''}])miss('2000 inert common',{...v,...q});
});
