/* Reduced 3D grillage, SI. No release or design verdict. */
(function(root){
'use strict';
const check=(x,m)=>{if(!x)throw Error(m)},zeros=n=>new Float64Array(n);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),scale=(a,k)=>a.map(x=>x*k),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],len=a=>Math.hypot(...a),unit=a=>scale(a,1/len(a));
// Symmetric band LDL^T, reject near-zero pivots. Never shift eigenvalues on this path.
function signed153(matrix,n){
 const A=matrix.raw.slice(),w=A.length/n,D=zeros(n);
 let neg=0;
 for(let i=0;i<n;i++){
  const a=i*w+i,lo=Math.max(0,i-w+1),tol=Math.max(1,Math.abs(A[i*w]))*1e-13;
  for(let j=lo;j<=i;j++){
   let s=A[a-j],b=j*w+j;
   for(let k=lo;k<j;k++)s-=A[a-k]*D[k]*A[b-k];
   if(i===j){
    check(Number.isFinite(s)&&Math.abs(s)>tol,'Near-singular pivot');
    D[i]=s;if(s<0)neg++
   }else A[a-j]=s/D[j]
  }
 }
 return {neg,solve(rhs){
  const v=rhs.slice();
  for(let i=0;i<n;i++)for(let j=1;j<=Math.min(i,w-1);j++)v[i]-=A[i*w+j]*v[i-j];
  for(let i=0;i<n;i++)v[i]/=D[i];
  for(let i=n-1;i>=0;i--)for(let j=1;j<=Math.min(i,w-1);j++)v[i-j]-=A[i*w+j]*v[i];
  return v
 }}
}
// Pseudo-arclength on a tangent hyperplane. Use mean-square translations, independent of node count.
function arc153(n,evalAt,record,limit=48,step=.05){
 const inner=(a,b)=>{let s=0;for(let i=0;i<n;i+=6)for(let j=0;j<3;j++)s+=a[i+j]*b[i+j];return s/(n/6)/.0001};
 let u=zeros(n),l=0,old=zeros(n),ol=1,ds=step,reason='Station limit',rows=[],states=[];
 for(let k=0;k<limit;k++){
  let base;
  try{base=evalAt(u,l)}catch(e){reason=e.message;break}
  const t=base.solve(base.p),dl=Math.sign(ol+inner(t,old))/Math.sqrt(1+inner(t,t));
  const v=t.map(z=>z*dl);
  let accepted=false;
  while(ds>=step/128){
   let a=l+ds*dl,y=u.map((z,i)=>z+ds*v[i]);
   try{
    check(dl!==0&&Number.isFinite(dl),'Undefined path direction');
    for(let it=0;it<12;it++){
     const q=evalAt(y,a),gap=ds-dl*(a-l)-inner(v,y.map((z,i)=>z-u[i]));
     if(q.error<1e-8&&Math.abs(gap)<1e-9){
      const obs=record(y);
      rows.push([k+1,a,...obs,q.neg,q.error,it,ds]);
      states.push(y);old=v;ol=dl;u=y;l=a;accepted=true;
      if(it<=3)ds=Math.min(step,ds*1.35);
      break
     }
     const b=q.solve(q.r),c=q.solve(q.p),da=(gap-inner(v,b))/(dl+inner(v,c));
     check(Number.isFinite(da)&&Math.abs(da)<4*ds,'Corrector left neighbourhood');
     y=y.map((z,i)=>z+b[i]+da*c[i]);a+=da;
     check(inner(sub(y,u),sub(y,u))+(a-l)**2<=4*ds*ds,'Step too long')
    }
    check(accepted,'Corrector did not converge')
   }catch(e){reason=e.message;ds/=2;continue}
   break
  }
  if(!accepted)break;
  reason='Station limit';
  if(l>=1){reason='Reached reference load';break}
  if(l<0){reason='Load direction reversed below zero';break}
 }
 return {rows,reason,states}
}
function band(n,w,A=zeros(n*w)){
 function add(i,j,v){if(j>i)[i,j]=[j,i];check(i-j<w,'Bandwidth exceeded');A[i*w+i-j]+=v}
 function factor(start=0){
  // Lower Cholesky, stored by row with the diagonal first.
  for(let i=start;i<n;i++){
   let a=i*w+i,lo=Math.max(0,i-w+1);
   for(let j=lo;j<=i;j++){
    let s=A[a-j],b=j*w+j;
    for(let k=lo;k<j;k++)s-=A[a-k]*A[b-k];
    if(i===j){check(s>0&&isFinite(s),'Unstable or disconnected system');A[i*w]=Math.sqrt(s)}
    else A[a-j]=s/A[j*w]
   }
  }
  return rhs=>{
   const x=Float64Array.from(rhs);
   for(let i=0;i<n;i++){
    let s=x[i];for(let k=1;k<=Math.min(w-1,i);k++)s-=A[i*w+k]*x[i-k];x[i]=s/A[i*w]
   }
   for(let i=n-1;i>=0;i--){
    x[i]/=A[i*w];for(let k=1;k<=Math.min(w-1,i);k++)x[i-k]-=A[i*w+k]*x[i]
   }
   return x
  }
 }
 return {add,factor,raw:A,axpy:(s,M)=>{for(let i=0;i<A.length;i++)A[i]+=s*M.raw[i]},times:x=>{
  const v=zeros(n);
  for(let i=0;i<n;i++){v[i]+=x[i]*A[i*w];for(let k=1;k<=Math.min(i,w-1);k++){
   const t=A[i*w+k];v[i]+=x[i-k]*t;v[i-k]+=x[i]*t
  }}return v
 },tail:start=>A.slice(start*w),reset:(start,raw)=>A.set(raw,start*w),copy:()=>band(n,w,A.slice())}
}
function solve(p,x){
 check(!x.snow155&&!x.offset155,'Select shell panels to model snow and initial roof deviations.');
 const n=({a:12,b:20,c:28})[x.assemblyMesh],R=p.diameter/2,H=p.height,L=p.level;
 const gauges=root.Analysis74.walls(p),closed=p.roofType!=='Open',rise=p.roofType==='Cone roof'?p.rise:0;
 const pos=(...a)=>a.every(v=>Number.isFinite(v)&&v>0),non=(...a)=>a.every(v=>Number.isFinite(v)&&v>=0);
 check(n&&pos(R,H,p.count,p.bottom,p.density,p.liquidDensity)&&R<=100&&H<=100&&Number.isInteger(p.count)&&p.count<=20&&gauges.length===p.count&&pos(...gauges),'Set assembly mesh, geometry, densities and each plate gauge (up to 20 courses).');
 check(['Flat roof','Cone roof','Open'].includes(p.roofType)&&!x.deck&&(!closed||pos(p.roof))&&non(rise,L)&&L<=H&&(p.roofType!=='Cone roof'||rise>0),'Use a fixed flat or cone roof with gauge and rise, or open tank. Check liquid level and remove floating deck.');
 check(non(x.press,x.wind,x.solar,x.azimuth,x.alpha,x.nu)&&x.vac===0&&x.nu<.5&&x.azimuth<=360&&pos(x.E,x.k,x.cp,x.hi,x.ho,x.time,x.groundFilm)&&(!closed||pos(x.gasFilm))&&(!closed?x.press===0:non(x.roofQ)),'Check E, Poisson ratio, thermal properties, film coefficients, wind, solar, pressure, roof load and explicit zero vacuum.');
 check([x.ref,x.inside,x.outside,x.groundT,...(closed?[x.gasT]:[])].every(v=>Number.isFinite(v)&&v>-273&&v<=1500),'Supply all boundary temperatures in °C.');
 check(Math.max(...gauges,p.bottom,closed?p.roof:0)<Math.min(200,R*100)&&x.time<=604800&&x.press<=100&&x.wind<=20&&x.solar<=5000,'Outside linear study range');
 const E=x.E*1e6,G=E/(2*(1+x.nu)),alpha=x.alpha*1e-6,da=2*Math.PI/n,az=x.azimuth*Math.PI/180,dr=n/4;
 const nodes=[],faces=[],edges=[],rings=[],shears=[];
 function ring(r,z){
  const ids=[];
  for(let j=0;j<(r?n:1);j++){ids.push(nodes.length);nodes.push([r*Math.cos(j*da),r*Math.sin(j*da),z])}
  rings.push({ids,r,z,at:j=>ids[j%ids.length]})
 }
 ring(0,0);
 for(let i=1;i<=dr;i++)ring(R*i/dr,0);
 const elevations=new Set([0,H]);
 for(let i=1;i<p.count;i++)elevations.add(i*H/p.count);
 if(L>0&&L<H)elevations.add(L);
 const levels=[...elevations].sort((a,b)=>a-b);
 for(let i=1;i<levels.length;i++){
  let h=levels[i]-levels[i-1];check(h>1e-5*H,'Resolve near-coincident liquid and course boundaries');
  let m=Math.max(1,Math.ceil(h*n/(2*H)-1e-9));
  for(let j=1;j<=m;j++)ring(R,levels[i-1]+h*(.5-.5*Math.cos(Math.PI*j/m)))
 }
 const roofRows=x.arc153&&x.radial153===9?9:dr;
 if(closed)for(let i=1;i<=roofRows;i++)ring(R*(.5+.5*Math.cos(Math.PI*i/roofRows)),H+rise*(.5-.5*Math.cos(Math.PI*i/roofRows)));
 const count=nodes.length,nd=count*6,K=band(nd,12*n),B=band(count,n+1);
 const cap=zeros(count),sink=zeros(count),source=zeros(count),load=zeros(nd),fixed=new Set([0,1,5]),masses={};
 for(let i=0;i<count;i++)if(nodes[i][2]===0)fixed.add(6*i+2);
 for(let i of fixed)K.add(i,i,1);
 function beam(a,b,width,t,normal,part){
  const v=sub(nodes[b],nodes[a]),l=len(v),u=unit(v),y=unit(cross(normal,u)),z=cross(u,y);
  const A=t*width,iy=A*t*t/12,iz=A*width*width/12;
  const f=x.k*A/l;
  B.add(a,a,f);B.add(b,b,f);B.add(a,b,-f);
  const ids=Array.from({length:12},(_,j)=>6*(j<6?a:b)+j%6),O=[0,0,0],modes=[];
  function mode(k,...vectors){
   const v=vectors.flat();modes.push({k,v});
   for(let i=0;i<12;i++)if(v[i]&&!fixed.has(ids[i]))for(let j=0;j<=i;j++)if(v[j]&&!fixed.has(ids[j]))K.add(ids[i],ids[j],k*v[i]*v[j])
  }
  mode(E*A/l,scale(u,-1),O,u,O);
  mode(G*A*t*t/(3*l),O,scale(u,-1),O,u);
  for(const [axis,trans,I] of [[y,scale(z,-1),iy],[z,y,iz]]){
   mode(E*I/l,O,scale(axis,-1),O,axis);
   mode(3*E*I/l,scale(trans,2/l),axis,scale(trans,-2/l),axis)
  }
  edges.push({part,a,b,l,A,t,width,iy,iz,ids,modes})
 }
 for(let k=1;k<rings.length;k++){
  const a=rings[k-1],b=rings[k],r=(a.r+b.r)/2,z=(a.z+b.z)/2,s=Math.hypot(a.r-b.r,b.z-a.z);
  const floor=k<=dr,wall=!floor&&a.r===b.r,course=Math.floor(z*p.count/H);
  const part=floor?'Floor':wall?'Course '+(course+1):'Roof',t=(floor?p.bottom:wall?gauges[course]:p.roof)/1000;
  for(let j=0;j<n;j++){
   const th=da*(j+.5),cs=Math.cos(th),sn=Math.sin(th),q=(b.z-a.z)/s,up=(a.r-b.r)/s;
   const normal=[cs*q,sn*q,up],face=[a.at(j),a.at(j+1),b.at(j+1),b.at(j)];
   const area=r*s*da,mass=area*t*p.density;
   masses[part]=(masses[part]||0)+mass;
   const wet=L>0&&(floor||wall&&z<L),h=wet?x.hi:closed?x.gasFilm:x.ho,T=wet?x.inside:closed?x.gasT:x.outside;
   const ho=floor?x.groundFilm:x.ho,To=floor?x.groundT:x.outside;
   const light=floor?0:wall?Math.max(0,Math.cos(th-az)):up;
   const pressure=x.press*1000+Math.max(0,L-z)*p.liquidDensity*9.80665-(wall?light*x.wind*1000:0);
   for(const id of face){
    cap[id]+=mass*x.cp/4;sink[id]+=(h+ho)*area/4;source[id]+=(h*T+ho*To+x.solar*light)*area/4;
    for(let m=0;m<3;m++)load[id*6+m]+=normal[m]*area*pressure/4;
    load[id*6+2]-=(mass*9.80665+(!floor&&!wall?x.roofQ*1000*up*area:0))/4
   }
   // Constant in-plane engineering shear using opposite-edge midpoints.
   // Difference vectors are orthogonal for these cyclic trapezoids.
   const [P,Q,U,V]=face.map(i=>nodes[i]);
   const horizontal=scale(sub(sub(Q,P),sub(V,U)),.5);
   const vertical=scale(sub(sub(V,P),sub(Q,U)),.5);
   const du=scale(unit(horizontal),.5/len(vertical)),dv=scale(unit(vertical),.5/len(horizontal));
   const vec=[[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([i,j])=>du.map((v,k)=>i*v+j*dv[k]));
   const indices=face.flatMap(i=>[6*i,6*i+1,6*i+2]),kg=G*t*area;
   for(let l=0;l<12;l++)if(!fixed.has(indices[l]))for(let m=0;m<=l;m++)if(!fixed.has(indices[m]))K.add(indices[l],indices[m],kg*vec[l]*vec[m]*(l!==m&&indices[l]===indices[m]?2:1));
   shears.push({vec,indices,kg});
   const start=edges.length;
   beam(a.at(j),b.at(j),r*da,t,[Math.cos(da*j)*q,Math.sin(da*j)*q,up],part);
   for(const ring of [a,b])if(ring.r)beam(ring.at(j),ring.at(j+1),s/2,t,normal,part);
   faces.push({part,ids:[...new Set(face)],start,end:edges.length})
  }
 }
 const dt=x.time/10;
 for(let i=0;i<count;i++)B.add(i,i,cap[i]/dt+sink[i]);
 const heat=B.factor(),structure=K.factor(),frames=[];
 let prev=zeros(count).fill(x.ref);
 for(let step=1;step<=10;step++){
  const temp=heat(source.map((v,i)=>v+prev[i]*cap[i]/dt)),rhs=load.slice();
  let balance=0,power=0;
  for(let i=0;i<count;i++){
   const net=source[i]-sink[i]*temp[i];balance+=(temp[i]-prev[i])*cap[i]/dt-net;power+=Math.abs(net)
  }
  for(const e of edges){
   e.free=alpha*((temp[e.a]+temp[e.b])/2-x.ref)*e.l;
   const m=e.modes[0];e.ids.forEach((id,j)=>rhs[id]+=m.k*m.v[j]*e.free)
  }
  for(const i of fixed)rhs[i]=0;
  const u=structure(rhs),res=load.map(v=>-v);
  for(const {vec,indices,kg} of shears){
   const tau=kg*dot(vec,indices.map(i=>u[i]));
   indices.forEach((i,k)=>res[i]+=vec[k]*tau)
  }
  let peak=0,critical='';
  for(const e of edges){
   const ue=e.ids.map(i=>u[i]);
   const f=e.modes.map(({v,k},i)=>k*(dot(v,ue)-(i?0:e.free)));
   e.modes.forEach(({v},k)=>e.ids.forEach((id,j)=>res[id]+=v[j]*f[k]));
   e.stress=Math.max(...[-1,1].map(sign=>(Math.abs(f[0])/e.A+Math.abs(f[3]+sign*f[2])*e.t/(2*e.iy)+Math.abs(f[5]+sign*f[4])*e.width/(2*e.iz))/1e6));
   if(e.stress>peak){peak=e.stress;critical=e.part}
  }
  const reaction=[0,0,0],total=[0,0,0],moment=[0,0,0];let residual=0,force=0,tension=0;
  nodes.forEach((pt,i)=>{
   const resultant=[0,1,2].map(j=>{
    const idx=6*i+j,v=fixed.has(idx)?res[idx]:0;
    if(j===2)tension+=Math.max(0,-v);
    reaction[j]+=v;force+=Math.abs(load[idx]);total[j]+=load[idx]+v;return load[idx]+v
   });
   cross(pt,resultant).forEach((v,j)=>moment[j]+=v+(fixed.has(6*i+3+j)?res[6*i+3+j]:0));
   for(let k=0;k<6;k++)if(!fixed.has(i*6+k))residual=Math.max(residual,Math.abs(res[i*6+k]))
  });
  const err=Math.max(len(total),len(moment)/Math.max(R,H),residual)/Math.max(1,force);
  check(err<1e-5&&Math.abs(balance)<1e-5*Math.max(1,power)&&Number.isFinite(peak),'Equilibrium or heat balance failed. Reject study.');
  const disp=nodes.map((_,i)=>Array.from(u.slice(i*6,i*6+3),v=>v*1000));
  frames.push({seconds:step*dt,temperature:Array.from(temp),displacement:disp,stress:faces.map(a=>Math.max(...edges.slice(a.start,a.end).map(e=>e.stress))),peak,critical,maxMove:Math.max(...disp.map(len)),reaction,tension,err,balance});
  prev=temp
 }
 return {nodes,faces:faces.map(({ids,part})=>({ids,part})),masses,frames,sectors:n}
}
// Faceted Mindlin shells. Bilinear shape functions and edge-interpolated
// covariant shear. Rotation about the normal follows in-plane spin weakly.
// Plane stress J2 return with engineering shear. Unit system Pa and strain.
// The scalar parameter l = plastic increment / equivalent stress.
function j2(e,E,nu,Y,H,old={ep:[0,0,0],p:0}){
 const el=sub(e,old.ep),y=Y+H*old.p;
 const apply=(l,v)=>{
  const h=(v[0]+v[1])/(2*((1-nu)/E+.5*l)),d=(v[0]-v[1])/(2*((1+nu)/E+1.5*l));
  return [h+d,h-d,v[2]/(2*(1+nu)/E+3*l)]
 };
 const eq=([a,b,c])=>Math.sqrt(a*a-a*b+b*b+3*c*c);
 let s=apply(0,el);
 if(eq(s)<=y*(1+1e-12))return {s,next:old,tan:v=>apply(0,v)};
 const residual=l=>eq(apply(l,el))*(1-H*l)-y;
 let a=0,b=1/E;
 while(residual(b)>0){b*=2;check(isFinite(b),'Plastic multiplier out of range')}
 for(let i=0;i<52;i++){const l=(a+b)/2;if(residual(l)>0)a=l;else b=l}
 const l=(a+b)/2;s=apply(l,el);
 const n=[s[0]-.5*s[1],s[1]-.5*s[0],3*s[2]],d=apply(l,n),r=eq(s);
 const den=dot(n,d)+H*r*r/(1-l*H);
 const next={ep:old.ep.map((v,i)=>v+l*n[i]),p:old.p+l*r};
 check(Number.isFinite(next.p)&&Math.abs(r-Y-H*next.p)<1e-7*Y,'Plastic consistency error');
 return {s,next,tan:v=>sub(apply(l,v),scale(d,dot(v,d)/den))}
}
// Bracket the first loss of positive definiteness of K + factor * Kg.
function stability(K,kg){
 const stable=f=>{
  const trial=K.copy();trial.axpy(f,kg);
  try{trial.factor();return true}catch(e){if(!e.message.includes('Unstable'))throw e;return false}
 };
 check(stable(0),'Reference stiffness is not positive definite');
 let lo=0,hi=1;
 while(stable(hi)){lo=hi;if(hi>=128)return {lo,hi:null};hi*=2}
 for(let i=0;i<16;i++){const t=(lo+hi)/2;if(stable(t))lo=t;else hi=t}
 return {lo,hi}
}

// Shifted inverse iteration on K + lambda Kg, seeded away from symmetry axes.
function eigen151(K,kg,nd,bracket){
 const {lo,hi}=bracket;
 if(hi===null)return null;
 const shifted=K.copy();
 shifted.axpy(Math.max(0,lo-2*(hi-lo)),kg);
 const solve=shifted.factor();
 let v=Float64Array.from({length:nd},(_,i)=>Math.sin((i+1)*73.317)+Math.cos(i*i*.021));
 for(let j=0;j<18;j++){
  const u=solve(kg.times(v)),norm=Math.sqrt(dot(u,u));
  if(!Number.isFinite(norm)||norm===0)break;
  v=u.map(t=>t/norm);
  const a=K.times(v),b=kg.times(v),ratio=-dot(v,a)/dot(v,b);
  const r=a.map((t,i)=>t+ratio*b[i]);
  const rel=Math.sqrt(dot(r,r))/(Math.sqrt(dot(a,a))+Math.abs(ratio)*Math.sqrt(dot(b,b)));
  if(rel<1e-6&&ratio>=lo-1e-8&&ratio<=hi+1e-8)return {ratio,rel,vector:v}
 }
 return null
}
function mode151(K,kg,nd,bracket){
 const pair=eigen151(K,kg,nd,bracket);
 if(!pair)return null;
 const xyz=Array.from({length:nd/6},(_,i)=>Array.from(pair.vector.slice(6*i,6*i+3)));
 const mag=xyz.map(len),max=Math.max(...mag);
 if(!(max>1e-12))return null;
 return {factor:pair.ratio,residual:pair.rel,peak:mag.indexOf(max),shape:xyz.map(v=>scale(v,1/max))}
}
function compare151(factors){
 const gaps=factors.map((b,i)=>{
  const a=factors[i-1];if(!a||a.hi===null||b.hi===null)return null;
  return 100*Math.abs((a.lo+a.hi)/(b.lo+b.hi)-1)
 });
 const flags=[];
 if(factors.some(f=>f.lo<=1))flags.push('Stiffness loss at or below the trial load cannot be excluded.');
 if(gaps.slice(1).some(v=>v===null))flags.push('A factor was outside the scan. Refinement is inconclusive.');
 if(gaps.at(-1)>5)flags.push('Mesh sensitive. The last two factors differ by more than 5%.');
 if(factors.some(f=>f.hi!==null&&!f.mode))flags.push('A mode did not meet the residual check. Its shape is withheld.');
 return {gaps,message:flags.join(' ')||'Review the mode shape and assumptions. A small factor change alone does not establish convergence.'}
}

function panel(face,nodes,t,E,nu,part,K,fixed,law=null){
 const ids=face.flatMap(id=>Array.from({length:6},(_,j)=>id*6+j));
 const xyz=face.map(i=>nodes[i]),sg=[[-1,-1],[1,-1],[1,1],[-1,1]];
 const ex=unit(sub(xyz[1],xyz[0]).map((v,k)=>v+xyz[2][k]-xyz[3][k]));
 const ez=unit(cross(ex,sub(xyz[3],xyz[0])) .map((v,k)=>v+cross(ex,sub(xyz[2],xyz[1]))[k]));
 const ey=cross(ez,ex),X=xyz.map(v=>dot(v,ex)),Y=xyz.map(v=>dot(v,ey));
 const m=zeros(576),points=[],at=(r,s)=>{
  const N=sg.map(([i,j])=>(1+i*r)*(1+j*s)/4),dr=sg.map(([i,j])=>i*(1+j*s)/4),ds=sg.map(([i,j])=>j*(1+i*r)/4);
  return {N,dr,ds,xr:dot(dr,X),xs:dot(ds,X),yr:dot(dr,Y),ys:dot(ds,Y)}
 };
 const mix=(a,b,f)=>a.map((v,i)=>v*(1-f)+b[i]*f);
 function shear(r,s){
  const q=at(r,s),ds=r===0?q.dr:q.ds,dx=dot(ds,X),dy=dot(ds,Y);
  return Float64Array.from(q.N.flatMap((v,i)=>[...scale(ez,ds[i]),...ey.map((u,j)=>v*(dx*u-dy*ex[j]))]))
 }
 const low=shear(0,-1),high=shear(0,1),left=shear(-1,0),right=shear(1,0);
 const D=E/(1-nu*nu),G=E/(2+2*nu);
 function term(v,c){
  for(let i=0;i<24;i++)if(v[i])for(let j=0;j<=i;j++)m[i*24+j]+=c*v[i]*v[j]
 }
 const gauss=[-1/Math.sqrt(3),1/Math.sqrt(3)];
 for(let r of gauss)for(let s of gauss){
  const {N,dr,ds,xr,xs,yr,ys}=at(r,s),J=xr*ys-yr*xs;
  check(J>1e-12,'Degenerate shell panel');
  const B=Array.from({length:7},()=>zeros(24));
  for(let i=0;i<4;i++){
   const a=(dr[i]*ys-ds[i]*yr)/J,b=(ds[i]*xr-dr[i]*xs)/J;
   for(let k=0;k<3;k++){
    const j=i*6+k;
    B[0][j]=a*ex[k];B[1][j]=b*ey[k];B[2][j]=b*ex[k]+a*ey[k];
    B[3][j+3]=a*ey[k];B[4][j+3]=-b*ex[k];B[5][j+3]=b*ey[k]-a*ex[k];
    B[6][j]=.5*(b*ex[k]-a*ey[k]);B[6][j+3]=N[i]*ez[k]
   }
  }
  const sr=mix(low,high,(1+s)/2),ss=mix(left,right,(1+r)/2);
  term(sr.map((v,i)=>(ys*v-yr*ss[i])/J),5/6*G*J*t);
  term(ss.map((v,i)=>(xr*v-xs*sr[i])/J),5/6*G*J*t);
  term(B[6],1e-4*G*J*t);
  const sums=[];
  for(const k of [0,3]){
   const weight=J*(k?t**3/12:t),sum=B[k].map((v,i)=>v+B[k+1][i]);
   term(B[k],D*(1-nu)*weight);term(B[k+1],D*(1-nu)*weight);
   term(sum,D*nu*weight);term(B[k+2],G*weight);
   sums.push(scale(sum,D*(1+nu)*weight))
  }
  points.push({B,N,sums,W:J*t,g:dr.map((v,i)=>[(v*ys-ds[i]*yr)/J,(ds[i]*xr-v*xs)/J])})
 }
 for(let i=0;i<24;i++)if(!fixed.has(ids[i]))for(let j=0;j<=i;j++)if(!fixed.has(ids[j]))
  K.add(ids[i],ids[j],m[i*24+j]*(i!==j&&ids[i]===ids[j]?2:1));
 const f=zeros(24);
 // Total Lagrangian membrane correction. Subtract linear contribution already assembled.
 function membrane(q,u,F,T){
  const dx=[0,0,0],dy=[0,0,0];
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){
   const v=u[ids[i*6+k]];dx[k]+=q.g[i][0]*v;dy[k]+=q.g[i][1]*v
  }
  const inc=[dot(dx,dx)/2,dot(dy,dy)/2,dot(dx,dy)];
  const e=[dot(dx,ex)-q.a,dot(dy,ey)-q.a,dot(dx,ey)+dot(dy,ex)];
  const S=v=>[D*(v[0]+nu*v[1]),D*(v[1]+nu*v[0]),G*v[2]];
  const strain=e.map((v,i)=>v+inc[i]);
  const mat=law?j2(strain,E,nu,law.Y,law.H,q.old):null;
  const s=mat?mat.s:S(strain),s0=S(e);
  if(mat){q.trial=mat.next;q.s=s}
  const cols=[];
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){
   const j=i*6+k,id=ids[j],[x,y]=q.g[i],b=[q.B[0][j],q.B[1][j],q.B[2][j]];
   const c=[b[0]+x*dx[k],b[1]+y*dy[k],b[2]+x*dy[k]+y*dx[k]];
   F[id]+=q.W*(dot(c,s)-dot(b,s0));
   if(!T||fixed.has(id))continue;
   cols.push({id,x,y,b,c,k});const sc=mat?mat.tan(c):S(c),sb=S(b);
   for(const h of cols){
    const geom=k===h.k?x*h.x*s[0]+y*h.y*s[1]+(x*h.y+y*h.x)*s[2]:0;
    T.add(id,h.id,q.W*(dot(h.c,sc)-dot(h.b,sb)+geom)*(id===h.id&&h!==cols.at(-1)?2:1))
   }
  }
  return inc
 }
 return {part,ids:[...new Set(face)],
  commit(){for(const q of points)q.old=q.trial},
  plastic(){return Math.max(...points.map(q=>q.old?.p||0))},
  geometric(u,M){
   const a=ids.map(j=>u[j]);
   for(const q of points){
    const xx=dot(q.B[0],a)-q.a,yy=dot(q.B[1],a)-q.a,xy=dot(q.B[2],a);
    const sx=D*(xx+nu*yy),sy=D*(yy+nu*xx),tau=G*xy;
    for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
     const [x,y]=q.g[i],[r,s]=q.g[j],v=q.W*(sx*x*r+sy*y*s+tau*(x*s+y*r));
     for(let k=0;k<3;k++){
      const l=ids[6*i+k],m=ids[6*j+k];
      if(!fixed.has(l)&&!fixed.has(m))M.add(l,m,v*(l===m&&i!==j?2:1))
     }
    }
   }
  },
  correct(u,F,T){for(const q of points)membrane(q,u,F,T)},
  heat(temp,ref,alpha,rhs){
   f.fill(0);
   for(const q of points){
    let mid=0,grad=0;
    for(let j=0;j<4;j++){
     const i=2*face[j];mid+=q.N[j]*(.5*(temp[i]+temp[i+1])-ref);grad+=q.N[j]*(temp[i+1]-temp[i])/t
    }
    q.a=alpha*mid;q.b=alpha*grad;
    for(let j=0;j<24;j++)f[j]+=q.a*q.sums[0][j]+q.b*q.sums[1][j]
   }
   ids.forEach((id,j)=>rhs[id]+=f[j])
  },
  recover(u,res,green=false){
   const a=ids.map(j=>u[j]);
   for(let i=0;i<24;i++){
    let F=-f[i];
    for(let j=0;j<24;j++)F+=m[Math.max(i,j)*24+Math.min(i,j)]*a[j];
    res[ids[i]]+=F
   }
   let peak=0;
   for(const q of points){
    const e=q.B.map(v=>dot(v,a));if(green)membrane(q,u,res).forEach((v,i)=>e[i]+=v);
    for(const z of [-t/2,t/2]){
     const xx=e[0]+z*e[3]-q.a-z*q.b,yy=e[1]+z*e[4]-q.a-z*q.b;
     const sx=law?q.s[0]+D*z*(e[3]-q.b+nu*(e[4]-q.b)):D*(xx+nu*yy);
     const sy=law?q.s[1]+D*z*(e[4]-q.b+nu*(e[3]-q.b)):D*(yy+nu*xx);
     const tau=law?q.s[2]+G*z*e[5]:G*(e[2]+z*e[5]);
     peak=Math.max(peak,Math.sqrt(sx*sx+sy*sy-sx*sy+3*tau*tau)/1e6)
    }
   }
   return peak
  }
 }
}
function shells(p,x){
 const n=({a:12,b:20,c:28,g:24,h:36,d:64,e:80,f:96})[x.assemblyMesh],R=p.diameter/2,H=p.height,L=p.level;
 const gauges=root.Analysis74.walls(p),closed=p.roofType!=='Open',rise=p.roofType==='Cone roof'?p.rise:0;
 const pos=(...a)=>a.every(v=>Number.isFinite(v)&&v>0),non=(...a)=>a.every(v=>Number.isFinite(v)&&v>=0);
 check(n&&pos(R,H,p.count,p.bottom,p.density,p.liquidDensity)&&R<=100&&H<=100&&Number.isInteger(p.count)&&p.count<=20&&gauges.length===p.count&&pos(...gauges),'Set assembly mesh, geometry, densities and each plate gauge (up to 20 courses).');
 check(['Flat roof','Cone roof','Open'].includes(p.roofType)&&!x.deck&&(!closed||pos(p.roof))&&non(rise,L)&&L<=H&&(p.roofType!=='Cone roof'||rise>0),'Use a fixed flat or cone roof with gauge and rise, or open tank. Check liquid level and remove floating deck.');
 check(non(x.press,x.wind,x.solar,x.azimuth,x.alpha,x.nu)&&x.vac===0&&x.nu<.5&&x.azimuth<=360&&pos(x.E,x.k,x.cp,x.hi,x.ho,x.time,x.groundFilm)&&(!closed||pos(x.gasFilm))&&(!closed?x.press===0:non(x.roofQ)),'Check E, Poisson ratio, thermal properties, film coefficients, wind, solar, pressure, roof load and explicit zero vacuum.');
 check([x.ref,x.inside,x.outside,x.groundT,...(closed?[x.gasT]:[])].every(v=>Number.isFinite(v)&&v>-273&&v<=1500),'Supply all boundary temperatures in °C.');
 check(Math.max(...gauges,p.bottom,closed?p.roof:0)<Math.min(200,R*100)&&x.time<=604800&&x.press<=100&&x.wind<=20&&x.solar<=5000,'Outside linear study range');
 const E=x.E*1e6,G=E/(2*(1+x.nu)),alpha=x.alpha*1e-6,da=2*Math.PI/n,az=x.azimuth*Math.PI/180,dr=n>=64?n/2:n/4;
 const directed=x.sunAz120!=null||x.sunEl120!=null;
 if(directed)check(non(x.sunAz120,x.sunEl120)&&x.sunAz120<=360&&x.sunEl120<=90,'Specify solar azimuth 0–360° and elevation 0–90° together.');
 const sa=x.sunAz120*Math.PI/180,se=x.sunEl120*Math.PI/180;
 const variable=['wave','ramp'].includes(x.cycle);
 if(variable)check([x.endAir,x.endLiquid,...(closed?[x.endGas]:[])].every(t=>Number.isFinite(t)&&t>-273&&t<=1500)&&non(x.endSun)&&x.endSun<=5000,'Supply final ambient, liquid, solar and (closed roof) gas conditions.');
 if(x.blanket)check(pos(x.blanket,x.blanketK)&&x.blanket<1000,'Check insulation thickness and conductivity.');
 const external=x.blanket?1/(1/x.ho+x.blanket*.001/x.blanketK):x.ho;
 const nodes=[],faces=[],edges=[],rings=[],shears=[];
 function ring(r,z){
  const ids=[];
  for(let j=0;j<(r?n:1);j++){ids.push(nodes.length);nodes.push([r*Math.cos(j*da),r*Math.sin(j*da),z])}
  if(r){
   const base=ids[0];
   for(let j=0;j<n;j++)ids[j]=base+(j<=n/2?Math.max(0,2*j-1):2*(n-j));
   const original=nodes.slice(base);
   ids.forEach((id,j)=>nodes[id]=original[j])
  }
  rings.push({ids,r,z,at:j=>ids[j%ids.length]})
 }
 ring(0,0);
 check(!p.annular||(p.annular<R&&p.annular>0&&pos(p.annularThickness)),'Confirm annular width and gauge.');
 const radius=R-(p.annular||0);
 const rows=n>=64?Math.ceil(dr*2/3):Math.ceil(dr/3);
 for(let i=1;i<=rows;i++)ring(radius*(1-(1-i/rows)**2),0);
 if(p.annular){const segments=Math.max(2,Math.ceil(rows*Math.sqrt(p.annular/R)));for(let i=1;i<=segments;i++)ring(radius+p.annular*(1-(1-i/segments)**2),0)}
 const floorEnd=rings.length-1;
 const elevations=new Set([0,H]);
 for(let i=1;i<p.count;i++)elevations.add(i*H/p.count);
 if(L>0&&L<H)elevations.add(L);
 const levels=[...elevations].sort((a,b)=>a-b);
 for(let i=1;i<levels.length;i++){
  let h=levels[i]-levels[i-1];check(h>1e-5*H,'Resolve near-coincident liquid and course boundaries');
  let m=Math.max(1,Math.ceil(h*dr/H-1e-9));
  for(let j=1;j<=m;j++)ring(R,levels[i-1]+h*(.5-.5*Math.cos(Math.PI*j/m)))
 }
 const roofRows=x.arc153&&x.radial153===9?9:dr;
 if(closed)for(let i=1;i<=roofRows;i++)ring(R*(.5+.5*Math.cos(Math.PI*i/roofRows)),H+rise*(.5-.5*Math.cos(Math.PI*i/roofRows)));
 const snow155=snowLoad155(p,x,n);
 const imperf155=x.offset155??0;
 check(Number.isFinite(imperf155),'Provide a finite roof offset.');
 if(imperf155!==0){
  check(p.roofType==='Cone roof'&&x.geom121==='green'&&!x.frameType&&!x.supportMode&&!x.mat150&&x.areaCol150==null&&!x.buck150,'Use an unframed cone, elastic Green shell and rigid floor. Disable linear buckling.');
  check(Number.isInteger(x.wave155)&&x.wave155>=1&&x.wave155<=n/4&&non(x.axis155)&&x.axis155<360&&Math.abs(imperf155)<=Math.min(p.roof,.025*rise*1000),'Set 4 or more sectors per wave, axis 0 to <360° and offset within one roof gauge and 2.5% of rise.');
  for(const ring of rings.slice(-roofRows))for(let j=0;j<ring.ids.length;j++)nodes[ring.at(j)][2]+=roofOffset155(ring.r,R,j*da,imperf155,x.wave155,x.axis155)
 }
 const green=x.geom121==='green',eps=x.emis121??0;
 check(non(eps)&&eps<=1&&!(eps&&x.blanket),'Use emissivity 0–1 with bare surfaces only.');
 check(!green||n<=36,'Nonlinear membrane supports 12–28 sectors plus 36.');
 const plastic=x.mat150==='j2',buckle=x.buck150==='yes';
 check(!plastic||(green&&pos(x.yield150)&&non(x.hard150)&&x.yield150<x.E&&x.hard150<x.E),'J2 needs Green strain, positive initial yield, and hardening 0 ≤ H < E in MPa.');
 check(!buckle||(!x.supportMode&&n<=28&&!x.frameType),'Elastic buckling screen needs rigid floor, 12–28 sectors and no frame members.');
 const law=plastic?{Y:x.yield150*1e6,H:x.hard150*1e6}:null;
 let criticalFactor=null;
 const rad=zeros(nodes.length*2);
 const count=nodes.length,nd=count*6,matrix=band(nd,6*(n+3)),B=band(2*count,2*n+2);
 const cap=zeros(2*count),sink=zeros(2*count),change=zeros(2*count),source=zeros(2*count),load=zeros(nd),fixed=new Set([0,1,7]),masses={};
 // Prescribed no vertical movement under the floor, central in-plane pin,
 // tangential restraint on one radius. No clamped shell rotation.
 const contact=x.supportMode==='soil',bed=zeros(count),ties=new Set();
 // Reverse equation ordering for soil support. Eliminate the superstructure once.
 const K=contact&&!green?{add:(i,j,v)=>matrix.add(nd-1-i,nd-1-j,v)}:matrix;
 if(contact){
  check(pos(x.bed)&&Number.isInteger(x.tieN)&&x.tieN>=0&&(!x.tieN||(x.tieN>=3&&n%x.tieN===0&&pos(x.tieK))),'Set soil stiffness and tie count. Use zero or at least three ties with stiffness and count dividing sector count.');
  for(let j=0;j<x.tieN;j++)ties.add(rings[floorEnd].at(j*n/x.tieN))
 }else for(let i=0;i<count;i++)if(nodes[i][2]===0)fixed.add(6*i+2);
 for(let i of fixed)K.add(i,i,1);
 function conductor(i,j,g){B.add(i,i,g);B.add(j,j,g);B.add(i,j,-g)}
 for(let k=1;k<rings.length;k++){
  const a=rings[k-1],b=rings[k],r=(a.r+b.r)/2,z=(a.z+b.z)/2,s=Math.hypot(a.r-b.r,b.z-a.z);
  const floor=k<=floorEnd,wall=!floor&&a.r===b.r,course=Math.floor(z*p.count/H);
  const ann=floor&&p.annular>0&&r>R-p.annular;
  const part=ann?'Annulus':floor?'Floor':wall?'Course '+(course+1):'Roof',t=(ann?p.annularThickness:floor?p.bottom:wall?gauges[course]:p.roof)/1000;
  for(let j=0;j<n;j++){
   const th=da*(j+.5),cs=Math.cos(th),sn=Math.sin(th),q=(b.z-a.z)/s,up=(a.r-b.r)/s;
   const normal=[cs*q,sn*q,up],face=[a.at(j),a.at(j+1),b.at(j+1),b.at(j)];
   const area=r*s*da,mass=area*t*p.density;
   masses[part]=(masses[part]||0)+mass;
   const wet=L>0&&(floor||wall&&z<L),h=wet?x.hi:closed?x.gasFilm:x.ho,T=wet?x.inside:closed?x.gasT:x.outside;
   const ho=floor?x.groundFilm:external,To=floor?x.groundT:x.outside;
   const windFactor=Math.max(0,Math.cos(th-az));
   const light=floor?0:directed?Math.max(0,q*Math.cos(th-sa)*Math.cos(se)+up*Math.sin(se)):wall?windFactor:up;
   const pressure=x.press*1000+Math.max(0,L-z)*p.liquidDensity*9.80665-(wall?windFactor*x.wind*1000:0);
   for(let l=0;l<4;l++){
    const id=face[l],u=2*id;
    const w=area*(l<2?2*a.r+b.r:2*b.r+a.r)/(6*(a.r+b.r));
    if(contact&&floor)bed[id]+=x.bed*1e6*w;
    cap[u]+=w*t*p.density*x.cp/2;cap[u+1]+=w*t*p.density*x.cp/2;
    if(!floor)rad[u+1]+=eps*5.670374419e-8*w;
    sink[u]+=h*w;source[u]+=h*T*w;sink[u+1]+=ho*w;source[u+1]+=(ho*To+x.solar*light)*w;
    if(variable){
     change[u]+=h*w*((wet?x.endLiquid:closed?x.endGas:x.endAir)-T);
     if(!floor)change[u+1]+=w*(ho*(x.endAir-To)+(x.endSun-x.solar)*light)
    }
    conductor(u,u+1,w*x.k/t);
    for(let m=0;m<3;m++)load[id*6+m]+=normal[m]*w*pressure;
    load[id*6+2]-=w*(t*p.density*9.80665+(!floor&&!wall?(x.roofQ+snow155[j])*1000*up:0))
   }
   for(const l of [0,1]){
    conductor(2*a.at(j)+l,2*b.at(j)+l,x.k*t*r*da/(2*s));
    for(const ring of [a,b])if(ring.r)conductor(2*ring.at(j)+l,2*ring.at(j+1)+l,x.k*t*s/(4*ring.r*da))
   }
   faces.push(panel(face,nodes,t,E,x.nu,part,K,fixed,law))
  }
 }
 function beam(a,b,width,t,normal,part){
  const v=sub(nodes[b],nodes[a]),l=len(v),u=unit(v),y=unit(cross(normal,u)),z=cross(u,y);
  const A=t*width,iy=A*t*t/12,iz=A*width*width/12;
  const f=x.k*A/l;
  const side=part==='Rim'?1:0;
  conductor(2*a+side,2*b+side,f);
  const mass=A*l*p.density;
  for(const id of [a,b]){cap[2*id+side]+=mass*x.cp/2;load[6*id+2]-=mass*9.80665/2}
  masses[part]=(masses[part]||0)+mass;
  const ids=Array.from({length:12},(_,j)=>6*(j<6?a:b)+j%6),O=[0,0,0],modes=[];
  function mode(k,...vectors){
   const v=vectors.flat();modes.push({k,v});
   for(let i=0;i<12;i++)if(v[i]&&!fixed.has(ids[i]))for(let j=0;j<=i;j++)if(v[j]&&!fixed.has(ids[j]))K.add(ids[i],ids[j],k*v[i]*v[j])
  }
  mode(E*A/l,scale(u,-1),O,u,O);
  const d=Math.min(t,width),w=Math.max(t,width);mode(G*w*d**3*(1/3-.21*d/w*(1-(d/w)**4/12))/l,O,scale(u,-1),O,u);
  for(const [axis,trans,I] of [[y,scale(z,-1),iy],[z,y,iz]]){
   mode(E*I/l,O,scale(axis,-1),O,axis);
   mode(3*E*I/l,scale(trans,2/l),axis,scale(trans,-2/l),axis)
  }
  edges.push({part,side,a,b,l,A,t,width,iy,iz,ids,modes})
 }

 if(x.frameType){
  check(['rim','both'].includes(x.frameType)&&pos(x.rimWidth,x.rimDepth)&&Math.max(x.rimWidth,x.rimDepth)<R*100,'Set rim dimensions below 10% of radius.');
  const ix=rings.length-1-(closed?roofRows:0),rim=rings[ix];
  for(let j=0;j<n;j++)beam(rim.at(j),rim.at(j+1),x.rimWidth/1000,x.rimDepth/1000,[0,0,1],'Rim');
  if(x.frameType==='both'){
   check(closed&&pos(x.rafWidth,x.rafDepth)&&Math.max(x.rafWidth,x.rafDepth)<R*100,'Rafters require a roof and section dimensions below 10% of radius.');
   const rafters=x.rafN??4;
   check(Number.isInteger(rafters)&&rafters>=3&&n%rafters===0,'Rafter count must be at least three and divide every selected sector count.');
   for(let k=ix;k<rings.length-1;k++)for(let j=0;j<n;j+=n/rafters)beam(rings[k].at(j),rings[k+1].at(j),x.rafWidth/1000,x.rafDepth/1000,[0,0,1],'Rafters')
  }
 }
 const col=x.areaCol150!=null||x.inertiaCol150!=null||x.kCol150!=null||x.tempCol150!=null;
 const apex=6*(count-1)+2,length=H+rise;
 let colK=0,colFree=0,euler=0;
 if(col){
  check(closed&&!contact&&pos(x.areaCol150,x.inertiaCol150,x.kCol150)&&Number.isFinite(x.tempCol150)&&x.tempCol150>-273&&x.tempCol150<1500,'Centre column needs a fixed roof, rigid floor, area, inertia, effective length factor and uniform temperature.');
  colK=E*x.areaCol150*1e-6/length;colFree=alpha*(x.tempCol150-x.ref)*length;
  euler=Math.PI**2*E*x.inertiaCol150*1e-12/(x.kCol150*length)**2/1000;
  K.add(apex,apex,colK);
  masses.Column=x.areaCol150*1e-6*length*p.density;
  load[apex]-=masses.Column*9.80665/2;load[2]-=masses.Column*9.80665/2
 }
 const history=[];const steps=x.timeSteps==='40'?40:x.timeSteps==='20'?20:10,dt=x.time/steps;
 for(let i=0;i<cap.length;i++)B.add(i,i,cap[i]/dt+sink[i]);
 const heat=eps?null:B.factor(),frames=[];
 const transition154=['adaptive','fine','r64','r128'].includes(x.path152),div154=x.path152==='fine'?32:x.path152==='r64'?64:x.path152==='r128'?128:16;
 const transitions154=[];let probe154=false;
 const path152=x.path152==='energy'||transition154;
 if(path152)check(green&&!plastic&&!contact&&p.roofType==='Cone roof','Choose Green elastic cone panels and rigid floor for energy continuation.');
 let events152=0;const trace152=[];
 let state=zeros(nd);
 function deform(rhs){
  // Residual K u + nonlinear correction - applied and thermal loads.
  const F=zeros(nd),max=v=>v.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
  const residual=(u,T)=>{
   F.fill(0);for(const face of faces)face.correct(u,F,T);
   const v=K.times(u);
   if(contact)for(const i of supports){
    const j=6*i+2,k=u[j]<=0?bed[i]:ties.has(i)?x.tieK*1e6:0;
    if(T)T.add(j,j,k);
    v[j]+=k*u[j]
   }
   for(let i=0;i<nd;i++)v[i]=fixed.has(i)?0:rhs[i]-F[i]-v[i];
   return v
  };
  if(path152&&!probe154){
   // Conservative elastic panels. Exact line work by two-point Gauss integration of cubic internal force.
   const tol=1e-8*Math.max(1,max(rhs));
   let shift=0;
   for(let it=0;it<100;it++){
    const T=K.copy(),r=residual(state,T),norm=max(r);
    let solve;
    try{solve=T.copy().factor();shift=0}catch{
     events152++;
     shift=Math.max(.001,shift/2);
     while(shift<=128){
      const M=T.copy();
      M.axpy(shift,K);
      try{solve=M.factor();break}catch{shift*=2}
     }
     check(solve,'No descent metric. Stability review required.')
    }
    if(!shift&&norm<=tol){
     check(max(state.filter((v,i)=>i%6>=3))<.15,'Rotation exceeds the small-rotation bending model.');
     const potential155=transition154?-.5*(dot(state,residual(scale(state,.5-Math.sqrt(1/12))))+dot(state,residual(scale(state,.5+Math.sqrt(1/12))))):null;
     return {u:state,iterations:it,residual152:norm,potential155}
    }
    let d=solve(r),slope=dot(d,r);
    const point=a=>state.map((v,i)=>v+a*d[i]);
    let ok=false;
    for(let a=1;a>=1/4096;a/=2){
     const gain=(dot(d,residual(point(a*(.5-Math.sqrt(1/12)))))+dot(d,residual(point(a*(.5+Math.sqrt(1/12))))))/2;
     if(gain>1e-4*slope){state=point(a);ok=true;break}
    }
    check(ok,'Energy line search stopped.')
   }
   throw Error('Energy iteration limit. No accepted equilibrium.')
  }
  for(let it=0;it<30;it++){
   const T=K.copy(),r=residual(state,T),norm=max(r);
   if(norm<=1e-8*Math.max(1,max(rhs))){
    try{T.factor()}catch{throw Error('Non-positive tangent at equilibrium. Stability review required.')}
    check(max(state.filter((v,i)=>i%6>=3))<.15,'Rotation exceeds the small-rotation bending model.');
    const potential155=transition154?-.5*(dot(state,residual(scale(state,.5-Math.sqrt(1/12))))+dot(state,residual(scale(state,.5+Math.sqrt(1/12))))):null;
     return {u:state,iterations:it,residual152:norm,potential155}
   }
   let du;
   try{du=T.factor()(r)}catch{throw Error('Non-positive tangent at Newton step '+(it+1)+'. Check mesh, restraints, roof support and stability. No nonlinear result.')}
   let accepted=false;
   for(let a=1;a>=1/1024;a/=2){
    const trial=state.map((v,i)=>v+a*du[i]);
    if(max(residual(trial))<norm){state=trial;accepted=true;break}
   }
   check(accepted,'Nonlinear line search failed. Check stability, loads and restraint.')
  }
  throw Error('Nonlinear equilibrium not reached in 30 iterations.')
 }
 const refK=buckle?K.copy():null;
 let structure=contact||green?null:K.factor(),activeBed=bed.map(v=>v>0?1:0);
 const start=contact?nd-6*(rings[floorEnd].at(0)+n):0;
 const raw=contact?matrix.tail(start):null;
 let changedFrom=0;
 const supports=Array.from(bed.keys()).filter(i=>bed[i]>0);
 function resolve(rhs){
  if(!contact)return green?deform(rhs):{u:structure(rhs)};
  for(let it=1;it<=24;it++){
   if(!green&&!structure){
    check(supports.some(i=>activeBed[i])||ties.size,'Complete uplift without anchorage.');
    matrix.reset(start,raw);
    const trial=K;
    for(const i of supports)trial.add(6*i+2,6*i+2,activeBed[i]?bed[i]:ties.has(i)?x.tieK*1e6:0);
    const backsolve=matrix.factor(changedFrom);
    structure=load=>backsolve(load.slice().reverse()).reverse();
    changedFrom=start
   }
   const sol=green?deform(rhs):{u:structure(rhs)},u=sol.u,reaction=zeros(count);
   let changed=false,peakTie=0,lift=0,pressure=0,openNodes=0;
   for(const i of supports){
    const dz=u[6*i+2],closed=dz<=0;
    if(!green&&Math.abs(dz)>1e-12&&closed!==!!activeBed[i]){activeBed[i]=+closed;changed=true}
    const value=closed?-bed[i]*dz:ties.has(i)?-x.tieK*1e6*dz:0;
    if(dz>1e-9)openNodes++;
    reaction[i]=value;peakTie=Math.max(peakTie,-value/1000);lift=Math.max(lift,dz*1000);pressure=Math.max(pressure,-x.bed*1000*dz)
   }
   if(!changed){
    let soil=0,compressed=0,totalArea=0;
    const floorReactions=supports.map(i=>{
     const area=bed[i]/(x.bed*1e6),dz=u[6*i+2];
     totalArea+=area;if(dz<0)compressed+=area;
     soil+=Math.max(0,reaction[i]);
     return [i,area,dz*1000,Math.max(0,-x.bed*1000*dz),Math.max(0,-reaction[i]/1000)]
    });
    const tieForces=Array.from(ties,(id,i)=>({id,angle:360*i/ties.size,forceKN:Math.max(0,-reaction[id]/1000)}));
    const tieKN=tieForces.reduce((s,t)=>s+t.forceKN,0);
    return {...sol,reaction,contactResult:{iterations:sol.iterations??it,openNodes,peakTieKN:peakTie,liftMM:lift,pressureKPa:pressure,soilKN:soil/1000,tieKN,netKN:soil/1000-tieKN,areaM2:totalArea,compressedM2:compressed,floorReactions,tieForces}}
   }
   structure=null
  }
  throw Error('Soil contact did not stabilise. Review stiffness, loading and restraint.')
 }
 let prev=zeros(cap.length).fill(x.ref),energyResidual=0;
 for(let step=1;step<=steps;step++){
  const fraction=x.cycle==='wave'?(1-Math.cos(2*Math.PI*step/steps))/2:step/steps;
  const current=variable?source.map((v,i)=>v+fraction*change[i]):source;
  const thermal=current.map((v,i)=>v+prev[i]*cap[i]/dt),rhs=load.slice();
  const ambient=273.15+x.outside+(variable?fraction*(x.endAir-x.outside):0);
  let temp=eps?prev:heat(thermal),radSteps=0;
  if(eps){
   for(;;){
    check(++radSteps<=16,'Radiation iteration failed');
    const T=B.copy(),b=thermal.slice();
    for(let i=0;i<rad.length;i++)if(rad[i]){
     const k=temp[i]+273.15,d=4*rad[i]*k**3;
     T.add(i,i,d);b[i]+=d*temp[i]+rad[i]*(ambient**4-k**4)
    }
    const u=T.factor()(b);check(u.every(v=>Number.isFinite(v)&&v>-273.15),'Temperature outside physical range');
    const diff=u.reduce((a,v,i)=>Math.max(a,Math.abs(v-temp[i])),0);temp=u;
    if(diff<1e-8)break
   }
  }
  let balance=0,power=0;
  for(let i=0;i<cap.length;i++){
   const net=current[i]-sink[i]*temp[i]+rad[i]*(ambient**4-(temp[i]+273.15)**4);balance+=(temp[i]-prev[i])*cap[i]/dt-net;power+=Math.abs(net)
  }
  check(Math.abs(balance)<1e-5*Math.max(1,power),'Thermal residual exceeded');
  energyResidual=Math.max(energyResidual,Math.abs(balance));
  function increment(fraction,probe=false){
   const field=fraction===1?temp:temp.map((v,i)=>prev[i]+fraction*(v-prev[i]));
   const applied=step===1&&(fraction<1||probe)?load.map(v=>fraction*v):rhs;
   if(applied===rhs)rhs.set(load);
   for(const face of faces)face.heat(field,x.ref,alpha,applied);
   for(const e of edges){
    e.free=alpha*((field[2*e.a+e.side]+field[2*e.b+e.side])/2-x.ref)*e.l;
    const m=e.modes[0];e.ids.forEach((id,j)=>applied[id]+=m.k*m.v[j]*e.free)
   }
   if(col)applied[apex]+=colK*colFree*(step===1?fraction:1);
   for(const i of fixed)applied[i]=0;
   if(probe)return applied;
   if(buckle&&step===steps&&fraction===1&&!criticalFactor){
    const kg=band(nd,6*(n+3)),elastic=refK.copy().factor()(applied);
    for(const face of faces)face.geometric(elastic,kg);
    criticalFactor=stability(refK,kg);
    criticalFactor.mode=mode151(refK,kg,nd,criticalFactor)
   }
   const result=resolve(applied);
   if(plastic)for(const face of faces)face.commit();
   return result
  }
  if(x.arc153){
   check([.025,.05,.1].includes(x.ds153??.05),"Select a valid arc step.");
   check(green&&!contact&&!plastic&&!buckle&&p.roofType==='Cone roof'&&n<=36,'Use a rigid base and elastic Green cone panels for continuation.');
   function evaluate(u,l){
    const rhs=increment(l,true),m=K.copy(),forces=zeros(nd),ku=K.times(u);
    for(const face of faces)face.correct(u,forces,m);
    const r=rhs.map((v,i)=>fixed.has(i)?0:v-ku[i]-forces[i]);
    const mag=v=>v.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
    const error=mag(r)/Math.max(1,mag(rhs));
    // At fixed displacement both thermal stress and dead load are affine in the multiplier.
    const next=increment(l+1,true),delta=zeros(nd);
    for(const face of faces)face.correct(u,delta);
    const p=next.map((v,i)=>fixed.has(i)?0:v-rhs[i]-delta[i]+forces[i]);
    return {...signed153(m,nd),error,r,p}
   }
   const roof=nodes.map((v,i)=>v[2]>=H-1e-8?6*i+2:-1).filter(i=>i>=0);
   const arc=arc153(nd,evaluate,u=>{
    check(u.every((z,i)=>Number.isFinite(z)&&(i%6<3||Math.abs(z)<.15)),'Rotation limit');
    const dz=roof.map(i=>1000*u[i]);return [Math.min(...dz),Math.max(...dz),1000*u[apex]]
   },160,x.ds153||.05);
   return {rows:arc.rows,reason:arc.reason,sectors:n}
  }
  let solution,substeps=1;
  const prior=state;
  try{
   if(transition154&&step===1){
    // Follow positive tangents first. A rejected trial never becomes an accepted state.
    let fraction=0,delta=1/div154,totalIt=0,last155=null,prior155=0;
    const floor=1/256;
    while(fraction<1){
     const before=events152,backup=state;
     while(delta>1-fraction)delta/=2;
     if(last155&&x.predict155==='yes'){
      const ratio=Math.min(1,delta/prior155);
      state=backup.map((v,j)=>v+ratio*(v-last155[j]))
     }
     probe154=true;
     let cause='';
     try{solution=increment(fraction+delta)}
     catch(e){
      state=backup;cause=e.message;
      if(!/tangent|line search|equilibrium not reached/.test(cause))throw e;
      if(delta>floor){delta/=2;continue}
      probe154=false;
      solution=increment(fraction+delta)
     }finally{probe154=false}
     const z=nodes.map((pt,i)=>pt[2]>=H-1e-8?state[i*6+2]*1000:null).filter(v=>v!=null);
     const travel=nodes.reduce((m,pt,i)=>pt[2]<H-1e-8?m:Math.max(m,Math.abs(state[i*6+2]-backup[i*6+2])*1000),0);
     totalIt+=solution.iterations;
     if(cause)transitions154.push({lo:fraction,hi:fraction+delta,cause,travel});
     last155=cause?null:backup;prior155=delta;
     fraction+=delta;
     trace152.push([fraction,Math.min(...z),Math.max(...z),state[apex]*1000,events152-before,solution.iterations,solution.residual152,travel,Number(Boolean(cause))]);
     delta=Math.min(1/(div154*(transitions154.length?2:1)),delta*2)
    }
    substeps=trace152.length;solution.iterations=totalIt
   }else if(path152&&step===1){

    let totalIt=0;
    for(let j=1;j<=8;j++){
     const before=events152;
     solution=increment(j/8);totalIt+=solution.iterations;
     const z=nodes.map((pt,i)=>pt[2]>=H-1e-8?state[i*6+2]*1000:null).filter(v=>v!=null);
     trace152.push([j/8,Math.min(...z),Math.max(...z),state[apex]*1000,events152-before,solution.iterations,solution.residual152]);
    }
    substeps=8;solution.iterations=totalIt
   }else solution=increment(1)
  }catch(e){
   const label=n+' sectors, step '+step+' of '+steps+' · ';
   if(transition154)throw Error(label+'Adaptive path stopped. Last accepted initial fraction '+(trace152.at(-1)?.[0]||0)+' · '+e.message);
   if(path152)throw Error(label+"Energy path stopped after "+trace152.length+" of 8 initial stations. "+e.message);if(!green)throw Error(label+e.message);
   state=prior;substeps=0;let iterations=0;
   for(let k=1;k<=8;k++){
    const target=k/8;
    let current=(k-1)/8,delta=1/8;
    while(current<target){
     const backup=state;
     try{
      solution=increment(current+delta);iterations+=solution.iterations;
      current+=delta;substeps++;delta=Math.min(target-current,2*delta)
     }catch(err){
      state=backup;
      if(delta<=1/128||!/tangent|line search|equilibrium not reached/.test(err.message)){
       const path=step===1?'initial load and thermal increment':'thermal increment at fixed mechanical load';
       throw Error(label+path+' · last solved '+(current*100).toFixed(3)+'%, stopped at '+((current+delta)*100).toFixed(3)+'% · '+err.message+' This is a numerical stop, not a collapse factor.')
      }
      delta/=2
     }
    }
   }
   solution.iterations=iterations
  }
  prev=temp;
  const u=solution.u,res=load.map(v=>-v);
  const columnKN=col?colK*(colFree-u[apex])/1000:0;
  if(col){res[apex]-=columnKN*1000;res[2]+=columnKN*1000}
  const stress=faces.map(f=>f.recover(u,res,green)),peak=Math.max(...stress),critical=faces[stress.indexOf(peak)].part;
  for(const e of edges){
   const ue=e.ids.map(i=>u[i]);
   const f=e.modes.map(({v,k},i)=>k*(dot(v,ue)-(i?0:e.free)));
   e.modes.forEach(({v},k)=>e.ids.forEach((id,j)=>res[id]+=v[j]*f[k]));
   e.stress=Math.max(...[-1,1].map(sign=>(Math.abs(f[0])/e.A+Math.abs(f[3]+sign*f[2])*e.t/(2*e.iy)+Math.abs(f[5]+sign*f[4])*e.width/(2*e.iz))/1e6));
   check(Number.isFinite(e.stress),'Member recovery failed')
  }
  const reaction=[0,0,0],total=[0,0,0],moment=[0,0,0];let residual=0,force=0,tension=0;
  nodes.forEach((pt,i)=>{
   const resultant=[0,1,2].map(j=>{
    const idx=6*i+j,v=fixed.has(idx)?res[idx]:contact&&j===2?solution.reaction[i]:0;
    if(contact&&j===2)res[idx]-=v;
    if(j===2)tension+=Math.max(0,-v);
    reaction[j]+=v;force+=Math.abs(load[idx]);total[j]+=load[idx]+v;return load[idx]+v
   });
   cross(green?pt.map((v,j)=>v+u[6*i+j]):pt,resultant).forEach((v,j)=>moment[j]+=v+(fixed.has(6*i+3+j)?res[6*i+3+j]:0));
   for(let k=0;k<6;k++)if(!fixed.has(i*6+k))residual=Math.max(residual,Math.abs(res[i*6+k]))
  });
  const momentError=len(moment)/Math.max(R,H)/Math.max(1,force);
  const err=Math.max(len(total),residual)/Math.max(1,force);
  check(momentError<(green ? .001 : 1e-5),'Moment imbalance beyond study limits. Review rotations and mesh.');
  if(contact)check(Math.abs(solution.contactResult.netKN*1000-reaction[2])<1e-6*Math.max(force,1),'Contact force audit failed.');
  check(err<1e-5&&Math.abs(balance)<1e-5*Math.max(1,power)&&Number.isFinite(peak),'Equilibrium or heat balance failed. Reject study.');
  const disp=nodes.map((_,i)=>Array.from(u.slice(i*6,i*6+3),v=>v*1000));
  const plasticField=plastic?faces.map(face=>face.plastic()):[];
  history.push({potential155:solution.potential155,events152,columnKN,plasticMax:Math.max(0,...plasticField),substeps,momentError,radSteps,newton:solution.iterations||0,seconds:step*dt,critical,peak,maxMove:Math.max(...disp.map(len)),insideMax:Math.max(...nodes.map((_,i)=>temp[2*i])),outsideMin:Math.min(...nodes.map((_,i)=>temp[2*i+1])),delta:Math.max(...nodes.map((_,i)=>Math.abs(temp[2*i]-temp[2*i+1]))),member:Math.max(0,...edges.map(e=>Math.abs(e.stress))),tension,err,balance,contactResult:solution.contactResult});
  if(step%(steps/10))continue;
  frames.push({plasticField,contactResult:solution.contactResult,seconds:step*dt,temperature:nodes.map((_,i)=>(temp[2*i]+temp[2*i+1])/2),inner:nodes.map((_,i)=>temp[2*i]),outer:nodes.map((_,i)=>temp[2*i+1]),energyResidual,members:edges.map(e=>e.stress),displacement:disp,stress,peak,critical,maxMove:Math.max(...disp.map(len)),reaction,tension,err,balance});
  prev=temp
 }
 return {nodes,members:edges.map(({a,b,part,side})=>({a,b,part,side})),faces:faces.map(({ids,part})=>({ids,part})),masses,frames,history,sectors:n,steps,criticalFactor,trace152,transitions154,column:col?{euler,apex:count-1}:null}
}
const solverID='TEP-155-branch-1';
async function digest(text){
 check(root.crypto?.subtle,'SHA-256 requires a secure context or localhost.');
 return Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')
}
function canonical(obj){
 return JSON.stringify(obj,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
}
async function verifyStudy(study,expected){
 const {checksum,...payload}=study;
 check(checksum&&checksum===await digest(JSON.stringify(payload)),'Missing checksum or changed file.');
 check(payload.solverID===solverID&&['job','version','p','x'].every(k=>canonical(payload[k])===canonical(expected[k])),'Stale study or different job, inputs or solver.');
 check(payload.data.frames.length===10&&canonical(metricsOf(payload.data))===canonical(payload.metrics.at(-1)),'Inconsistent summary.');
 return true
}
function envelope118(data){
 const groups=new Map();
 data.faces.forEach(({ids,part},i)=>{
  if(!groups.has(part))groups.set(part,{stress:-1,lo:Infinity,hi:-Infinity,delta:0,travel:0});
  const g=groups.get(part);
  for(const t of data.frames){
   if(t.stress[i]>g.stress){g.stress=t.stress[i];g.seconds=t.seconds;g.face=i}
   for(const j of ids){
    g.lo=Math.min(g.lo,t.inner[j],t.outer[j]);g.hi=Math.max(g.hi,t.inner[j],t.outer[j]);
    g.delta=Math.max(g.delta,Math.abs(t.inner[j]-t.outer[j]));
    g.travel=Math.max(g.travel,len(t.displacement[j]))
   }
  }
 });
 return Array.from(groups,([part,g])=>[part,g.face,g.seconds,g.stress,g.travel,g.lo,g.hi,g.delta])
}
// Imperfection of the stress-free roof surface. Nominal thermal and tributary areas are retained.
function snowLoad155(p,x,n){
 const q=zeros(n);
 if(!x.snow155)return q;
 check(['balanced','sector'].includes(x.snow155)&&x.edition==='14'&&x.scope==='standard'&&p.roofType==='Cone roof'&&p.rise>0&&!x.deck&&x.press===0&&x.vac===0&&p.designTemp>=0&&p.designTemp<=93&&Number.isFinite(p.designTemp)&&Number.isFinite(x.ground155)&&x.ground155>=0,'Enter a verified 14th edition cone snow basis or select Report only.');
 q.fill(.84*x.ground155);
 if(x.snow155==='balanced')return q;
 const centre=x.snowAxis155,h=360/n;
 check(Number.isFinite(centre)&&centre>=0&&centre<360,'Enter the snow sector centre from 0 to below 360 degrees.');
 const factor=Math.atan2(2*p.rise,p.diameter)*180/Math.PI<=10?1:1.5;
 for(let j=0;j<n;j++){
  let arc=0;
  for(const angle of [centre-360,centre,centre+360])arc+=Math.max(0,Math.min((j+1)*h,angle+67.5)-Math.max(j*h,angle-67.5));
  q[j]*=factor*arc/h
 }
 return q
}
function roofOffset155(r,R,theta,mm,wave,axis){
 const u=r/R;
 return mm*.001*16*u*u*(1-u)*(1-u)*Math.cos(wave*(theta-axis*Math.PI/180))
}
function compareRoof155(a,b){
 check(a.sectors===b.sectors&&a.nodes.length===b.nodes.length&&a.nodes.every((v,i)=>v.every((c,j)=>c===b.nodes[i][j])),'Compare identical geometry only.');
 const ids=[...new Set(a.faces.filter(v=>v.part==='Roof').flatMap(v=>v.ids))];
 check(ids.length,'Roof required.');
 const aa=a.frames.at(-1).displacement,bb=b.frames.at(-1).displacement;
 const rows=ids.map(i=>[i,...a.nodes[i],...aa[i],...bb[i],len(sub(bb[i],aa[i]))]);
 const max=rows.reduce((p,r)=>r.at(-1)>p.at(-1)?r:p);
 return {rows,max,lo:Math.min(...ids.flatMap(i=>[aa[i][2],bb[i][2]])),hi:Math.max(...ids.flatMap(i=>[aa[i][2],bb[i][2]]))}
}
function showRoof155(area,a,b,save,low,high){
 const info=compareRoof155(a,b),delta=b.history.at(-1).potential155-a.history.at(-1).potential155;
 const faces=a.faces.filter(v=>v.part==='Roof'),diff=info.max.at(-1),z=Math.max(.000001,Math.abs(info.lo),Math.abs(info.hi));
 const R=Math.max(...a.nodes.map(v=>Math.hypot(v[0],v[1]))),aa=a.frames.at(-1).displacement,bb=b.frames.at(-1).displacement;
 const graphs=[low+' divisions',high+' divisions','Vertical difference'].map((label,j)=>{
  const lim=j===2?Math.max(.000001,diff):z;
  const paths=faces.map(({ids})=>{
   const val=ids.reduce((u,i)=>u+(j===2?bb[i][2]-aa[i][2]:(j?bb:aa)[i][2]),0)/ids.length;
   const fill='hsl('+(val<0?8:207)+',75%,'+(96-54*Math.abs(val)/lim)+'%)';
   const pts=ids.map(i=>[100*a.nodes[i][0]/R,-100*a.nodes[i][1]/R].join(',')).join(' ');
   return '<polygon points="'+pts+'" stroke="#2347" stroke-width=".25" fill="'+fill+'"><title>'+val.toFixed(4)+' mm</title></polygon>'
  }).join('');
  return '<div style="flex:1 1 155px;text-align:center"><b>'+label+'</b><svg viewBox="-103 -103 206 206" style="width:100%;display:block" role="img" aria-label="'+label+'">'+paths+'</svg>±'+lim.toPrecision(4)+' mm</div>'
 }).join('');
 area.insertAdjacentHTML('beforeend','<h4>Final roof movement · fixed coordinates</h4><div style="display:flex;gap:12px;flex-wrap:wrap">'+graphs+'</div><p>Mean vertical movement per panel. Red is down, blue is up. The third map subtracts '+low+' from '+high+'. Maximum roof vector difference '+diff.toPrecision(5)+' mm at node '+info.max[0]+'. Potential difference ('+high+' minus '+low+') '+delta.toPrecision(5)+' J at the same final load. Energy alone cannot identify the actual branch.</p><button id="saveNodes155">Export paired roof nodes</button>');
 area.querySelector('#saveNodes155').onclick=()=>save('roof-nodes',[['Node','X m','Y m','Z m',low+' dx mm',low+' dy mm',low+' dz mm',high+' dx mm',high+' dy mm',high+' dz mm','Vector difference mm'],...info.rows])
}
function difference154(a,b){
 check(a.length&&a.length===b.length,'Displacement fields require the same mesh');
 let diff=0,n1=0,n2=0,peak=0;
 for(let j=0;j<a.length;j++){
  check(a[j].length===3&&b[j].length===3&&a[j].every(Number.isFinite)&&b[j].every(Number.isFinite),'Invalid displacement');
  const d=sub(a[j],b[j]);diff+=dot(d,d);n1+=dot(a[j],a[j]);n2+=dot(b[j],b[j]);peak=Math.max(peak,len(d))
 }
 return {pct:100*Math.sqrt(diff/Math.max(n1,n2,1e-30)),peak}
}
function match153(rows){
 let a=[0,0,0];
 for(const b of rows){
  if(b[1]>=1&&a[1]<1)return a[2]+(b[2]-a[2])*(1-a[1])/(b[1]-a[1]);
  a=b
 }
 return null
}
function spread153(values){
 if(values.length<3||!values.every(Number.isFinite))return null;
 const m=Math.max(...values.map(Math.abs));return m?100*(Math.max(...values)-Math.min(...values))/m:null
}
function plot153(c,rows){
 const g=c.getContext('2d'),colors=['#007966','#2450bb','#92511b'],meshes=[...new Set(rows.map(r=>r[0]))];
 const lo=Math.min(0,...rows.map(r=>r[3])),hi=Math.max(0,...rows.map(r=>r[3])),top=Math.max(1,...rows.map(r=>r[2])),bottom=Math.min(0,...rows.map(r=>r[2]));
 g.fillStyle='#fff';g.fillRect(0,0,700,310);g.font='13px sans-serif';
 const X=z=>74+580*(hi-z)/(hi-lo||1),Y=l=>245-194*(l-bottom)/(top-bottom);
 for(let j=0;j<=4;j++){
  const l=bottom+(top-bottom)*j/4,z=hi-(hi-lo)*j/4;
  g.fillStyle='#d6e0e1';g.fillRect(74,Y(l),580,1);g.fillRect(X(z),51,1,194);
  g.fillStyle='#203844';g.fillText(l.toFixed(2),20,Y(l)+4);g.fillText(z.toFixed(2),X(z)-14,265)
 }
 g.fillText('Load factor λ',18,24);g.fillText('Minimum roof Z (mm) · downward to the right',200,295);
 meshes.forEach((n,i)=>{
  g.strokeStyle=g.fillStyle=colors[i];g.fillText(n+' sectors',160+110*i,24);g.lineWidth=2;
  const series=rows.filter(r=>r[0]===n);g.beginPath();g.moveTo(X(0),Y(0));for(const r of series)g.lineTo(X(r[3]),Y(r[2]));g.stroke();
  for(const r of series)if(r[6]){g.fillStyle='#bf3030';g.beginPath();g.arc(X(r[3]),Y(r[2]),3,0,2*Math.PI);g.fill()}
 });
 g.fillStyle='#bf3030';g.fillText('● Indefinite',520,24)
}
function metricsOf(data){
 const max=fn=>Math.max(...(data.history||data.frames).map(fn));
 return [data.sectors,data.nodes.length,max(v=>v.peak),max(v=>v.maxMove),max(v=>v.tension)/1000,max(v=>v.member??Math.max(0,...(v.members||[]))),data.steps||10,max(v=>v.insideMax??Math.max(...(v.inner||v.temperature))),-max(v=>-(v.outsideMin??Math.min(...(v.outer||v.temperature)))),max(v=>v.err),...["pressureKPa","liftMM","peakTieKN"].map(k=>max(v=>v.contactResult?.[k]||0))];
}
function changes(rows){
 return rows.slice(1).map((r,i)=>[2,3,5].map(k=>100*Math.abs(r[k]-rows[i][k])/Math.max(1e-10,Math.abs(r[k]))));
}
if(typeof importScripts==='function'&&typeof document==='undefined'){
 root.onmessage=({data:{p,x,keep}})=>{
  try{
   importScripts('analysis74.js');
   const data=shells(p,x);
   root.postMessage({metrics:x.arc153?null:metricsOf(data),data:keep?data:null});
  }catch(e){root.postMessage({error:e.message})}
 };
}
const shellScope='Experimental 3D faceted shell study. Four-node panels with collapsed centre edges, tied shear, two thermal surfaces, implicit conduction and one-way temperature loading. Green membrane strain allows optional plane-stress J2 plasticity with constant isotropic hardening with linear bending, shear and frame kinematics. Loads retain their original direction. Radiation assumes uniform ambient surroundings. Rigid vertical floor restraint or compression-only Winkler springs and optional tension-only edge ties, centre pin and one tangential restraint. Rigid plate continuity, nominal geometry, surface plane-stress von Mises values. Omits soil coupling, anchor chairs, through-thickness shear stress recovery, local details, penetrations, buckling and seismic dynamics. Optional rectangular beams share plate nodes without offset. Rim follows outer temperature and radial rafters follow inner temperature. Beam normal stress excludes torsional shear and is reported separately. Insulation is a massless exterior resistance. Refined runs use 64, 80 and 96 sectors and require desktop memory. No release.';
const beamScope='Preliminary 3D beam grid with shared nodes, rigid joints, lumped through-wall temperature and linear expansion. Full vertical restraint below the floor, central lateral restraint and anti-rotation. Nominal plates only. Omits contact, local shell effects, nozzle openings, framing, attachments, annulus changes, wind suction, buckling, fatigue and seismic dynamics. Not for design or release.';
function viewer151(area,studies,download,key){
 const available=studies.filter(s=>s.criticalFactor.mode);
 if(!available.length)return;
 area.insertAdjacentHTML('beforeend','<section style="padding:12px 0"><h4>First elastic buckling mode</h4><p>Colour shows relative movement. Shape and sign are illustrative. This is not a displacement prediction.</p><label>Mesh <select id="sector151"></select></label> <label>View <select id="view151"><option>Assembly</option><option>Roof</option><option>Shell</option></select></label> <label>Exaggeration <input type="range" min="0" max="20" value="6" id="scale151"></label> <button id="play151">Animate mode</button> <button id="nodes151">Export mode CSV</button><canvas id="shape151" style="display:block;width:100%;max-width:1050px;touch-action:none;margin:12px auto;border-radius:9px" width="1000" height="580"></canvas><div id="info151"></div></section>');
 const el=k=>area.querySelector('#'+k+'151'),canvas=el('shape'),ctx=canvas.getContext('2d');
 for(const s of available)el('sector').add(new Option(s.sectors+' sectors',String(s.sectors)));
 el('sector').selectedIndex=available.length-1;
 const data=()=>available[el('sector').selectedIndex];
 let yaw=.6,tilt=.56,phase=1,drag,playing=false;
 function draw(){
  const d=data(),m=d.criticalFactor.mode,focus=el('view').selectedIndex;
  const faces=d.faces.filter(a=>!focus||(focus===1?a.part==='Roof':a.part.startsWith('Course')));
  const H=Math.max(...d.nodes.map(p=>p[2])),D=2*Math.max(...d.nodes.map(p=>p[0])),amp=phase*D*Number(el('scale').value)/100;
  const origin=focus===1?H:H/2,s=440/Math.hypot(D,focus===1?0:H);
  const xyz=d.nodes.map(([X,Y,Z],i)=>{
   const u=m.shape[i],x=X+amp*u[0],y=Y+amp*u[1],z=Z+amp*u[2]-origin;
   const r=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
   return [500+s*r,274-s*(z*Math.cos(tilt)-v*Math.sin(tilt)),v*Math.cos(tilt)+z*Math.sin(tilt),len(u)]
  });
  const bg=ctx.createLinearGradient(0,0,0,580);bg.addColorStop(0,'#172f43');bg.addColorStop(1,'#081a26');ctx.fillStyle=bg;ctx.fillRect(0,0,1000,580);
  const colour=v=>'hsl('+(218*(1-v))+' 84% 54%)';
  const polygons=faces.map(({ids})=>({pts:ids.map(i=>xyz[i]),depth:ids.reduce((r,i)=>r+xyz[i][2],0)/ids.length})).sort((a,b)=>a.depth-b.depth);
  for(const {pts} of polygons){
   const [min,max]=[...pts].sort((a,b)=>a[3]-b[3]).filter((_,i)=>i===0||i===pts.length-1);
   ctx.beginPath();pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   const fill=ctx.createLinearGradient(min[0],min[1],max[0],max[1]);
   for(let i=0;i<=6;i++)fill.addColorStop(i/6,colour(min[3]+(max[3]-min[3])*i/6));
   ctx.fillStyle=max[3]-min[3]<1e-7?colour(min[3]):fill;ctx.fill();ctx.strokeStyle='#06152599';ctx.stroke()
  }
  ctx.font='bold 18px sans-serif';ctx.fillStyle='#e2f6ff';ctx.fillText('MODE 01    /    '+d.sectors+' sectors',24,34);
  ctx.fillText('λ  '+m.factor.toFixed(5),836,34);
  if(!faces.length)ctx.fillText('No roof in this model',390,285);
  for(let i=0;i<300;i++){ctx.fillStyle=colour(i/299);ctx.fillRect(350+i,536,1,11)}
  ctx.fillStyle='#daedf3';ctx.font='16px sans-serif';ctx.fillText('0',329,548);ctx.fillText('1',662,548);ctx.fillText('Drag to rotate',24,548);
  const peak=d.nodes[m.peak];
  el('info').textContent='Peak node '+m.peak+' (zero-based) · XYZ '+peak.map(v=>v.toFixed(3)).join(', ')+' m · relative residual '+m.residual.toExponential(2)+' · display amplitude '+el('scale').value+'% of diameter.'
 }
 for(const k of ['sector','scale','view'])el(k).oninput=draw;
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;tilt=Math.min(1.57,Math.max(-1.57,drag[3]+(e.clientY-drag[1])*.012));draw()}};
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
 let raf;
 function tick(t){if(!playing||!canvas.isConnected)return;phase=Math.sin(t*.003);draw();raf=requestAnimationFrame(tick)}
 el('play').onclick=()=>{playing=!playing;el('play').textContent=playing?'Pause mode':'Animate mode';if(playing)raf=requestAnimationFrame(tick);else{cancelAnimationFrame(raf);phase=1;draw()}};
 el('nodes').onclick=()=>{
  const d=data(),m=d.criticalFactor.mode,lines=['node_zero_based,x_m,y_m,z_m,relative_x,relative_y,relative_z,relative_resultant,factor,relative_residual'];
  d.nodes.forEach((v,i)=>lines.push([i,...v,...m.shape[i],len(m.shape[i]),m.factor,m.residual].join(',')));
  download(new Blob([lines.join('\r\n')],{type:'text/csv'}),key+'-'+d.sectors+'-mode.csv')
 };
 draw()
}

