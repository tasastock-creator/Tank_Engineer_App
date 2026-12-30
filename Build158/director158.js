// Total rotation using quaternion (1,r/2)/norm. Exact first and second derivatives
// of the Cayley map, stored by Cartesian component and local parameter.
function director158(r,v){
 const s=dot(r,r),a=1/(1+s/4),b=dot(r,v),c=cross(r,v),I=[[1,0,0],[0,1,0],[0,0,1]];
 const U=I.map(e=>cross(e,v)),out=zeros(39);
 for(let k=0;k<3;k++){
  const y=c[k]+(r[k]*b-s*v[k])/2;
  out[k]=v[k]+a*y;
  for(let i=0;i<3;i++)out[3+3*i+k]=a*(U[i][k]+.5*(I[i][k]*b+r[k]*v[i])-r[i]*v[k]-.5*r[i]*a*y);
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++){
   const h=.5*(I[i][k]*v[j]+I[j][k]*v[i])-I[i][j]*v[k];
   out[12+9*i+3*j+k]=a*(h-.5*(I[i][j]*a*y+r[j]*out[3+3*i+k]+r[i]*out[3+3*j+k]))
  }
 }
 return out
}
function rotation158(u,finite){
 let angle=0,node=0;
 for(let j=0;j<u.length;j+=6){
  const norm=Math.hypot(u[j+3],u[j+4],u[j+5]),v=finite?2*Math.atan(norm*.5):norm;
  if(v>angle){angle=v;node=j/6}
 }
 return {angle,node}
}
// Each scalar strain is a sum of products of current surface tangents
// and rotated triad components. Store the corresponding weighted derivatives.
function directorPanel158(ex,ey,ez,ids,fixed,points,at,t,D,G,nu){
 const axes=[ex,ey,ez],terms=[],drivers=[];
 function group(stiff,...parts){terms.push({stiff,parts})}
 function edge(r,s){
  const q=at(r,s),g=r===0?q.dr:q.ds;
  return {A:2,N:q.N,g,x:dotXYZ(g,0),y:dotXYZ(g,1)}
  function dotXYZ(g,k){return k?(r===0?q.yr:q.ys):(r===0?q.xr:q.xs)}
 }
 const lo=edge(0,-1),hi=edge(0,1),left=edge(-1,0),right=edge(1,0);
 for(const q of points){
  const {r,s,J,xr,xs,yr,ys}=q.geo158,dx=q.g.map(g=>g[0]),dy=q.g.map(g=>g[1]);
  const xx={A:2,N:dx,g:dx,x:1,y:0},yy={A:2,N:dy,g:dy,x:0,y:1};
  const xy={A:2,N:dy,g:dx,x:1,y:0},yx={A:2,N:dx,g:dy,x:0,y:1};
  const sx={A:0,N:q.N,g:dy,x:0,y:1},sy={A:1,N:q.N,g:dx,x:1,y:0};
  const bk=J*t**3/12,sk=5/6*G*J*t;
  group(bk*D*(1-nu),[xx,1]);terms.at(-1).grad=q;
  group(bk*D*(1-nu),[yy,1]);terms.at(-1).grad=q;
  group(bk*D*nu,[xx,1],[yy,1]);terms.at(-1).grad=q;
  group(bk*G,[xy,1],[yx,1]);
  group(1e-4*G*J*t,[sx,.5],[sy,-.5]);
  function shear(a,b){
   group(sk,[lo,a*(1-s)/2],[hi,a*(1+s)/2],[left,b*(1-r)/2],[right,b*(1+r)/2])
  }
  shear(ys/J,-yr/J);shear(-xs/J,xr/J)
 }
 for(const {parts} of terms)for(const [d] of parts)if(!drivers.includes(d)){
  drivers.push(d);d.B=zeros(24);d.z=zeros(3);d.t=zeros(3)
 }
 const b=zeros(24),f=zeros(24),m=zeros(576);
 return function(u,F,T){
  const triads=axes.map(v=>[0,6,12,18].map(i=>director158([u[ids[i+3]],u[ids[i+4]],u[ids[i+5]]],v)));
  f.fill(0);if(T)m.fill(0);
  for(const d of drivers){
   const {x,y,N,g,A,z,t,B}=d,R=triads[A];
   d.force=0;
   for(let k=0;k<3;k++){
    t[k]=x*ex[k]+y*ey[k];z[k]=0;
    for(let i=0;i<4;i++){t[k]+=g[i]*u[ids[6*i+k]];z[k]+=N[i]*R[i][k]}
   }
   d.value=dot(t,z);
   for(let i=0;i<4;i++)for(let k=0;k<3;k++){
    B[6*i+k]=g[i]*z[k];
    const p=3+3*k,L=R[i];
    B[6*i+3+k]=N[i]*(L[p]*t[0]+L[p+1]*t[1]+L[p+2]*t[2])
   }
  }
  for(const {parts,stiff,grad} of terms){
   b.fill(0);let e=0;
   for(const [d,w] of parts){
    e+=w*(d.value-(grad?grad.b||0:0));
    for(let i=0;i<24;i++)b[i]+=w*d.B[i]
   }
   for(const [d,w] of parts)d.force+=stiff*w*e;
   for(let i=0;i<24;i++){
    const l=stiff*b[i];f[i]+=l*e;
    if(T)for(let j=0;j<=i;j++)m[24*i+j]+=l*b[j]
   }
  }
  if(T)for(const {N,g,A,force,t} of drivers){
   const R=triads[A];
   for(let i=0;i<4;i++)for(let k=0;k<3;k++){
    const h=force*N[i],P=6*i+3+k,L=R[i];
    for(let j=0;j<4;j++)for(let l=0;l<3;l++){
     const Q=6*j+l;m[24*Math.max(P,Q)+Math.min(P,Q)]+=h*g[j]*L[3+3*k+l]
    }
    for(let l=0;l<=k;l++){
     const p=12+9*k+3*l;
     m[24*P+6*i+3+l]+=h*(L[p]*t[0]+L[p+1]*t[1]+L[p+2]*t[2])
    }
   }
  }
  for(let i=0;i<24;i++){
   F[ids[i]]+=f[i];
   if(T&&!fixed.has(ids[i]))for(let j=0;j<=i;j++)if(!fixed.has(ids[j]))
    T.add(ids[i],ids[j],m[24*i+j]*(i!==j&&ids[i]===ids[j]?2:1))
  }
 }
}
