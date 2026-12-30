/* Tank Engineer Pro · Revision 066
 * Local triangle renderer and OBJ exchange. Coordinates are metres ENU,
 * azimuth clockwise from +Y. Presentation surfaces and indicative secondary
 * steelwork only. Neither thickness nor a design basis is inferred here. */
(function Model61Factory(root) {
'use strict';
const PI=Math.PI, rad=PI/180, sin=Math.sin, cos=Math.cos;
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d)=>Number.isFinite(+v)?+v:d;
const polar=(a,r,z)=>[r*sin(a*rad),r*cos(a*rad),z];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-a[1]*b[0]];
function unit(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const zAxis=[0,0,1], xAxis=[1,0,0];
const hue=(c,f)=>c.map(v=>limit(Math.round(f*v),0,255));
const steel=[166,198,214], seam=[64,91,109], white=[217,227,231], dark=[49,69,82],
      gold=[255,199,25], rust=[174,59,32], red=[224,64,39], under=[60,90,103], cyan=[50,172,186];
const two=i=>String(i).padStart(2,'0');

function normalize(spec){
  const r=limit(num(spec.D,20)/2,.01,100), h=limit(num(spec.H,12),.01,100);
  const n=limit(Math.round(num(spec.count,1)),1,60), p=limit(Math.round(num(spec.plates,1)),1,200);
  const closed=spec.roof==='cone'||spec.roof==='flat', rise=spec.roof==='cone'?limit(num(spec.rise,0),0,100):0;
  const access=spec.access===true, nozzles=Array.isArray(spec.nozzles)?spec.nozzles.slice(0,250):[];
  return {r,h,n,p,closed,rise,access,nozzles};
}

function assemble(spec){
  const {r,h,n,p,closed,rise,access,nozzles}=normalize(spec);
  const detailed=spec.illustrative===true||(spec.illustrative===undefined&&access);
  const parts=[];
  // Group vertices by component. Rigid offsets are only applied in the viewer.
  let group;
  function part(name,layer,shift,sector=null){
    group={name,layer,shift,sector,v:[],f:[],colors:[]};
    parts.push(group);
  }
  function face(indices,c,normal){
    const {v}=group, i=indices[0], j=indices[1], k=indices[2];
    if(!normal){
      const point=t=>[v[3*t],v[3*t+1],v[3*t+2]];
      normal=unit(cross(sub(point(j),point(i)),sub(point(k),point(i))));
    }
    // Two-sided soft studio key plus upper skylight. OBJ keeps material tone.
    const dot=-.72*normal[0]-.43*normal[1]+.54*normal[2];
    const gain=.76+.33*Math.max(0,dot)+.155*normal[2];
    const clr=spec.fe&&group.layer==='shell'?c:hue(c,gain);
    for(let t=2;t<indices.length;t++){
      group.f.push(i,indices[t-1],indices[t]);
      group.colors.push(clr);
    }
  }
  function vertex(pt){return group.v.push(...pt)/3-1}
  function quad(a,b,c,d,col,norm){face([a,b,c,d].map(vertex),col,norm)}
  function bar(a,b,radius,col,sides=6,r2=radius,caps=true){
    const axis=unit(sub(b,a)), u=unit(cross(axis,Math.abs(axis[2])>.9?xAxis:zAxis)), v=cross(axis,u);
    const first=[],last=[];
    for(let i=0;i<sides;i++){
      const ang=2*PI*i/sides,vec=add(add([0,0,0],u,cos(ang)),v,sin(ang));
      first.push(vertex(add(a,vec,radius)));
      last.push(vertex(add(b,vec,r2)));
    }
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      face([first[i],first[j],last[j],last[i]],col);
    }
    if(caps){face(last,col);face(first.reverse(),col)}
  }
  function ring(a,b,R,Z,size,color,segments=12,endZ=Z,ns=5){
    let prev=polar(a,R,Z);
    for(let i=1;i<=segments;i++){
      const next=polar(a+(b-a)*i/segments,R,Z+(endZ-Z)*i/segments);
      bar(prev,next,size,color,ns,size,false);
      prev=next;
    }
  }
  // Outward-facing cylinder panels double as the rolled plate surfaces.
  function wall(a,b,R,z0,z1,c){
    const normal=polar((a+b)/2,1,0);
    quad(polar(a,R,z0),polar(a,R,z1),polar(b,R,z1),polar(b,R,z0),c,normal);
  }
  function deck(a,b,r0,r1,z0,z1,c){
    quad(polar(a,r0,z0),polar(b,r0,z0),polar(b,r1,z1),polar(a,r1,z1),c);
  }
  function slab(a,b,r0,r1,Z,depth,c){
    deck(a,b,r0,r1,Z,Z,c);
    wall(a,b,r1,Z-depth,Z,c);
    wall(b,a,r0,Z-depth,Z,c);
    for(const [th,R0,R1] of [[a,r1,r0],[b,r0,r1]]){
      quad(polar(th,R0,Z),polar(th,R1,Z),polar(th,R1,Z-depth),polar(th,R0,Z-depth),c);
    }
  }
  const k=Math.min(1,r/3,h/3), edge=Math.max(.012*k,Math.min(.038,r*.002)), dz=h/n;
  const expand=Math.min(Math.max(r*.05,h*.06),h*.4/n);
  const lift=h*.09+n*expand;
  const top=lift+Math.min(r*.18,h*.23);
  const fwidth=num(spec.floorWidth,0),length=num(spec.floorLength,0);
  const ann=limit(num(spec.annular,0),0,r*.9999), inner=r-ann;
  const chord=y=>Math.sqrt(Math.max(0,inner*inner-y*y));
  function floorCells(){
    if(!(fwidth>0&&length>0)||inner/fwidth>150||inner/length>150||inner*inner/(fwidth*length)>2200)return [];
    // Share exact piece marks with sheet BT-301 whenever loaded by the app.
    if(root.Sheets61&&root.Sheets61.floor)return root.Sheets61.floor(spec);
    const pieces=[];
    for(let j=Math.ceil(inner/fwidth);j>=-Math.ceil(inner/fwidth);j--){
      const y0=Math.max(-inner,(j-.5)*fwidth), y1=Math.min(inner,(j+.5)*fwidth);
      if(y1-y0<=1e-9)continue;
      const edge=chord(Math.max(0,y0,-y1)),shift=Math.abs(j)%2*.5;
      for(let i=Math.floor(-edge/length-shift);(i+shift)*length<edge-1e-9;i++){
        const a=Math.max((i+shift)*length,-edge),b=Math.min(edge,(i+1+shift)*length);
        const y=chord(Math.max(0,a,-b)),ya=Math.max(y0,-y),yb=Math.min(y1,y);
        if(yb-ya>1e-9&&b-a>1e-9)pieces.push({tag:'B'+String(pieces.length+1).padStart(3,'0'),band:j,x1:a,x2:b,y1:ya,y2:yb});
      }
    }
    return pieces;
  }
  const pieces=floorCells();
  part('B · Bottom plate field','bottom',0);
  bar([0,0,-.05*k],[0,0,0],inner,steel,128);
  let row=0;
  for(const {tag,band,x1:a,x2:b,y1:ya,y2:yb} of pieces){
    part(tag+' · Floor plate','bottom',0);
    const segments=Math.max(2,Math.ceil((yb-ya)*60/inner)), color=hue(steel,.74+.035*(row++%3));
    for(let i=0;i<segments;i++){
      const A=ya+(yb-ya)*i/segments, B=ya+(yb-ya)*(i+1)/segments;
      const w1=chord(A),w2=chord(B),z=.002*k;
      quad([Math.max(-w1,a),A,z],[Math.min(w1,b),A,z],[Math.min(w2,b),B,z],[Math.max(-w2,a),B,z],color,zAxis);
    }
    const yx=chord(a);
    if(Math.min(yb,yx)>Math.max(ya,-yx)+1e-7)bar([a,Math.max(ya,-yx),.004*k],[a,Math.min(yb,yx),.004*k],edge*.61,seam,4);
    const y0=(band-.5)*fwidth,w=chord(y0);
    if(Math.min(w,b)>Math.max(-w,a)+1e-7)bar([Math.max(-w,a),y0,.004*k],[Math.min(w,b),y0,.004*k],edge*.61,seam,4);
  }
  if(ann>0)for(let i=0;i<16;i++){
    part('A'+two(i+1)+' · Annular plate','bottom',0);
    const a=i*22.5;
    for(let j=0;j<8;j++){
      const t=a+j*22.5/8;
      deck(t,t+22.5/8,inner,r+.065*k,0,0,hue(steel,.76+.04*(i%2)));
      wall(t,t+22.5/8,r+.065*k,-.05*k,0,dark);
    }
    bar(polar(a,inner,0),polar(a,r,0),edge*.75,seam,4);
  }
  if(spec.floating){
    const q=spec.floating;
    for(let j=0;j<16;j++){
      const a=j*22.5;
      part('Floating deck sector '+two(j+1),'roof',top,a+11.25);
      for(let b=a;b<a+22.5;b+=2.25){
        deck(b,b+2.25,.001,q.diameter/2,q.top,q.top,j%2?steel:white);
        deck(b,b+2.25,.001,q.diameter/2,q.bottom,q.bottom,under);
        wall(b,b+2.25,q.diameter/2,q.bottom,q.top,[215,120,32]);
      }
      bar(polar(a,.01,q.top),polar(a,q.diameter/2,q.top),edge,seam)
    }
  }
  if(spec.fe?.mesh){
    const q=spec.fe;
    for(let i=0;i<q.m;i++)for(let j=0;j<q.n;j++){
      const val=q.vals[i*q.n+j],a=90-(j+1)*360/q.n,b=90-j*360/q.n;
      const v=q.max===q.min?2:4*(val-q.min)/(q.max-q.min);
      const rgb=[Math.min(1,Math.max(0,v-2)),Math.min(1,v,4-v),Math.min(1,Math.max(0,2-v))].map(t=>Math.round(t*255));
      part('Cell '+(i*q.n+j+1)+' · '+q.label+' '+val.toPrecision(5),'shell',0,(a+b)/2);
      wall(a,b,r,q.z[i],q.z[i+1],rgb)
    }
  }else if(spec.fe){
    const f=spec.fe;
    for(let i=0;i<f.n;i++){
      const q=f.points[i],v=4*Math.min(1,Math.abs(q.mpa)/f.peak);
      const rgb=[Math.min(1,Math.max(0,v-2)),Math.min(1,v,4-v),Math.min(1,Math.max(0,2-v))].map(t=>Math.round(t*255));
      part('Z '+q.z.toFixed(3)+' m / '+q.mpa.toFixed(3)+' MPa','shell',0);
      for(let a=0;a<360;a+=5)wall(a,a+5,r,q.z,f.points[i+1].z,rgb);
    }
  }else
  // Plates have their own mesh, ID and staggered seam position.
  for(let course=0;course<n;course++){
    const z=course*dz, shift=h*.09+course*expand;
    const span=360/p, slices=Math.max(2,Math.ceil(240/p)), weld=Math.min(edge*1.35,dz*.035);
    for(let i=0;i<p;i++){
      const a=(i+.5*(course%2))*span,b=a+span;
      part(p===1?(n===1?'Shell envelope':'Course '+two(course+1)):'C'+two(course+1)+'-P'+two(i+1)+' · Shell plate','shell',shift,(a+b)/2);
      const finish=.98+.012*((i*11+course*13)%4);
      for(let j=0;j<slices;j++){
        const A=a+j*span/slices, B=A+span/slices, mid=(A+B)*rad*.5;
        const specular=.13*Math.pow(Math.max(0,cos(mid-3.09)),36)+.1*Math.pow(Math.max(0,cos(mid-1.08)),20);
        const clr=hue(steel,finish+specular-.095*cos(3*mid)-.045*cos(mid*5)+.104*Math.pow(Math.max(0,cos(mid-2.18)),44));
        wall(A,B,r,z+weld,z+dz-weld,clr);
        wall(A,B,r,z,z+weld,seam);
        wall(A,B,r,z+dz-weld,z+dz,white);
      }
      if(p!==1)bar(polar(a,r,z+weld),polar(a,r,z+dz-weld),weld*.6,seam,5);
    }
  }
  if(detailed&&(closed||access))for(let i=0;i<16;i++){
    const a=i*22.5;
    part('E'+two(i+1)+' · Eaves ring','shell',lift-expand,a+11.25);
    for(let j=0;j<8;j++){
      const t=a+j*22.5/8;
      wall(t,t+22.5/8,r+.015*k,h-.14*k,h,under);
      deck(t,t+22.5/8,r-.04*k,r+.12*k,h,h,white);
    }
  }
  if(closed&&!detailed){
    part('Roof envelope','roof',top,0);
    const crown=vertex([0,0,h+rise]);
    for(let i=0;i<192;i++){
      const a=i*360/192,b=(i+1)*360/192;
      face([crown,vertex(polar(b,r,h)),vertex(polar(a,r,h))],steel);
    }
  }
  if(closed&&detailed){
    const ht=R=>h+rise*(1-R/r),rr=Math.min(.47*k,r*.12),edgeR=r+.07*k;
    for(let s=0;s<16;s++){
      const a=s*22.5;
      part('RF'+two(s+1)+' · Radial framing','frame',lift+expand,a);
      bar(polar(a,rr,ht(rr)-.13*k),polar(a,r,h-.13*k),.115*k,under,4);
      bar(polar(a,rr,ht(rr)-.245*k),polar(a,r,h-.245*k),.055*k,gold,4);
      for(const ratio of [.34,.68]){
        const R=r*ratio;
        bar(polar(a,R,ht(R)-.13*k),polar(a+22.5,R,ht(R)-.13*k),.055*k,seam,4);
      }
      part('R'+two(s+1)+' · Roof plate sector','roof',top,a+11.25);
      for(let j=0;j<10;j++){
        const t=a+j*2.25, c=hue(steel,.97+.028*(s%2)+.05*cos((s+.5)*rad*22.5));
        deck(t,t+2.25,rr,edgeR,ht(rr),ht(edgeR),c);
        wall(t,t+2.25,edgeR,ht(edgeR)-.09*k,ht(edgeR),rust);
      }
      bar(polar(a,rr,ht(rr)),polar(a,edgeR,ht(edgeR)),edge*.9,seam,5);
    }
    part('V · Crown and indicative vent','roof',top);
    const crown=h+rise, origin=[0,0,crown];
    bar([0,0,ht(rr)-.34*k],origin,rr,under,48);
    bar(origin,[0,0,crown+.06*k],rr*1.07,rust,48);
    bar(origin,[0,0,crown+.61*k],.325*k,steel,32);
    bar([0,0,crown+.59*k],[0,0,crown+.77*k],.48*k,under,32,.125*k);
  }
  if(access&&spec.accessType!=='tower'){
    // Curved presentation stair with outer and inner stringers, treads and landing.
    const innerR=r+.16*k,outerR=innerR+1*k;
    const steps=limit(Math.round(h/(.18*k)),8,220);
    const base=130,end=30, pitch=(base-end)/steps;
    const point=(t,R,offset)=>polar(base-(base-end)*t,R,t*h+offset*k);
    part('ST · Curved access stair','access',0);
    for(let i=0;i<steps;i++){
      const angle=base-pitch*i,Z=(i+1)*h/steps;
      slab(angle-pitch*.95,angle,innerR,outerR,Z,.051*k,hue(white,.86+.1*(i%2)));
      bar(polar(angle,innerR,Z),polar(angle,outerR,Z),.023*k,gold,4);
      if(i%9===0){
        const seat=Math.max(.07*k,Z-.12*k);
        bar(polar(angle-pitch,r,seat),polar(angle-pitch,outerR,seat),.065*k,under,4);
        if(i>0&&seat>.80*k)bar(polar(angle-pitch,r,seat-.65*k),polar(angle-pitch,outerR-.08*k,seat),.051*k,seam,4);
      }
    }
    for(const R of [innerR,outerR]){
      for(const offset of [-.08,.58,1.1]){
        ring(base,end,R,Math.max(.060,offset)*k,(offset<0?.054:.037)*k,offset<0?under:gold,Math.max(30,steps>>1),h+offset*k,5);
      }
      const intervals=limit(Math.ceil(1.745*outerR/(1.3*k)),6,80);
      for(let j=0;j<=intervals;j++){
        const t=j/intervals;
        bar(point(t,R,0),point(t,R,1.1),.035*k,gold,5);
      }
    }
    part('LP · Upper landing','access',0);
    for(let i=0;i<10;i++)slab(20+i,21+i,r-.025*k,outerR,h,.12*k,steel);
    for(const offset of [.56,1.1]){
      ring(20,30,outerR,h+offset*k,.038*k,gold,7);
      bar(polar(20,r,h+offset*k),polar(20,outerR,h+offset*k),.038*k,gold);
    }
    for(const a of [20,25,30])bar(polar(a,outerR,h),polar(a,outerR,h+1.1*k),.039*k,gold);
    if(closed){
      const R=r-.08*k, N=limit(Math.ceil(2*PI*r/1.55),18,128), Z=h+.035*k;
      part('GR · Perimeter guardrail','rail',top);
      for(const offset of [.07,.56,1.1]){
        ring(30,380,R,Z+offset*k,(offset<.1?.066:.036)*k,offset<.1?rust:gold,Math.max(N*2,96));
      }
      for(let i=0;i<=N;i++){
        const a=30+i*350/N;
        bar(polar(a,R,h-.04*k),polar(a,R,Z+1.1*k),.037*k,gold,5);
        bar(polar(a,R,h),polar(a,R,Z+.19*k),.067*k,under,6);
      }
    }
  }
  nozzles.forEach((noz,index)=>{
    const a=num(noz.angle,0),z=num(noz.z,0),q=num(noz.od,0)/2000;
    if(!(q>0&&q<r&&z>=0&&z<=h))return;
    const name=String(noz.tag||'N'+(index+1)).slice(0,48);
    const shift=h*.09+Math.min(n-1,Math.floor(z/dz))*expand;
    part(name+' · '+(name.toUpperCase().startsWith('MH')?'Manway':'Nozzle')+' / OD '+noz.od+' mm','nozzle',shift,a);
    const p0=polar(a,r,z), tangent=polar(a+90,1,0), axis=polar(a,1,0);
    const pt=(dist,v=0,w=0)=>add(add(add(p0,axis,dist),tangent,v),zAxis,w);
    const extension=.45, bolts=q>=.2?16:8;
    if(!detailed){
      bar(pt(0),pt(extension),q,steel,32,q,false);
      return;
    }
    bar(pt(-Math.min(r*.15,.1)),pt(.035),q+.16,under,36);
    bar(pt(.02),pt(extension),q,steel,32);
    bar(pt(extension-.04),pt(extension),q+.10,red,32);
    bar(pt(extension),pt(extension+.005),q*.95,dark,32);
    if(/^MH/i.test(name))bar(pt(extension+.005),pt(extension+.028),q+.03,steel,32);
    for(let i=0;i<bolts;i++){
      const angle=2*PI*i/bolts,v=(q+.0525)*sin(angle),w=(q+.0525)*cos(angle);
      bar(pt(extension-.05,v,w),pt(extension+.026,v,w),.016,white,6);
    }
  });
  // External works are presentation surfaces, never included in steel or concrete totals.
  const tower=access&&spec.accessType==='tower',site=detailed&&spec.siteView===true;
  const pipes=detailed&&root.Site65?root.Site65({spec,part,bar,ring,wall,slab,deck,quad,polar,r,h,k,rise,top,access,closed,lift,expand,edge,nozzles})||[]:[];
  const radius=r+6*k;
  if(site){
    const ground=-.30*k,plinth=r+.65*k,paving=r+2.4*k;
    function disc(name,layer,rad,z,base,surface,side){
      part(name,layer,0);
      for(let i=0;i<180;i++){
        deck(2*i,2*i+2,0,rad,z,z,surface);
        wall(2*i,2*i+2,rad,base,z,side);
      }
    }
    disc('G · Landscaped site','grass',radius,ground,ground-.09*k,[112,151,57],[89,123,37]);
    disc('SO · Ground section','soil',radius,ground-.091*k,ground-.78*k,[138,98,65],[161,110,76]);
    disc('CO · Concrete apron','paving',paving,ground+.032*k,ground-.06*k,[199,204,204],[133,146,153]);
    disc('PL · Concrete plinth','base',plinth,-.05*k,ground,[186,188,188],[164,171,177]);
    // Edges, expansion joints and concentric paver courses use the actual radii.
    part('CJ · Apron joints','joint',0);
    const N=limit(Math.ceil(2*PI*paving/(.74*k)),48,220);
    for(let i=0;i<144;i++){
      const a=i*2.5,b=a+2.5;
      for(let j=1;j<=3;j++){
        const z=ground+.036*k,d=plinth+(paving-plinth)*j/3;
        deck(a,b,d-.019*k,d,z,z,[115,123,128])
      }
    }
    for(let i=0;i<N;i++){
      const a=i*360/N,half=.48*k/paving;
      deck(a-half,a+half,plinth,paving,ground+.037*k,ground+.037*k,[110,123,127]);
      if(i%4===0)deck(a-half,a+half,r,plinth,-.048*k,-.048*k,[132,144,152])
    }
    function pad(angle,start,end,half,topZ,name){
      part(name,'base',0);
      const p=(d,sign,z)=>add(polar(angle,r+d*k,z*k),polar(angle+90,half*sign*k,0));
      const pts=z=>[p(start,-1,z),p(end,-1,z),p(end,1,z),p(start,1,z)];
      const v=pts(topZ),u=pts(-.34);
      quad(...v,[196,200,201],zAxis);
      for(let i=0;i<4;i++){let j=(i+1)%4;quad(u[i],u[j],v[j],v[i],[167,174,177])}
    }
    if(tower)pad(28,1.6,4.8,1.6,-.04,'STB · Access tower pad');
    for(const n of pipes)pad(+n.angle,.64,4.6,.65,-.252,'PB · Pipe service pad '+n.tag);
  }
  return {parts,r,h,n,p,access,closed,detailed,rise,top,k,site,tower,radius,study:processStudy(spec,{r,h})};

}

