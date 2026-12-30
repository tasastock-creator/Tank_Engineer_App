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
const assemblyMesh=process.argv[2],solar=+process.argv[3];
const params={predict155:"yes",offset155:+process.argv[5],wave155:+process.argv[6],axis155:+process.argv[7],...study,assemblyMesh,solar,geom121:'green',emis121:.8,path152:process.argv[4],...(assemblyMesh==='h'?{areaCol150:10000,inertiaCol150:120000000,kCol150:1,tempCol150:20,frameType:'both',rafN:12,rafWidth:30,rafDepth:250,rimWidth:50,rimDepth:200}:{})};
try{const d=Assembly114.shells(model,params);console.log(JSON.stringify({retries:d.retries157,history:d.history,trace:d.trace152,events:d.transitions154,fields:d.frames.map(f=>Array.from(f.displacement))}))}catch(e){console.log(e.message)}
