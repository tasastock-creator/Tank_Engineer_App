// Lightweight DOM simulation: tests JavaScript view generation and selected handlers.
// This is not a browser, Android, service worker, CSS, or true persistence test.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const {createCanvas}=require('@napi-rs/canvas');
const ids=new Map();
function addIds(html,owner){for(const m of html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*?\bid="([^"]+)"[^>]*?)>/g)){let e=new El(m[3],m[1],owner);let attrs=m[2];e.value=(attrs.match(/\bvalue="([^"]*)"/)||[])[1]||'';e.checked=/\bchecked\b/.test(attrs);e.type=(attrs.match(/\btype="([^"]*)"/)||[])[1]||'';if(m[1]==='select'){const end=html.indexOf('</select>',m.index),chunk=html.slice(m.index,end),selected=chunk.match(/<option[^>]*\bselected[^>]*>([^<]+)/)||chunk.match(/<option[^>]*>([^<]+)/);if(selected)e.value=selected[1];if(['f51Source','f51Topic'].includes(e.id))e.value=(chunk.match(/<option value="([^"]+)"/)||[])[1]||'';}ids.set(m[3],e)}}
class El{
 replaceChildren(){this.innerHTML=""}
 closest(){return this}
 constructor(id='',tag='',owner=''){this.id=id;this.tagName=tag.toUpperCase();this.owner=owner;this.value='';this.type='';this.checked=false;this.files=[];this.style={};this.dataset={};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.width=900;this.height=540;this._html='';}
 set innerHTML(val){this._html=String(val);for(const [k,v] of ids)if(v.owner===this.id)ids.delete(k);addIds(this._html,this.id)}
 get innerHTML(){return this._html} get textContent(){return this._text||this._html.replace(/<[^>]*>/g,'')}set textContent(s){this._text=String(s)}
 addEventListener(){} appendChild(){} prepend(){} remove(){} querySelector(){return null} querySelectorAll(){return []} setAttribute(){} getAttribute(){return ''} scrollIntoView(){} click(){return this.onclick?.({})}
 getContext(){this._canvas??=createCanvas(this.width,this.height);return this._canvas.getContext('2d')}
 getBoundingClientRect(){return {width:900,height:540,left:0,top:0}}
}
const html=fs.readFileSync('index.html','utf8');addIds(html,'root');
const doc={getElementById:id=>ids.get(id)||null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:t=>new El('',t),body:new El('body'),documentElement:new El('html')};
let mem={};const localStorage={setItem:(k,v)=>mem[k]=v,getItem:k=>mem[k]||null};
const ctx={document:doc,localStorage,console,structuredClone,Blob,URL,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},addEventListener(){},scrollTo(){},navigator:{},location:{protocol:'http:',origin:'http://127.0.0.1'},confirm:()=>true,prompt:(_,d)=>d,alert(){},fetch:async()=>{throw Error('offline')},module:undefined};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['engineering','studio','storage','advanced-core','advanced-ui','pro-core','pro-ui','ai38-core','ai38-ui','ultimate-core','ultimate-ui','free51-core','free51-ui','home52-core','home52-ui','freecad53-core','freecad53-ui','project59-core','model61','sheets61','cad61','local61','rev61-core','project59-ui','job62','job62-views','job62-ui','navigation63','legacy']){let code=fs.readFileSync('js/'+f+'.js','utf8');if(f==='legacy')code=code.replace('init26();','globalThis.testApp={go:go26,state:()=>state,studio,nav:NAV,render};render();');vm.runInContext(code,ctx,{filename:f+'.js'});}
let app=ctx.testApp;
for(const n of app.nav){app.go(n);let c=ids.get('content');assert(c.innerHTML.length>20,'Empty view: '+n);console.log('Rendered:',n);}
const el=id=>ids.get(id);
(async()=>{app.go('Tank Creator');el('tcNumber').value='T-201';await el('tcCreate').onclick({});assert.equal(app.state().tanks.at(-1).tankNumber,'T-201');assert.equal(app.state().shellCourses.filter(x=>x.tankId===app.state().active.tankId).length,5);assert(el('modelCanvas'));assert(el('modelCanvas')._canvas);fs.writeFileSync('/tmp/tank-model.png',el('modelCanvas')._canvas.toBuffer('image/png'));
 app.go('Engineering Studio');el('esS').value='150';el('esE').value='.85';el('esCA').value='1';await el('esRun').onclick({});assert(el('esResults').innerHTML.includes('Membrane estimate mm'));
 app.go('Field Evidence');el('evLoc').value='A1';el('evX').value='1';el('evY').value='2';el('evNote').value='Localized indication';await el('evAdd').onclick({});assert.equal(app.state().studioEvidence[0].location,'A1');assert(el('content').innerHTML.includes('Localized indication'));
 app.go('Technical Drawings');await el('drawSave').onclick({});assert.equal(app.state().studioRevisions.length,1);app.go('Drawing Revisions');assert(el('content').innerHTML.includes('Rev A'));
 console.log('Simulation PASS: '+app.nav.length+' views, new tank, model, calculation, evidence, revision');
})().catch(e=>{console.error(e);process.exitCode=1});
