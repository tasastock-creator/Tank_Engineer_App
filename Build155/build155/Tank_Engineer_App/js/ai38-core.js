(function(root){'use strict';
function text(x,l,max=200){let s=String(x??'').trim();if(!s||s.length>max)throw Error(l+' required (max '+max+' characters)');return s;}
function base(url){let u;try{u=new URL(String(url).trim())}catch{throw Error('Enter the private HTTPS gateway URL')};if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'&&u.pathname!=='')throw Error('Use a trusted HTTPS base URL without a path, query or credentials');return u.origin;}
function link(url){if(!String(url).trim())return '';let u;try{u=new URL(url)}catch{throw Error('Invalid reference link')};if(u.protocol!=='https:'||u.username||u.password)throw Error('Reference links must use HTTPS without embedded credentials');return u.href;}
function standard(x){return {standard:text(x.standard,'Standard'),edition:text(x.edition,'Edition'),revision:String(x.revision||'').trim().slice(0,120),publisher:text(x.publisher,'Publisher'),reference:text(x.reference,'Purchase / authorised source reference'),rights:text(x.rights,'License type'),permission:String(x.permission||'').trim().slice(0,500),url:link(x.url),note:String(x.note||'').trim().slice(0,500),status:'Reference registered — not verified by app'};}
function ownNote(x){if(x.authorised!==true)throw Error('Confirm ownership or explicit permission for local search and storage');return {title:text(x.title,'Title'),reference:text(x.reference,'Ownership / permission reference'),category:text(x.category,'Category'),body:text(x.body,'Own or expressly authorised content',30000)};}
function search(notes,q){let words=String(q||'').toLowerCase().split(/\W+/).filter(x=>x.length>2);if(!words.length)return[];return notes.map(n=>({...n,score:words.reduce((a,w)=>a+([n.title,n.category,n.body,n.reference].join(' ').toLowerCase().includes(w)?1:0),0)})).filter(n=>n.score).sort((a,b)=>b.score-a.score).slice(0,8);}
function compareDims(rows){if(!Array.isArray(rows)||!rows.length||rows.length>1000)throw Error('Enter 1–1000 dimensions');let ids=new Set();return rows.map(r=>{let id=text(r.dimension,'Dimension ID',100);if(ids.has(id))throw Error('Duplicate dimension ID');ids.add(id);const num=(v,l)=>{if(v===null||v===undefined||String(v).trim()===''||!Number.isFinite(+v)||Math.abs(+v)>1e9)throw Error('Invalid '+l);return +v};let design=num(r.design_mm,'design mm'),measured=num(r.measured_mm,'measured mm');return{id,design,measured,delta:measured-design,reference:text(r.reference,'Evidence / drawing reference')};});}
const freeRoutes=[
 {id:'auto',label:'Automatic · OpenRouter Free then local Ollama'},
 {id:'openrouter',label:'OpenRouter · free models only'},
 {id:'ollama',label:'Ollama · gateway host only'}
];
function freeProvider(id){
 if(!freeRoutes.some(r=>r.id===id))throw Error('Choose a free AI service.');
 return id;
}
function requestBody(question,mode,provider,approved,paid){
 if(approved!==true)throw Error('Confirm typed-question transmission first.');
 if(mode!=='paid'&&mode!=='free')throw Error('Choose free or paid mode.');
 if(mode==='paid'&&paid!==true)throw Error('Approve potentially billable request first.');
 return {question:text(question,'Question',10000),mode,provider:mode==='free'?freeProvider(provider):provider,
    allowExternal:true,allowPaid:mode==='paid'};
}
function quotaText(q){
 const rows=[], x=q?.openrouter,o=q?.ollama;
 if(x){
  if(x.error)rows.push('OpenRouter · '+x.error);
  else{
   const count=Number.isFinite(x.dailyRemaining)?String(x.dailyRemaining)+(Number.isFinite(x.dailyLimit)?' / '+x.dailyLimit:''):'Not reported';
   rows.push('OpenRouter · free requests remaining today · '+count+(x.dailyRemaining===0?' · Daily free allowance exhausted.':''));
   if(Number.isFinite(x.keyRemainingUSD))rows.push('OpenRouter · USD '+x.keyRemainingUSD.toFixed(4)+' left on the key spending limit. Account balance is separate.');
  }
 }
 if(o)rows.push('Ollama · '+(o.error||o.models?.join(', ')||'No local GGUF models found.'));
 return rows.length?rows:['Select and save a free provider on this gateway first.'];
}
const api={text,base,link,standard,ownNote,search,compareDims,freeRoutes,freeProvider,requestBody,quotaText};if(typeof module==='object'&&module.exports)module.exports=api;else root.TankAI38Core=api;
})(globalThis);
