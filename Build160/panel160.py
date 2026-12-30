from pathlib import Path
p=Path('build160/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def e(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
e('function panel(face,nodes,t,E,nu,part,K,fixed,law=null,finite158=false){','''// Exact linear pressure integration with a bilinear wall test function.
function wallHead160(pMid,h,density,lower){
 return pMid+(lower?1:-1)*density*9.80665*h/6
}
function panel(face,nodes,t,E,nu,part,K,fixed,law=null,finite158=false,project160=false){''')
e('const rows=n>=64?','const rows=x.axisMesh159&&x.arc153?3:n>=64?')
e('for(let m=0;m<3;m++)load[id*6+m]+=normal[m]*w*pressure;', '''const effective=wall&&z<L?wallHead160(pressure,b.z-a.z,p.liquidDensity,l<2):pressure;
    for(let m=0;m<3;m++)load[id*6+m]+=normal[m]*w*effective;''')
e('faces.push(panel(face,nodes,t,E,x.nu,part,K,fixed,law,finite158))','faces.push(panel(face,nodes,t,E,x.nu,part,K,fixed,law,finite158,finite158&&x.project160!==false))')
e('const rotate158=finite158?', '''// Area projection of engineering in-plane shear for the finite option.
 // The normal components and constitutive histories stay at all four points.
 // Precompute the linear operator and the quadratic Green shear Hessian.
 const g0=zeros(12),grad=zeros(12),hxy=zeros(16);
 if(project160){
  check(finite158,'Shear projection needs finite panels');
  const total=points.reduce((sum,q)=>sum+q.W,0);
  for(const q of points){
   const w=q.W/total;
   for(let i=0;i<4;i++){
    for(let k=0;k<3;k++)g0[3*i+k]+=w*q.B[2][6*i+k];
    for(let j=0;j<4;j++)hxy[4*i+j]+=w*(q.g[i][0]*q.g[j][1]+q.g[i][1]*q.g[j][0])
   }
  }
 }
 function shearField(u){
  let gamma=0;
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){
   let d=0;
   for(let j=0;j<4;j++)d+=hxy[4*i+j]*u[ids[6*j+k]];
   grad[3*i+k]=g0[3*i+k]+d;
   gamma+=(g0[3*i+k]+.5*d)*u[ids[6*i+k]]
  }
  return gamma
 }
 const rotate158=finite158?''')
e('function membrane(q,u,F,T){','function membrane(q,u,F,T,gamma){')
e('const strain=e.map((v,i)=>v+inc[i]);','''const strain=e.map((v,i)=>v+inc[i]);
  if(project160)strain[2]=gamma;''')
e('F[id]+=q.W*(dot(c,s)-dot(b,s0));','''if(project160)c[2]=grad[3*i+k];
   F[id]+=q.W*(dot(c,s)-dot(b,s0));''')
e('cols.push({id,x,y,b,c,k});','cols.push({id,x,y,b,c,k,i});')
e('+(x*h.y+y*h.x)*s[2]:0;', '+(project160?hxy[4*i+h.i]:x*h.y+y*h.x)*s[2]:0;')
e('correct(u,F,T){for(const q of points)membrane(q,u,F,T);','correct(u,F,T){const g=project160?shearField(u):null;for(const q of points)membrane(q,u,F,T,g);')
e('recover(u,res,green=false){\n   const a=ids.map(j=>u[j]);','recover(u,res,green=false){\n   check(!project160,"Projected panels are restricted to the continuation study.");\n   const a=ids.map(j=>u[j]);')
e('   function evaluate(u,l){','''   const mechanical160=finite158&&temp.every((v,i)=>Math.abs(v-prev[i])<=1e-10);
   const p160=mechanical160?load.map((v,i)=>fixed.has(i)?0:v):null;
   function evaluate(u,l){''')
e('    // At fixed displacement both thermal stress and dead load are affine in the multiplier.','''    if(mechanical160)return {...signed153(m,nd),error,r,p:p160};
    // Thermal load derivative at fixed displacement and fixed material history.''')
e('root.Assembly114={','root.Assembly114={wallHead160,')
p.write_text(s)
