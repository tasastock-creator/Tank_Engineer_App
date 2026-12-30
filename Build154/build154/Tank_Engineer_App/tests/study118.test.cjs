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
require('../js/review64-core.js')
const run=(v,name)=>A.calculate({p:model},{...q,...v}).rows.find(r=>r[0].includes(name))
test('candidate estimates isolated and blocked for conflicting material evidence',()=>{
 const project=TankProject59.parse('20 m diameter 12 m high diesel tank'),before=JSON.stringify(project),rows=Review64Core.scan(project,[]);
 const z=Draft118.propose(project,rows);a.equal(z.thickness.value,'10,8,7,6,6');a.equal(JSON.stringify(project),before);
 rows.find(f=>f.key==='material').status='conflict';a.deepEqual(Draft118.propose(project,rows),{})
})
test('opening nominal area boundary',()=>{
 const z={hole118:100,wall118:9,credit118:900};a.equal(run(z,'Opening ·')[3],'Screen only');a.equal(run({...z,credit118:899},'Opening ·')[3],'Shortfall')
})
test('rafter pressure unit conversion and span cap',()=>{
 const z={span118:2101,fy118:250,load118:1,ca118:1};a.match(run(z,'Supported roof ·')[2],/2100/);a.match(run({...z,load118:6},'Supported roof ·')[2],/1250/)
})
test('deck separate rain and damaged conditions',()=>{
 const z={deck:'external',deckKg:10000,sg118:.9,disp118:100,lost118:10,rain118:0};
 a.equal(run(z,'intact rain')[3],'Shortfall');a.match(run(z,'two adjacent')[2],/53000/)
})
test('653 roof boundary and holes',()=>{
 a.equal(run({avg118:2.2,holeRoof118:'no'},'4.2.1.2')[3],'Review');a.equal(run({avg118:2.2,holeRoof118:'yes'},'4.2.1.2')[3],'Shortfall')
})
test('2000 C selection at latitude and temperature boundaries',()=>{
 const z={ventMode:'normal',lat:42,vap118:'hex',temp118:24,coolC:100};a.equal(run(z,'Table 2 ·')[2],'3');a.equal(run({...z,temp118:25},'Table 2 ·')[2],'5')
})
test('UT uncertainty bounds and unresolvable loss',()=>{
 const z={now:9,minimum:6,point118:'A',prior118:10,years118:5,tol118:.1};
 a.match(run(z,'Uniform loss sensitivity')[2],/12.083/);a.equal(run({...z,tol118:.5},'Uniform loss sensitivity'),undefined)
})
test('five rafters, subdivided annulus and exported plate peak',()=>{
 const z={...study,assemblyMesh:'b',frameType:'both',rafN:5,rimWidth:50,rimDepth:100,rafWidth:30,rafDepth:150,solar:300};
 const data=Assembly114.shells({...model,annular:1,annularThickness:10},z);
 a.equal(data.members.filter(m=>m.part==='Rafters').length,25);a(data.faces.filter(f=>f.part==='Annulus').length>=40);
 near(Math.max(...Assembly114.envelope118(data).map(row=>row[3])),Assembly114.metricsOf(data)[2]);a.throws(()=>Assembly114.shells(model,{...z,rafN:7}))
})
