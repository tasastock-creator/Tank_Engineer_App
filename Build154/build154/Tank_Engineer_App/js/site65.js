/* Tank Engineer Pro · R051 · Illustrative site equipment.
 * A placement study only. No member sizing, piping design, civil design or
 * engineering acceptance. This function also travels with the offline viewer.
 */
globalThis.Site65=function Site65(env){
 'use strict';
 const {spec,part,bar,ring,quad,polar,wall}=env;
 const r=env.r??Math.max(.01,Number(spec.D)/2),h=env.h??Math.max(.01,Number(spec.H));
 const k=env.k??Math.min(1,r/3,h/3),rise=env.rise??(spec.roof==='cone'?+spec.rise||0:0);
 const {closed,top}=env,access=env.access??!!spec.access;
 const detailed=spec.illustrative===true||(spec.illustrative===undefined&&access);
 const tower=access&&spec.accessType==='tower';
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=Math.PI/180;
 const {cos,sin}=Math;
 const A=28,F=clamp(Math.round(h/(3*k)),1,12),treads=17,steps=treads*F;
 const base=A+210,innerR=.26*k,outerR=1.30*k,bridgeWidth=1.2*k,bridgeRun=2.2*k;
 const towerOffset=3.2*k,guard=1.1*k,ground=-.30*k,fireRadius=r+.17*k,fireElevation=h-.50*k;
 const nozzles=env.nozzles||spec.nozzles||[];
 const ports=nozzles.filter(n=>!/^MH/i.test(String(n.tag||''))&&n.od>0&&n.z>=0&&n.z<=h);
 const fill=ports.find(n=>/inlet|filling|^in$/i.test(n.service||n.duty||''));
 const drain=ports.find(n=>n!==fill&&/outlet|drain|^out$/i.test(n.service||n.duty||''));
 const empty=ports.filter(n=>!String(n.service||n.duty||'').trim());
 const inlet=fill||empty.find(n=>n!==drain),outlet=drain||empty.find(n=>n!==inlet);
 const pipes=detailed&&k>=.4?[inlet,outlet].filter(n=>n&&n.od<=760*k&&Number.isFinite(+n.angle)):[];
 const spacing=(a,b)=>Math.abs(Math.sin((a-b)*angle*.5))*2*r;
 const clear=(a,b,skip)=>nozzles.every(n=>n===skip||spacing(n.angle,a)>b+n.od/2000);
 const manway=detailed&&access&&k>.55&&nozzles.find(n=>/^MH/i.test(n.tag)&&n.od<=1150*k&&n.z-n.od/2000>.43*k&&n.z<1.7*k&&
  clear(n.angle,2.35*k,n)&&spacing(n.angle,83)>1.5*k&&spacing(n.angle,A)>2.7*k);
 const instrument=detailed&&k>.5&&clear(107,.8*k)&&(!access||tower);
 const anchorCount=clamp(Math.round(Math.PI*2*r/(2.9*k)),10,38);
 const anchors=Array.from({length:anchorCount},(_,i)=>(i+.5)*360/anchorCount)
  .filter(a=>spacing(a,83)>.36*k&&!nozzles.some(n=>+n.z<.68*k+n.od/2000&&spacing(n.angle,a)<n.od/2000+.35*k));
 if(env.mode==='layout')return {anchors,manway:manway||null,instrument,k,A,F,steps,treads,base,innerR,outerR,bridgeWidth,bridgeRun,towerOffset,guard,ground,fireRadius,fireElevation,pipes};
 if(!detailed)return [];
 const yellow=[255,207,14],amber=[244,147,12],lime=[87,169,73],green=[22,132,80],forest=[21,87,67];
 const navy=[23,58,100],cobalt=[30,91,178],blue=[26,131,216],pale=[215,228,234],steel=[142,165,175];
 const red=[218,48,36],wine=[149,40,34],dark=[51,73,87],black=[31,43,48],bronze=[175,116,39];
 const up=[0,0,1],down=[0,0,-1];
 function shift(pt,a,R,z){
  return [pt[0]+R*sin(a*angle),pt[1]+R*cos(a*angle),pt[2]+z]
 }
 function radial(a,R,z,t=0){
  return [R*sin(a*angle)+t*cos(a*angle),R*cos(a*angle)-t*sin(a*angle),z]
 }
 function rod(a,b,radius,c,n=4){bar(a,b,radius,c,n,radius,false)}
 function beam(pt,x0,x1,y0,y1,z0,z1,c){
  const a=pt(x0,y0,z0),b=pt(x1,y0,z0),d=pt(x0,y1,z0),e=pt(x1,y1,z0);
  const a1=pt(x0,y0,z1),b1=pt(x1,y0,z1),d1=pt(x0,y1,z1),e1=pt(x1,y1,z1);
  quad(a,b,e,d,c,down);quad(a1,d1,e1,b1,c,up);
  quad(a,a1,b1,b,c);quad(d,e,e1,d1,c);quad(a,d,d1,a1,c);quad(b,b1,e1,e,c);
 }
 // The matching drawing sheet uses the same local axes, pitch and landings.
 if(tower){
  const origin=polar(A,r+towerOffset,0);
  const stair=(a,R,z)=>shift(origin,a,R,z);
  const bridge=(x,y,z)=>radial(A,r+x,z,y);
  const s=h/steps,bay=h/F,post=1.37*k,dt=300/treads;
  part('ST · Spiral stair tower / mast and bracing','tower',0);
  bar(stair(0,0,-.04*k),stair(0,0,h+.09*k),.24*k,green,16);
  bar(stair(0,0,-.04*k),stair(0,0,.08*k),.37*k,forest,14);
  for(let i=0;i<4;i++){
   const a=A+45+90*i;
   bar(stair(a,post,-.04*k),stair(a,post,h+.03*k),.056*k,green,6);
   bar(stair(a,post,-.04*k),stair(a,post,.08*k),.14*k,forest,6);
   for(let j=0;j<F;j++){
    const z=j*bay;
    // Keep braces outside the path of the steps, including their chordal spans.
    if(i===1&&j===0)continue;
    for(let segment=0;segment<4;segment++){
     const p0=a+segment*22.5,p1=p0+22.5,t0=z+.04*k+(bay-.09*k)*segment/4,t1=t0+(bay-.09*k)/4;
     rod(stair(p0,post,t0),stair(p1,post,t1),.026*k,forest)
    }
   }
  }
  for(let f=0;f<F;f++){
   const z0=f*bay,z1=(f+1)*bay;
   part('ST · Spiral flight '+(f+1)+' / 17 treads','tower',0);
   for(let i=0;i<18;i++){
    const landing=i===17,z=landing?z1:z0+(i+1)*s;
    const first=base+dt*i,last=first+(landing?60:dt);
    const divisions=landing?4:1;
    for(let j=0;j<divisions;j++){
     const a=first+(last-first)*j/divisions,b=first+(last-first)*(j+1)/divisions;
     const za=landing?z:z-s,zb=z;
     const lower=.075*k;
     quad(stair(a,innerR,z),stair(b,innerR,z),stair(b,outerR,z),stair(a,outerR,z),landing?lime:(i%2?pale:steel),up);
     quad(stair(a,innerR,z-lower),stair(a,outerR,z-lower),stair(a,outerR,z),stair(a,innerR,z),i===0||landing?yellow:green);
     quad(stair(a,innerR,z-lower),stair(b,innerR,z-lower),stair(b,outerR,z-lower),stair(a,outerR,z-lower),forest,down);
     quad(stair(a,outerR,za-.1*k),stair(a,outerR,za+.1*k),stair(b,outerR,zb+.1*k),stair(b,outerR,zb-.1*k),green,polar((a+b)/2,1,0));
     rod(stair(a,outerR,za-.09*k),stair(b,outerR,zb-.09*k),.033*k,forest);
     if(!landing){
      for(const u of [.55,1.1])rod(stair(a,outerR,za+u*k),stair(b,outerR,zb+u*k),.039*k,yellow,5);
      if(i%3===0)rod(stair(a,outerR,za-.03*k),stair(a,outerR,za+guard),.04*k,yellow);
     }
    }
   }
   rod(stair(178,outerR,z1-.05*k),stair(178,outerR,z1+guard),.04*k,yellow);
   const a=base-60;
   // Retain an opening between the upper platform and the landing bridge.
   if(f<F-1)for(let i=0;i<4;i++)for(const u of [.55,1.1])rod(stair(a+i*15,outerR,z1+u*k),stair(a+(i+1)*15,outerR,z1+u*k),.037*k,yellow,5);
   for(let i=0;i<24;i++){
    const j=15*i;
    rod(stair(j,post,z1-.11*k),stair(j+15,post,z1-.11*k),.043*k,green);
   }
   bar(stair(0,0,z1-.1*k),stair(0,0,z1+.06*k),.32*k,forest,12);
  }
  part('LP · Tower transfer bridge','tower',0);
  const half=bridgeWidth/2;
  beam(bridge,-.05*k,bridgeRun,-half,half,h-.12*k,h,green);
  for(let i=0;i<12;i++){
   const x=i*bridgeRun/12;
   beam(bridge,x,x+bridgeRun/14,-half,half,h,h+.018*k,i===0||i===11?yellow:steel)
  }
  for(const sign of [1,-1]){
   const w=half*sign;
   beam(bridge,0,bridgeRun,w-.038*k,w+.038*k,h,h+.11*k,amber);
   rod(bridge(0,w,h-1.06*k),bridge(bridgeRun,w,h-.08*k),.064*k,forest);
   for(const off of [guard/2,guard]){
    rod(bridge(-.08*k,w,h+off),bridge(bridgeRun,w,h+off),.045*k,yellow,5);
    rod(bridge(bridgeRun,w,h+off),stair(A+180-sign*30,outerR,h+off),.045*k,yellow,5);
   }
   for(const f of [0,.5,1])bar(bridge(bridgeRun*f,w,h-.08*k),bridge(bridgeRun*f,w,h+guard),.043*k,yellow,5);
  }
  if(closed){
   part('GR · Perimeter guardrail','rail',top);
   const R=r-.08*k,N=clamp(Math.ceil(2*Math.PI*r/(1.48*k)),18,96);
   const gap=Math.asin(half/R)/angle;
   for(let i=0;i<=N;i++){
    const a=A+gap+i*(360-2*gap)/N;
    rod(polar(a,R,h-.02*k),polar(a,R,h+guard),.041*k,yellow,5);
    rod(polar(a,R,h-.04*k),polar(a,R,h+.20*k),.069*k,navy,5);
    if(i===N)break;
    const end=a+(360-2*gap)/N;
    for(let j=0;j<2;j++)wall(a+(end-a)*j/2,a+(end-a)*(j+1)/2,R,h,h+.14*k,amber);
   }
   for(const offset of [.55,1.1])ring(A+gap,A+360-gap,R,h+offset*k,.046*k,yellow,Math.max(64,N*2),h+offset*k,5)
  }
 }

 // Curbed access hatch, breathers, float gauge head and gas reference mast.
 if(closed){
  const height=R=>h+rise*(1-R/r);
  const hc=(a,R,z0,z1,radius,color,sides=14,capRadius=radius)=>bar(polar(a,R,z0),polar(a,R,z1),radius,color,sides,capRadius);
  const a=50,R=r-.96*k,Z=height(R),dh=rise/r*.52*k;
  part('MH-R · Roof access hatch','roof',top,a);
  hc(a,R,Math.max(h-.16*k,Z-dh-.05*k),Z+dh+.02*k,.5*k,navy,22);
  hc(a,R,Z+dh,Z+dh+.15*k,.416*k,pale,22);
  hc(a,R,Z+dh+.14*k,Z+dh+.21*k,.504*k,red,22);
  hc(a,R,Z+dh+.21*k,Z+dh+.26*k,.43*k,pale,22);
  const lid=polar(a,R,Z+dh+.26*k);
  for(let i=0;i<10;i++)bar(shift(lid,i*36,.468*k,-.05*k),shift(lid,i*36,.468*k,-.008*k),.018*k,pale,4);
  for(const b of [a,a+180])rod(shift(lid,b,.126*k,0),shift(lid,b,.126*k,.088*k),.024*k,navy);
  rod(shift(lid,a,.126*k,.088*k),shift(lid,a+180,.126*k,.088*k),.024*k,navy);
  for(const [i,az,ratio] of [[1,175,.55],[2,295,.56],[3,83,.62]]){
   part('SV · Roof service vent '+i,'roof',top,az);
   const radius=r*ratio,z=height(radius)+.31*k*rise/r;
   hc(az,radius,z-.08*k-.62*k*rise/r,z+.05*k,.308*k,navy);
   hc(az,radius,z+.04*k,z+.38*k,.157*k,blue);
   hc(az,radius,z+.32*k,z+.4*k,.26*k,cobalt);
   hc(az,radius,z+.39*k,z+.58*k,.164*k,black);
   hc(az,radius,z+.53*k,z+.59*k,.282*k,pale);
   hc(az,radius,z+.59*k,z+.72*k,.282*k,steel,14,.085*k);
   for(let j=0;j<6;j++){
    const p=polar(az,radius,z);
    rod(shift(p,60*j,.198*k,.4*k),shift(p,60*j,.198*k,.54*k),.019*k,pale);
   }
  }
  part('LI · Instrument head and gauge guide','roof',top,256);
  const ri=r-.7*k,zi=height(ri);
  hc(256,ri,zi-.2*k,zi+.18*k,.234*k,cobalt);
  hc(256,ri,zi+.09*k,zi+.51*k,.127*k,yellow);
  hc(256,ri,zi+.49*k,zi+.69*k,.209*k,navy);
  hc(256,ri,zi+.65*k,zi+.75*k,.217*k,pale);
  hc(256,ri,zi+.68*k,zi+1.95*k,.035*k,steel,6);
  hc(256,ri,zi+1.90*k,zi+2*k,.06*k,red,6);
  // Show the connection into the headspace only in a concept assembly.
  part('SC · Centre roof support study','internal',0);
  bar([0,0,0],[0,0,.19*k],.56*k,navy,16);
  bar([0,0,.17*k],[0,0,h+rise-.14*k],.24*k,pale,16);
  bar([0,0,h+rise-.78*k],[0,0,h+rise-.19*k],.24*k,blue,16,.54*k);
  bar([0,0,h+rise-.25*k],[0,0,h+rise-.17*k],.67*k,navy,20);
  for(let j=0;j<4;j++){
   const a=90*j+15;
   rod(polar(a,.21*k,h+rise-1.39*k),polar(a,Math.min(1.6*k,r*.42),height(Math.min(1.6*k,r*.42))-.13*k),.058*k,navy);
  }
  part('IP · Level guide and float study','internal',0);
  rod(polar(256,ri,.12*k),polar(256,ri,zi+.06*k),.11*k,cobalt,9);
  hc(256,ri,.035*k,.135*k,.31*k,navy);
  for(let j=1;j<=3;j++)rod(polar(256,ri,h*j/4),polar(256,r,h*j/4),.04*k,steel);
 }
 // Perimeter ring not sized, tested or connected to a fire water supply.
 part('FR · Fire water ring study','pipe',0);
 ring(0,360,fireRadius,fireElevation,.069*k,red,96,fireElevation,7);
 const nh=clamp(Math.round(2*Math.PI*r/(3*k)),8,36);
 for(let i=0;i<nh;i++){
  const a=360*i/nh;
  rod(polar(a,r,fireElevation-.08*k),polar(a,fireRadius+.06*k,fireElevation-.08*k),.04*k,wine);
  rod(polar(a,fireRadius,fireElevation),polar(a,fireRadius,fireElevation-.2*k),.035*k,wine,5);
  bar(polar(a,fireRadius,fireElevation-.2*k),polar(a,fireRadius,fireElevation-.24*k),.034*k,amber,6,.09*k);
 }
 part('RP · Ring downcomer and isolation study','pipe',0);
 const vertical=83,rr=r+.26*k;
 rod(polar(vertical,fireRadius,fireElevation),polar(vertical,rr,fireElevation-.1*k),.084*k,red,9);
 rod(polar(vertical,rr,.27*k),polar(vertical,rr,fireElevation-.075*k),.085*k,red,10);
 for(let j=1;j<=4;j++){
  const z=(h-.8*k)*j/5;
  rod(polar(vertical,r,z),polar(vertical,rr,z),.064*k,steel);
  bar(polar(vertical,rr,z-.04*k),polar(vertical,rr,z+.04*k),.11*k,wine,8);
 }
 rod(polar(vertical,rr,.25*k),polar(vertical,r+.52*k,.025*k),.085*k,red,8);
 rod(polar(vertical,r+.50*k,.025*k),polar(vertical,r+.54*k,ground),.085*k,red,8);
 for(const z of [.89,1.16])bar(polar(vertical,rr,z*k),polar(vertical,rr,(z+.05)*k),.15*k,wine,10);
 bar(polar(vertical,rr,.91*k),polar(vertical,rr,1.16*k),.124*k,red,10);
 rod(polar(vertical,rr,1.04*k),polar(vertical,rr+.32*k,1.04*k),.038*k,pale);
 bar(polar(vertical,rr+.31*k,1.04*k),polar(vertical,rr+.39*k,1.04*k),.15*k,yellow,10);
 // Position the base clips away from any recorded opening crossing this zone.
 for(const [i,a] of anchors.entries()){
  const ct=(x,y,z)=>radial(a,r+x*k,z*k,y*k);
  part('AC · Anchor chair '+(i+1),'anchor',0,a);
  beam(ct,-.02,.39,-.20,.20,-.05,.035,navy);
  beam(ct,-.015,.335,-.17,.17,.36,.415,steel);
  for(const side of [-.13,.13]){
   const y=side*k;
   quad(ct(0,side,.04),ct(.31,side,.04),ct(.29,side,.37),ct(0,side,.54),cobalt,polar(a+90*Math.sign(y),1,0));
  }
  rod(ct(.22,0,.05),ct(.22,0,.51),.041*k,bronze,6);
  bar(ct(.22,0,.415),ct(.22,0,.49),.073*k,yellow,6);
 }


 if(manway){
  // Small open grating in front of the shell entry. Respect nearby tagged openings.
  const p=(x,y,z)=>radial(+manway.angle,r+x*k,z*k,y*k);
  part('MS · Manway service deck','platform',0,+manway.angle);
  for(const f of [-1,1]){
   for(const u of [.60,2.05]){
    const z=u<.65?-.05:-.268;
    beam(p,u-.10,u+.10,f-.10,f+.10,z,z+.06,navy);
    rod(p(u,f,z),p(u,f,.3),.066*k,green);
   }
   beam(p,.12,2.20,1.02*f-.05,1.02*f+.05,.165,.27,green);
  }
  for(let i=0;i<23;i++){
   const x=.13+i*.09;
   beam(p,x,x+.075,-1.10,1.10,.263,.30,i%2?pale:steel)
  }
  for(let i=0;i<3;i++){
   const y=1.1+i/3,z=.30-.142*(i+1);
   beam(p,.85,2.00,y,y+.31,z-.07,z,pale);
   beam(p,.85,2.00,y+.28,y+.31,z-.07,z+.01,yellow)
  }
  for(const x of [.85,2.00]){
   rod(p(x,1.1,.21),p(x,2.1,-.22),.065*k,green);
   rod(p(x,2.1,-.26),p(x,2.1,.90),.039*k,yellow);
  }
  for(const [x,y] of [[.16,-1.08],[1.22,-1.08],[2.14,-1.08],[2.14,0],[2.14,1.08],[.85,1.08],[.16,1.08]])rod(p(x,y,.21),p(x,y,1.40),.035*k,yellow);
  for(const z of [.85,1.40]){
   rod(p(.16,-1.08,z),p(2.14,-1.08,z),.041*k,yellow);
   rod(p(2.14,-1.08,z),p(2.14,1.08,z),.041*k,yellow);
   rod(p(.16,1.08,z),p(.85,1.08,z),.041*k,yellow);
   rod(p(.85,1.08,z),p(.85,2.10,z-.50),.041*k,yellow);
   rod(p(2.14,1.08,z),p(2.00,2.10,z-.50),.041*k,yellow)
  }
 }
 if(instrument){
  const p=(x,y,z)=>radial(107,r+x*k,z*k,y*k);
  part('FT · Local instrument station','pipe',0,107);
  beam(p,1.42,1.76,-.24,.24,-.268,-.177,navy);
  rod(p(1.59,0,-.20),p(1.59,0,.98),.077*k,steel,6);
  beam(p,1.43,1.75,-.35,.35,.92,1.70,navy);
  beam(p,1.75,1.79,-.31,.31,.96,1.66,pale);
  beam(p,1.79,1.80,-.21,.21,1.28,1.54,dark);
  beam(p,1.80,1.81,-.18,.18,1.31,1.51,blue);
  for(const [y,color] of [[-.17,green],[0,amber],[.17,red]])bar(p(1.79,y,1.11),p(1.83,y,1.11),.058*k,color,8);
  beam(p,1.4,1.94,-.41,.41,1.70,1.76,yellow);
  for(let i=0;i<2;i++){
   const y=(i===0?-.15:.15),w=.52+i*.095;
   rod(p(1.59,y,.92),p(1.59,y,w),.033*k,dark);
   rod(p(1.59,y,w),p(.075,y,w),.033*k,dark);
   bar(p(-.01,y,w),p(.13,y,w),.083*k,cobalt,8);
  }
 }
 for(const port of pipes){
  const a=+port.angle,z=+port.z,q=+port.od/2000;
  const at=(x,el,t=0)=>radial(a,r+x,el,t);
  const color=port===inlet?blue:cobalt,accent=port===inlet?navy:green;
  const zMain=.5*k,flange=q+.085*k;
  const tag=String(port.tag||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,18);
  part((port===inlet?'PI · Inlet line ':'PO · Outlet line ')+tag+' / service study','pipe',0,a);
  // Tangent, circular elbows and an intermediate straight spool. A shallow
  // offset uses the same two arc centres with a reduced included angle.
  const offset=Math.abs(z-zMain),side=z>=zMain?-1:1;
  const bend=Math.max(.34*k,q*1.28);
  const theta=Math.acos(Math.max(0,1-offset/(2*bend)));
  const verticalDrop=Math.max(0,offset-2*bend),N=6,start=.70*k;
  let x=start;
  const tube=(x0,z0,x1,z1)=>{if(Math.hypot(x1-x0,z1-z0)>.0001)rod(at(x0,z0),at(x1,z1),q,color,12)};
  tube(.45,z,start,z);
  bar(at(.457,z),at(.525,z),q+.085*k,color,16);
  if(start<.525)tube(start,z,.525,z);
  
  let prevR=null;
  const sweep=(X,Z,pitch)=>{
   const ring=[];
   for(let j=0;j<14;j++){
    const t=j*Math.PI/7,R=q*cos(t);
    ring.push(at(X-side*R*sin(pitch),Z+R*cos(pitch),q*sin(t)));
   }
   if(prevR){
    for(let j=0;j<14;j++){
     const jj=(j+1)%14;
     quad(prevR[j],prevR[jj],ring[jj],ring[j],color);
    }
   }
   prevR=ring;
  };
  if(offset>.0001){
   for(let i=0;i<=N;i++){
    const t=theta*i/N;
    sweep(start+bend*sin(t),z+side*bend*(1-cos(t)),t)
   }
   x+=bend*sin(theta);
   const zb=z+side*(bend*(1-cos(theta))+verticalDrop);
   if(verticalDrop>0)sweep(x,zb,theta);
   for(let i=1;i<=N;i++){
    const t=theta*(1-i/N);
    sweep(x+bend*(sin(theta)-sin(t)),zb+side*bend*(cos(t)-cos(theta)),t)
   }
   x+=bend*sin(theta);
  }
  const mid=2.55*k,end=3.9*k;
  tube(x,zMain,end,zMain);
  // Split flanges, cast housing, packing gland, screw spindle and hand wheel.
  for(const position of [mid-.34*k,mid+.34*k,end-.12*k]){
   for(const e of [-1,1])bar(at(position+.008*k*e,zMain),at(position+.066*k*e,zMain),flange,e<0?accent:color,14);
   rod(at(position-.009*k,zMain),at(position+.009*k,zMain),flange-.02*k,black,14);
   if(q>.05*k)for(let i=0;i<6;i++){
    const t=i*Math.PI/3,dv=(q+.047*k)*cos(t),dy=(q+.047*k)*sin(t);
    bar(at(position-.084*k,zMain+dv,dy),at(position+.084*k,zMain+dv,dy),.017*k,pale,4)
   }
  }
  bar(at(end-.05*k,zMain),at(end,zMain),q*.94,black,14);
  for(const side of [-1,1])bar(at(mid+side*.24*k,zMain),at(mid,zMain),q+.009*k,accent,16,q+.106*k);
  bar(at(mid,zMain),at(mid,zMain+q+.19*k),.12*k,accent,10);
  bar(at(mid,zMain+q+.15*k),at(mid,zMain+q+.22*k),.158*k,color,10);
  rod(at(mid,zMain+q+.22*k),at(mid,zMain+q+.48*k),.038*k,bronze,6);
  const hub=at(mid,zMain+q+.46*k);
  for(let i=0;i<12;i++){
   const t=i*30;
   rod(shift(hub,t,.25*k,0),shift(hub,t+30,.25*k,0),.029*k,red,5);
   if(i%3===0)rod(hub,shift(hub,t,.25*k,0),.022*k,red)
  }
  for(const x of [1.8*k,3.45*k]){
   const stand=(dx,dy,el)=>at(x+dx*k,el,dy*k);
   beam(stand,-.16,.16,-.27,.27,ground,ground+.1*k,steel);
   for(const y of [-.17,.17])rod(stand(0,y,ground+.10*k),stand(0,y,zMain-q-.035*k),.055*k,navy);
   beam(stand,-.09,.09,-.25,.25,zMain-q-.07*k,zMain-q,dark);
   for(let j=0;j<10;j++){
    const p=j*Math.PI/10,n=(j+1)*Math.PI/10;
    rod(at(x,zMain+q*sin(p),q*cos(p)),at(x,zMain+q*sin(n),q*cos(n)),.022*k,steel);
   }
  }
  part('IP · '+tag+' inboard tail study','internal',0,a);
  const reach=Math.min(1.7*k,r*.35);
  rod(at(0,z),at(-reach,z),q,color,12);
  bar(at(-reach,z),at(-reach+.073*k,z),flange,accent,14);
  bar(at(-reach-.003*k,z),at(-reach-.001*k,z),q*.93,black,12);
  for(const off of [-.1,.1])rod(at(-reach+.11*k,z-q,off*k),at(-reach+.11*k,.01*k,off*k),.043*k,navy)
 }
 return pipes;
};
