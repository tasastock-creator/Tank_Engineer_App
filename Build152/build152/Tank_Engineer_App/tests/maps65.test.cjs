'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const project=require('../js/project59-core.js');
require('../js/site65.js');
const maps=require('../js/maps65.js'),model=require('../js/model61.js');
const spec={D:20,H:12,count:5,plates:12,roof:'cone',rise:1.6,siteView:true,accessType:'tower',illustrative:true,access:true};
const point={x:0,y:-10,z:6,surface:'shell',metric:'temp',value:51,label:'SL-1',date:'2026-01-14',source:'test fixture'};
test('automatic dimensioned designs and explicit exclusions',()=>{
 for(const s of ['20 m x 12 m diesel tank','Draw 20 × 12 m diesel tank','Design a 20 metre diameter 12 metre high diesel tank']){
 const p=project.parse(s);assert.equal(p.diameter,20);assert.equal(p.height,12);assert.equal(p.product,'Diesel')}
 for(const s of ['What is the volume of a 20 x 12 m tank?','Do not design a 20 × 12 m tank.','Design a tank'])assert.equal(project.parse(s),null);
});
test('recorded overlays isolate source, day, units and surface',()=>{
 const q=maps.actual([point,{...point,value:80},{...point,source:'other'},{...point,date:'2026-01-15'},{...point,metric:'ut'},{...point,surface:'floor'},{...point,value:NaN}],'temp','shell',point.date,point.source);
 assert.equal(q.points.length,2);assert.equal(q.lo,51);assert.equal(q.hi,80);assert.equal(q.unit,'°C');
 for(const [metric,unit] of [['stress','MPa'],['ut','mm'],['deviation','mm'],['loss','%']]){
 const noData=maps.actual([point],metric,'shell');assert.equal(noData.points.length,0);assert.equal(noData.mode,'records');assert.equal(noData.unit,unit)}
});
test('only visible recorded points can be picked and no values are interpolated',()=>{
 const c=createCanvas(750,550),render=model.prepare(spec),q=maps.actual([point,{...point,y:10,label:'back',value:30}],'temp','shell');
 for(const [az,label] of [[180,'SL-1'],[0,'back']]){
  const out=render(c,{azimuth:az,elevation:1,map:q});
  assert.match(out.pick(375,254).label,new RegExp(label));assert.equal(out.pick(300,230),null);
 }
 const empty=render(c,{azimuth:180,elevation:1,map:maps.actual([],'temp','shell')});assert.equal(empty.pick(375,254),null);
});
test('exported viewer has self-contained site and map modules without attached job data',()=>{
 maps.records=()=>[{...point,source:'PRIVATE_CSV'}];
 const page=model.viewer({...spec,records65:['PRIVATE_CSV'],tag:'abc</script><script>alert(2)'});
 assert.doesNotMatch(page,/PRIVATE_CSV|<script>alert/);assert.match(page,/globalThis.Site65/);assert.match(page,/Heat areas/);
 assert.equal(page.match(/<\/script>/g).length,1);
 for(const mode of ['temp','loss','stress']){
  const q=maps.demo(spec,mode);assert.equal(q.points.length,0);assert.equal(q.unit,'');assert.equal(q.mode,'demo');
 }
});
