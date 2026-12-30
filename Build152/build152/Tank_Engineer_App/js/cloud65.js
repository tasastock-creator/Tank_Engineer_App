/* Optional, local registered survey review. No network or app state access. */
(function (root) {
'use strict';
const maxBytes=8*1024*1024, maxPoints=120000;
const number=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function parse(text){
 if(typeof text!=='string'||text.length>maxBytes)throw Error('Use a text file up to 8 MiB.');
 const xyz=[],rgb=[],lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
 let columns=0,line=0;
 for(const match of text.matchAll(/[^\r\n]*(?:\r\n?|\n|$)/g)){
  line++; const s=match[0].trim(); if(!s||s.startsWith('#'))continue;
  const bad=msg=>{throw Error(`Line ${line} · ${msg}`)};
  if(s.length>512)bad('Row too long.');
  const cells=(s.includes(',')?s.split(','):s.split(/\s+/)).map(c=>c.trim().replace(/^"([^"]*)"$/,'$1'));
  if(!columns){
   columns=cells.length;
   if(columns!==3&&columns!==6)bad('Expected X Y Z or X Y Z R G B.');
   if(/^(x,y,z|east,north,up)(,r,g,b|,red,green,blue)?$/i.test(cells.join(',')))continue;
  }
  if(cells.length!==columns||!cells.every(v=>number.test(v)))bad('Check numeric values, column order and missing fields.');
  if(xyz.length>=maxPoints*3)throw Error('Limit of 120,000 points exceeded. Supply a smaller survey subset.');
  for(let i=0;i<columns;i++){
   const v=Number(cells[i]);
   if(i<3){
    if(!Number.isFinite(v)||Math.abs(v)>1e6)bad('Check local coordinates in metres.');
    lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v);xyz.push(v);
   }else{
    if(!Number.isInteger(v)||v<0||v>255)bad('RGB channels must be integers from 0 to 255.');
    rgb.push(v);
   }
  }
 }
 if(!xyz.length)throw Error('No point rows found.');
 return {xyz:Float64Array.from(xyz),rgb:rgb.length?Uint8Array.from(rgb):null,lo,hi};
}
function radial(data,spec,confirmed){
 if(confirmed!==true)throw Error('Identify a shell-only dataset first.');
 const D=Number(spec.D),H=Number(spec.H);
 if(![D,H].every(v=>Number.isFinite(v)&&v>0&&v<1e6))throw Error('Specify a positive nominal shell diameter and height in metres.');
 if(data.lo[2]<0||data.hi[2]>H)throw Error('Shell points must be between base Z = 0 and the shell height.');
 const x=data.xyz,mm=new Float64Array(x.length/3);let span=0;
 for(let i=0;i<x.length;i+=3){
  const v=(Math.hypot(x[i],x[i+1])-D/2)*1000;
  span=Math.max(span,Math.abs(v));mm[i/3]=v;
 }
 return {mm,span};
}
const heightStops=[[94,113,252],[29,206,217],[250,226,99]],signedStops=[[37,147,255],[245,250,250],[255,94,56]];
function paint(data,mode,dev){
 if(mode==='rgb')return data.rgb;
 const stops=mode==='radial'?signedStops:heightStops,out=new Uint8ClampedArray(data.xyz.length);
 for(let i=0;i<out.length;i+=3){
  const d=data.hi[2]-data.lo[2];
  const t=mode==='radial'?1+dev.mm[i/3]/(dev.span||1):d?2*(data.xyz[i+2]-data.lo[2])/d:1;
  const k=t>=1?1:0;
  for(let c=0;c<3;c++)out[i+c]=stops[k][c]+(t-k)*(stops[k+1][c]-stops[k][c]);
 }
 return out;
}
function open(spec={}){
 const dialog=document.createElement('dialog');
 dialog.style.cssText='margin:auto;width:min(1120px,96vw);max-width:96vw;height:min(870px,95vh);height:min(870px,95dvh);max-height:96vh;box-sizing:border-box;padding:0;border:0;border-radius:14px;box-shadow:0 7px 120px #0009;background:#f5fafb;color:#11363e';
 const host=document.createElement('div');host.style.height='100%';dialog.append(host);
 const ui=host.attachShadow({mode:'open'});
 ui.innerHTML=`<style>
 *{box-sizing:border-box}main{height:100%;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:15px;font:14px/1.4 system-ui,sans-serif;color:#15333a}header,nav,section,footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}h2{font-size:18px;margin:0 auto 0 0}button,label,select{font:inherit;cursor:pointer}button,select,.file{border:1px solid #b5cad0;border-radius:7px;padding:8px 10px;background:white;color:inherit;font-weight:600}.file{background:#08765f;color:white}button:hover,select:hover{border-color:#16856c}input{accent-color:#08765f}aside{position:relative;min-height:220px;flex:auto;background:#0b1d2b;border-radius:9px;overflow:hidden}canvas{position:absolute;width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}#tip{position:absolute;inset:0;place-content:center;text-align:center;color:#cce2ef;pointer-events:none;padding:20px}#status{overflow-wrap:anywhere;font-weight:600}small{font-size:13px;color:#415b63}#legend{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-variant-numeric:tabular-nums}#ramp{width:130px;height:12px;border-radius:3px;border:1px solid #cad6dd}footer{justify-content:space-between}#msg{color:#953b10;font-weight:600}#msg:empty{display:none}@media(max-width:600px){main{padding:10px;font-size:13px;gap:7px}button,select{padding:7px}small{font-size:12px}}
 </style><main><header><h2>Registered point cloud</h2><button id="exit">Close</button></header>
 <small>Load a pre-aligned XYZ or CSV file. Use metres, X east, Y north and Z up, with the tank base centre at (0, 0, 0). Optional R G B columns use 0–255. Up to 8 MiB and 120,000 points.</small>
 <nav><input id="file" type="file" accept=".xyz,.csv" hidden><button class="file" id="pick">Open XYZ / CSV</button><select id="mode" aria-label="Colour by"><option value="height">Height</option><option value="rgb" disabled>True colour</option><option value="radial" disabled>Signed radial difference</option></select><label><input type="checkbox" id="shell" disabled> I confirm shell-only points</label></nav>
 <div id="status" aria-live="polite">Local session only · Nothing saved or uploaded</div><div id="msg" role="alert"></div>
 <aside><canvas tabindex="0" aria-label="Survey view. Arrow keys rotate. Plus and minus zoom."></canvas><div id="tip">Choose a registered survey file to begin.</div></aside>
 <div id="legend"><span id="low"></span><span id="ramp" hidden></span><span id="high"></span></div>
 <footer><section><button id="out" aria-label="Zoom out">−</button><button id="in" aria-label="Zoom in">+</button><button id="plan">Plan</button><button id="reset">Reset view</button></section><small>Drag to rotate · Pinch or scroll to zoom · Shift-drag to pan</small></footer>
 <small id="basis"></small><small>No registration, best-fit solver or acceptance assessment. Colour ranges follow the loaded points. Closing clears the survey.</small></main>`;
 const $=s=>ui.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),file=$('#file'),mode=$('#mode'),shell=$('#shell');
 let data=null,dev=null,colours=null,yaw,pitch,zoom,dx,dy,frame=0,seq=0,disposed=false;
 const fingers=new Map();
 function reset(plan=false){yaw=plan?0:.55;pitch=plan?Math.PI/2:.42;zoom=1;dx=dy=0;invalidate()}
 function invalidate(){if(!disposed&&!frame)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const factor=Math.min(devicePixelRatio||1,1.5,1600/Math.max(w,h));
  const W=canvas.width=Math.max(1,Math.round(w*factor)),H=canvas.height=Math.max(1,Math.round(h*factor));
  if(!data)return;
  const {xyz,lo,hi}=data,m=lo.map((v,i)=>(v+hi[i])/2);
  const scale=.91*Math.min(W,H)*zoom/(Math.hypot(...lo.map((v,i)=>v-hi[i]))||1);
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
  const image=ctx.createImageData(W,H),buf=image.data,zbuffer=new Float32Array(W*H).fill(-Infinity);
  const radius=xyz.length<18000?2:1;
  for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i]-m[0],y=xyz[i+1]-m[1],z=xyz[i+2]-m[2],v=b*x+a*y;
   const X=Math.round(W/2+dx*factor+scale*(a*x-b*y)),Y=Math.round(H/2+dy*factor-scale*(d*v+c*z)),depth=d*z-c*v;
   for(let yy=Math.max(0,Y-radius);yy<=Math.min(H-1,Y+radius);yy++)for(let xx=Math.max(0,X-radius);xx<=Math.min(W-1,X+radius);xx++){
    const j=yy*W+xx;if(depth<=zbuffer[j])continue;
    zbuffer[j]=depth;buf[4*j]=colours[i];buf[4*j+1]=colours[i+1];buf[4*j+2]=colours[i+2];buf[4*j+3]=255;
   }
  }
  ctx.putImageData(image,0,0);
  ctx.scale(factor,factor);ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [u,v,label,color] of [[a,-d*b,'E','#ffa483'],[-b,-d*a,'N','#72fbc6'],[0,-c,'Z','#7dbfff']]){
   if(Math.hypot(u,v)<.12)continue;
   ctx.beginPath();ctx.moveTo(49,h-49);ctx.lineTo(49+27*u,h-49+27*v);ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.fillText(label,49+37*u,h-49+37*v);
  }
 }
 function update(){
  const type=mode.value,bar=$('#ramp');bar.hidden=true;$('#low').textContent=$('#high').textContent='';
  if(!data)return;
  colours=paint(data,type,dev);
  if(type==='rgb')$('#low').textContent='Original survey RGB';
  else{
   const signed=type==='radial',stops=signed?signedStops:heightStops;
   bar.hidden=false;bar.style.background='linear-gradient(90deg,'+stops.map(c=>'rgb('+c.join(',')+')').join(',')+')';
   const fmt=v=>String(+v.toPrecision(6));
   $('#low').textContent=signed?`${fmt(-dev.span)} mm inward`:`${fmt(data.lo[2])} m`;
   $('#high').textContent=signed?`${fmt(dev.span)} mm outward · white = zero`:`${fmt(data.hi[2])} m`;
   if(signed&&!dev.span||!signed&&data.lo[2]===data.hi[2]){bar.hidden=true;$('#low').textContent=signed?'All points at nominal radius':`All points at Z = ${fmt(data.lo[2])} m`;$('#high').textContent=''}
  }
  invalidate();
 }
 $('#basis').textContent=`Nominal Ø ${Number(spec.D)||'—'} m × ${Number(spec.H)||'—'} m. Signed radial difference in mm = 1,000 × (√(X² + Y²) − Ø/2). Check the diameter reference surface and survey alignment before interpreting colours.`;
 shell.onchange=()=>{
  $('#msg').textContent='';dev=null;
  if(shell.checked)try{dev=radial(data,spec,true)}catch(e){shell.checked=false;$('#msg').textContent=e.message}
  mode.options[2].disabled=!dev;mode.value=dev?'radial':'height';update();
 };
 mode.onchange=update;
 $('#pick').onclick=()=>file.click();
 file.onchange=async()=>{
  const picked=file.files[0];if(!picked)return;
  const id=++seq;file.value='';data=dev=colours=null;
  shell.checked=false;shell.disabled=true;mode.value='height';mode.options[1].disabled=mode.options[2].disabled=true;
  $('#msg').textContent='';$('#tip').hidden=false;$('#status').textContent='Reading local survey…';update();reset();
  try{
   if(picked.size>maxBytes)throw Error('Use a file up to 8 MiB.');
   const raw=await picked.text();if(id!==seq)return;
   data=parse(raw);shell.disabled=false;mode.options[1].disabled=!data.rgb;
   $('#status').textContent=`${picked.name} · ${(data.xyz.length/3).toLocaleString()} points · In memory only`;
   $('#tip').hidden=true;update();
  }catch(e){if(id===seq){$('#status').textContent='No survey loaded';$('#msg').textContent=e.message}}
 };
 function magnify(f){zoom=clamp(zoom*f,.15,60);invalidate()}
 function spin(x,y){yaw+=x*.009;pitch=clamp(pitch+y*.009,-Math.PI/2,Math.PI/2);invalidate()}
 function gap(){const [a,b]=fingers.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
 canvas.onpointermove=e=>{
  const prev=fingers.get(e.pointerId);if(!prev)return;
  const x=e.clientX-prev.clientX,y=e.clientY-prev.clientY,before=fingers.size===2?gap():0;
  fingers.set(e.pointerId,e);
  if(before){magnify(gap()/before);dx+=x/2;dy+=y/2}
  else if(e.shiftKey){dx+=x;dy+=y;invalidate()}else spin(x,y);
 };
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))};
 canvas.onkeydown=e=>{const fn={ArrowLeft:()=>spin(-15,0),ArrowRight:()=>spin(15,0),ArrowUp:()=>spin(0,15),ArrowDown:()=>spin(0,-15),'+':()=>magnify(1.25),'-':()=>magnify(.8)}[e.key];if(fn){e.preventDefault();fn()}};
 $('#in').onclick=()=>magnify(1.25);$('#out').onclick=()=>magnify(.8);$('#reset').onclick=()=>reset();$('#plan').onclick=()=>reset(true);
 const observer=new ResizeObserver(invalidate);
 $('#exit').onclick=()=>dialog.close();
 dialog.setAttribute('aria-label','Registered point cloud');dialog.onclose=()=>{seq++;disposed=true;observer.disconnect();cancelAnimationFrame(frame);fingers.clear();data=colours=dev=null;canvas.width=canvas.height=0;dialog.remove()};
 document.body.append(dialog);dialog.showModal();observer.observe(canvas);reset();
}
root.Cloud65={open,parse,radial};
})(globalThis);
