/* Revision 066. Independent, local maps. Display colours never feed the
 * design, inspection, review, material or structural assessment engines. */
(function install(root){
'use strict';
const types={temp:['Temperature','°C'],ut:['UT thickness','mm'],loss:['Metal loss','%'],stress:['Equivalent stress','MPa'],deviation:['Deviation','mm']};
const palette=[[25,42,143],[10,118,246],[0,220,242],[0,195,148],[128,217,46],[255,223,24],[255,101,13],[193,15,44]];
const ramp=Array.from({length:256},(_,i)=>{
 const pos=i*7/255,k=Math.min(6,Math.floor(pos));
 return palette[k].map((v,j)=>Math.round(v+(palette[k+1][j]-v)*(pos-k)))
});
const clamp=v=>Math.max(0,Math.min(1,v));
const colour=t=>ramp[Math.round(clamp(t)*255)];
const num=x=>Number(x.toPrecision(5)).toString();
const layers=s=>s==='floor'?['bottom']:s==='shell'?['shell']:s==='roof'?['roof']:['shell','roof'];
function demo(spec,metric='temp'){
 const floor=metric==='loss';
 return {mode:'demo',metric,title:floor?'Floor loss pattern':metric==='stress'?'Stress pattern':'Thermal pattern',
   unit:'',surface:floor?'floor':'exterior',layers:layers(floor?'floor':'exterior'),mesh:!floor,points:[]};
}
function actual(records,metric,surface,date,source){
 const points=records.filter(p=>p.metric===metric&&p.surface===surface&&(!date||p.date===date)&&(!source||p.source===source)&&[p.x,p.y,p.z,p.value].every(Number.isFinite));
 let lo=Infinity,hi=-Infinity;
 for(const p of points){lo=Math.min(lo,p.value);hi=Math.max(hi,p.value)}
 return {mode:'records',metric,surface,source,date,title:types[metric][0],unit:types[metric][1],layers:layers(surface),lo,hi,points,mesh:false};
}
function fill(q,p){
 const t=q.lo===q.hi?.5:(p.value-q.lo)/(q.hi-q.lo);
 return q.metric==='ut'?1-t:t;
}
// Repeatable patch texture for the example floor only.
function sample(a,b) {
 let s=Math.imul(a,374761393)+Math.imul(b,668265263);
 s=Math.imul(s^(s>>>13),1274126177);
 return ((s^(s>>>16))>>>0)/4294967296-.5
}
function noise(x,y,f){
 x*=f;y*=f;const i=Math.floor(x),j=Math.floor(y);
 let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
 return (sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-v)+(sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*v;
}
function draw({m,opt,parts,w,h,depth,ids,ctx,image,scale,ox,oy,sa,ca,se,ce,project}){
 const q=opt.map,sim=q.mode==='demo',floor=q.surface==='floor',pixels=image.data,r=m.r,pi=Math.PI;
 const gridSize=Math.max(.017,Math.min(.13,.46/(scale*r/10)));
 const size65=Math.min(w/820,h/570); const isRoof=parts.map(g=>g.layer==='roof'),isBody=parts.map(g=>!/^V ·|^E\d+ ·/.test(g.name));
 for(let y=0,j=0;y<h;y++){
  const down=(y-oy)/scale;
  for(let x=0;x<w;x++,j++){
   if(!ids[j])continue;
   const k=j*4,g=ids[j]-1;
   let rr=198,gg=210,bb=217,shade=.77+pixels[k+1]/740;
   if((sim||q.mesh)&&isBody[g]){
    const side=(x-ox)/scale,d=depth[j]*ce+down*se,z=(depth[j]*se-down*ce)/m.h;
    const X=(d*sa-side*ca)/r,Y=(d*ca+side*sa)/r,roof=isRoof[g],a=Math.atan2(X,Y),R=Math.sqrt(X*X+Y*Y);
    if(sim){
     // Dimensionless analytic patterns, independent of process and design inputs.
     let t;
     if(floor){
      t=.48+.44*noise(X,Y,4)+.46*noise(X,Y,18)+.46*noise(X,Y,49)+.38*noise(X,Y,115)+.16*noise(X,Y,290);
      t+=.22*Math.exp(-15*((X-.44)**2+(Y+.26)**2))+.21*Math.exp(-20*((X+.58)**2+(Y-.21)**2));
      t=Math.round(t*11)/11;
     }else if(q.metric==='stress'){
      t=roof?.25+.76*Math.exp(-7*R*R)+.085*Math.cos(a*12):.17+.18*(1-z)+(.34+.34*Math.cos(16*a))*Math.exp(-9*z)+.17*Math.sin(a*5+z*6)**4;
     }else{
      t=roof?.49+.5*Math.exp(-4.2*R*R)+.15*(X-Y):.085+.53*z+.125*Math.sin(3*a+z*5)+.34*Math.exp(-18*((X-.76)**2+(Y+.62)**2+(z-.78)**2));
     }
     [rr,gg,bb]=colour(t);
     if(floor){
      const step=Math.max(1,Math.round(size65));
      if(ids[j-step]!==ids[j]||ids[j-w*step]!==ids[j])shade*=.28;
     }
    }
    if(q.mesh){
     let u=floor?X*10:a*64/(2*pi),v=floor?Y*10:roof?R*11:z*18;
     u+=(Math.floor(v)&1)*.5;
     u-=Math.floor(u);v-=Math.floor(v);
     const d1=Math.min(v,1-v,Math.abs(u-.5*v),Math.abs(u-(1-.5*v)));
     const line=gridSize*(roof?1.15:1);
     shade*=1-.69*clamp(1-d1/line);
    }
   }
   pixels[k]=rr*shade;pixels[k+1]=gg*shade;pixels[k+2]=bb*shade;
  }
 }
 ctx.putImageData(image,0,0);
 const size=Math.min(w/(opt.narrow?470:780),h/510),dots=[];
 if(!sim){
  const radius=Math.max(2,(q.points.length>1500?2.1:q.points.length>200?3.3:6)*size);
  for(const p of q.points){
   const [x,y]=project(p.x,p.y,p.z),i=Math.round(x),l=Math.round(y);
   if(i<0||i>=w||l<0||l>=h)continue;
   const zView=(p.x*sa+p.y*ca)*ce+p.z*se;
   if(q.surface==='shell'&&ce>.0001&&p.x*sa+p.y*ca<-.00001||depth[l*w+i]>zView+.065+2/scale)continue;
   dots.push({x,y,p});ctx.fillStyle='rgb('+colour(fill(q,p)).join(',')+')';ctx.beginPath();ctx.arc(x,y,radius,0,pi*2);ctx.fill();
   if(q.points.length<=1500){ctx.strokeStyle='#132e44';ctx.lineWidth=size;ctx.stroke()}
  }
 }
 const constant=!sim&&q.lo===q.hi,reverse=q.metric==='ut';
 ctx.save();ctx.translate(w/2,h-7*size);ctx.scale(size,size);
 const b=opt.narrow?129:188;
 ctx.fillStyle='#102e3bf5';ctx.fillRect(-b,-61,b*2,61);
 ctx.font='bold 13px system-ui, sans-serif';ctx.fillStyle='white';ctx.textAlign='center';
 ctx.fillText(sim?'DEMO  /  '+q.title+'  ·  illustrative only':q.title+'  /  '+q.surface+'  ·  '+(q.date||'No data'),0,-43,2*b-12);
 if(sim||q.points.length){
  const grad=ctx.createLinearGradient(-b+12,0,b-12,0);
  palette.forEach((v,i)=>grad.addColorStop(i/7,'rgb('+v.join(',')+')'));
  ctx.fillStyle=constant?'rgb('+colour(.5).join(',')+')':grad;
  ctx.fillRect(-b+12,-35,b*2-24,9);
  ctx.fillStyle='#fff';ctx.font='12px system-ui, sans-serif';
  ctx.textAlign='left';ctx.fillText(sim?'Low':num(reverse?q.hi:q.lo)+' '+q.unit,-b+12,-9,b*.61);
  ctx.textAlign='right';ctx.fillText(sim?'High':num(reverse?q.lo:q.hi)+' '+q.unit,b-12,-9,b*.61);
  ctx.textAlign='center';ctx.fillText(sim?'Relative only':dots.length+' / '+q.points.length+' visible',0,-9,b*.71);
 }else ctx.fillText('No located readings',0,-16);
 ctx.restore();
 if(!sim)return (x,y)=>{
  let closest=null,d=Math.max(9,14*size)**2;
  for(const p of dots){const delta=(p.x-x)**2+(p.y-y)**2;if(delta<=d){closest=p.p;d=delta}}
  return closest&&{reading:true,label:closest.label+' · '+closest.value+' '+q.unit+' · '+closest.date+' · '+closest.source+' · E '+num(closest.x)+' / N '+num(closest.y)+' / Z '+num(closest.z)+' m'};
 };
}
function controls(parent,spec,onChange){
 const box=document.createElement('div');box.hidden=true;box.className='maps65';
 box.style.cssText='background:#edf5f6;padding:10px 14px;font-size:12px';
 box.innerHTML='<div style="display:flex;align-items:end;flex-wrap:wrap;gap:8px"></div><p style="font-size:12px;line-height:1.5;margin:7px 0 0;overflow-wrap:anywhere"></p>';
 parent.before(box);
 const tab=box.firstChild,explain=box.lastChild;
 function control(name,kind='select'){
  const label=document.createElement('label');label.textContent=name+' ';label.style.cssText='font-size:12px;max-width:100%;margin:0;width:auto';
  const node=document.createElement(kind);node.setAttribute('aria-label',name);
  node.style.cssText='min-height:31px;max-width:100%;display:block;width:auto;font-size:13px;border:1px solid #b6c8d1;color:#153742;background:white;border-radius:6px;padding:5px';
  label.append(node);tab.append(label);return node
 }
 const mode=control('Map data'),metric=control('Quantity'),surface=control('Surface'),source=control('Source'),date=control('Inspection date'),mesh=control('Mesh','input');mesh.type='checkbox';
 const prev=control('Previous date','button');prev.textContent='← Earlier';prev.type='button';
 const next=control('Next date','button');next.textContent='Later →';next.type='button';
 let records=[],dates=[];
 const unique=arr=>[...new Set(arr)];
 function list(field,items,preferred){
  const pick=preferred||field.value;
  field.replaceChildren(...items.map(item=>Array.isArray(item)?new Option(item[1],item[0]):new Option(item,item)));
  if([...field.options].some(o=>o.value===pick))field.value=pick;
 }
 list(mode,[['records','Job readings'],['demo','Illustrative examples']]);
 function update(reset=false){
  const sim=mode.value==='demo';
  for(const el of [surface,source,date,prev,next])el.parentElement.hidden=sim;
  let map;
  if(sim){
   map=demo(spec,metric.value);
   explain.textContent='Illustration only. Colours are synthetic and dimensionless. The mesh is a visual guide. No sensor data, thermal calculation or finite element solution is represented.';
  }else{
   const match=records.filter(p=>p.metric===metric.value);
   list(surface,['shell','roof','floor'],reset?match[0]?.surface:undefined);
   const batch=match.filter(p=>p.surface===surface.value);
   list(source,unique(batch.map(p=>p.source)));
   const all=batch.filter(p=>p.source===source.value);
   dates=unique(all.map(p=>p.date)).sort().reverse();
   list(date,dates,reset?dates[0]:undefined);
   prev.disabled=date.selectedIndex<0||date.selectedIndex>=dates.length-1;next.disabled=date.selectedIndex<=0;
   map=actual(all,metric.value,surface.value,date.value,source.value);
   explain.textContent=(map.points.length?map.points.length+' located point'+(map.points.length===1?'':'s')+'. Select a dot for its value and source. Grey indicates no displayed reading. Range rescales for each selection. ':'No located readings for this selection. Import a point CSV in the project or choose an illustrative example. ')+
    (map.metric==='ut'?'Red marks thinner readings. ':'')+'Colours show relative values only. No interpolation, acceptance test or solver.';
  }
  if(reset)mesh.checked=map.mesh;
  map.mesh=mesh.checked;onChange(map,reset)
 }
 function choose(){
  const sim=mode.value==='demo';
  list(metric,(sim?['temp','loss','stress']:Object.keys(types)).map(key=>[key,types[key][0]+(sim?'':(' ('+types[key][1]+') · '+records.filter(p=>p.metric===key).length))]),sim?'temp':records[0]?.metric);
  update(true);
 }
 mode.onchange=choose;metric.onchange=()=>update(true);
 surface.onchange=()=>{source.replaceChildren();date.replaceChildren();update(false);onChange(null,true)};
 source.onchange=()=>{date.replaceChildren();update()};
 date.onchange=mesh.onchange=()=>update();
 prev.onclick=()=>{if(!prev.disabled){date.selectedIndex++;update()}};
 next.onclick=()=>{if(!next.disabled){date.selectedIndex--;update()}};
 return {open(){records=(root.Maps65.records?.(spec)||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));mode.value=records.length?'records':'demo';box.hidden=false;choose()},close(){box.hidden=true}};
}
root.Maps65={install,demo,actual,draw,controls};
if(typeof module!=='undefined'&&module.exports)module.exports=root.Maps65;
})(globalThis);
