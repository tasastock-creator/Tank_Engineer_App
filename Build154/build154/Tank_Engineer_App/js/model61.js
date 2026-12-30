/* Tank Engineer Pro · Revision 067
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
  if(!opt.isolate){const g=site?m.radius:r;shadow(g*.07,-g*.06,g*1.21,.20);shadow(0,-g*.085,g*1.02,.50)}
  }
  const image=opt.depthOnly?null:ctx.getImageData(0,0,w,h),pixels=opt.depthOnly?new Uint32Array(1):new Uint32Array(image.data.buffer);
  const depth=new Float32Array(w*h);depth.fill(-Infinity);
  const ids=new Uint16Array(w*h);
  // After clipping the vertical range, restrict each scanline to the triangle
  // edge intersections. Depth is affine in screen space under orthographic projection.
  function triangle(v,i,j,l,color,id){
    const x0=v[i],y0=v[i+1],z0=v[i+2],x1=v[j],y1=v[j+1],x2=v[l],y2=v[l+1];
    const u=x1-x0,t=y1-y0,p=x2-x0,q=y2-y0,area=u*q-t*p;
    if(Math.abs(area)<.000001)return;
    const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)));
    const up=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),down=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)));
    if(left>right||up>down)return;
    const za=v[j+2]-z0,zb=v[l+2]-z0,dx=(q*za-t*zb)/area,dy=(u*zb-p*za)/area;
    const x01=t?u/t:0,x02=q?p/q:0,x12=(y2!==y1)?(x2-x1)/(y2-y1):0;
    for(let y=up;y<=down;y++){
      let a=Infinity,b=-Infinity;
      if(t&&((y>=y0&&y<=y1)||(y>=y1&&y<=y0)))a=b=x0+(y-y0)*x01;
      if(q&&((y>=y0&&y<=y2)||(y>=y2&&y<=y0))){
        const x=x0+(y-y0)*x02;a=Math.min(a,x);b=Math.max(b,x);
      }
      if(y1!==y2&&((y>=y1&&y<=y2)||(y>=y2&&y<=y1))){
        const x=x1+(y-y1)*x12;a=Math.min(a,x);b=Math.max(b,x);
      }
      const lo=Math.max(left,Math.ceil(a-.00001)),hi=Math.min(right,Math.floor(b+.00001));
      let z=z0+dx*(lo-x0)+dy*(y-y0),index=y*w+lo;
      for(let x=lo;x<=hi;x++,index++,z+=dx){
        if(z>depth[index]){depth[index]=z;pixels[index]=color;ids[index]=id}
      }
    }
  }
  const parts=m.parts.slice();
  if(opt.liquid&&Number(opt.level)>0)parts.push(waterPart(r,Math.min(m.h,+opt.level),opt.phase));
  for(let i=0;i<parts.length;i++){
    const g=parts[i],{v,f,layer}=g;
    const ground=['grass','soil','base','joint','paving'].includes(layer);
    if(ground&&!site&&!opt.isolate||opt.isolate&&i!==opt.isolate-1||opt.map&&!opt.map.layers.includes(layer))continue;
    if(opt.cutaway){
      if(layer==='access')continue;
      if(!opt.liquid&&layer==='nozzle'&&Math.cos((g.sector-135)*rad)>.38268)continue;
    }
    if(opt.cutaway&&layer==='rail'&&!m.tower)continue;
    if(opt.framing&&(layer==='roof'||layer==='rail'))continue;
    const move=g.shift*fraction*1.55,pro=new Float32Array(v.length);
    const dir=layer==='tower'?28:layer==='access'?92:g.sector||0;
    const horiz=fraction*k*(layer==='tower'?3.6:layer==='access'?2.65:layer==='nozzle'?2.18:layer==='pipe'?0:0);
    const sx=horiz*sin(dir*rad),sy=horiz*cos(dir*rad);
    for(let t=0;t<v.length;t+=3){
      const x=v[t]+sx,y=v[t+1]+sy,z=v[t+2]+move,d=x*sa+y*ca;
      pro[t]=ox+(y*sa-x*ca)*scale;
      pro[t+1]=oy+(d*se-z*ce)*scale;
      pro[t+2]=d*ce+z*se;
    }
    for(let t=0;t<f.length;t+=3){
      if(opt.cutaway&&(layer==='shell'||layer==='rail'||(layer==='roof'&&g.sector!==null))){
        const a=f[t]*3,b=f[t+1]*3,cc=f[t+2]*3;
        const x=v[a]+v[b]+v[cc],y=v[a+1]+v[b+1]+v[cc+1];
        if((x-y)*.70710678>.38268343*Math.sqrt(x*x+y*y))continue;
      }
      let c=g.colors[t/3];
      if(i===opt.selected)c=[35,195,166];
      else if((opt.cutaway||opt.exploded)&&layer==='shell'&&Math.cos((g.sector-opt.azimuth)*rad)<0)c=hue(c,.76);
      triangle(pro,3*f[t],3*f[t+1],3*f[t+2],0xff000000|(c[2]<<16)|(c[1]<<8)|c[0],i+1);
    }
  }
  if(opt.depthOnly)return {ox,oy,scale,w,h,depth,ids,sa,ca,se,ce};
  // A second, cached orthographic depth pass faces the key light. Sample
  // shadows on the shell, floor and roof using the visible world-space point.
  const key=[opt.cutaway,opt.framing,opt.exploded,site].join('/');
  if(!opt.fast&&!opt.map&&!opt.isolate&&key!==m.shadowKey){
    m.light=scene({width:1120,height:1120},m,{depthOnly:true,azimuth:214,elevation:52,labels:false,ground:site,
      cutaway:opt.cutaway,framing:opt.framing});
    m.shadowKey=key;
  }
  const light=!opt.isolate&&!opt.map&&!opt.fast&&m.shadowKey===key?m.light:null;
  const receiver=parts.map(g=>['roof','shell','bottom','base','grass','paving','tower','pipe','water'].includes(g.layer));
  // Short screen-space occlusion gradient brings out small parts, risers and seams.
  const gap=Math.max(1,Math.round(scale*.055*k)), threshold=gap/scale*1.4;
  if(!opt.fast)for(let y=gap;y<h-gap;y++){
    for(let x=gap,j=y*w+x;x<w-gap;x++,j++){
      if(!ids[j])continue;
      const z=depth[j]+threshold;
      const occ=(depth[j-gap]>z)+(depth[j+gap]>z)+(depth[j-gap*w]>z)+(depth[j+gap*w]>z);
      let opacity=0;
      if(light&&receiver[ids[j]-1]){
        const right=(x-ox)/scale,down=(y-oy)/scale;
        const d=depth[j]*ce+down*se,height=depth[j]*se-down*ce;
        const wx=d*sa-right*ca,wy=d*ca+right*sa,along=wx*light.sa+wy*light.ca;
        const layer=parts[ids[j]-1].layer;
        if(layer==='grass'||layer==='base'||layer==='paving'){
          let a=Math.floor(wx*42/k),b=Math.floor(wy*42/k);
          let q=Math.imul(a,374761393)+Math.imul(b,668265263);q=Math.imul(q^(q>>>13),1274126177);
          const noise=(q&65535)/65536-.5;
          if(layer==='grass'){
            const grain=.46*noise+.041*Math.sin(wx*2.5+wy*1.6)+.027*Math.cos(wy*6-wx*.8)+.035*Math.sin(wx*24+Math.cos(wy*17));
            opacity=-grain;
          }else opacity=-noise*.085
        }
        const u=light.ox+(wy*light.sa-wx*light.ca)*light.scale;
        const v=light.oy+(along*light.se-height*light.ce)*light.scale;
        const i=Math.floor(u),b=Math.floor(v);
        if(i>=0&&b>=0&&i+1<light.w&&b+1<light.h){
          const at=b*light.w+i,which=light.ids[at]-1;
          if(!opt.exploded&&which>=0&&parts[which].layer!==parts[ids[j]-1].layer){
            const compare=along*light.ce+height*light.se+2.6/light.scale;
            const du=u-i,dv=v-b,L=light.depth;
            const a=(L[at]>compare)*(1-du)+(L[at+1]>compare)*du;
            const c=(L[at+light.w]>compare)*(1-du)+(L[at+light.w+1]>compare)*du;
            opacity+=(a*(1-dv)+c*dv)*.18;
          }
        }
      }
      if(occ||opacity){
        const f=1-occ*.075-opacity;
        image.data[j*4]*=f;image.data[j*4+1]*=f;image.data[j*4+2]*=f;
      }
    }
  }
  ctx.putImageData(image,0,0);
  const read=opt.map&&root.Maps65?.draw({m,opt,parts,w,h,depth,ids,ctx,image,scale,ox,oy,sa,ca,se,ce,project});
  if(opt.labels&&!opt.fast&&!opt.liquid&&!opt.map&&!opt.isolate)drawLabels(ctx,parts,ids,w,h,opt.narrow);
  if(opt.liquid)drawFlow(ctx,m,opt,project,w,h);
  // Compass in canvas coordinates, plus a reference length at the current zoom.
  const base=Math.min(w/770,h/510),sz=Math.max(.45,base);
  ctx.save();ctx.scale(sz,sz);ctx.translate(43,h/sz-43);
  ctx.beginPath();ctx.arc(0,0,26,0,PI*2);ctx.fillStyle='rgba(255,255,255,.74)';ctx.fill();
  ctx.strokeStyle='#aebec6';ctx.lineWidth=1;ctx.stroke();
  for(const [a,name,color] of [[0,'N','#15786b'],[90,'E','#365772']]){
    const x=sin(az-rad*a),y=cos(az-rad*a)*Math.max(.48,se);
    ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-x*11,-y*11);ctx.lineTo(x*14,y*14);ctx.stroke();
    ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(name,x*20,y*20+3);
  }
  ctx.restore();
  ctx.save();ctx.scale(sz,sz);ctx.translate(w/sz-20,h/sz-22);ctx.textAlign='right';
  const x=100*sz/scale, power=Math.pow(10,Math.floor(Math.log10(x))), span=power*(x/power>=5?5:x/power>=2?2:1),px=span*scale/sz;
  ctx.fillStyle='#354e5a';ctx.font='bold 11px Arial';ctx.fillText(span.toPrecision(1).includes('e')?Number(span.toPrecision(2))+' m':span.toPrecision(1)+' m',0,-7);
  ctx.fillRect(-px,0,px,2);ctx.fillRect(-px,-4,2,6);ctx.fillRect(-2,-4,2,6);
  ctx.restore();
  return {pick:(x,y)=>{if(opt.map)return read?.(x,y)||null;const i=ids[Math.floor(y)*w+Math.floor(x)]-1;return parts[i]?{index:i,label:parts[i].name}:null}};
}

function render(canvas,spec,options={}){
  return scene(canvas,assemble(spec),Object.assign({level:spec.level},options));
}
function obj(spec){
  const model=assemble(spec),lines=['# Tank Engineer Pro | Revision 067 | indicative geometry, not for construction',
    '# Metres. X east, Y north, Z up. Presentation surfaces only. Accessories, seams, frame and joint profiles schematic.',
    '# No actual thickness, bore cuts, reinforcement or strength verified.'];
  let base=1;
  model.parts.forEach(({name,v,f},i)=>{
    lines.push('o '+(i+1)+'_'+name.replace(/[^a-zA-Z0-9_.-]+/g,'_'));
    for(let j=0;j<v.length;j+=3)lines.push('v '+(+v[j].toFixed(6))+' '+(+v[j+1].toFixed(6))+' '+(+v[j+2].toFixed(6)));
    for(let j=0;j<f.length;j+=3)lines.push('f '+(base+f[j])+' '+(base+f[j+1])+' '+(base+f[j+2]));
    base+=v.length/3;
  });
  return lines.join('\n')+'\n';
}

const real=v=>(v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v)))?Number(v):null;
function processStudy(spec,m){
  const input=real(spec.flowIn),output=real(spec.flowOut);
  const supplied=input!==null&&output!==null&&input>=0&&output>=0;
  const area=PI*m.r*m.r,net=supplied?input-output:null;
  const speed=net?Math.min(24,area*m.h/Math.abs(net)/32):1;
  const level=real(spec.level), entered=level!==null&&level>=0&&level<=m.h;
  const ports=(spec.nozzles||[]).filter(n=>!/^MH/i.test(String(n.tag||''))&&n.od>0&&n.z>=0&&n.z<=m.h);
  const fill=ports.find(n=>/inlet|filling|^in$/i.test(n.service||n.duty||''));
  const drain=ports.find(n=>n!==fill&&/outlet|drain|^out$/i.test(n.service||n.duty||''));
  const unspecified=ports.filter(n=>!String(n.service||n.duty||'').trim());
  const inlet=fill||unspecified.find(n=>n!==drain),outlet=drain||unspecified.find(n=>n!==inlet);
  const port=(n,a,z,marked)=>n?{angle:num(n.angle,a),z:num(n.z,z),tag:String(n.tag||'port').slice(0,18),marked:marked&&!/study|demo/i.test(n.service||n.duty||'')}:{angle:a,z,tag:'demo guide',marked:false};
  return {input,output,supplied,net,speed,area,entered,initial:entered?level:m.h*.5,
    inlet:port(inlet,75,m.h*.64,!!fill),outlet:port(outlet,196,m.h*.15,!!drain)};
}
// Canvas annotations follow the projected nozzle centres. The arrows are
// direction indicators, not particle traces or a prediction of local velocity.
function drawFlow(ctx,m,opt,project,w,h){
  const s=m.study, scale=Math.max(.5,Math.min(w/(opt.narrow?475:800),h/500));
  ctx.save();ctx.scale(scale,scale);
  const point=(route,u)=>project(...polar(route.angle,u,route.z)).map(n=>n/scale);
  for(const incoming of [true,false]){
    const route=incoming?s.inlet:s.outlet;
    const active=s.supplied?(incoming?s.input:s.output)>0:incoming===!opt.draining;
    const color=!active?'#66787d':incoming?'#00695e':'#b2460d';
    let outer=point(route,m.r*1.32+.45*m.k),inner=point(route,m.r*.52);
    let A=incoming?outer:inner,B=incoming?inner:outer;
    const dx=B[0]-A[0],dy=B[1]-A[1],length=Math.hypot(dx,dy);
    if(length<5)continue;
    ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.strokeStyle='rgba(255,255,255,.87)';ctx.lineWidth=6;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=active?3:1.5;ctx.stroke();
    if(active){
      for(let j=0;j<2;j++){
        const p=.12+.84*((opt.phase*.72+j*.5)%1);
        const X=A[0]+dx*p,Y=A[1]+dy*p;
        ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(dy,dx));ctx.beginPath();
        ctx.moveTo(7,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.closePath();
        ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=color;ctx.fill();ctx.restore();
      }
    }
    const x=limit(outer[0],25,w/scale-25),y=limit(outer[1],50,h/scale-28);
    ctx.fillStyle=color;ctx.fillRect(x-21,y-11,42,22);ctx.lineWidth=1;ctx.strokeStyle='white';ctx.strokeRect(x-21,y-11,42,22);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 13px sans-serif';ctx.fillText(incoming?'IN':'OUT',x,y+4);
  }
  ctx.restore();
}
function viewer(spec){
  // Embed a narrow data snapshot, never private notes, credentials or history.
  const data={};
  for(const key of ['D','H','roof','rise','count','plates','level','illustrative','access','accessType','siteView','floorWidth','floorLength','annular',
    'flowIn','flowOut','operatingTemp','designTemp','materialTempLimit','tempRef','tag']){
    if(typeof spec[key]==='string'||typeof spec[key]==='number'||typeof spec[key]==='boolean')data[key]=spec[key];
  }
  data.nozzles=(Array.isArray(spec.nozzles)?spec.nozzles:[]).slice(0,250).map(n=>({
    tag:String(n.tag||''),angle:num(n.angle,0),z:num(n.z,0),od:num(n.od,0),service:String(n.service||n.duty||'')
  }));
  const json=JSON.stringify(data).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; connect-src \'none\'; form-action \'none\'">'+
    '<title>Tank Engineer Pro | Revision 067 | Concept viewer</title><style>*{box-sizing:border-box}body{margin:0;background:#edf3f5;color:#16343e;font:14px/1.5 system-ui,sans-serif}'+
    'main{max-width:1300px;margin:auto;padding:clamp(8px,2vw,30px)}h1{font-size:21px;margin:5px 0 12px;overflow-wrap:anywhere}'+
    'header{font-size:11px;color:#07634f;font-weight:750;letter-spacing:.08em}button{cursor:pointer}</style></head>'+
    '<body><main><header>TANK ENGINEER PRO &nbsp; / &nbsp; REVISION 067 &nbsp; / &nbsp; OFFLINE</header><h1>Concept assembly</h1>'+
    '<div id="model">Enable JavaScript to view the local geometry.</div></main><script>'+
    (root.Site65?'globalThis.Site65='+root.Site65.toString()+';':'')+
    (root.Maps65?.install?'('+root.Maps65.install.toString()+')(globalThis);':'')+'('+
    Model61Factory.toString()+')(globalThis);const data='+json+';document.querySelector("h1").textContent=(data.tag||"Tank")+" · Concept assembly";'+
    'Model61.mount(document.getElementById("model"),data);<\/script></body></html>';
}

function temperaturePanel(element,spec){
  const operating=real(spec.operatingTemp),design=real(spec.designTemp),limit=real(spec.materialTempLimit);
  const reference=String(spec.tempRef||'').trim(), supplied=[operating,design,limit].some(v=>v!==null);
  const summary=document.createElement('summary');
  summary.textContent=supplied?'Temperature review · supplied values':'Temperature review · awaiting project values';
  element.appendChild(summary);
  const row=(message,warn=false)=>{
    const p=document.createElement('p');p.textContent=message;
    if(warn){p.style.color='#96390d';p.style.fontWeight='700'}
    element.appendChild(p);
  };
  const temp=value=>value===null?'Pending':value+' °C';
  row('Operating '+temp(operating)+'   ·   Design '+temp(design)+'   ·   Entered material limit '+temp(limit));
  row('Source   '+(reference||'Pending'));
  if(operating!==null&&design!==null)row('Design minus operating   '+(design-operating).toFixed(1)+' °C',design<operating);
  if(reference&&operating!==null&&limit!==null)row('Material limit minus operating   '+(limit-operating).toFixed(1)+' °C',limit<operating);
  if(reference&&design!==null&&limit!==null)row('Material limit minus design   '+(limit-design).toFixed(1)+' °C',limit<design);
  if(limit!==null&&!reference)row('Enter a source to compare the material limit.',true);
  const over=operating!==null&&design!==null&&operating>design||limit!==null&&[operating,design].some(v=>v!==null&&v>limit);
  if(over){row('One or more entered values exceed the comparison temperature. Resolve before use.',true);element.open=true}
  row('Numerical differences only. Limits, thermal gradients and heat-soak procedures require independent verification.');
}

const API={obj,render,mount,viewer,prepare(spec){const m=assemble(spec);return (canvas,options={})=>scene(canvas,m,{level:spec.level,...options})}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
root.Model61=API;
function mount(container,spec){
  if(!container)return ()=>{};
  if(container._m61cleanup)container._m61cleanup();
  const m=assemble(spec), opt=Object.assign({},defaults,{labels:m.site});
  const root=document.createElement('div');
  root.className='tep-model61';
  root.innerHTML='<style>'+
  '.tep-model61{overflow:hidden;border-radius:12px;background:#fff;border:1px solid #d6e1e4;color:#1f3942;font:14px/1.4 system-ui,sans-serif;text-align:left;width:100%;box-sizing:border-box}'+
  '.tep-model61 .m61-stage{position:relative;background:#edf3f6;width:100%;height:clamp(320px,48vw,620px);overflow:hidden}'+
  '.tep-model61 canvas{display:block;width:100%!important;height:100%!important;max-width:none!important;touch-action:none;cursor:grab;border:0!important;border-radius:0!important;padding:0}'+
  '.tep-model61 canvas:active{cursor:grabbing}.tep-model61 canvas:focus-visible{outline:3px solid #167965;outline-offset:-3px}'+
  '.tep-model61 .m61-bar{display:flex;gap:6px;padding:10px 12px;align-items:center;flex-wrap:wrap}'+
  '.tep-model61 .m61-bar>button{display:inline-flex!important;justify-content:center;align-items:center;margin:0;min-width:36px;min-height:36px;width:auto;flex:none;line-height:1.2;color:#29444c;background:#fff;border:1px solid #c4d3d9;border-radius:7px;padding:7px 11px;font-size:12px;font-weight:650;box-shadow:none}'+
  '.tep-model61 .m61-bar>button:hover{background:#e9f3f3}.tep-model61 .m61-bar>button[aria-pressed=true]{background:#156d5d;color:#fff;border-color:#156d5d}'+
  '.tep-model61 .m61-badge{position:absolute;left:13px;top:13px;font-weight:650;font-size:11px;letter-spacing:.06em;color:#294852;text-transform:uppercase;border:1px solid #d0dee4;border-radius:6px;background:rgba(255,255,255,.88);padding:6px 9px;pointer-events:none}'+
  '.tep-model61 .m61-text{padding:0 13px 12px;color:#435a61;font-size:12px;margin:0}'+
  '.tep-model61 .m61-picked{border-bottom:1px solid #d7e1e5;color:#314951;background:#f7fafb;font-size:12px;padding:9px 13px;min-height:18px;font-weight:550;overflow-wrap:anywhere}'+
  '.tep-model61 .m61-fill{font-size:12px;padding:4px 12px 10px;color:#1d5553}'+
  '.tep-model61 .m61-flow,.tep-model61 .m61-temp{padding:10px 12px;background:#f4f8f9;border-radius:7px;font-size:12px;overflow-wrap:anywhere;line-height:1.5}'+
  '.tep-model61 .m61-temp{margin:0 12px 10px}.tep-model61 .m61-temp p{font-size:12px;margin:4px 0}.tep-model61 .m61-temp summary{cursor:pointer;font-weight:650}'+
  '.tep-model61 .m61-fill input{width:100%;display:block;accent-color:#156d5d}'+
  '.tep-model61.m61-large{position:fixed;inset:0;z-index:2147483645;overflow:auto;border:0;border-radius:0;height:100vh;height:100dvh;display:flex;flex-direction:column;box-sizing:border-box}'+
  '.tep-model61.m61-large .m61-stage{flex:1 0 270px}.tep-model61.m61-large .m61-bar{flex-shrink:0}'+
  '@media(max-width:580px){.tep-model61 .m61-bar{padding:8px;gap:5px}.tep-model61 .m61-bar>button{padding:8px;min-height:39px}.tep-model61 .m61-badge{font-size:10px;top:7px;left:7px;padding:4px 7px}}'+
  '</style><div class="m61-bar"></div><div class="m61-stage"><canvas tabindex="0" role="img" aria-label="Interactive concept tank. Drag to orbit. Arrow keys rotate. Plus and minus adjust zoom."></canvas><div class="m61-badge"></div></div>'+
  '<div class="m61-picked" aria-live="polite">Drag to orbit · Pinch or scroll to zoom · Shift-drag to pan · Select a component</div>'+
  '<div class="m61-bar"></div><div class="m61-fill" hidden><label>Level <strong></strong><input type="range" min="0" value="50" max="100" step="0.1" aria-label="Illustrative fill percentage"></label><div class="m61-flow"></div></div><details class="m61-temp"></details>'+
  '<p class="m61-text"></p>';
  container.replaceChildren(root);
  const canvas=root.querySelector('canvas'), badge=root.querySelector('.m61-badge'), picked=root.querySelector('.m61-picked');
  const [views,tools]=root.querySelectorAll('.m61-bar'),fill=root.querySelector('.m61-fill'),slider=fill.querySelector('input');
  const note=root.querySelector('.m61-text');
  note.textContent=(spec.illustrative?'Illustrative assembly. ':'Unverified geometry. ')+
    (!m.closed&&spec.roof!=='open'?'Roof omitted pending geometry. ':'')+
    (spec.nozzles?.length?'Neck reach is indicative (450 mm). ':'')+
    'Accessories, joints, plate edges and secondary steel shown are indicative. No cut-outs or wall thickness verified. Not for construction.';
  temperaturePanel(root.querySelector('.m61-temp'),spec);
  const study=m.study;
  opt.level=study.initial;
  let last,raf=0,settle=0,dead=false,fast=false,playing=false,lastTime=0,angle=0;
  let elapsed=0,manual=false,stopped=false,spin=false,motion=0,prevTime=0,pan=false;
  const explodeBox=document.createElement('div');explodeBox.className='m61-fill';explodeBox.hidden=true;
  explodeBox.innerHTML='<label>Separation <strong></strong><input type="range" min="0" max="100" value="100" aria-label="Assembly separation"></label>';
  fill.before(explodeBox);
  const spread=explodeBox.querySelector('input');
  spread.oninput=()=>{motion=0;opt.separation=+spread.value/100;refresh();request(true)};
  const maps=spec.fe||spec.floating?null:globalThis.Maps65?.controls(root.querySelector('.m61-stage'),spec,(map,reset)=>{
    if(map)opt.map=map;
    if(reset){
      opt.panX=opt.panY=0;opt.zoom=1;opt.azimuth=opt.map.surface==='floor'?180:defaults.azimuth;
      opt.elevation=opt.map.surface==='floor'?90:defaults.elevation;
      const p=opt.map.points[0];if(p&&opt.map.surface==='shell')opt.azimuth=Math.atan2(p.x,p.y)/rad;
    }
    picked.textContent=opt.map.mode==='demo'?'Illustrative pattern only · No measured or calculated values.':
      opt.map.points.length?'Select a coloured point for its record · '+opt.map.source:'No data for this selection.';
    refresh();request()
  });
  const flow=fill.querySelector('.m61-flow');
  const basis=document.createElement('strong'),balance=document.createElement('div'),route=document.createElement('div'),limits=document.createElement('div');
  flow.append(basis,balance,route,limits);
  const showPort=p=>p.tag==='demo guide'?p.tag:p.tag+(p.marked?'':' (demo duty)');
  route.textContent='Inlet · '+showPort(study.inlet)+'   /   Outlet · '+showPort(study.outlet);
  limits.textContent='Direction guides only. No velocity, CFD, permitted filling limit or thermal field calculated.';
  const pointers=new Map(),touches=()=>[...pointers.values()];
  const buttons={};
  function button(parent,label,action,alt=label){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.title=alt;b.setAttribute('aria-label',alt);
    b.addEventListener('click',action);parent.appendChild(b);return b;
  }
  function showFill(){
    slider.value=100*opt.level/m.h;
    fill.querySelector('label strong').textContent=opt.level.toFixed(2)+' m · '+(opt.level*100/m.h).toFixed(1)+'% · '+(study.area*opt.level).toFixed(1)+' m³';
    const origin=manual?'Slider scenario':study.entered?'Entered start '+study.initial+' m':'Demo start at 50% · no supplied level';
    if(study.supplied){
      basis.textContent=origin+' · Constant-rate balance';
      const pace=study.net!==0?' · '+study.speed.toPrecision(3)+' h/s':' · Fixed depth';
      balance.textContent='In '+study.input+' / out '+study.output+' m³/h · Δh '+(study.net/study.area).toPrecision(4)+' m/h · '+elapsed.toFixed(3)+' h elapsed'+pace+
        (stopped?' · Stopped at geometric boundary. Move slider to restart.':'');
    }else{
      basis.textContent=origin+' · Demo cycle';
      balance.textContent='Both rates needed for a balance. '+(opt.draining?'Draining':'Filling')+' for illustration only.';
    }
  }
  function refresh(){
    labels.disabled=!!(opt.liquid||opt.map||opt.isolate);
    isolate.disabled=!opt.isolate&&opt.selected==null;isolate.textContent=opt.isolate?'Show all':'Isolate selected';
    isolate.setAttribute('aria-pressed',String(!!opt.isolate));
    spinBtn.setAttribute('aria-pressed',String(spin));spinBtn.textContent=spin?'Stop rotation':'Auto rotate';
    explodeBox.hidden=!opt.exploded;spread.value=(opt.separation??1)*100;
    explodeBox.querySelector('strong').textContent=spread.value+'%';
    move.style.setProperty('display',opt.exploded?'inline-flex':'none','important');
    move.textContent=motion?'Pause assembly':opt.separation>=.99?'Reassemble':'Open apart';
    labels.setAttribute('aria-pressed',String(opt.labels&&!labels.disabled));
    fullAssembly.setAttribute('aria-pressed',String(!opt.cutaway&&!opt.exploded&&!opt.liquid&&!opt.framing&&!opt.map&&!opt.isolate));
    for(const key of Object.keys(buttons))buttons[key].setAttribute('aria-pressed',String(!!opt[key]&&!(opt.liquid&&key==='cutaway')));
    badge.textContent=(opt.map?(opt.map.mode==='demo'?'Demo':'Job data'):opt.isolate?'Isolated':opt.liquid?'Level study':opt.cutaway?'Cutaway':opt.exploded?'Exploded':opt.framing?'Framing':'Concept')+'   /   Ø '+m.r*2+' × '+m.h+' m';
    fill.hidden=!opt.liquid;play.hidden=!opt.liquid;play.style.setProperty('display',opt.liquid?'inline-flex':'none','important');
    play.disabled=!!(study.supplied&&study.input===0&&study.output===0);
    play.textContent=play.disabled?'Zero flow':playing?'Pause':'Animate';showFill();
  }
  function paint(t){
    raf=0;if(dead||!root.isConnected)return;
    if(spin||motion){
      const dt=prevTime?Math.min(.3,(t-prevTime)/1000):0;prevTime=t;
      if(spin)opt.azimuth=(opt.azimuth+dt*14)%360;
      if(motion){
        opt.separation=limit(opt.separation+motion*dt/3.2,0,1);
        if(motion>0&&opt.separation>=1||motion<0&&opt.separation<=0)motion=0;
        refresh();
      }
    }
    if(playing){
      const delta=lastTime?Math.min(.5,(t-lastTime)/1000):0;
      lastTime=t;opt.phase+=delta;
      if(study.supplied){
        let hours=delta*study.speed;
        if(study.net!==0){
          const remaining=(study.net>0?m.h-opt.level:opt.level)*study.area/Math.abs(study.net);
          if(remaining<=hours){playing=false;stopped=true;hours=remaining}
        }
        opt.level=limit(opt.level+hours*study.net/study.area,0,m.h);
        elapsed+=hours;
        if(stopped)refresh();
      }else{
        angle+=delta*Math.PI/6.5;
        opt.draining=Math.cos(angle)<0;opt.level=m.h*(.5+.5*Math.sin(angle));
      }
      showFill();
    }
    const w=canvas.clientWidth||760,h=canvas.clientHeight||480;
    const moving=!!(playing||motion||spin),pixels=fast||moving?330000:1850000;
    const ratio=Math.min(fast||moving?1:2.5,Math.sqrt(pixels/(w*h)));
    const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    opt.fast=fast||moving;opt.narrow=w<550;last=scene(canvas,m,opt);
    if(moving)raf=requestAnimationFrame(paint);
  }
  function request(low=false){
    fast=low;clearTimeout(settle);
    if(!raf)raf=requestAnimationFrame(paint);
    if(low)settle=setTimeout(()=>request(false),160);
  }
  function view(key){
    const previous=opt[key]&&!(key==='cutaway'&&opt.liquid);Object.assign(opt,{cutaway:false,exploded:false,framing:false,liquid:false,selected:null,panX:0,panY:0,map:null,isolate:0,separation:1});
    spin=false;motion=prevTime=0;maps?.close();
    playing=false;lastTime=0;opt.zoom=1;
    if(key==='map'){maps?.open();return}
    if(key&&!previous)opt[key]=true;
    if(opt.exploded){opt.separation=0;motion=1}
    if(opt.liquid){
      opt.cutaway=true;opt.level=study.initial;opt.draining=opt.level===m.h;
      manual=false;elapsed=0;stopped=false;
    }
    opt.azimuth=defaults.azimuth;opt.elevation=opt.framing?43:defaults.elevation;
    picked.textContent=opt.liquid?(study.supplied?'Entered constant rates · Geometric level study only.':'Demo cycle · Both flow rates needed for a balance.'):opt.cutaway?'Fixed opening · Select an interior part to isolate it.':
      opt.exploded?'Move the separation slider or play the assembly.':opt.framing?'Roof covering and rails hidden for review.':'Drag to orbit · Pinch or scroll to zoom · Shift-drag to pan · Select a component';
    refresh();request();
  }
  const fullAssembly=button(views,'Assembly',()=>view(null),'Reset assembly view');
  for(const [key,title] of [['cutaway','Cutaway'],['exploded','Explode'],['framing','Roof framing'],['liquid','Liquid level']]){
    if((spec.fe||spec.floating)&&key==='liquid'||spec.fe&&key==='exploded')continue;
    if(key==='framing'&&(!m.closed||!m.detailed))continue;
    buttons[key]=button(views,title,()=>view(key));
  }
  if(maps){buttons.map=button(views,'Heat areas',()=>view('map'));buttons.map.dataset.thermal65=''}
  const move=button(views,'Reassemble',()=>{motion=motion?0:opt.separation>=.99?-1:1;prevTime=0;refresh();request()},'Play or pause assembly');
  const play=button(views,'Animate',()=>{
    playing=!playing;lastTime=0;angle=Math.asin(limit(opt.level*2/m.h-1,-1,1));
    if(opt.draining)angle=Math.PI-angle;
    refresh();request();
  },'Play or pause illustrative fill cycle');
  slider.oninput=()=>{playing=false;lastTime=0;manual=true;elapsed=0;stopped=false;
    opt.level=m.h*Number(slider.value)/100;opt.draining=opt.level===m.h;refresh();request(true)};
  function zoom(factor){opt.zoom=limit(opt.zoom*factor,.35,10);request(true)}
  function orbit(x,y){opt.azimuth=(opt.azimuth+x)%360;opt.elevation=limit(opt.elevation+y,1,90);request(true)}
  button(tools,'−',()=>zoom(.82),'Zoom out');button(tools,'+',()=>zoom(1.22),'Zoom in');
  button(tools,'↶',()=>orbit(-22.5,0),'Rotate left');button(tools,'↷',()=>orbit(22.5,0),'Rotate right');
  const spinBtn=button(tools,'Auto rotate',()=>{spin=!spin;prevTime=0;refresh();request()},'Toggle automatic rotation');
  const panBtn=button(tools,'Pan',()=>{pan=!pan;panBtn.setAttribute('aria-pressed',String(pan));canvas.style.cursor=pan?'move':'grab'},'Pan instead of orbit');
  const panBy=(x,y)=>{opt.panX=limit((opt.panX||0)+x/canvas.clientWidth,-5,5);opt.panY=limit((opt.panY||0)+y/canvas.clientHeight,-5,5);request(true)};
  const isolate=button(tools,'Isolate selected',()=>{
    const idx=opt.selected;const reset=opt.isolate;view(null);
    if(!reset&&idx!=null){opt.isolate=idx+1;picked.textContent='Isolated · '+m.parts[idx].name;refresh();request()}
  },'Isolate selected component or show all');
  button(tools,'Top',()=>{opt.elevation=90;opt.azimuth=180;opt.zoom=1;opt.panX=opt.panY=0;request()});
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
    c.fillText('REV 067  /  '+badge.textContent.toUpperCase(),38,50);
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
      '+':(... 8575 bytes omitted ...me&&['home','profile'].includes(v.kind))return;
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