function mount({main,p,x,row,version,download,notice,table}){
 const useShell=x.formulation==='shell',scope=useShell?shellScope:beamScope;
 main.innerHTML='<h3>Connected assembly · 3D study</h3><p>'+scope+'</p><p>Set Assembly study and 3D solver inputs, plate thicknesses, roof load and pressure first. Solar flux is a simplified directional wall and overhead roof load. Compare meshes before interpreting results.</p><button id="solve114" class="primary">Solve assembly</button> <button id="compare114">Compare meshes</button>'+(useShell?' <button id="refine114">Refine mesh · desktop</button> <button id="steps114">Compare time steps</button> <button id="audit114">Validate mesh and time</button> <button id="buck114">Compare elastic buckling</button> <details><summary>Post-buckling · equilibrium path</summary><p>Elastic Green cone panels on a rigid base. Compare coupled meshes or isolate circumferential refinement with nine roof divisions. Arc step is dimensionless. Runs stop at the first reference crossing or 160 stations.</p><select id="series114"><option value="one">Selected mesh</option><option value="all">Three meshes</option><option value="fixed">Three meshes · nine roof divisions</option></select> <select id="ds114"><option>0.05</option><option>0.025</option><option>0.1</option></select> <button id="arc114">Trace equilibrium</button> <label>Divisions <select id="div114"><option value="16">16 vs 32</option><option value="32">32 vs 64</option><option value="64">64 vs 128</option></select></label> <button id="pair114">Compare adaptive transitions</button><p>The optional secant predictor extrapolates from two accepted equilibria and resets after energy restarts. To run imperfection sensitivity enter a signed peak offset, integer wave count and axis. The radial envelope is 16u²(1−u)² where u is radius fraction. Leave offset blank for nominal geometry. The adaptive comparison uses the selected mesh with the selected starting divisions. It follows equilibria with positive tangent stiffness and can jump between them. The separate arc trace includes indefinite states.</p></details><button id="stop114" hidden>Cancel</button>':'')+' <label>Verify saved study <input type="file" id="verify114" accept=".json"></label><p id="checked114" role="status"></p><p id="feedback114"   role="status"></p><div id="result114"></div>';
 const get=k=>main.querySelector('#'+k+'114'),area=get('result');
 const f=v=>Number(v.toPrecision(5));
 let active=true,worker,cancel;
 const basis={job:row.id,version,p,x};
 get('verify').onchange=async ev=>{
  const file=ev.target.files[0];if(!file)return;
  const status=get('checked');
  try{
   check(file.size<=80000000,'Study exceeds 80 MB.');
   await verifyStudy(JSON.parse(await file.text()),basis);
   status.textContent='Checksum and current inputs match. No engineering approval implied.'
  }catch(e){status.textContent='Cannot verify · '+e.message}
  ev.target.value=''
 };
 function busy(on){
  for(const k of ['solve','compare','refine','steps','buck','audit','arc','pair','div'])if(get(k))get(k).disabled=on;
  if(get('stop'))get('stop').hidden=!on
 }
 function runWorker(params,keep){
  return new Promise((resolve,reject)=>{
   worker=new Worker('js/assembly114.js?rev=068');
   const done=(v,e)=>{worker.terminate();worker=null;cancel=null;e?reject(new Error(e)):resolve(v)};
   cancel=()=>done(null,'Study cancelled.');
   worker.onerror=e=>done(null,e.message||'Worker failed. Check available memory.');
   worker.onmessage=e=>done(e.data,e.data.error);
   worker.postMessage({p,x:params,keep})
  })
 }
 if(useShell){
  get('pair').onclick=async()=>{
   busy(true);area.replaceChildren();
   const status=get('feedback'),runs=[],summary=[],log=[];
   try{
    check(x.geom121==='green'&&!x.mat150&&!x.supportMode&&p.roofType==='Cone roof','Choose Green membrane, elastic material, a fixed cone roof and a rigid floor.');
    const low=Number(get('div').value),high=low*2;
    for(const count of [low,high]){
     const path152=({16:'adaptive',32:'fine',64:'r64',128:'r128'})[count];
     status.textContent='Adaptive transition study · '+count+' initial divisions · '+(runs.length+1)+' of 2';
     const {data}=await runWorker({...x,path152,buck150:'',arc153:false},true);
     if(!active)return;
     runs.push(data);
     const tr=data.trace152,events=data.transitions154;
     for(const r of tr)log.push([count,...r]);
     summary.push([count,tr.length,events.length,events.length?events.map(t=>t.lo.toFixed(5)+' – '+t.hi.toFixed(5)).join(' / '):'None',f(tr.at(-1)[1]),f(data.history.at(-1).peak)]);
     area.innerHTML='<h4>Adaptive roof transition · '+data.sectors+' sectors</h4>'+table(['Divisions','Stations','Restarts','Restart intervals λ','First step minimum Z mm','Final peak MPa'],summary)+'<p>Intervals mark rejected Newton trials followed by equilibrium searches. They are numerical diagnostics. They do not give a physical collapse load.</p>'
    }
    const comparisons=runs[0].frames.map((a,i)=>{
     const b=runs[1].frames[i],v=difference154(a.displacement,b.displacement);
     return [a.seconds,v.pct,v.peak,a.peak,b.peak]
    });
    const worst=Math.max(...comparisons.map(r=>r[1]));
    const labels=['Time s','Relative field difference %','Largest nodal difference mm',low+' peak MPa',high+' peak MPa'];
    area.insertAdjacentHTML('beforeend','<h4>Displacement field comparison</h4>'+table(labels,comparisons.map(r=>r.map(f)))+'<p>Relative difference uses the norm of the nodal displacement difference divided by the larger field norm. Compare meshes independently. Close values can reflect shared subdivisions.</p><button id="paired154">Export transition CSV</button> <button id="fields154">Export field comparison</button>');
    const save=(name,rows)=>download(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-'+name+'.csv');
    area.querySelector('#paired154').onclick=()=>save('transitions',[['Divisions','Fraction','Min Z mm','Max Z mm','Apex Z mm','Shifted iterations','Iterations','Residual','Nodal jump mm','Energy restart'],...log]);
    area.querySelector('#fields154').onclick=()=>save('fields',[labels,...comparisons]);
    showRoof155(area,runs[0],runs[1],save,low,high);
    if(worst>5)area.insertAdjacentHTML('afterbegin','<p role="alert" style="color:#a12820"><b>Branch review required.</b> The paths exceed the 5% numerical study threshold. Do not average them or use either one for sizing.</p>');
    status.textContent='Study only · maximum field difference '+worst.toPrecision(4)+'% across ten saved times. '+(worst>5?'Step sensitive. ':'')+'No mesh or stability approval.'
   }catch(e){status.textContent='Comparison incomplete · '+e.message}finally{if(active)busy(false)}
  };
  get('arc').onclick=async()=>{
   busy(true);area.replaceChildren();
   const status=get('feedback'),batch=[],labels=['Sectors','Station','Load factor','Min roof Z mm','Max roof Z mm','Apex Z mm','Negative pivots','Relative residual','Corrections','Arc step'];
   try{
    check(x.geom121==='green'&&!x.mat150&&!x.supportMode&&p.roofType==='Cone roof','Choose a cone roof, shell panels, nonlinear Green strain, elastic material and rigid floor.');
    const study=get('series').value;
    const levels=study==='one'?[x.assemblyMesh]:x.frameType==='both'&&[6,12].includes(x.rafN)?['a','g','h']:['b','c','h'];
    const summary=[],values=[];
    for(const [i,key] of levels.entries()){
     status.textContent='Tracing equilibrium path '+(i+1)+' of '+levels.length+'…';
     const {data}=await runWorker({...x,assemblyMesh:key,arc153:true,radial153:study==='fixed'?9:null,buck150:'',ds153:Number(get('ds').value)},true);
     const {rows,sectors,reason}=data;
     batch.push(...rows.map(r=>[sectors,...r]));
     const first=rows.find(r=>r[5]>0),last=rows.at(-1),match=match153(rows);
     values.push(match);
     summary.push([sectors,rows.length,first?first[1].toFixed(4):'None sampled',last?last[1].toFixed(4):'—',match==null?'—':match.toFixed(3),reason]);
     area.innerHTML='<h4>Elastic continuation · first thermal increment</h4>'+table(['Sectors','Stations','First indefinite λ','Last λ','Min Z at λ = 1, mm*','Stop'],summary);
     if(batch.length){
      area.insertAdjacentHTML('beforeend','<p>* First crossing, linearly interpolated. The multiplier scales dead loads and the first thermal increment together. Red points have negative tangent pivots. They indicate an indefinite equilibrium, not usable strength. A positive tangent alone cannot establish safety. This small-rotation model can miss other branches and excludes plasticity, contact and measured imperfections.</p><canvas width="700" height="310" style="width:100%;max-width:700px"></canvas><br><button id="export153">Export arc CSV</button><details><summary>Station results</summary>'+table(labels,batch.map(r=>r.map(v=>Number(v.toPrecision(5)))))+'</details>');
      plot153(area.querySelector('canvas'),batch);
      area.querySelector('#export153').onclick=()=>download(new Blob([[labels,...batch].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-arc.csv')
     }
    }
    const spread=spread153(values);
    status.textContent='Experimental only · '+(levels.length===1?'Compare meshes before interpretation.':spread==null?'Incomplete crossings. No convergence claim.':'Minimum Z spread at reference load '+spread.toFixed(2)+'% of largest magnitude. '+(spread>5?'Mesh sensitive.':'Within 5% study tolerance for displacement only.'))+(batch.some(r=>r[6]>0)?' Indefinite states detected.':'')
   }catch(e){status.textContent=e.message+' Earlier stations, if any, are partial.'}finally{if(active)busy(false)}
  };
  get('audit').onclick=async()=>{
   busy(true);area.replaceChildren();
   const rows=[],labels=['Sectors','Steps','Status','Peak MPa','Travel mm','Max inside °C','Min outside °C','Peak force error','Detail'];
   const paint=()=>{
    area.innerHTML=table(labels,rows)+'<button id="csv151">Export validation CSV</button>';
    main.querySelector('#csv151').onclick=()=>{
     const body=[labels,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
     download(new Blob([body],{type:'text/csv'}),row.jobCode+'-v'+version+'-validation.csv')
    }
   };
   try{
    check(typeof Worker!=='undefined','Run the audit with worker support enabled.');
    const sizes=x.frameType==='both'&&[6,12].includes(x.rafN)?[['a',12],['g',24],['h',36]]:[['a',12],['b',20],['c',28]];
    const cases=[...sizes.map(([a,n])=>[a,n,10]),[...sizes[2],20],[...sizes[2],40]];
    const summaries=[];
    for(const [assemblyMesh,n,t] of cases){
     get('feedback').textContent='Validation run '+(rows.length+1)+' of 5 · '+n+' sectors, '+t+' steps';
     try{
      const {metrics:m}=await runWorker({...x,assemblyMesh,timeSteps:String(t)},false);
      if(!active)return;
      summaries.push(m);rows.push([n,t,'Solved',f(m[2]),f(m[3]),f(m[7]),f(m[8]),m[9].toExponential(3),'Review'])
     }catch(e){
      if(!active||e.message.includes('cancelled'))throw e;
      rows.push([n,t,'Stopped','','','','','',e.message])
     }
     paint()
    }
    if(summaries.length<5){get('feedback').textContent='Incomplete comparison · '+(5-summaries.length)+' stopped. No convergence conclusion. Review the individual messages.';return}
    const delta=(i,j)=>[2,3].map(k=>100*Math.abs(summaries[i][k]-summaries[j][k])/Math.max(1e-10,Math.abs(summaries[j][k])));
    const mesh=delta(1,2),time=delta(3,4);
    get('feedback').textContent='Last-pair change in peak stress / travel · mesh '+mesh.map(v=>f(v)+'%').join(' / ')+' · time '+time.map(v=>f(v)+'%').join(' / ')+'. '+(Math.max(...mesh,...time)>5?'Sensitive above the 5% screening threshold.':'Review individual component peaks and load assumptions. This is not design approval.')
   }catch(e){if(active)get('feedback').textContent=e.message}finally{if(active)busy(false)}
  };
  get('buck').onclick=async()=>{
   busy(true);area.replaceChildren();
   try{
    check(!x.supportMode&&!x.frameType,'Elastic screen requires rigid floor and no rim or rafter beams. Use a separate input set if applicable.');
    const rows=[],studies=[];
    for(const assemblyMesh of ['a','b','c']){
     const params={...x,assemblyMesh,geom121:'',path152:'',mat150:'',buck150:'yes'};
     get('feedback').textContent='Elastic comparison '+(rows.length+1)+' / 3';
     const d=typeof Worker!=='undefined'?(await runWorker(params,true)).data:shells(p,params);
     if(!active)return;
     const r=d.criticalFactor;
     studies.push(d);
     rows.push([d.sectors,d.nodes.length,r.lo,r.hi??'Above scan',r.mode?.factor??'Unavailable',r.mode?.residual??'Unavailable',r.lo<=1?'Review stability':'Review'])
    }
    const summary=compare151(studies.map(d=>d.criticalFactor));
    rows.forEach((r,i)=>r.push(summary.gaps[i]===null?'–':summary.gaps[i].toFixed(2)));
    const labels=['Sectors','Nodes','Lower factor','Upper factor','Mode factor','Residual','Screen','Change %'];
    get('feedback').textContent='Elastic comparison only. All final membrane stresses scale together. Includes thermal stress. Excludes imperfections and plasticity. Mesh dependence limits use. A factor near or below one warrants stability review.';
    area.innerHTML='<p><strong>'+summary.message+'</strong></p>'+table(labels,rows)+'<button id="factor150">Export buckling CSV</button>';
    viewer151(area,studies,download,row.jobCode+'-v'+version);
    main.querySelector('#factor150').onclick=()=>download(new Blob([[labels,...rows].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-buckling.csv')
   }catch(e){if(active)get('feedback').textContent=e.message}finally{if(active)busy(false)}
  };
  get('refine').onclick=()=>run('refine');
  get('steps').onclick=()=>run('steps');
  get('stop').onclick=()=>cancel?.()
 }
 function run(compare){
  busy(true);
  get('feedback').textContent='Solving thermal and structural histories…';area.replaceChildren();
  setTimeout(async()=>{
   if(!active)return;
   try{
    check(useShell||(!x.offset155&&!x.geom121&&!x.path152&&!x.emis121&&!x.mat150&&!x.buck150&&x.areaCol150==null&&x.inertiaCol150==null&&x.kCol150==null&&x.tempCol150==null),'Choose shell panels for nonlinear membranes or radiation.');
    check(useShell||!x.frameType,'Select shell panels to include frame members.');
    check(useShell||(!x.cycle&&!x.blanket&&!x.supportMode),'Soil contact, variable boundary and insulation require shell panels.');
    const temporal=compare==='steps',levels=temporal?['10','20','40']:compare==='refine'?['d','e','f']:compare?(useShell&&x.frameType==='both'&&[6,12].includes(x.rafN)?['a','g','h']:['a','b','c']):[x.assemblyMesh];
    const metrics=[];
    let data;
    for(const [i,key] of levels.entries()){
     const params=temporal?{...x,timeSteps:key}:{...x,assemblyMesh:key};
     get('feedback').textContent='Solving '+(i+1)+' of '+levels.length+' · '+(temporal?key+' increments':({a:12,b:20,c:28,g:24,h:36,d:64,e:80,f:96})[key]+' sectors');
     if(useShell&&typeof Worker!=='undefined'){
      const result=await runWorker(params,i===levels.length-1);
      if(!active)return;
      data=result.data;metrics.push(result.metrics);
     }else{
      check(compare!=='refine','Desktop worker required.');
      data=(useShell?shells:solve)(p,params);metrics.push(metricsOf(data))
     }
    }
    const {frames,nodes,faces}=data,deltas=changes(metrics);
    get('feedback').textContent=(x.geom121?'Green membrane · small rotations · ':'')+(x.emis121?'Ambient radiation · ':'')+'Study only · '+nodes.length+' nodes · '+faces.length+' panels. '+(metrics.some(r=>r[4]>.001)?'Downward restraints required. Check uplift and anchors. ':'')+(useShell?'Face stresses are sampled, not code allowables. Review mesh and time step sensitivity.':'Peak beam normal stress excludes torsional shear. Mesh differences require review.');
    if(compare){
     const last=deltas.at(-1);
     const diff=100*Math.abs(metrics[2][4]-metrics[1][4])/Math.max(1e-6,metrics[2][4]);
     if(diff>5)get('feedback').textContent+=' Downward reaction changed '+f(diff)+'% on the last pair. Do not size anchors from these reactions. ';
     get('feedback').textContent+=' '+(temporal?'Time':'Mesh')+' refinement · changes relative to finer run (plate or grid stress / travel / member stress) '+deltas.map(v=>v.map(n=>f(n)+'%').join(' / ')).join(' → ')+'. '+(Math.max(...last)>5?'Sensitive to '+(temporal?'time steps':'mesh')+'. Do not use peaks.':'Stress and travel within 5% on last pair only. Independent convergence check required.')
    }
    const soil=!!frames[0].contactResult;
    if(soil&&compare){
     const diffs=[10,11,12].map(k=>100*Math.abs(metrics[2][k]-metrics[1][k])/Math.max(1e-8,metrics[2][k]));
     get('feedback').textContent+=' Soil peak / uplift / peak tie changes '+diffs.map(v=>f(v)+'%').join(' / ')+'. '+(Math.max(...diffs)>5?'Support response sensitive. Do not use support peaks.':'Check local bearing and anchors independently.')
    }
    if(useShell&&!soil)get('feedback').textContent+=' Rigid-floor downward reactions are constraints, not anchor loads.';
    area.innerHTML=table(['Sectors','Nodes','Peak MPa','Travel mm',soil?'Tie sum kN':'Downward kN','Member MPa','Steps','Inside max °C','Outside min °C','Imbalance'],metrics.map(r=>r.slice(0,10).map(f)))+
    (soil?table(['Sectors','Soil peak kPa','Lift mm','Peak tie kN'],metrics.map(r=>[r[0],...r.slice(10).map(f)]))+'<button id="floor117">Export foundation CSV</button><div id="ties117"></div>':'')+
    '<select id="metric114" aria-label="Field"><option>Beam normal stress envelope · MPa</option><option>Mean temperature · °C</option><option>Peak travel · mm</option></select> <select aria-label="Component" id="part114"><option>All</option></select> <label><input type="checkbox" id="cut114"> Cut away front</label><label>Time <input type="range" id="time114" min="0" max="9" value="9"></label><label>Deformation scale <input type="range" id="amp114" min="0" max="50" value="0"></label><canvas id="map114" width="960" height="540" style="width:100%;touch-action:none;background:#0c2233;border-radius:10px"></canvas><div style="height:9px;background:linear-gradient(90deg,#0040ff,cyan,#00ff40,yellow,red)"></div><p id="range114"></p><p id="info114"></p><p id="pick114">Drag to rotate. Select a panel for local values.</p><button id="save114">Export study JSON</button>';
    if(useShell){
     const cols=['Plate','Face ID','Peak stress s','MPa','Travel mm','Min °C','Max °C','Max |ΔT| K'],summary=envelope118(data);
     area.insertAdjacentHTML('beforeend','<details><summary>Component peaks · 10 saved times</summary><p>Each maximum is independent. Face index starts at zero. Temperatures include shared nodes. Related reading · API 650 (14th) §§5.2, 5.4–5.6, 5.10 and Annex M. Bending and frames remain elastic.</p>'+table(cols,summary.map(([part,id,...v])=>[part,id,...v.map(a=>f(a))]))+'<button id="parts118">Download component CSV</button></details>');
     if(data.column){
      const peak=Math.max(...data.history.map(r=>r.columnKN))+data.masses.Column*9.80665/2000;
      area.insertAdjacentHTML('beforeend','<p><b>Tied centre column · axial study</b> · base compression '+f(peak)+' kN (negative is tension) · ideal Euler load '+f(data.column.euler)+' kN · mass '+f(data.masses.Column)+' kg. '+(peak>=data.column.euler?'Euler limit reached. ':'')+'Rigid floor and prescribed column temperature. Review seat, bending, local buckling, uplift and foundation separately. Analysis member only, excluded from fabrication quantities.</p>')
     }
     if(data.criticalFactor){
      const {lo,hi}=data.criticalFactor;
      area.insertAdjacentHTML('beforeend','<p><b>Elastic buckling screen · '+(hi===null?'above 128':lo.toFixed(5)+' – '+hi.toFixed(5))+' × final load pattern</b> · first stiffness loss for proportional scaling of all final elastic membrane stresses, including thermal stress. Excludes imperfections, plasticity and load redistribution. This is not a safe load factor.</p>')
     }
     if(x.offset155)area.insertAdjacentHTML('beforeend','<p><strong>Imperfection sensitivity only.</strong> Stress-free roof perturbation '+f(x.offset155)+' mm · '+f(x.wave155)+' waves · '+f(x.axis155)+'° axis. Displacements start from perturbed geometry. Nominal load areas and thermal paths retained.</p>');
     if(x.snow155)area.insertAdjacentHTML('beforeend','<p><strong>Snow added to uniform roof load.</strong> '+(x.snow155==='sector'?'135° sector centred at '+f(x.snowAxis155)+'°':'Balanced over plan')+' · verify pressure combinations separately.</p>');
     if(data.trace152?.length){
      const adapt=data.trace152[0].length===9;
      const cols=['Load fraction','Roof min Z mm','Roof max Z mm','Apex Z mm','Shifted iterations','Iterations','Max residual N or Nm'];if(adapt)cols.push('Nodal jump mm','Energy restart');
      area.insertAdjacentHTML('beforeend','<h4>Elastic post-buckling study · energy path</h4><p>'+data.trace152.length+' stations ramp mechanical load and the first thermal increment together. Negative Z is downward. Shifted search directions help find a local equilibrium. Every accepted station has an unshifted positive tangent. The iteration count cannot establish physical buckling. This path can jump between equilibria and misses unstable branches. Check mesh, imperfections and supports before interpreting results.</p>'+table(cols,data.trace152.map(r=>r.map(v=>Number(v.toPrecision(5)))))+'<button id="pathCsv152">Export load path CSV</button>');
      if(adapt)area.insertAdjacentHTML('beforeend','<p>Adaptive restart count '+data.transitions154.length+'. Load increments are halved down to 1/256 before an energy restart. A restart indicates an unsuccessful trial and cannot establish physical buckling.</p>');
      const jump=Math.max(...data.trace152.map((r,i)=>Math.abs(r[1]-(i?data.trace152[i-1][1]:0))));
      area.insertAdjacentHTML('beforeend','<p role="status" style="color:#a22"><strong>Stability review required.</strong> Largest change in minimum roof Z between stations, including the start, was '+jump.toFixed(2)+' mm. Compare the same case on a finer mesh. A sudden jump can indicate a change of equilibrium or a numerical artefact. Do not infer a collapse load.</p>');
      main.querySelector('#pathCsv152').onclick=()=>download(new Blob([[cols,...data.trace152].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-path.csv')
     }
     if(x.mat150==='j2')area.insertAdjacentHTML('beforeend','<p><b>J2 membrane study</b> · maximum equivalent plastic strain '+(100*data.history.at(-1).plasticMax).toPrecision(4)+'%. Surface stress includes elastic bending. Through-thickness yielding and local connections require separate review.</p>');
     if(data.history){
      const labels=['s','Governing plate','Peak MPa','Travel mm','Inside max °C','Outside min °C','Through-wall |ΔT| K','Member MPa','Downward kN','Force error ratio','Heat error W','Moment error ratio','Newton iterations','Radiation iterations','Load substeps','Max equivalent membrane plastic strain','Centre column axial compression at midpoint kN'];
      const series=data.history.map(h=>[h.seconds,h.critical,h.peak,h.maxMove,h.insideMax,h.outsideMin,h.delta,h.member,h.tension/1000,h.err,h.balance,h.momentError,h.newton,h.radSteps,h.substeps,h.plasticMax,h.columnKN]);
      const top=data.history.reduce((a,b)=>a.peak>=b.peak?a:b);
      area.insertAdjacentHTML('beforeend','<details><summary>Transient history · '+series.length+' steps · plate peak '+f(top.peak)+' MPa at '+f(top.seconds)+' s</summary><p>Every solved increment contributes to the mesh summary. The map retains ten snapshots. Refine both mesh and time before interpreting peaks. Direct sun uses projected absorbed flux without shadowing. A failed nonlinear step retries with eight load subdivisions and local refinement to 1/128. Only thermal step endpoints enter reported peaks.</p><button id="history120">Export time history CSV</button>'+table(labels,series.map(r=>r.map(v=>typeof v==='number'?f(v):v)))+'</details>');
      main.querySelector('#history120').onclick=()=>download(new Blob([[labels,...series].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-v'+version+'-history.csv');
     }
     main.querySelector('#parts118').onclick=()=>download(new Blob([[cols,...summary].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),row.jobCode+'-v'+version+'-components.csv');
     if(metrics.at(-1)[3]>=Math.min(p.bottom,...root.Analysis74.walls(p)))get('feedback').textContent+=' Movement reaches a plate thickness. Review geometric nonlinearity before interpreting results.';
     const sel=get('metric');sel.options[0].text='Surface von Mises · MPa';
     for(const label of ['Inside · °C','Outside · °C','Inside minus outside · K'])sel.add(new Option(label));
    }
    if(soil){
     for(const label of ['Bearing · kPa','Floor uplift · mm'])get('metric').add(new Option(label));
     main.querySelector('#floor117').onclick=()=>{
      const lines=['time_s,node,x_m,y_m,area_m2,vertical_mm,pressure_kPa,tie_force_kN,tie_degrees'];
      for(const frame of frames){
       const lookup=new Map(frame.contactResult.tieForces.map(t=>[t.id,t.angle]));
       for(const [id,...values] of frame.contactResult.floorReactions)lines.push([frame.seconds,id,...nodes[id].slice(0,2),...values,lookup.get(id)??''].join(','))
      }
      download(new Blob([lines.join('\r\n')],{type:'text/csv'}),row.jobCode+'-v'+version+'-foundation.csv')
     }
    }
    if(x.mat150==='j2')get('metric').add(new Option('Equivalent membrane plastic strain · %','plastic'));
    const play=document.createElement('button');play.textContent='Play history';canvasButtons();
    function canvasButtons(){
     get('time').after(play);
     let timer;
     play.onclick=()=>{
      if(timer){clearInterval(timer);timer=null;play.textContent='Play history';return}
      if(+get('time').value===9)get('time').value=0;
      play.textContent='Pause';paint();
      timer=setInterval(()=>{
       if(!active||!play.isConnected){clearInterval(timer);return}
       get('time').value=+get('time').value+1;paint();
       if(+get('time').value>=9)play.click()
      },600)
     }
    }
    for(const part of new Set(faces.map(v=>v.part)))get('part').add(new Option(part,part));
    get('save').onclick=async()=>{
     try{
      const report={solverID,scope,...basis,metrics,deltas,comparison:compare||false,data};
      report.checksum=await digest(JSON.stringify(report));
      download(new Blob([JSON.stringify(report)],{type:'application/json'}),row.jobCode+'-v'+version+'-assembly.json')
     }catch(e){notice(e.message)}
    };
    const canvas=get('map'),ctx=canvas.getContext('2d');
    let yaw=.6,tilt=.4,panels=[],drag=null;
    function paint(){
     const frame=frames[+get('time').value],k=get('metric').selectedIndex,amp=+get('amp').value;
     const strain=get('metric').value==='plastic';
     const bottom=!strain&&k>=6?new Map(frame.contactResult.floorReactions.map(r=>[r[0],r])):null;
     get('part').disabled=!!bottom;
     const coords=nodes.map(([X,Y,Z],i)=>{
      const d=frame.displacement[i],x=X+d[0]*amp/1000,y=Y+d[1]*amp/1000,z=Z+d[2]*amp/1000;
      const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [u,z*Math.cos(tilt)-v*Math.sin(tilt),v*Math.cos(tilt)+z*Math.sin(tilt),v]
     });
     const limits=[0,1].map(i=>{const a=coords.map(pt=>pt[i]);return [Math.min(...a),Math.max(...a)]});
     const s=Math.min(...limits.map(([a,b],i)=>(i?480:880)/(b-a)));
     const xy=i=>limits.map(([a,b],j)=>(j?270:480)+(coords[i][j]-(a+b)/2)*s*(j?-1:1));
     panels=faces.map(({ids,part},i)=>{
      const avg=fn=>ids.reduce((a,id)=>a+fn(id)/ids.length,0);
      const value=strain?100*frame.plasticField[i]:bottom?Math.max(...ids.map(id=>k===6?bottom.get(id)?.[3]||0:Math.max(0,bottom.get(id)?.[2]||0))):k>=3?avg(id=>k===3?frame.inner[id]:k===4?frame.outer[id]:frame.inner[id]-frame.outer[id]):[frame.stress[i],avg(id=>frame.temperature[id]),Math.max(...ids.map(id=>len(frame.displacement[id])))][k];
      return {ids,i,part,value,z:avg(id=>coords[id][2]),front:avg(id=>coords[id][3])>0}
     }).filter(a=>(bottom?a.ids.every(id=>bottom.has(id)):get('part').value==='All'||a.part===get('part').value)&&(!get('cut').checked||!a.front)).sort((a,b)=>a.z-b.z);
     const low=Math.min(...panels.map(a=>a.value)),high=Math.max(...panels.map(a=>a.value));
     ctx.clearRect(0,0,960,540);
     for(const a of panels){
      const path=a.path=new Path2D();a.ids.forEach((id,i)=>path[i?'lineTo':'moveTo'](...xy(id)));path.closePath();
      ctx.fillStyle='hsl('+(225*(1-(a.value-low)/(high-low||1)))+' 95% 52%)';ctx.fill(path);ctx.strokeStyle='#0c223399';ctx.stroke(path)
     }
     if(data.column&&!bottom&&get('part').value==='All'){ctx.beginPath();ctx.moveTo(...xy(0));ctx.lineTo(...xy(data.column.apex));ctx.strokeStyle='#ffe087';ctx.lineWidth=4;ctx.stroke();ctx.lineWidth=1}
     const beams={};
     (data.members||[]).forEach(({a,b,part},i)=>{
      beams[part]=Math.max(beams[part]||0,frame.members[i]);
      if(bottom||get('part').value!=='All'||get('cut').checked&&(coords[a][3]+coords[b][3])>0)return;
      ctx.beginPath();ctx.moveTo(...xy(a));ctx.lineTo(...xy(b));ctx.lineWidth=2.5;ctx.strokeStyle='#ffe087';ctx.stroke();ctx.lineWidth=1;
     });
     get('range').textContent=f(low)+' – '+f(high)+' · '+get('metric').selectedOptions[0].text+' · visible range only · '+amp+'× deformation';
     get('info').textContent=f(frame.seconds)+' s · critical '+frame.critical+' · peak '+f(frame.peak)+' MPa · vertical reaction '+f(frame.reaction[2]/1000)+' kN · relative imbalance '+frame.err.toExponential(1)+' · heat residual '+frame.balance.toExponential(1)+' W'+Object.entries(beams).map(([k,v])=>' · '+k+' peak normal '+f(v)+' MPa').join('');
     if(frame.contactResult){
      const h=frame.contactResult;
      main.querySelector('#ties117').innerHTML='<p>Loaded floor '+f(100*h.compressedM2/h.areaM2)+'% · soil '+f(h.soilKN)+' kN − ties '+f(h.tieKN)+' kN = net '+f(h.netKN)+' kN. Floor maps display panel maxima.</p>'+(h.tieForces.length?table(['Tie','Angle °','Tension kN'],h.tieForces.map((v,i)=>[i+1,f(v.angle),f(v.forceKN)])):'No ties modelled.');
      if(bottom)for(const t of h.tieForces){
       const [X,Y]=xy(t.id);if(get('cut').checked&&coords[t.id][3]>0)continue;
       ctx.beginPath();ctx.arc(X,Y,5,0,2*Math.PI);ctx.fillStyle=t.forceKN>0?'#fc5':'white';ctx.fill();ctx.strokeStyle='#102932';ctx.stroke()
      }
      get('info').textContent+=' · open nodes '+h.openNodes+' · uplift '+f(h.liftMM)+' mm · soil peak '+f(h.pressureKPa)+' kPa · peak tie '+f(h.peakTieKN)+' kN · iterations '+h.iterations
     }
     get('pick').textContent='Drag to rotate. Select a panel for local values.'
    }
    canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;tilt=Math.max(-1.55,Math.min(1.55,drag[3]+(e.clientY-drag[1])*.012));paint()}};
    canvas.onpointercancel=canvas.onpointerup=()=>{drag=null};
    canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),a=panels.slice().reverse().find(a=>ctx.isPointInPath(a.path,(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*540/r.height));if(a)get('pick').textContent=a.part+' · panel '+(a.i+1)+' · '+get('metric').selectedOptions[0].text+' · '+f(a.value)};
    for(const key of ['time','metric','part','cut','amp'])get(key).oninput=paint;
    paint()
   }catch(e){if(active)get('feedback').textContent=e.message}
   finally{if(active)busy(false)}
  },25)
 }
 get('solve').onclick=()=>run(false);get('compare').onclick=()=>run(true);
 return ()=>{active=false;cancel?.()}
}
root.Assembly114={compareRoof155,snowLoad155,roofOffset155,difference154,match153,spread153,signed153,arc153,eigen151,compare151,j2,stability,envelope118,solve,shells,panel,mount,band,metricsOf,changes,digest,verifyStudy,solverID};
})(globalThis);
