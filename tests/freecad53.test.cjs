const test=require('node:test'),assert=require('node:assert/strict'),C=require('../js/freecad53-core');
const base={tag:'T-101',diameter:10,height:8,count:2,thickness:'10,8',plates:8,bottom:6,roof:5,rise:1,density:7850,nozzles:'N1,2,90,200,8'};
test('valid job and deterministic material takeoff',()=>{let j=C.job(base);assert.equal(j.courses[1].thickness,8);assert.equal(j.nozzles[0].z,2000);assert.equal(C.materials(j).length,5);assert.match(C.csv(C.materials(j)),/Nozzle N1/);assert.match(C.macro(j),/Part::Cut/)});
test('reject missing values, invalid inputs and nozzle placement',()=>{for(let x of [{thickness:''},{count:2.5},{thickness:'1,2,3'},{nozzles:'N,0,0,100,4'},{diameter:Infinity},{roof:0},{density:''}])assert.throws(()=>C.job({...base,...x}))});
test('tags cannot inject Python or CSV formulas',()=>{let j=C.job({...base,tag:'"; import os; #',nozzles:'=cmd,2,0,100,5'});assert.match(j.tag,/^[A-Za-z0-9_-]+$/);assert.equal(j.nozzles[0].tag,'_cmd');});
