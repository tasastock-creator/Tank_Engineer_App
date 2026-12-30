/* Revision 066 • navigation for both Home review and Dashboard workspaces.
 * The browser receives only an opaque, document-local index. No job information goes into URLs. */
(function(root){
'use strict';
const $=id=>document.getElementById(id), E=x=>TankProject59.esc(x);
const MAIN='AI Home',DASH='Dashboard',reviews=['3D assembly','Drawings','Metalwork','Engineering','Standards & QA','Design inputs','Activity & AI'];
const links=[['3D Workspace','3D model'],['Technical Drawings','CAD drawings'],['Engineering Studio','Engineering'],['Material Takeoff','Material takeoff'],['Reports','Reports'],['Field Evidence','Field capture'],['Code & Design Basis','Design basis'],['Instrument Data Import','Instrument import'],['3D Assembly Studio','3D assembly'],['Digital Twin Inspector','Digital twin'],['Report & Handover Centre','Handover'],['Tank Creator','+ Create tank']];
let ctx,stack=[],pos=-1,storage=null,restoring=false,serial=0,token='',native=false,returnIndex=null,raf=0;
const current=()=>stack[pos];
const device=()=>ctx.state().active?.tankId||'';
const job=()=>Job62.find(ctx.state());
const project=p=>p?.tab===MAIN&&p.kind==='design';
const sameDesign=(a,b)=>project(a)&&project(b)&&a.id===b.id;
const inView=()=>ctx.tab()===MAIN?{tab:MAIN,...ctx.home.navPosition()}:{tab:ctx.tab()};
const key=s=>[s.tab,s.kind,s.id,s.i].join('|');
const title=s=>s.tab!==MAIN?s.tab:s.kind==='design'?reviews[s.i]:({saved:'Saved Work',profile:'Profile',activity:'Engineering activity',home:'AI Home'})[s.kind]||'AI Home';
const dirty=()=>ctx.tab()===MAIN&&!!$('r61-edit')&&ctx.home.edited();
const discard=()=>!dirty()||confirm('Leave Design inputs and discard the changes you have not applied? Select Cancel to keep editing.');
function stamp(replace){
 if(!native)return;
 try{history[replace?'replaceState':'pushState']({te63:token,k:current().seq},'')}
 catch{native=false}
}
function reset(){
 stack=[];pos=-1;returnIndex=null;token=Math.random().toString(36).slice(2);
}
function checkpoint(view){
 const was=current(),asset=device();
 // A job switch rebinds the current workspace. Never go back into another job by accident.
 if(storage!==ctx.state()){reset();storage=ctx.state()}
 const previous=current();
 const next={...view,asset,seq:++serial,y:0};
 if(previous&&key(previous)===key(next)&&asset===previous.asset)return false;
 if(previous&&previous.asset!==asset){
  reset();
  if(project(next)){
   const origin=was.kind==='saved'?'saved':'home';
   stack.push({tab:MAIN,kind:origin,asset,seq:++serial,y:0});pos=0;stamp(true)
  }
 }
 stack.splice(pos+1);stack.push(next);pos=stack.length-1;
 if(stack.length>80){stack.shift();pos--}
 stamp(!pos);
 return true
}
function selectTab(n){
 const b=document.querySelector('#home52 [data-r61-tab="'+n+'"]');
 if(b)b.click()
}
function restore(wanted){
 if(!wanted)return;
 const start=current(),to=stack.indexOf(wanted);
 if(to<0)return;
 restoring=true;
 try{
  pos=to;
  if(sameDesign(start,wanted)&&ctx.tab()===MAIN&&$('p59_project')){
    selectTab(wanted.i)
  }else if(wanted.tab===MAIN){
    ctx.home.restoreNav(wanted);ctx.go(MAIN)
  }else ctx.go(wanted.tab);
  const sheet=wanted.sheetId&&$(wanted.sheetId);
  if(sheet&&[...sheet.options].some(o=>o.value===wanted.sheet)){
   sheet.value=wanted.sheet;sheet.dispatchEvent(new Event('change',{bubbles:true}))
  }
  const actual=inView();
  if(key(actual)!==key(wanted))stack[pos]={...actual,asset:device(),seq:wanted.seq,y:0};
  paint();
  const y=wanted.y||0;
  window.scrollTo(0,y);
  requestAnimationFrame(()=>{if(current()===wanted)window.scrollTo(0,y)})
 }finally{restoring=false}
}
function backward(){
 if(pos>0){
  if(native&&history.state?.te63===token){history.back();return true}
  if(sameDesign(current(),stack[pos-1])||discard())restore(stack[pos-1]);return true
 }
 if(ctx.tab()===DASH){ctx.home.openJob(null);ctx.go(MAIN)}
 else if(discard())ctx.go(DASH);
 return true
}
function pop(ev){
 if(!current())return;
 const ix=ev.state?.te63===token?stack.findIndex(r=>r.seq===ev.state.k):-1;
 if(ix>=0&&ix!==pos&&(window.Workflow65?.back()||window.Review64UI?.back())){returnIndex=pos;history.go(pos-ix);return}
 if(ix===returnIndex){returnIndex=null;return}
 if(ix<0){
   if(dirty()){stamp(false);return}
   reset();
   if(ctx.tab()===MAIN&&inView().kind==='home'){sync();return}
   ctx.go(DASH);return
 }
 if(ix===pos)return;
 if(!sameDesign(current(),stack[ix])&&!discard()){returnIndex=pos;history.go(pos-ix);return}
 restore(stack[ix])
}
function route(value){
 if(!value)return;
 const r=job();
 if(value.startsWith('@')){
   if(!r)return;
   const n=+value.slice(1);
   if(project(current())&&current().id===r.id){selectTab(n);return}
   ctx.home.openJob(r,n);ctx.go(MAIN)
 }else{
   if(value===ctx.tab()&&value!==MAIN){window.scrollTo(0,0);return}
   if(!discard())return;
   if(value===MAIN)ctx.home.openJob(null);
   ctx.go(value)
 }
}
const opt=(v,l)=>'<option value="'+E(v)+'">'+E(l)+'</option>';
function menu(r){
 const nav=ctx.nav(),grouped=new Set();
 let html=opt('',window.innerWidth<=590?'Menu':'All sections');
 if(r)html+='<optgroup label="Open job">'+reviews.map((n,i)=>opt('@'+i,n)).join('')+'</optgroup>';
 const group=(k,labels)=>'<optgroup label="'+E(k)+'">'+labels.map(n=>{grouped.add(n);return opt(n,n)}).join('')+'</optgroup>';
 for(const [k,a] of Object.entries(ctx.groups))html+=group(k,a.filter(n=>nav.includes(n)&&!grouped.has(n)));
 const rest=nav.filter(n=>!grouped.has(n));if(rest.length)html+=group('More',rest);
 return html
}
function button(value,label,active){
 return '<button type="button" data-n63="'+E(value)+'"'+(active?' aria-current="page"':'')+'>'+E(label)+'</button>'
}
function paint(){
 if(!ctx||!current())return;
 const r=job(),v=current(),isHome=v.tab===MAIN,review=project(v),tabs=review?document.querySelector('#home52 .r61-tabs'):null;
 const prev=$('navigation63'),prior=prev?.querySelector('.n63-track')?.scrollLeft||0;
 if(tabs)tabs.remove();
 prev?.remove();
 if(isHome&&['home','profile'].includes(v.kind))return;
 const target=isHome?$('home52'):document.querySelector('.main');if(!target)return;
 const nav=document.createElement('div');nav.id='navigation63';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Job navigation');
 const identity=r?r.jobCode+' · '+r.project.tag:ctx.tank()?.tankNumber||'';
 const recent=stack[pos-1];
 const to=recent?title(recent):v.tab===DASH?MAIN:DASH;
 nav.innerHTML='<div class="n63-top"><button type="button" id="nav63Back" title="Back to '+E(to)+'"><span aria-hidden="true">←</span> Back</button>'+
 button(DASH,DASH,v.tab===DASH)+'<div class="n63-title" role="status"><span>'+E(identity)+'</span><strong>'+E(v.tab===DASH?((r?.project?.product||"Job")+" overview"):title(v))+'</strong></div>'+
 '<select aria-label="Go to any section" id="nav63All">'+menu(r)+'</select></div>';
 const rail=document.createElement('div');rail.className='n63-rail';
 const track=tabs||document.createElement('div');track.classList.add('n63-track');
 if(tabs){
  for(const b of tabs.querySelectorAll('[data-r61-tab]')){
    if(Number(b.dataset.r61Tab)===v.i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
  }
 }else{
  const extra=v.tab!==MAIN&&v.tab!==DASH&&!links.some(([n])=>n===v.tab);
  track.innerHTML=(extra?button(v.tab,v.tab,true):'')+(r?button('@0','Open job')+button('@5','Design inputs'):'')+
    links.map(([n,l])=>button(n,l,v.tab===n)).join('')
 }
 rail.innerHTML='<button type="button" class="n63-prev" aria-label="Previous shortcuts">‹</button><button type="button" class="n63-next" aria-label="More shortcuts">›</button>';
 rail.insertBefore(track,rail.lastChild);nav.appendChild(rail);
 if(isHome&&target.querySelector('.h52-head'))target.querySelector('.h52-head').after(nav);else target.prepend(nav);
 $('nav63All').onchange=e=>{const v=e.target.value;e.target.value='';route(v)};
 $('nav63Back').onclick=backward;
 nav.querySelectorAll('[data-n63]').forEach(b=>b.onclick=()=>route(b.dataset.n63));
 let step=0,count=0;
 const adjust=()=>{
   const prevX=track.scrollLeft;
   rail.classList.remove('n63-scroll');
   const wide=track.scrollWidth>rail.clientWidth+2;
   if(!wide)return;
   rail.classList.add('n63-scroll');
   const a=track.querySelector('[aria-current=page]'),available=track.clientWidth;
   if(!available)return;
   count=Math.max(1,Math.floor((available+5)/(available<455?99:117)));
   step=(available+5)/count;
   track.style.setProperty('--n63-slot',(step-5)+'px');
   let offset=Math.max(0,Math.round(prevX/step));
   const index=Array.from(track.children).indexOf(a);
   if(a&&(index<offset||index>=offset+count))offset=Math.max(0,index-Math.floor(count/2));
   track.scrollLeft=offset*step
 };
 const scroll=()=>{rail.firstChild.disabled=track.scrollLeft<2;rail.lastChild.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2};
 track.onscroll=scroll;
 const slide=direction=>{track.scrollBy({left:direction*(step*Math.max(1,count-1)||track.clientWidth),behavior:'auto'})};
 rail.firstChild.onclick=()=>slide(-1);rail.lastChild.onclick=()=>slide(1);
 if(v.tab!==DASH)track.scrollLeft=prior;
 adjust();scroll();cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>{if(nav.isConnected){adjust();scroll()}});
 document.querySelectorAll('#nav [data-tab]').forEach(n=>{if(n.dataset.tab===v.tab)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')})
}
function sync(){
 if(!ctx||restoring)return;
 const changed=checkpoint(inView());paint();
 if(changed)window.scrollTo(0,0)
}
function section(i){
 if(!ctx||restoring||ctx.tab()!==MAIN||!$('p59_project'))return;
 const v=inView();checkpoint({...v,i});paint();
 const panel=document.querySelector('#p59_project [data-r61-panel="'+i+'"]');
 if(panel){
   const nav=$('navigation63'),y=window.scrollY+panel.getBoundingClientRect().top-(nav?.offsetHeight||0)-10;
   if(window.scrollY>y||panel.getBoundingClientRect().top>window.innerHeight*.65)window.scrollTo(0,Math.max(0,y))
 }
}
function init(c){
 if(!document.querySelector('.main')||!window.history)return;
 ctx=c;native=!!history.pushState;
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 document.body.classList.add('using63');
 window.addEventListener('popstate',pop);
 window.addEventListener('scroll',()=>{if(!restoring&&current())current().y=window.scrollY},{passive:true});
 let resizeTimer;
 window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!document.activeElement?.closest('#navigation63'))paint()},125)});
 document.addEventListener('change',e=>{
   if(!restoring&&current()&&['r61-sheet','jobSheet62'].includes(e.target.id)){
     current().sheet=e.target.value;current().sheetId=e.target.id
   }
 },true);
 document.addEventListener('click',e=>{
  const leave=e.target.closest?.('#h52Dash,#h52Settings,#h52New,#h52Saved,#h52Profile,#h52Send,[data-h52-history],[data-h52-go]');
  if(leave&&dirty()&&!discard()){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('beforeunload',e=>{if(dirty()||window.Workflow65?.dirty()||window.Review64UI?.dirty()){e.preventDefault();e.returnValue=''}})
}
root.Navigation63={init,sync,section,back:backward,refresh:paint}
})(window);
