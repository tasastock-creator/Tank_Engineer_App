const assert=require('node:assert/strict');
const {test}=require('node:test');
require('../js/sheets61.js');
require('../js/local61.js');
const {answer}=globalThis.Local61;
const spec={illustrative:true,D:20,H:12,roof:'cone',rise:1.6,count:5,plates:12,floorWidth:2,floorLength:6,annular:.95,level:null,
  nozzles:[{tag:'N1',od:350,z:1.35,angle:145},{tag:'N2',od:250,z:2.4,angle:205},{tag:'MH1',od:800,z:1,angle:175}]};
const project={spec,p:{tag:'TK-01',product:'Diesel',diameter:20,height:12,level:null,sourceNotes:[{note:'private text'}]},geometry:{grossM3:3769.911}};
const ask=q=>answer(q,project);
test('Only supported questions route to the rule-based assistant',()=>{
  for(const q of [null,'','hello','what is the time','why is the sky blue?','Design a 20-metre diameter, 12-metre-high diesel storage tank and create a nozzle schedule'])assert.equal(ask(q),'');
  assert.match(answer('What is my tank capacity?',null),/Saved Work/);
  assert.match(answer('How do I use FreeCAD?',null),/Macro → Macros/);
  assert.match(answer('What can you do?',null),/rule-based, no LLM/);
});
test('Reports dimensions, trial volume and missing operating limit without modifying data',()=>{
  const original=JSON.stringify(project);
  const a=ask('What is my tank capacity at 50%?');
  assert.match(a,/3769\.911 m³/);
  assert.match(a,/1884\.956 m³/);
  assert.match(a,/illustrative/);
  assert.match(a,/No valid liquid level/);
  assert.match(ask('Tank volume at 13 m'),/outside/);
  assert.match(ask('What are the dimensions of this tank?'),/753\.982 m²/);
  assert.equal(JSON.stringify(project),original);
});
test('Zero level is valid, absent density and temperatures stay unknown',()=>{
  assert.match(ask('What is the hydrostatic head?'),/density/);
  const liquid=(level)=>answer('Liquid head and capacity',{spec:{...spec,level},p:{liquidDensity:830}});
  assert.match(liquid(0),/head is 0 kPa/);
  assert.match(liquid(8),/head is 65\.116 kPa/);
  assert.match(ask('How high is the operating temperature?'),/temperature missing/);
});
test('Opening-specific checks expose an actual seam overlap',()=>{
  assert.match(ask('Check N2 for conflicts'),/G01 at 2400 mm.*125 mm/);
  assert.doesNotMatch(ask('Check only N1'),/125 mm/);
  assert.match(ask('Tell me about nozzle N8'),/absent/);
  assert.match(answer('Check nozzle clearance',{spec:{D:20,H:12}}),/No project openings/);
});
test('Layout, withheld inputs and shell mass use project data',()=>{
  assert.match(ask('How many plates?'),/60 shell plates.*30 field pieces/);
  assert.match(ask('Roof area?'),/318\.155 m²/);
  assert.match(ask('What is missing?'),/code edition.*nozzle schedule/);
  assert.match(ask('Steel mass?'),/needs metal density and thickness/);
  assert.match(answer('Shell mass',{spec:{...spec,thickness:'10'},p:{density:7850}}),/59187\.6 kg/);
});
test('No claims of AI access, private standards or welding approval',()=>{
  const result=ask('Review API 650, API 653, inspections, PWHT and WPS');
  assert.match(result,/No heat cycle/);
  assert.match(result,/does not read licensed text/);
  assert.match(result,/No construction approval/);
  assert.doesNotMatch(result,/private text/);
  assert.match(ask('Why is the schedule withheld?'),/verified source/);
});
