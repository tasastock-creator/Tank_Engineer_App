'use strict';
// Run this file from the tests folder. Example: node tests/elastic160.cjs projected a b c
const {strict:assert}=require('node:assert');
require('../js/analysis74.js');require('../js/sheets61.js');
global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');require('../js/assembly114.js');
const [mode,...keys]=process.argv.slice(2);
assert(['full','projected'].includes(mode)&&keys.length&&keys.every(k=>['a','b','c','h'].includes(k)));
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:8,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Cone roof',rise:1,roof:6};
const x={press:0,vac:0,E:200000,nu:.3,alpha:12,k:45,cp:480,hi:200,ho:12,gasFilm:6,groundFilm:4,groundT:20,gasT:20,inside:20,outside:20,ref:20,time:3600,solar:0,azimuth:20,wind:0,roofQ:0,emis121:.8,axisMesh159:true,radial153:7,bias159:0,geom121:'green',arc153:true,director158:true,extend156:false,ds153:.1,project160:mode==='projected',sphere160:true};
for(const assemblyMesh of keys) {
 const d=Assembly114.shells(p,{...x,assemblyMesh});
 const record={mode,sectors:d.sectors,stations:d.rows.length,stop:d.reason,last:d.rows.at(-1)?.[1],onset:d.rows.find(a=>a[5]>0)?.[1]??null,maxResidual:Math.max(...d.rows.map(a=>a[6])),crossings:[]};
 for(const factor of [.125,.25,.375,.5,.625,.75,.875,1]) {
  const i=d.rows.findIndex(a=>a[1]>=factor);
  if(i<0)break;
  const a=d.rows[i-1]||[0,0,0,0,0],b=d.rows[i],s=(factor-a[1])/(b[1]-a[1]);
  record.crossings.push([factor,...[2,4].map(j=>a[j]+s*(b[j]-a[j]))]);
 }
 console.log(JSON.stringify(record));
}
