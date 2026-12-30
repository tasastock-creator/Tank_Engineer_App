const {test,afterEach}=require('node:test');
const assert=require('node:assert/strict');
require('../js/review64-ai.js');
const {run}=globalThis.Review64AI;
const rows=[{key:'roof',label:'Roof thickness',status:'missing'},{key:'review',label:'Reviewer',status:'missing'}];
const source=overrides=>({id:'D1',text:'Introduction\r\n\r\nRoof thickness depends on the plate schedule.',kind:'standard',allowAI:true,...overrides});
const reply={key:'roof',passage:1,check:'scope'};
const go=(sources=[source()],options={})=>run({private:'DO NOT SHARE'},rows,sources,options);
const mock=(fn=()=>JSON.stringify([reply]))=>{
 const stats={calls:0,destroyed:0};
 globalThis.LanguageModel={availability:async()=>'available',create:async()=>({
  prompt:(s,o)=>{stats.calls++;stats.prompt=s;stats.signal=o.signal;return fn(s,o)},
  destroy:()=>stats.destroyed++
 })};
 return stats;
};
afterEach(()=>{delete globalThis.LanguageModel});
test('search is opt-in per source and refuses ambiguous, revoked or disabled sources',async()=>{
 let touched=false;
 globalThis.LanguageModel={availability(){touched=true;return 'available'},create(){}};
 for(const sources of [[],[source({allowAI:false})],[source({allowAI:'true'})],[source({enabled:false})],
  [source({authorised:false})],[source(),source({allowAI:false})],[source({kind:'brief'})]]){
  assert.match((await go(sources)).status,/off/);
 }
 assert.equal(touched,false);
});
test('model is not created if absent, downloading or downloadable',async()=>{
 assert.match((await go()).status,/No installed/);
 let created=false;
 for(const availability of ['downloadable','downloading','unavailable',null]){
  globalThis.LanguageModel={availability:async()=>availability,create(){created=true}};
  assert.match((await go()).status,/No installed/);
 }
 assert.equal(created,false);
});
test('model only sees allowed content and field labels, citation copied from matching original line',async()=>{
 const stats=mock();
 const progress=[];
 const src=source({title:'Confidential',ref:'secret-ref',permissionRef:'secret-perm'});
 const result=await go([source({id:'D0',allowAI:false,text:'Forbidden'}),src],{onProgress:s=>progress.push(s)});
 assert.equal(progress.length,1);
 assert.match(stats.prompt,/Roof thickness depends/);
 assert.doesNotMatch(stats.prompt,/DO NOT SHARE|Confidential|Forbidden|Reviewer|secret/);
 assert.equal(stats.calls,1);assert.equal(stats.destroyed,1);
 assert.deepEqual(result.suggestions,[{key:'roof',sourceId:'D1',line:3,quote:src.text.split('\n')[2],reason:'Does this passage apply to the selected component and service?'}]);
});
test('ignore foreign keys, nonexistent lines, unsigned question text, numeric values and duplicate results',async()=>{
 mock(()=>JSON.stringify([
  {...reply,key:'__proto__'},{...reply,key:'review'},{...reply,passage:0},
  {...reply,passage:77},{...reply,passage:'1'},{...reply,passage:1.5},
  {...reply,check:'Approved 999 mm'},{...reply,value:999},{...reply,quote:'fabricated'},
  reply,{...reply,passage:2}
 ]));
 const result=await go();
 assert.equal(result.suggestions.length,1);assert.equal(result.suggestions[0].line,3);
 assert.doesNotMatch(JSON.stringify(result),/999|fabricated|Approved/);
});
test('malformed responses and model errors never echo private data',async()=>{
 for(const respond of [()=>{throw Error('secret')},()=>'{secret}',()=>JSON.stringify({secret:1}),()=>'secret'.repeat(3000)]){
  const stats=mock(respond);
  const result=await go();
  assert.equal(stats.destroyed,1);assert.deepEqual(result.suggestions,[]);assert.doesNotMatch(result.status,/secret/);
 }
});
test('long lines skipped without truncation, bounded prompt and partial coverage indicated',async()=>{
 const stats=mock();
 const result=await go([source({text:'unrelated'.repeat(100)+'\n'+('Roof thickness in schedule.\n'.repeat(120))})]);
 assert.match(result.status,/Limited to 60 of 121/);
 assert.ok(stats.prompt.length<10000);assert.doesNotMatch(stats.prompt,/unrelated/);
 assert.equal(result.suggestions[0].line,2);
});
test('source revocation while waiting invalidates suggestions',async()=>{
 const doc=source();
 const stats=mock(()=>{doc.allowAI=false;return JSON.stringify([reply])});
 assert.deepEqual((await go([doc])).suggestions,[]);assert.equal(stats.destroyed,1);
});
test('aborted searches release sessions even when the runtime ignores the abort signal',async()=>{
 const ctrl=new AbortController();
 const stats=mock(()=>{ctrl.abort();return new Promise(()=>{})});
 const result=await go(undefined,{signal:ctrl.signal});
 assert.match(result.status,/cancelled/);assert.equal(stats.signal.aborted,true);
 assert.equal(stats.destroyed,1);
 assert.match((await go(undefined,{signal:ctrl.signal})).status,/cancelled/);
 assert.equal(stats.calls,1);
});
test('a session opened after cancellation is released without prompting',async()=>{
 const ctrl=new AbortController();
 let finish,closed=0;
 globalThis.LanguageModel={availability:async()=>'available',create:()=>new Promise(resolve=>{finish=resolve;ctrl.abort()})};
 const result=await go(undefined,{signal:ctrl.signal});
 assert.match(result.status,/cancelled/);
 finish({destroy(){closed++}});await Promise.resolve();
 assert.equal(closed,1);
});
test('a stalled runtime times out and releases the engine',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const stats=mock(()=>new Promise(()=>{}));
 const result=go();
 await new Promise(resolve=>setImmediate(resolve));
 t.mock.timers.tick(35001);
 assert.match((await result).status,/timed out/);assert.equal(stats.destroyed,1);
});
