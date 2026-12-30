'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
require('../js/review64-core.js');require('../js/design119.js');
const q='Design a 20 m diameter × 12 m high diesel storage tank';
const make=(text=q)=>Rev61.build(Live119.seed(TankProject59.parse(text),text));
test('diesel draft propagates through material, geometry and course tables',()=>{
 const b=make();a.equal(b.p.level,10.8);a.equal(b.p.liquidDensity,840);a.equal(b.p.count,5);a.equal(b.geometry.pressureKPa,88.966);
 a.equal(b.tables['Course screening'].length,6);a.equal(b.spec.nozzles.length,3);a.deepEqual(b.flags,[]);a(b.materialSummary.totalKg>0);
 a(!b.p.review&&!b.p.wps&&!b.p.site&&!b.p.heat);a(b.p.trial119.thickness)
})
test('manual gauge preserved while level, count and schedule refresh',()=>{
 const b=make(),r=Rev61.build(Live119.seed({...b.p,bottom:11,height:14,diameter:24},'',new Set(['bottom','height','diameter'])));
 a.equal(r.p.bottom,11);a(!r.p.trial119.bottom);a.equal(r.p.level,12.6);a.equal(r.p.count,6);a.equal(r.p.thickness.split(',').length,6);a.notEqual(r.sheets[0].svg,b.sheets[0].svg)
})
test('custom request and alternative service',()=>{
 const b=make('Design a 24 x 14 m water tank with 12 mm bottom, 2 mm corrosion allowance, 6 shell courses and 11 m fill');
 a.equal(b.p.bottom,12);a.equal(b.p.ca,2);a.equal(b.p.level,11);a.equal(b.p.liquidDensity,1000);a(!b.p.trial119.bottom)
})
test('unsupported vessel does not inherit carbon steel trial',()=>{
 for(const term of ['horizontal','floating roof','stainless','cryogenic'])a(!make(q+' '+term).p.trial119)
})
test('supplied evidence reserved for review',()=>{
 const z=Live119.seed(TankProject59.parse(q),q,null,[{name:'brief',body:'Bottom thickness: 11 mm'}]);a(!z.trial119.bottom)
})
test('all embedded links resolve to an existing indexed page and preview',()=>{
 const fs=require('node:fs');for(const [pg,txt,id=14] of Object.values(Live119.fields)){
 const prefix=__dirname+'/../js/refs111/'+id;a(JSON.parse(fs.readFileSync(prefix+'.txt')).pages[pg-1]);a(fs.existsSync(prefix+'-'+pg+'.page.txt'))
 }
})
