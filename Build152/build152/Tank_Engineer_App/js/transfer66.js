/* Revision 065 · portable CAD design. No documents, code or account state. */
(function(root){
'use strict';
const schema='tank-engineer-geometry/1';
const numeric='diameter height level rise count plates bottom roof annular annularThickness floorWidth floorLength pipeDensity filterCount'.split(' ');
const strings='tag roofType thickness material nozzles pipeMaterial weldMethod filterSpec accessType'.split(' ');
const toggles=['illustrative','access','siteView'];
const fields=[...numeric,...strings,...toggles];
function parse(text){
 if(typeof text!=='string'||text.length>131072)throw Error('Select a CAD transfer file up to 128 KiB.');
 let doc;try{doc=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('Choose a JSON transfer file created with Export CAD transfer.')}
 if(!doc||doc.schema!==schema||Object.keys(doc).length!==2||!doc.inputs||typeof doc.inputs!=='object'||Array.isArray(doc.inputs))throw Error('This file is not a Tank Engineer CAD transfer.');
 const p=doc.inputs;
 if(Object.keys(p).length!==fields.length||fields.some(k=>!Object.prototype.hasOwnProperty.call(p,k)))throw Error('Unexpected or incomplete transfer fields.');
 if(numeric.some(k=>p[k]!==null&&!Number.isFinite(p[k]))||strings.some(k=>typeof p[k]!=='string')||toggles.some(k=>typeof p[k]!=='boolean')||!['tower','wrap'].includes(p.accessType))throw Error('Check the types and units of the saved inputs.');
 const b=root.Rev61.build(p,{sheets:false});
 if(fields.some(k=>p[k]!==b.p[k]))throw Error('An input needs correction. Please re-export it from the saved design.');
 b.transfer66=true;
 return b
}
function encode(b){
 const inputs=Object.fromEntries(fields.map(k=>[k,b.p[k]]));
 const result=JSON.stringify({schema,inputs},null,2),roundTrip=parse(result);
 if(JSON.stringify(root.Cad61.data(b.spec))!==JSON.stringify(root.Cad61.data(roundTrip.spec)))throw Error('The saved model has changed. Reopen this design and try again.');
 return result
}
function save(body,name,type){
 const data=body instanceof Blob?body:new Blob([body],{type});
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data);
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function control(label,act){
 const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.addEventListener('click',act);return btn
}
function button(b){
 const btn=control('Export CAD transfer',()=>{
  try{save(encode(b),(b.p.tag||'Tank').replace(/[^\w-]/g,'_')+'-CAD-transfer.json','application/json')}
  catch(e){alert(e.message)}
 });
 btn.dataset.transfer66='export';btn.title='Save geometry and material inputs for desktop FreeCAD. Includes connection tags and services.';return btn
}
function importButton(){
 const btn=control('Open CAD transfer',show);btn.dataset.transfer66='load';return btn
}
function show(){
 if(document.getElementById('transfer66'))return;
 const d=document.createElement('dialog');d.id='transfer66';
 d.setAttribute('aria-labelledby','tr66-title');
 d.innerHTML='<div class="tr66-bar"><h2 id="tr66-title">Open CAD transfer</h2><button type="button">Close</button></div>'+
 '<p>Choose a CAD transfer JSON from Tank Engineer. This separate preview leaves the active project unchanged.</p>'+
 '<input type="file" aria-label="Select CAD transfer" accept=".json,application/json"><p role="status"></p><div class="tr66-root" hidden><div class="tr66-tools"></div><div class="tr66-model"></div></div>';
 document.body.append(d);
 const input=d.querySelector('input'),output=d.querySelector('[role=status]'),content=d.querySelector('.tr66-root'),panel=d.querySelector('.tr66-tools'),model=d.querySelector('.tr66-model');
 let dispose,cleanup,ticket=0;
 const clear=()=>{ticket++;dispose?.();cleanup?.();panel.replaceChildren();model.replaceChildren();content.hidden=true};
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>{clear();d.remove()};
 input.onchange=async()=>{
  clear();const file=input.files?.[0],id=ticket;output.textContent='';if(!file)return;
  try{
   if(file.size>131072)throw Error('Choose a transfer file up to 128 KiB.');
   const b=parse(await file.text());if(id!==ticket||!d.isConnected)return;
   output.textContent='Separate preview · '+b.p.tag+' · '+b.spec.D+' × '+b.spec.H+' m · Check dimensions and illustration settings before export.';
   content.hidden=false;dispose=root.FreeCAD66.mount(panel,b,save,()=>id===ticket&&d.open);
   cleanup=root.Model61.mount(model,b.spec);
  }catch(e){if(id===ticket){clear();output.textContent=e.message}}
 };
 d.showModal()
}
function welcome(container){
 if(!container||location.origin!=='http://127.0.0.1:8751'||root.TankAndroid)return;
 container.append(importButton())
}
function after(target,b,ctx,getCurrent){
 if(!target||!root.FreeCAD66||!b)return;
 const holder=document.createElement('div');target.after(holder);
 const tankId=ctx.tank?.()?.id,orig=JSON.stringify(b.p);
 return root.FreeCAD66.mount(holder,b,ctx.download,()=>tankId===ctx.tank?.()?.id&&JSON.stringify(getCurrent()?.p)===orig);
}
root.Transfer66={encode,parse,button,importButton,welcome,after};
if(typeof module!=='undefined'&&module.exports)module.exports=root.Transfer66;
})(globalThis);
