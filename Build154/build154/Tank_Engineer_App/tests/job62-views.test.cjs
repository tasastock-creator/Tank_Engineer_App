const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../js/job62-views.js');
const view=globalThis.Job62Views;
const tank={id:'approved',tankNumber:'TK-101',diameterM:20,shellHeightM:12,siteId:'terminalA'};
const inspection={id:'newA',tankId:tank.id,date:'2026-11-13',scope:'test'};
const ctx={tank,inspection,session:{id:'session-a',notes:'private notes'},bundle:{geometry:{grossM3:3769.911,liquidM3:0},flags:['<script>unsafe</script>'],assumed:['Cone roof'],missing:['Confirm material']},state:{
 tanks:[tank,{id:'demo',tankNumber:'other tank'}],
 clients:[{id:'ca',name:'client A'},{id:'cb',name:'client B'}],sites:[{id:'terminalA',clientId:'ca'}],
 inspections:[inspection,{id:'other',tankId:'demo'},{id:'oldA',tankId:tank.id}],
 findings:[{id:'f1',description:'Valve staining',inspectionId:'newA'},{id:'f2',inspectionId:'oldA',description:'other inspection'},{id:'f3',description:'crossed job',tankId:'demo',inspectionId:'newA'}],
 photos:[{id:'IMG',name:'Valve.jpg',data:'base64 secret',inspectionId:'newA'}],
 repairs:[{id:'R1',component:'floor A',status:'Assigned',inspectionId:'newA'},{id:'R2',component:'other job',status:'Open',inspectionId:'other'}],
 ut:[{id:'U1',inspectionId:'newA',current:4,requiredMinimum:4},{id:'U2',inspectionId:'newA',current:3,requiredMinimum:''}],
 settlement:[{id:'S1',inspectionId:'newA',points:[0,-1.26,2.78]}],
 auditTrail24:[{id:'AA',tankId:'demo'},{id:'AB',tankId:tank.id}],
 shellCourses:[{id:'A',tankId:tank.id,course:1,nominalMm:10},{id:'B',tankId:'demo',course:1}],
 settings:{gatewayToken:'private token',whatIf24:{tankId:'demo',minProjected:55}},
 sources:[{id:'private',tankId:tank.id,content:'private standard text'}],licensedStandards:[{id:'private'}]
}};
test('A linked view limits records to matching tank and current inspection',()=>{
 const s=view.scope(ctx.state,tank,inspection);
 assert.deepEqual(s.findings.map(x=>x.id),['f1']);
 assert.deepEqual(s.inspections,[inspection]);
 assert.deepEqual(s.auditTrail24.map(x=>x.id),['AB']);
 assert.deepEqual(s.shellCourses.map(x=>x.id),['A']);
 assert.equal(s.clients[0].name,'client A');
 assert.equal(s.settings.whatIf24,undefined);
 assert.equal(s.sources[0].content,'Reference only');
 assert.equal(ctx.state.settings.whatIf24.minProjected,55);
 assert.equal(ctx.state.sources[0].content,'private standard text');
});
test('No or wrong active inspection cannot select historical rows',()=>{
 for(const i of [null,{tankId:'demo',id:'newA'}]){
  const s=view.scope(ctx.state,tank,i);
  assert.equal(s.photos.length,0);assert.equal(s.findings.length,0);
  assert.equal(s.repairs.length,0);assert.equal(view.health(ctx.state,tank,i),null);
 }
});
test('Handover exports actual evidence and omits the rest of the workspace',()=>{
 const before=JSON.stringify(ctx),d=view.handover(ctx),html=view.report(d);
 assert.equal(d.counts.open,1);assert.equal(d.counts.compared,1);assert.equal(d.counts.low,1);
 assert.equal(d.design.liquidM3,0);assert.deepEqual(d.records.settlement[0].points,[0,-1.26,2.78]);
 assert.match(html,/Valve staining/);assert.match(html,/floor A/);assert.match(html,/Valve.jpg/);
 assert.match(html,/3769\.911/);assert.match(html,/&lt;script&gt;unsafe/);assert.doesNotMatch(html,/<script>/);
 assert.doesNotMatch(JSON.stringify(d)+html,/other job|other inspection|other tank|client B|private standard text|private token|private notes|base64 secret|crossed job/);
 assert.equal(before,JSON.stringify(ctx));
});
test('Blank inspection carries no synthetic score',()=>{
 const state={checklist:[{inspectionId:'newA',status:'Not Inspected'}],ut:[{inspectionId:'newA',current:''}]};
 assert.equal(view.health(state,tank,inspection),null);
 assert.equal(view.handover({...ctx,state}).counts.score,null);
});
