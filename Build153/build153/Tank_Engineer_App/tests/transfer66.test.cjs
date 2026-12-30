'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.TankProject59=require('../js/project59-core');
global.Cad61=require('../js/cad61');
for(const f of ['site65','model61','sheets61','rev61-core'])require('../js/'+f);
const t=require('../js/transfer66');
const common={diameter:20,height:12,tag:'TK-0002',product:'Diesel',sourceNotes:[{note:'Private evidence'}],site:'Private evidence',review:'Private evidence',wps:'Private evidence'};
test('Transfer includes only geometry inputs with stable CAD payloads across design modes',()=>{
 for(const p of [common,{...common,illustrative:false},{...common,accessType:'wrap',siteView:false,roofType:'Open'},
   {...common,annular:.9,level:9,roofType:'Cone roof',rise:.75,roof:5,material:'trial steel',count:4,plates:10,thickness:'10,8,7,6',bottom:7,annularThickness:9,nozzles:'A,1.5,33,125,4,Inlet',filterCount:2,filterSpec:'FS1',pipeDensity:7850}]){
  const b=Rev61.build(p,{sheets:false}),text=t.encode(b),restored=t.parse(text);
  a.doesNotMatch(text,/Private evidence|sourceNotes|wps|history|credentials|inspectionId/);
  a.equal(restored.transfer66,true);a.deepEqual(Cad61.data(restored.spec),Cad61.data(b.spec));
 }
});
test('Reject malformed transfer, unknown keys, object types, noncanonical or impossible dimensions',()=>{
 const doc=JSON.parse(t.encode(Rev61.build(common)));
 for(const patch of [{height:0},{thickness:'8,8,7'},{diameter:'24'},{siteView:1},{height:17,tag:'<tag>'},{nozzles:[]},{file:'not accepted'}])
  a.throws(()=>t.parse(JSON.stringify({...doc,inputs:{...doc.inputs,...patch}})));
 for(const data of ['{}','[]','null','a'.repeat(131073),'# FreeCAD macro'])a.throws(()=>t.parse(data));
});
test('Native worker geometry stays identical to macro source',()=>{
 const engine=fs.readFileSync(path.join(__dirname,'../../../desktop153/common/freecad/geometry.py'),'utf8');
 a.equal(engine,Cad61.geometryScript());
});