// A separate surface conveys level, never a CFD result. Absent from CAD exports.
function waterPart(r,z,phase){
  const item={name:'Liquid • illustrative surface',layer:'water',shift:0,sector:null,v:[0,0,z],f:[],colors:[]};
  const R=r*.985;
  for(let i=0;i<96;i++){
    const a=i*360/96, b=a+360/96;
    const n=item.v.length/3;
    item.v.push(...polar(a,R,z),...polar(b,R,z),...polar(a,R,0),...polar(b,R,0));
    item.f.push(0,n+1,n,n,n+1,n+2,n+2,n+1,n+3);
    const key=.82+.15*cos(a*rad-2.3)+.035*sin(phase*8+a*3*rad);
    item.colors.push(hue(cyan,1.12+.02*sin(2*phase+a*rad)),hue(cyan,key),hue(cyan,key));
  }
  return item;
}
// Pick label anchors from visible fragments, never through the far side of
// the tank. A label is attached to a representative part in each visible family.
function drawLabels(ctx,parts,ids,w,h,narrow){
  const scale=Math.min(w/(narrow?490:800),h/470), columns=[[],[]], anchors=new Map();
  const names=parts.map(({name,layer})=>{
    const prefix=name.split(' · ')[0], special={'MS':'Deck','FT':'Gauge','ST':'Stair','LP':'Bridge','GR':'Guardrail','FR':'Fire ring','RP':'Riser','MH-R':'Hatch','SV':'Vent','LI':'Level gauge','AC':'Anchors','SC':'Column','PI':'Inlet','PO':'Outlet','IP':'Dip pipe','PL':'Plinth','CO':'Paving','G':'Grass','PB':'Pipe pad','STB':'Stair pad'};
    if(special[prefix])return [['ST','LP','PI','PO','FR','SV','SC','PL'].includes(prefix)?0:2,special[prefix]];
    if(layer==='nozzle')return [0,name.split(' · ')[0].slice(0,11)];
    if(layer==='water')return [0,'Liquid'];
    if(layer==='rail')return [1,'Guardrail'];
    if(layer==='access'||layer==='tower')return [1,name.startsWith('ST')?'Stair':'Landing'];
    if(layer==='frame')return [2,'Rafter'];
    if(layer==='bottom')return [2,name.startsWith('A')?'Annulus':'Bottom'];
    if(layer==='roof')return [name.startsWith('V')?2:0,name.startsWith('V')?'Vent':'Roof'];
    if(layer==='shell'&&!name.startsWith('E'))return [1,name.includes(' · ')?name.split(' · ')[0]:name];
    return null;
  });
  const bounds=parts.map(()=>({x:0,y:0,n:0}));
  const hop=Math.max(1,Math.round(scale));
  for(let y=0;y<h;y+=hop)for(let x=0;x<w;x+=hop){
    const i=ids[y*w+x]-1;
    if(i<0||!names[i])continue;
    const b=bounds[i];b.x+=x;b.y+=y;b.n++;
  }
  for(let i=0;i<parts.length;i++){
    const b=bounds[i];if(!b.n||!names[i])continue;
    const [priority,name]=names[i];
    const key=parts[i].layer==='shell'?'Shell plate':name;
    if((name==='Rafter'||name==='Annulus'||name==='Bottom')&&b.n<100)continue;
    if(anchors.has(key)&&anchors.get(key).n>=b.n)continue;
    const cx=Math.round(b.x/b.n),cy=Math.round(b.y/b.n);
    let hit=null;
    // Concentric search handles crescent-shaped railings and hidden centres.
    for(let d=0;d<Math.max(w,h)&&!hit;d+=hop){
      const left=Math.max(0,cx-d),right=Math.min(w-1,cx+d),top=Math.max(0,cy-d),bottom=Math.min(h-1,cy+d);
      for(let x=left;x<=right&&!hit;x+=hop){
        if(ids[top*w+x]===i+1)hit=[x,top];
        else if(ids[bottom*w+x]===i+1)hit=[x,bottom];
      }
      for(let y=top;y<=bottom&&!hit;y+=hop){
        if(ids[y*w+left]===i+1)hit=[left,y];
        else if(ids[y*w+right]===i+1)hit=[right,y];
      }
    }
    if(hit)anchors.set(key,{label:name,priority,n:b.n,x:hit[0]/scale,y:hit[1]/scale});
  }
  const W=w/scale,H=h/scale;
  for(const point of anchors.values())columns[point.x<W*.5?0:1].push(point);
  ctx.save();ctx.scale(scale,scale);
  ctx.font='600 13px Arial, sans-serif';ctx.lineWidth=1.15;
  columns.forEach((items,side)=>{
    const visible=items.sort((a,b)=>a.priority-b.priority||b.n-a.n).slice(0,narrow?5:8).sort((a,b)=>a.y-b.y);
    let last=44;
    for(let i=0;i<visible.length;i++){
      const p=visible[i],ty=limit(p.y,last+32,H-90-(visible.length-i-1)*32);
      last=ty;
      const width=narrow?76:94,x=side?W-width-14:14,edge=side?x:x+width;
      ctx.strokeStyle='#2a5d66';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(edge+(side?-12:12),ty);ctx.lineTo(edge,ty);ctx.stroke();
      ctx.fillStyle='#1a7669';ctx.beginPath();ctx.arc(p.x,p.y,3.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(x,ty-12,width,24);
      ctx.strokeStyle='#96b1bb';ctx.strokeRect(x,ty-12,width,24);
      ctx.fillStyle='#14474c';ctx.textAlign='center';ctx.fillText(p.label,x+width/2,ty+4,width-6);
    }
  });
  ctx.restore();
}

const defaults={labels:false,azimuth:123,elevation:27,zoom:1,cutaway:false,exploded:false,liquid:false,framing:false,phase:0,selected:null};
function scene(canvas,m,settings){
  const opt=Object.assign({},defaults,settings);
  const w=canvas.width,h=canvas.height,ctx=opt.depthOnly?null:canvas.getContext('2d',{willReadFrequently:true});
  const az=rad*opt.azimuth,el=rad*limit(opt.elevation,1,90),sa=sin(az),ca=cos(az),se=sin(el),ce=cos(el);
  const {r,k}=m;
  const fraction=opt.exploded?limit(opt.separation??1,0,1):0;
  const site=m.site&&opt.ground!==false&&!opt.map&&!opt.isolate;
  const heightPad=m.tower?1.24:1.1;
  const extent=opt.map?r:Math.max(opt.liquid?r*1.38+.5*k:0,r+(m.tower?4.7:m.detailed?4.15:m.access?1.22:.5)*k+(m.tower?3.6*k*fraction:0));
  const top=m.h+m.top*fraction*1.55;
  const maxY=opt.map?(opt.map.surface==='floor'?0:(m.h+(opt.map.surface==='shell'?0:m.rise)))*ce+r*se:Math.max((top+(m.closed?m.rise+1.2*k:0))*ce,(top+(m.access?heightPad*k:.04*k))*ce+(r+1.2*k)*se,(m.tower?(m.h+1.2*k)*ce+extent*se:0));
  const footprint=Math.max(site?m.radius:0,extent);
  const minY=(opt.map?.surface==='roof'?m.h*ce:0)-footprint*se-(site?1.08:.18)*k*ce;
  let scale=Math.min(w*(opt.labels&&!opt.liquid&&!opt.map ? .81:.92)/(footprint*2),h*(opt.map?.735:.872)/(maxY-minY))*opt.zoom;
  let ox=w*(.5+(opt.panX||0)),oy=h*((opt.map?.465:.50)+(opt.panY||0))+(maxY+minY)*.5*scale;
  if(opt.isolate&&m.parts[opt.isolate-1]){
    const {v}=m.parts[opt.isolate-1];let l=Infinity,u=Infinity,b=-Infinity,d=-Infinity;
    for(let i=0;i<v.length;i+=3){
      const x=v[i+1]*sa-v[i]*ca,y=(v[i]*sa+v[i+1]*ca)*se-v[i+2]*ce;
      l=Math.min(l,x);b=Math.max(b,x);u=Math.min(u,y);d=Math.max(d,y);
    }
    scale=Math.min(w*.73/Math.max(.01,b-l),h*.76/Math.max(.01,d-u))*opt.zoom;
    ox=w*(.5+(opt.panX||0))-(l+b)*scale*.5;oy=h*(.5+(opt.panY||0))-(u+d)*scale*.5;
  }
  const project=(x,y,z)=>[ox+(y*sa-x*ca)*scale,oy+((x*sa+y*ca)*se-z*ce)*scale];
  // Background grid and contact shadow in the ground plane.
  if(!opt.depthOnly){
  const bg=ctx.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#fafcfd');bg.addColorStop(1,'#dbe8ef');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const dx=Math.pow(10,Math.floor(Math.log10(r)))/2;
  ctx.strokeStyle='rgba(94,128,144,.10)';ctx.lineWidth=Math.max(1,w/1600);ctx.beginPath();
  if(!site&&!opt.isolate)for(let i=-30;i<=30;i++){
    ctx.moveTo(...project(dx*i,-30*dx,0));ctx.lineTo(...project(dx*i,30*dx,0));
    ctx.moveTo(...project(-30*dx,dx*i,0));ctx.lineTo(...project(30*dx,dx*i,0));
  }
  ctx.stroke();
  function shadow(x,y,radius,alpha){
    ctx.save();ctx.translate(...project(x,y,0));ctx.scale(1,Math.max(.045,se));
    const d=radius*scale,gradient=ctx.createRadialGradient(0,0,d*.55,0,0,d);
    gradient.addColorStop(0,'rgba(28,48,59,'+alpha+')');gradient.addColorStop(1,'rgba(28,48,59,0)');
    ctx.fillStyle=gradient;ctx.fillRect(-d,-d,2*d,2*d);ctx.restore();
  }
  if(!opt.isolate){const g=site?m.radius:r;shadow(g*.07,-g*.06,g*1.21,.20);shadow(... 31040 bytes omitted ...opt.panY=0;request()});
  button(tools,'Front',()=>{opt.elevation=1;opt.azimuth=180;opt.zoom=1;opt.panX=opt.panY=0;request()});
  button(tools,'Isometric',()=>{opt.elevation=35.264;opt.azimuth=135;opt.zoom=1;opt.panX=opt.panY=0;request()});
  function save(blob,extension){
    if(!blob)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download=String(spec.tag||'tank').replace(/[^A-Za-z0-9_-]/g,'_')+'-R051-'+(extension==='obj'?'assembly':'view')+'.'+extension;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  if(globalThis.Cloud65)button(tools,'Point cloud',()=>globalThis.Cloud65.open(spec),'View registered XYZ point cloud');
  const labels=button(tools,'Labels',()=>{opt.labels=!opt.labels;labels.setAttribute('aria-pressed',String(opt.labels));request()},'Toggle visible component labels');
  labels.setAttribute('aria-pressed','false');
  function expand(enabled){
    root.classList.toggle('m61-large',enabled);expandButton.textContent=enabled?'Close':'Expand';
    expandButton.setAttribute('aria-pressed',String(enabled));request();
  }
  const expandButton=button(tools,'Expand',()=>expand(!root.classList.contains('m61-large')),'Toggle expanded model view');
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('m61-large')){e.stopPropagation();expand(false)}});
  button(tools,'PNG',()=>{
    const exportCanvas=document.createElement('canvas');exportCanvas.width=2000;exportCanvas.height=1400;
    scene(exportCanvas,m,Object.assign({},opt,{fast:false,selected:null,narrow:false}));
    const c=exportCanvas.getContext('2d');c.fillStyle='#243c49';c.font='600 29px sans-serif';
    c.fillText('REV 066  /  '+badge.textContent.toUpperCase(),38,50);
    c.font='22px sans-serif';c.fillText('Indicative concept • Not for construction'+(opt.liquid?' • Illustrative liquid depth '+opt.level.toFixed(2)+' m':''),38,88);
    if(opt.map?.mode==='records'&&opt.map.source){
      c.fillStyle='#102e3b';c.fillText('Source  /  '+opt.map.source,38,122,1830);
    }
    exportCanvas.toBlob(blob=>save(blob,'png'),'image/png');
  },'Save current view as PNG');
  button(tools,'OBJ',()=>save(new Blob([obj(spec)],{type:'text/plain'}),'obj'),'Download assembled OBJ model in metres');
  const point=e=>({x:e.clientX,y:e.clientY});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let start=null;
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    pointers.set(e.pointerId,point(e));start=pointers.size===1?point(e):null;
    if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    const was=pointers.get(e.pointerId);if(!was)return;
    const before=touches(),pos=point(e);
    pointers.set(e.pointerId,pos);
    if(pointers.size===2){zoom(dist(...touches())/Math.max(1,dist(...before)));panBy((pos.x-was.x)/2,(pos.y-was.y)/2)}
    else if(pointers.size===1&&(!start||dist(start,pos)>4)){
      start=null;if(pan||e.shiftKey)panBy(pos.x-was.x,pos.y-was.y);else orbit((pos.x-was.x)*.42,(pos.y-was.y)*.31);
    }
  };
  canvas.onpointerup=e=>{
    const click=start&&pointers.has(e.pointerId)&&dist(start,point(e))<5;
    pointers.delete(e.pointerId);start=null;
    if(click&&last){
      const rect=canvas.getBoundingClientRect();
      const hit=last.pick((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);
      if(opt.map){picked.textContent=hit?.label||(opt.map.mode==='demo'?'Illustration only · No readings':'No reading selected · Select a coloured point.');return}
      if(opt.isolate)return;
      opt.selected=hit&&hit.index!==opt.selected?hit.index:null;
      refresh();picked.textContent=opt.selected!==null?hit.label+' · Select again to clear':'Drag to orbit · Pinch or scroll to zoom · Shift-drag to pan · Select a component';
    }
    request();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);start=null};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(limit(-e.deltaY*.0012,-.35,.35)))},{passive:false});
  canvas.onkeydown=e=>{
    const actions={ArrowLeft:()=>orbit(-10,0),ArrowRight:()=>orbit(10,0),ArrowUp:()=>orbit(0,8),ArrowDown:()=>orbit(0,-8),
      '+':()=>zoom(1.12),'=':()=>zoom(1.12),'-':()=>zoom(.88),Home:()=>view(null)};
    if(Object.hasOwnProperty.call(actions,e.key)){e.preventDefault();actions[e.key]()}
  };
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>request()):null;
  if(observer)observer.observe(root.querySelector('.m61-stage'));
  function cleanup(){
    dead=true;if(observer)observer.disconnect();if(raf)cancelAnimationFrame(raf);clearTimeout(settle);root.remove();delete container._m61cleanup;
  }
  container._m61cleanup=cleanup;refresh();request();
  return cleanup;
}
})(globalThis);
