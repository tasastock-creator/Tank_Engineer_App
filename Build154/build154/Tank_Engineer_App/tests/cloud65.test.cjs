'use strict';
const test=require('node:test'),a=require('node:assert/strict');
require('../js/cloud65');
const {parse,radial}=Cloud65;
test('XYZ/CSV parsing accepts local metre survey with optional byte colours',()=>{
 const data=parse('\ufeff# Survey\r\nX,Y,Z,R,G,B\r\n"1.20", -1e-2, 3,255,2,5\r\n0,0,.5,10,70,100');
 a.deepEqual(data.lo,[0,-.01,.5]);a.deepEqual(data.hi,[1.2,0,3]);
 a.deepEqual([...data.rgb],[255,2,5,10,70,100]);
 a.equal(parse('x y z\n1\t2   3').rgb,null);
});
test('Malformed points, partial RGB and excessive data fail closed',()=>{
 for(const t of ['# blank','x y z','2e999 1 2','1 2 NaN','1,,3','1 2 3 4','1 2 3 255 -1 0','1 2 3\n1 2 3 4 5 6'])a.throws(()=>parse(t));
 a.throws(()=>parse('0 0 0\n'.repeat(120001)),/120,000/);
 a.throws(()=>parse(' '.repeat(8*1024*1024+1)),/8 MiB/);
});
test('Radial mode requires identified shell, project geometry and registered elevations',()=>{
 const data=parse('6 8 0\n0 -9.99 3\n10.025 0 12'),spec={D:20,H:12};
 a.throws(()=>radial(data,spec),/shell-only/);
 a.throws(()=>radial(data,{D:0,H:1},true),/positive/);
 a.throws(()=>radial(data,{D:20,H:10},true),/between/);
 const {mm,span}=radial(data,spec,true);
 a.deepEqual([...mm].map(Math.round),[0,-10,25]);a.equal(Math.round(span),25);
});
