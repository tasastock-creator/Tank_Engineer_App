const {test}=require('node:test'),a=require('node:assert/strict'),c=require('../js/ai38-core');
test('HTTPS only private gateway origin',()=>{a.equal(c.base('https://private.example/'),'https://private.example');for(let s of ['http://example.com','https://a:b@example.com','https://example.com/api','https://example.com/?q=1','javascript:alert(1)'])a.throws(()=>c.base(s))});
test('controlled metadata and links only',()=>{let x=c.standard({standard:'API 653',edition:'2023',publisher:'API',reference:'Receipt',rights:'Single user',url:'https://example.com/',rawPDF:'secret'});a.equal(x.standard,'API 653');a(!('rawPDF'in x));a.throws(()=>c.link('file:///private'));a.throws(()=>c.link('javascript:alert(1)'));a.throws(()=>c.standard({standard:'A'}))});
test('local notes require explicit ownership, search matches',()=>{let x={title:'Repair',reference:'Own',category:'Own report',body:'Corrosion survey details'};a.throws(()=>c.ownNote(x));let n=c.ownNote({...x,authorised:true});a.equal(c.search([n],'corrosion')[0].title,'Repair');a.equal(c.search([n],'irrelevant').length,0)});
test('dimension comparison rejects ambiguous incomplete records',()=>{let x={dimension:'D1',design_mm:'200',measured_mm:'197.5',reference:'A1'};a.equal(c.compareDims([x])[0].delta,-2.5);a.throws(()=>c.compareDims([x,x]));a.throws(()=>c.compareDims([{...x,measured_mm:''}]));a.throws(()=>c.compareDims([{...x,reference:''}]))});
test('free selector and transmission consent cannot enable paid mode implicitly',()=>{
 for(const {id} of c.freeRoutes) a.deepEqual(c.requestBody('Question','free',id,true,true),{question:'Question',provider:id,mode:'free',allowExternal:true,allowPaid:false});
 a.throws(()=>c.requestBody('Question','free','openai',true,true));
 a.throws(()=>c.requestBody('Question','free','auto',false,false));
 a.throws(()=>c.requestBody('Question','paid','openai',true,false));
 a.equal(c.requestBody('Question','paid','openai',true,true).allowPaid,true);
 a.match(c.quotaText({openrouter:{dailyRemaining:0,dailyLimit:12}})[0],/allowance exhausted/);
 a.match(c.quotaText({openrouter:{dailyRemaining:null}})[0],/Not reported/);
});
