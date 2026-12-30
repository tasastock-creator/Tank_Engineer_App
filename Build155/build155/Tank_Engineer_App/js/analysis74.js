/* Build 155. SI calculations, edition-scoped and independent of generative models.
 * All outputs are studies. Code coverage is intentionally explicit. */
(function(root){
'use strict';
const pi=Math.PI,g=9.80665,fmt=(x,n=3)=>Number.isFinite(x)?String(+x.toFixed(n)):'—';
const books=[
 {key:'10',name:'API 650 · 10th edition · November 1998 + A1 March 2000',file:'api-std-650-standard.pdf',pages:340,hash:'4f3b080d97560c57094d768d2447de34c746383eb8cc5c5f943adc053a23ad93',refs:[[1,'Addendum and page replacement list'],[3,'Edition cover'],[9,'Contents · original design section 3 / wind 3.9 and 3.11']]},
 {key:'11',name:'API 650 · 11th edition · June 2007 + A1–3 and October 2011 errata',file:'api.650.2007.pdf',pages:449,hash:'e8d8ad4996adc5797b0c998e533c1e6696f304c590118180b62fa7adaccb1e8b',refs:[[2,'Edition and errata'],[52,'5.4 · Bottom thickness'],[53,'5.5 · Annular width and applicability'],[54,'5.5.3 · Annular thickness'],[55,'5.6.1 · Shell minimum'],[58,'5.6.3 · One-foot method'],[59,'5.6.4 · Variable design point'],[60,'5.6.4.5 · Second course'],[61,'5.6.4.6–7 · Upper courses'],[62,'5.6.4.8 · Iteration'],[111,'5.9.7 · Wind girders'],[112,'5.9.7.2 · Transformed height'],[120,'5.11 · Wind stability'],[276,'Appendix F · Internal pressure'],[352,'Appendix M · Elevated temperature'],[353,'M.3 · Material strength']]}
];
function requireThat(ok,msg){if(!ok)throw Error(msg)}
function walls(p){const a=String(p.thickness||'').split(',').map(Number);return p.count&&a.every(t=>t>0)&&[1,p.count].includes(a.length)?Array.from({length:p.count},(_,i)=>a[i]||a[0]):[]}
// Uniform material, equal courses. Water test is computed separately.
function shell(p,x){
 const {height:H,count:n,ca,stress:sd,level:level}=p,D=x.nom,st=x.st,G=p.liquidDensity/1000,T=walls(p),w=H/n;
 requireThat(['11','14'].includes(x.edition),'Select an implemented edition.');
 if(x.edition==='14'){
  requireThat(['one','vdp'].includes(x.method),'14th · select shell method.');
  requireThat(x.source?.trim()&&x.nom>0,'Cite the grade and stress source for the 14th edition.');
  requireThat(x.installed==null||Math.abs(x.installed-H*1000)<.001,'Resolve course stack before sizing.');
 }
 requireThat(D>0&&Math.abs(D-p.diameter)<=0.1,'Confirm nominal diameter (m) and reconcile it with the CAD outside diameter.');
 requireThat(sd>0&&st>0&&ca!=null&&ca>=0&&G>0&&level>0&&level<=H&&n>=1&&n<=60&&p.basis&&p.material,'Supply grade, cited allowable stresses, liquid level, density, allowance and course count.');
 requireThat(x.test>0&&x.test<=H&&x.test<=(p.height),'Enter the confirmed water test level within the shell.');
 requireThat(p.designTemp!=null&&p.designTemp<=93&&p.designTemp>=0&&x.press===0&&x.vac===0&&x.scope==='standard','Limited to standard carbon steel, 0–93 °C and explicitly atmospheric duty. Review pressure, vacuum, material and temperature.');
 requireThat(p.eff===1,'This path requires a confirmed full-efficiency basis. Other joint rules need separate assessment.');
 requireThat(['one','vdp'].includes(x.method),'Choose sizing method');
 const v=x.method==='vdp';
 requireThat(v||D<=61,'One-foot route exceeds diameter limit.');
 if(v)requireThat(x.vdpOK===true&&T.length===n&&T[0]>ca&&Math.sqrt(500*D*(T[0]-ca))/level<=1000/6,'VDP requires purchaser permission, recorded bottom-course gauge and eligible L/H.');
 const branch=(fill,S,sg)=>{
   const seq=[];
   for(let i=0;i<n;i++){
     const h=fill-i*w,k=4.9*D*sg/S,pre=k*(h-.3);
     requireThat(pre>0,'A design point is above liquid. Review partial-fill and dry courses separately.');
     let t=pre,offset=300,it=0;
     if(v&&!i){t=Math.min(pre,(1.06-.0696*D/fill*Math.sqrt(fill*sg/S))*k*fill);offset=1000*(h-t/k)}
     if(v&&i){
       const lower=seq[i-1].t,ratio=w*1000/Math.sqrt(500*D*lower);
       if(i===1&&ratio<=1.375){t=lower;offset=null}
       else{
         for(;it<100;it++){
           const K=lower/t,C=Math.sqrt(K)*(K-1)/(1+K**1.5),u=Math.sqrt(500*D*t);
           offset=Math.min(.61*u+320*C*h,1000*C*h,1.22*u);
           requireThat(offset>=0&&offset<1000*h,'Unsupported VDP transition.');
           let next=k*(h-offset/1000),delta=Math.abs(next-t);t=next;
           if(delta<1e-7)break;
         }
         requireThat(it<100,'VDP failed to converge.');
         if(i===1&&ratio<2.625){t+=(lower-t)*(2.1-ratio/1.25);offset=null}
       }
     }
     requireThat(Number.isFinite(t)&&t>0,'Check shell calculation domain.');
     seq.push({h,t,offset,it})
   }return seq
 };
 const design=branch(level,sd,G),test=branch(x.test,st,1);
 return design.map((a,i)=>{
  const min=D<15?(!i&&D>3.2?6:5):D<36?6:D<=60?8:10,td=a.t+ca,tt=test[i].t,need=Math.max(min,td,tt);
  return {i:i+1,h:a.h,ht:test[i].h,min,td,tt,need,used:T[i],governs:need===min?'Erection':need===td?'Design':'Test',xd:a.offset,xt:test[i].offset,iterations:a.it+test[i].it}
 })
}
// Pack rectangular developed blanks by material gauge using deterministic shelf packing.
function nest(p,x){
 const T=walls(p),W=x.stockL,H=x.stockW,gap=x.kerf,edge=x.edge,trim=x.trim;
 requireThat(T.length&&p.plates&&p.material&&W>0&&H>0&&[gap,edge,trim].every(v=>v!=null&&v>=0),'Enter grade, plate layout, thickness, stock, trim, edge and kerf.');
 const sheets=[],h=p.height*1000/p.count+2*trim;
 for(let i=0;i<p.count;i++){
   const w=pi*(p.diameter*1000-T[i])/p.plates+2*trim;
   const nx=Math.floor((W-2*edge+gap)/(w+gap)),ny=Math.floor((H-2*edge+gap)/(h+gap));
   requireThat(nx>=1&&ny>=1&&w>0,'Course '+(i+1)+' does not fit stock in the specified rolling direction.');
   for(let j=0;j<p.plates;j++){
     let s=sheets.find(a=>a.t===T[i]&&a.parts.length<nx*ny);
     if(!s){s={t:T[i],w:W,h:H,parts:[],area:0};sheets.push(s)}
     const k=s.parts.length,u=edge+k%nx*(w+gap),v=edge+Math.floor(k/nx)*(h+gap);
     requireThat(u+w<=W-edge+1e-7&&v+h<=H-edge+1e-7,'Stock boundary exceeded.');
     s.parts.push({id:'C'+String(i+1).padStart(2,'0')+'-P'+String(j+1).padStart(2,'0'),u,v,w,h});s.area+=w*h
   }
 }
 return sheets
}
// Axisymmetric cylindrical wall. Cubic Hermite meridional beam elements on a hoop membrane foundation.
// N, mm, MPa. Per unit circumferential length. Fixed base, free top. Linear small displacements.
function fem(p,x,sub=16,uniform=null){
 const T=walls(p),E=x.E,nu=x.nu,n=T.length*sub,L=p.height*1000/n,R=p.diameter*500;
 requireThat(n>0&&n<=2000&&E>0&&nu!=null&&nu>=0&&nu<.5&&Math.max(...T)<R/10&&p.level>0&&p.liquidDensity>0,'Need thin shell courses, fill, density, Young’s modulus and Poisson ratio.');
 const N=2*n+2,A=Array.from({length:N},()=>new Float64Array(7)),b=new Float64Array(N);
 const pressure=z=>uniform??Math.max(0,p.level-z/1000)*p.liquidDensity*g/1e6;
 const gauss=[[-.861136311594,.347854845137],[-.339981043585,.652145154863],[.339981043585,.652145154863],[.861136311594,.347854845137]];
 for(let i=0;i<n;i++){
   const t=T[Math.floor(i/sub)],B=E*t**3/(12*(1-nu**2)),K=E*t/R**2;
   for(const [q,weight] of gauss){
     const u=(1+q)/2,wt=weight*L/2,z=(i+u)*L;
     const shape=[1-3*u*u+2*u**3,L*u*(1-u)**2,3*u*u-2*u**3,L*u*u*(u-1)];
     const curv=[(12*u-6)/L**2,(6*u-4)/L,(6-12*u)/L**2,(6*u-2)/L];
     for(let j=0;j<4;j++){
       const m=i*2+j;b[m]+=wt*shape[j]*pressure(z);
       for(let k=0;k<4;k++)A[m][3+k-j]+=wt*(B*curv[j]*curv[k]+K*shape[j]*shape[k])
     }
   }
 }
 const F=b.slice(),orig=A.map(a=>a.slice());
 for(let i=2;i<N;i++){
   requireThat(A[i][3]>0,'Singular stiffness matrix.');
   for(let j=i+1;j<Math.min(N,i+4);j++){
     const v=A[j][3+i-j]/A[i][3];b[j]-=v*b[i];
     for(let k=i;k<Math.min(N,i+4);k++)A[j][3+k-j]-=v*A[i][3+k-i]
   }
 }
 const y=new Float64Array(N);
 for(let i=N-1;i>=2;i--){let a=b[i];for(let k=i+1;k<Math.min(N,i+4);k++)a-=A[i][3+k-i]*y[k];y[i]=a/A[i][3]}
 let err=0,load=0,base=0;
 for(let i=0;i<N;i++){
   let f=-F[i];for(let j=Math.max(0,i-3);j<Math.min(N,i+4);j++)f+=orig[i][3+j-i]*y[j];
   if(i>1)err=Math.max(err,Math.abs(f));else if(!i)base=f;
   load=Math.max(load,Math.abs(F[i]))
 }
 const points=Array.from({length:n+1},(_,i)=>({z:i*L/1000,mm:y[2*i],mpa:E*y[2*i]/R,free:pressure(i*L)*R/T[Math.min(T.length-1,Math.floor(i/sub))]}));
 const peak=Math.max(...points.map(q=>Math.abs(q.mpa)));
 requireThat(Number.isFinite(peak)&&load>0&&err/load<1e-5,'Solver residual or load invalid.');
 return {points,peak,base,residual:err/load,n}
}


function supplemental(p,x,add){
 const pos=(...a)=>a.every(v=>Number.isFinite(v)&&v>0),non=(...a)=>a.every(v=>Number.isFinite(v)&&v>=0);
 const hold=(n,t)=>add(n,t,'Pending','Review');
 if(x.lower120!=null||x.cz120!=null){
  if(pos(x.lower120)&&non(x.cz120)){
   const limit=Math.max(2.5,Math.min(3,.5*x.lower120));
   add('653 §4.4.5.4 · critical zone','No stress analysis or isolated-pit exception. Compare projected local minimum at next inspection with max(2.5, min(3, 0.5 × lower course required thickness)). No averaging.',fmt(x.cz120)+' vs '+fmt(limit)+' mm',x.cz120<limit?'Shortfall':'Review')
  }else hold('653 §4.4.5.4 · critical zone','Enter independently projected minimum and reviewed lower course requirement per §4.3.3.1.')
 }
 if(x.avg118!=null||x.holeRoof118){
  const bad=x.holeRoof118==='yes'||non(x.avg118)&&x.avg118<2.2;
  if(bad||non(x.avg118)&&x.holeRoof118==='no')add('653 §4.2.1.2 · roof plate','Worst 250 × 250 mm mean ≥ 2.2 mm and no through holes',bad?'Repair or replacement review':'Check supports and survey coverage',bad?'Shortfall':'Review');
  else hold('653 §4.2.1.2 · roof plate','Confirm both hole survey and minimum area mean.');
 }
 if(x.inService==='unknown')add('653 §6.3.3.2(a) · UT','Unknown shell rate · when UT is used','5 y maximum · check earlier needs','Review');
 if(x.prior118!=null||x.years118!=null||x.point118){
  if(x.point118?.trim()&&pos(x.now,x.prior118,x.years118,x.minimum)&&non(x.tol118)){
   const loss=x.prior118-x.now,rate=loss/x.years118,hi=(loss+2*x.tol118)/x.years118,lo=(loss-2*x.tol118)/x.years118,margin=x.now-x.tol118-x.minimum;
   add('653 · matched shell trend','Two surveys · loss / years, bounds ±2 × reading uncertainty / years. Verify same location and service.',fmt(rate)+' mm/y ['+fmt(lo)+', '+fmt(hi)+']',margin<=0?'Shortfall':'Review');
   if(margin>0&&lo>0)add('Uniform loss sensitivity','Lower current thickness minus required, divided by upper observed rate. Excludes local attack. Independent estimate, not an inspection interval.',fmt(margin/hi)+' y','Review');
   else hold('653 · follow-up','Thickness reserve or resolved loss is insufficient. Recheck measurements and service.');
  }else hold('653 · matched shell trend','Enter matched location, prior, current, minimum, years and uncertainty. No automatic rate selection.');
 }
 if(x.inService==='uniform'){
  if(pos(x.course653,x.s653,x.e653,x.nom,x.sg653,p.count,p.level,p.height)&&x.nom<=61&&Math.abs(x.nom-p.diameter)<=.1&&x.e653<=1&&Number.isInteger(x.course653)&&x.course653<=p.count&&p.level<=p.height){
   const h=p.level-(x.course653-1)*p.height/p.count;
   if(h>.3)add('653 §4.3.3.1(a) · whole course '+x.course653,'max(2.5, 4.9 × ('+fmt(h)+' − 0.3) DG / SE)',fmt(Math.max(2.5,4.9*(h-.3)*x.nom*x.sg653/(x.s653*x.e653)))+' mm','Review');
   else hold('653 course','Check dry or partially wetted course.');
  }else hold('653 course','Confirm nominal diameter ≤ 61 m, highest SG, course, reviewed S and original joint factor. Equal heights only.');
  if(pos(x.rtbc,x.rtip,x.or653)&&non(x.topRate,x.underRate)){
   const mrt=Math.min(x.rtbc,x.rtip)-x.or653*(x.topRate+x.underRate);
   add('653 §4.4.5.1 · bottom','min(RTbc, RTip) − years × (top + underside rate)',fmt(mrt)+' mm',mrt<=0?'Shortfall':'Review');
   if(['none','both','lining'].includes(x.bottom121)){
    const minimum=x.bottom121==='none'?2.54:1.27,margin=mrt-minimum;
    add('653 Table 4.4a · general bottom','§4.4.5.3 · projected minimum less '+minimum+' mm at next inspection. Excludes critical zone, annulus and RBI.',fmt(margin)+' mm margin',margin<0?'Shortfall':'Review');
    if(x.topRate+x.underRate>0)add('653 · thickness budget','(smaller post-repair thickness − Table 4.4a minimum) / combined rate. Arithmetic horizon only. Check §6.4.2 separately.',fmt(Math.max(0,(Math.min(x.rtbc,x.rtip)-minimum)/(x.topRate+x.underRate)))+' years','Review')
   }
   hold('Bottom review','Confirm coating life, scan coverage, §6.4.2, Table 4.4 and critical zones.');
  }else hold('Bottom','Supply post-repair minima, interval and both corrosion rates.')
 }
 if(x.inService==='uniform'&&pos(x.now,x.minimum,x.lossRate)){
  const r=x.now-x.minimum,N=x.lossRate;
  if(r<=0)add('653 · loss','Measured minus required',fmt(r)+' mm','Shortfall');
  else{
   add('653 A4 §6.3.2.1 · external','min(5, RCA / 4N) · RCA '+fmt(r)+' mm, N '+fmt(N)+' mm/y',fmt(Math.min(5,r/(4*N)))+' y','Review');
   add('653 A4 §6.3.3.2 · UT','min(15, RCA / 2N) · known uniform rate',fmt(Math.min(15,r/(2*N)))+' y','Review');
   add('Uniform loss projection','RCA / N · excludes pits and uncertainty',fmt(r/N)+' y','Review')
  }
 }else hold('653 fifth · A4','Confirm uniform loss, positive verified rate, current and required thicknesses. No internal inspection or service decision.');
 if(x.pitMode==='wide'){
  if(pos(x.pitT)&&non(x.pitLeft,x.pitSum)&&x.pitSum<=200)
   add('653 §4.3.2.2 · scattered pits','Remaining ≥ '+fmt(x.pitT/2)+' mm and summed vertical extent ≤ 50 mm per 200 mm. Verify all lines and other loads.',fmt(x.pitLeft)+' mm / '+fmt(x.pitSum)+' mm',x.pitLeft<x.pitT/2||x.pitSum>50?'Shortfall':'Review');
  else hold('653 scattered pits','Verify dimensions and reviewed minimum wall.');
 }
 let local=x.localMin;
 if(x.localBasis==='calc'){
  local=null;
  const i=x.course653,h=p.height/p.count,g=x.sg653,d=x.nom,z=x.localZ;
  if(Number.isInteger(i)&&i>=1&&i<=p.count&&pos(h,d,g,x.yield653,x.tensile653,x.s653,x.e653,x.span,p.level)&&x.e653<=1&&d<=61&&Math.abs(d-p.diameter)<=.1&&p.level<=p.height&&non(z)&&z>=h*(i-1)&&z+x.span/1000<=i*h&&z<p.level&&x.yield653<=x.tensile653){
   const S=Math.min(x.yield653*(i<=2?.8:.88),Math.min(x.tensile653,550)*(i<=2?.429:.472));
   add('653 service stress','§4.3.3.1 · course '+i+' · verify grade and Table 4.1a',fmt(x.s653)+' vs basis '+fmt(S)+' MPa',x.s653>S?'Shortfall':'Review');
   if(x.s653<=S){
    const t=4.9*(p.level-z)*d*g/(x.s653*x.e653);
    local=Math.max(2.5,t);
    add('653 local wall','§4.3.3.1(b) · 4.9 HDG / SE at H = '+fmt(p.level-z)+' m. Apply conservative 2.5 mm floor.',fmt(t)+' → '+fmt(local)+' mm','Review')
   }
  }
  if(local==null)hold('653 local wall','Check course, equal heights, span elevation, grade properties, original E, allowable S, SG and diameter. Manual minimum disabled.');
 }
 if(x.profiles||x.t2!=null){
  if(pos(x.t2,x.nom,x.span,local)&&Math.abs(x.nom-p.diameter)<=.1&&non(x.futureLoss)&&typeof x.profiles==='string'){
   const L=Math.min(1000,34*Math.sqrt(x.nom*x.t2));
   const planes=x.profiles.split('/').map(line=>line.split(',').map(v=>Number(v.trim())));
   add('653 §4.3.2 · profile span','min(1000, 34 √(D t2)) · confirm worst planes and equal spacing',fmt(L)+' mm','Review');
   if(Math.abs(x.span-L)>.5||!planes.every(v=>v.length>=5&&v.every(y=>Number.isFinite(y)&&y>=x.t2)))hold('653 profile','Span mismatch (0.5 mm rounding tolerance), fewer than five readings per plane or values below t2.');
   else{
    const averages=planes.map(v=>v.reduce((a,b)=>a+b)/v.length),min=Math.min(...averages),limit=local+x.futureLoss,point=.6*local+x.futureLoss;
    add('653 local profile','Plane '+(averages.indexOf(min)+1)+' · t1 vs limit and t2 vs point limit. Other loads pending.',fmt(min)+' / '+fmt(limit)+' mm · '+fmt(x.t2)+' / '+fmt(point)+' mm',min<limit||x.t2<point?'Shortfall':'Review')
   }
  }else hold('653 local thinning','Set diameter, measured profile, span, t2, acceptable minimum and future loss.')
 }
 if(!['normal','double'].includes(x.ventMode)||!['Flat roof','Cone roof'].includes(p.roofType)||x.deck){hold('2000 seventh','Fixed single wall, non-flashing service with air inlet only. Confirm scope.');return}
 const {lat,volume:V}=x;
 let C=x.coolC;
 if(x.vap118){
  C=null;
  if(non(lat)&&lat<=90&&(x.vap118==='high'||x.vap118==='hex'&&Number.isFinite(x.temp118))){
   const low=x.vap118==='hex'&&x.temp118<25;
   C=(low?[4,3,2.5]:[6.5,5,4])[lat<42?0:lat<=58?1:2];
   add('2000 Table 2 · cooling','Absolute latitude '+lat+'°, '+(low?'hexane-like below 25 °C':'higher, unknown or warm')+' · replaces manual C',C,'Review')
  }else hold('2000 Table 2','Enter absolute latitude and average temperature for hexane-like vapour. Manual C disabled.');
 }
 let R=x.ventR;
 if(x.ventMode==='double'){
  R=null;
  if(pos(x.allArea)&&non(x.exposed)&&x.exposed<=x.allArea&&x.insMode!=='calc'){
   R=.25+.75*x.exposed/x.allArea;add('2000 §3.3.2.5 · containment','0.25 + 0.75 × exposed / total',fmt(R,6),'Review')
  }else hold('Double wall','Check area and disable single-wall insulation calculation.');
 }else if(x.insMode==='calc'){
  R=null;
  if(pos(x.insH,x.insL,x.insK,x.insArea,x.allArea)&&x.insArea<=x.allArea){
   const r=1/(1+x.insH*x.insL/1000/x.insK);
   R=1-(1-r)*x.insArea/x.allArea;
   add('2000 §3.3.2.4 · insulation','Full R = 1/(1+hL/k) = '+r.toFixed(5)+' · area weighted R replaces manual entry',R.toFixed(5),'Review');
  }else hold('Insulation','Check positive properties and areas. Manual R disabled.');
 }
 if(non(lat)&&lat<=90&&pos(V,C,R)&&R<=1){
  const Y=lat<42?.32:lat<=58?.25:.2;
  const tin=C*V**.7*R,tout=Y*V**.9*R;
  const flow=(n,t,v,cap)=>add(n,t,fmt(v)+' Nm³/h'+(pos(cap)?' · margin '+fmt(cap-v):' · capacity pending'),pos(cap)&&cap<v?'Shortfall':'Review');
  for(const [direction,list,need] of [['In',x.bankIn150,non(x.pumpOut)?x.pumpOut+tin:null],['Out',x.bankOut150,non(x.pumpIn,x.vpress)&&pos(x.airEq)?x.pumpIn*(x.vpress>5?2:1)*x.airEq+tout:null]]){
   if(!list)continue;
   const raw=list.split(',').map(t=>t.trim()),v=raw.map(Number);
   if(need==null||v.length<2||!v.every(t=>pos(t))||!raw.every(t=>/^\d+(\.\d+)?$/.test(t)))hold('2000 · '+direction+' isolation','Confirm demand and two or more simultaneous device ratings at installed relief conditions.');
   else{
    const left=v.reduce((s,c)=>s+c,0)-Math.max(...v);
    add('2000 · '+direction+' isolation','§3.7.1 · total less largest single isolatable device. Verify installed piping, interlocks and backpressure. Excludes common failures.',fmt(left)+' vs '+fmt(need)+' Nm³/h air',left<need?'Shortfall':'Review')
   }
  }
  flow('Thermal in · Eq 9',C+' × '+V+'^0.7 × '+R,tin);
  flow('Thermal out · Eq 7',Y+' × '+V+'^0.9 × '+R,tout);
  if(non(x.pumpOut))flow('2000 §3.3.2 · air in','Discharge + cooling',x.pumpOut+tin,x.inCap);else hold('Air in','Maximum discharge required');
  if(non(x.pumpIn,x.vpress)&&pos(x.airEq)){
   const k=x.vpress>5?2:1;
   flow('2000 §3.3.2 · air out',k+' × fill × '+x.airEq+' + heating',x.pumpIn*k*x.airEq+tout,x.outCap)
  }else hold('Air out','Require filling rate, vapour pressure and air-equivalence conversion.');
 }else hold('Normal venting','Enter tank volume, latitude, reviewed Table 2 C and insulation factor (0,1].');
 let fire=x.fireQ,area121,required121;
 if(x.fireMode==='area'||x.fireMode==='ground'){
  const ground=x.fireMode==='ground',a=ground?(pos(p.diameter,p.height)&&x.ventMode==='normal'?pi*p.diameter*Math.min(p.height,9.14):null):x.wetArea;
  if(ground)add('2000 Table 4 note · vertical wetted area','Single wall resting at grade only. π × outside diameter × min(shell height, 9.14 m). Excludes ground plates and overrides manual area.',a?fmt(a)+' m²':'Check geometry and vent mode','Review');
  fire=null;
  if(pos(a)&&non(x.fireP)&&x.fireP<=103.4){
   area121=a;fire=a<18.6?63150*a:a<93?224200*a**.566:a<260?630400*a**.338:x.fireP>7?43200*a**.82:4129700;
   add('2000 Table 3 · Q','Area '+a+' m² · design gauge '+x.fireP+' kPa · supersedes manual Q',fmt(fire)+' W','Review')
  }else hold('Table 3','Review wetted area and pressure range.');
 }
 if(x.hex121==='yes'){
  if(pos(area121,x.fireF)&&x.fireF<=1&&area121>=2){
   const F=x.fireF;
   let desc;
   if(area121<260){
    const areas=[2,3,4,5,6,7,8,9,11,13,15,17,19,22,25,30,35,40,45,50,60,70,80,90,110,130,150,175,200,230,260];
    const rates=[608,913,1217,1521,1825,2130,2434,2738,3347,3955,4563,5172,5780,6217,6684,7411,8086,8721,9322,9895,10971,11971,12911,13801,15461,15751,16532,17416,18220,19102,19910];
    const i=areas.findIndex(v=>v>=area121);
    required121=rates[i]*F;desc='Table 7 · rounded up to listed '+areas[i]+' m² for screening × F'
   }else if(x.fireP<=7){required121=19910*F;desc='Table 5 · 19910 × F'}
   else{required121=208.2*F*area121**.82;desc='Eq 16 · 208.2 × F × area^0.82'}
   add('2000 · hexane-like fire',desc+' · use one verified Table 9 factor only',fmt(required121)+' Nm³/h air',pos(x.fireCap)&&x.fireCap<required121?'Shortfall':'Review')
  }else hold('2000 · hexane-like fire','Choose area route with reviewed pressure, area ≥ 2 m² and one valid environmental factor.')
 }else if(pos(fire,x.fireF,x.latent,x.relK,x.mol)&&x.fireF<=1){
  const q=906.6*fire*x.fireF/x.latent*Math.sqrt(x.relK/x.mol);
  required121=q;add('External fire · Eq 14','906.6 Q F / L × √(T / M) · before other provisions',fmt(q)+' Nm³/h air',pos(x.fireCap)&&x.fireCap<q?'Shortfall':'Review')
 }else hold('External fire','Confirm fire inputs and applicability of §3.3.3.3.2');
 if(x.route153||[x.fall153,x.storage153,x.largest153,x.distance153].some(t=>t!=null)){
  if(non(x.fall153,x.distance153)&&pos(x.storage153,x.largest153)&&x.route153){
   const margin=x.storage153-x.largest153;
   const meets=x.fall153>=150&&margin>=0&&x.distance153>=15&&x.route153==='clear';
   add('2000 remote impoundment','Table 9 note f · check continuous grade over 15 m, largest tank capacity, other drainage and full impoundment setback. No automatic credit.',fmt(x.fall153/150)+'% slope · '+fmt(margin)+' m³ spare · '+fmt(x.distance153)+' m setback',meets?'Review':'Shortfall');
   if(!meets&&x.fireF===.5)hold('2000 remote factor','Remote credit unsupported. Disregard credited results and verify the bare case.')
  }else hold('2000 remote impoundment','Confirm drainage exposure, fall, both volumes and minimum separation.')
 }
 if(pos(required121,x.fireF)){
  const bare=required121/x.fireF;
  add('2000 · bare tank sensitivity','Table 9 · repeat fire demand at F = 1 with other conditions fixed. Compare installed air equivalent at fire conditions. No automatic insulation credit.',fmt(bare)+' Nm³/h air'+(non(x.fireCap)?' · capacity margin '+fmt(x.fireCap-bare):' · capacity pending'),non(x.fireCap)&&x.fireCap<bare?'Shortfall':'Review')
 }
 if(x.normal121!=null||x.extra121!=null){
  if(pos(required121)&&non(x.normal121,x.extra121)){
   const deficit=Math.max(0,required121-x.normal121);
   add('2000 · additional fire relief','§§3.3.3.3.5–6 · required less verified normal capacity at fire conditions. Check common restrictions. No double counting.',fmt(x.extra121)+' vs '+fmt(deficit)+' Nm³/h air',x.extra121<deficit?'Shortfall':'Review')
  }else hold('2000 · additional fire relief','Supply both independent capacities at relieving conditions and a valid fire case.')
 }
 hold('Venting review','Check hot service, combined scenarios, relieving conditions, device curves and piping losses. No valve selection.')
}

function calculate(b,x){
 const p=b.p,D=p.diameter,H=p.height,A=pi*D*D/4,G=p.liquidDensity/1000,T=walls(p),M=b.materialSummary||{},rows=[];
 const add=(item,math,out,status='Study')=>rows.push([item,math,String(out),status]);
 const check=(item,math,used,need,unit)=>add(item,math,fmt(used)+' vs required '+fmt(need)+' '+unit,used<need?'Shortfall':'Screen only');
 supplemental(p,x,add);
 const miss=(item,what)=>add(item,what,'Pending','Review');
 const has=(...a)=>a.every(v=>Number.isFinite(v)&&v>=0);
 let courses=[],stock=[],suggestion='',f;
 const standard=['11','14'].includes(x.edition)&&x.scope==='standard'&&x.press===0&&x.vac===0&&has(p.designTemp)&&p.designTemp<=93;
 add('Envelope','π × OD² × H / 4',fmt(A*H)+' m³ gross');
 if(G&&p.level)add('Liquid head','ρ g h · excludes vapour',fmt(G*g*p.level)+' kPa');
 else miss('Liquid head','Enter liquid density and level');
 if(!x.source?.trim())miss('Evidence','Add source, reviewer and date before further review');
 if(x.press>18||p.designTemp>260)add('Scope','Check pressure / temperature envelope','Escalate to engineer','Outside scope');
 if(!standard)miss('Design route','Check edition, steel, temperature, pressure and vacuum. Historical 10th edition is reference only.');
 if(x.ground155!=null||x.snow155){
  if(standard&&x.edition==='14'&&p.roofType==='Cone roof'&&p.rise>0&&!x.deck&&has(x.ground155)&&D>0){
   const theta=Math.atan2(2*p.rise,D)*180/pi,B=.84*x.ground155,U=B*(theta<=10?1:1.5);
   add('Cone snow balanced','§5.2.1(h) · default 0.84 × reviewed ground snow. Verify purchaser and site basis.',fmt(B)+' kPa · '+fmt(B*A)+' kN over plan','Review');
   add('Cone snow sector','§5.2.1(h) · '+fmt(theta)+'° cone · '+(theta<=10?'1.0':'1.5')+' × balanced on 135° only. Check all orientations.',fmt(U)+' kPa · '+fmt(U*A*135/360)+' kN','Review');
   if(x.snow155==='sector'&&!(has(x.snowAxis155)&&x.snowAxis155<360))miss('Cone snow axis','Supply sector centre in degrees from +X.')
   else add('Cone snow routing','Adds only to the selected shell-panel study. Exclude duplicate snow from the uniform load. Other design combinations are separate.',x.snow155||'Report only','Review')
  }else miss('Cone snow basis','Confirm standard fixed cone, API 650 14th, site ground snow and geometry.')
 }
 if(x.repair155||[x.gauge155,x.allow155,x.live155,x.net155].some(v=>v!=null)){
  if(p.roofType==='Cone roof'&&!x.deck&&['self','supported'].includes(x.repair155)&&x.gauge155>0&&has(x.allow155,x.live155)){
   const self=x.repair155==='self',analysis=self||x.live155>1.2;
   if(analysis&&!(x.net155>0))miss('653 replacement analysis',self?'§9.12.3.1 · supply governing net requirement under API 650 §5.10.5.':'§9.12.2.1 · above 1.2 kPa supply reviewed structural gauge under API 650 §5.10.3.')
   else check('653 replacement plate',(self?'§9.12.3.1':'§9.12.2.1')+' · screen against greater of 5 mm and supplied net requirement plus repair CA. Verify supports, venting and joints.',x.gauge155,Math.max(5,x.net155||0)+x.allow155,'mm')
  }else miss('653 replacement basis','Confirm fixed cone roof type, repair route, gauge, corrosion allowance and specified live load.')
 }
 if(x.method155||[x.size155,x.set155,x.observed155,x.rate155].some(v=>v!=null)){
  const dn=x.size155,maxLeak=dn>0&&dn<=150?.014:dn>=200&&dn<=400?.142:dn>400?.566:null;
  if(maxLeak&&x.set155>0&&has(x.observed155,x.rate155)&&['rate','pressure'].includes(x.method155)){
   const atRate=x.method155==='pressure',target=.75*x.set155;
   const valid=atRate?Math.abs(x.rate155-maxLeak)<1e-10:Math.abs(x.observed155-target)<1e-10;
   if(!valid)miss('2000 bench condition','§5.4.2 · repeat at '+(atRate?maxLeak+' m³/h':fmt(target)+' kPa')+'. Confirm equipment and test conditions.');
   else add('2000 bench leakage','§5.4.2 · Table 10 · '+(atRate?'pressure strictly above 75% of adjusted set':'rate strictly below table maximum')+'. Check original size band and measurement uncertainty.',atRate?fmt(x.observed155)+' vs '+fmt(target)+' kPa':fmt(x.rate155)+' vs '+maxLeak+' m³/h',(atRate?x.observed155>target+1e-10:x.rate155<maxLeak)?'Screen only':'Shortfall')
  }else miss('2000 bench evidence','Confirm nominal Table 10 size, test method, set magnitude, measured pressure and air leak. No interpolation between size bands.')
 }
 if([x.wear154,x.weld154,x.guide154].some(v=>v!=null)||x.attachment154){
  if(x.edition==='14'&&standard&&['Cone roof','Flat roof'].includes(p.roofType)&&!x.deck&&has(x.wear154,x.weld154,x.guide154)){
   check('Column protection plate','§5.10.4.7(b) · nominal wear plate. Verify distribution separately if combined.',x.wear154,6,'mm');
   check('Column protection weld','§5.10.4.7(b) · smallest actual fillet leg at wear plate.',x.weld154,6,'mm');
   check('Column protection guide','§5.10.4.7(d) · travel with lateral guidance maintained.',x.guide154,75,'mm');
   if(x.attachment154)add('Column protection movement','§5.10.4.7(c–d) · allow unrestrained vertical travel and avoid guide welds directly to floor.',x.attachment154==='free'?'Reported free':'Review restraint',x.attachment154==='free'?'Review':'Shortfall');
   else miss('Column protection movement','Confirm vertical travel and guide connection.')
  }else miss('Column protection inputs','Select standard fixed roof 14th edition and enter nominal wear gauge, fillet and guide travel.')
 }
 if([x.peak154,x.band154,x.local154,x.global154].some(v=>v!=null)||x.base154){
  const limit=(name,n,m,why)=>has(n)?add('653 geometry '+name,why,fmt(n)+' mm · margin '+fmt(m-n)+' mm',n>m?'Shortfall':'Screen only'):miss('653 geometry '+name,'Provide maximum absolute survey reading in mm.');
  limit('peaking',x.peak154,13,'§10.5.4 · 900 mm horizontal board matching outside radius. Maximum 13 mm.');
  limit('banding',x.band154,25,'§10.5.5 · 900 mm vertical board. Maximum 25 mm.');
  if(['ring','plain','incline','grade'].includes(x.base154)){
   const ring=['ring','incline'].includes(x.base154),ref=['incline','grade'].includes(x.base154)?'§10.5.6.3 · actual minus design elevation difference from specified high point.':'§10.5.6.2 · horizontal datum, overall relative to average elevation.';
   limit('local foundation',x.local154,3,ref+' Within every '+(ring?9:3)+' m arc, maximum 3 mm.');
   limit('overall foundation',x.global154,ring?6:13,ref+' Full circumference maximum '+(ring?6:13)+' mm.')
  }else miss('653 geometry foundation','Confirm datum and ringwall construction. Use only for reconstructed tanks.')
 }
 if([x.inlet154,x.bore154].some(v=>v!=null)||x.full154){
  if(x.inlet154>0&&x.bore154>0&&x.full154){
   const a=pi*x.inlet154**2/4;
   add('2000 installation bore','§3.7.1 · full bore and minimum passage area ≥ π × relief inlet ID² / 4.',fmt(x.bore154)+' vs '+fmt(a)+' mm² · '+fmt(100*x.bore154/a)+'%',x.full154!=='yes'||x.bore154<a?'Shortfall':'Screen only')
  }else miss('2000 installation bore','Confirm full bore status, actual minimum area and relief inlet ID.')
 }
 if([x.lossIn154,x.lossOut154,x.drop154,x.budget154].some(v=>v!=null)){
  if(has(x.lossIn154,x.lossOut154)&&x.drop154>0&&x.budget154>0){
   const req=x.lossIn154+x.lossOut154+x.drop154;
   add('2000 installation losses','§3.7.1 · auxiliary pressure balance at one verified flow. Include valves and fittings once. Verify manufacturer curves, backpressure, service and direction.',fmt(req)+' kPa required · margin '+fmt(x.budget154-req)+' kPa',req>x.budget154?'Shortfall':'Review')
  }else miss('2000 installation losses','Supply both losses and positive available and required differentials for one common case.')
 }
 if([x.reaction153,x.soil153,x.width153,x.length153,x.plate153].some(v=>v!=null)){
  if(x.edition==='14'&&standard&&['Cone roof','Flat roof'].includes(p.roofType)&&!x.deck&&[x.reaction153,x.soil153,x.width153,x.length153,x.plate153].every(t=>Number.isFinite(t)&&t>0)){
   const area=x.width153*x.length153/1e6,need=x.reaction153/x.soil153;
   check('Column base area','§5.10.4.7(a) · concentric compression. Load / allowable bearing. Applied '+fmt(x.reaction153/area)+' kPa. Verify actual contact and foundation.',area,need,'m²');
   check('Column base plate','§5.10.4.7(a) · unstiffened horizontal distribution plate. Check bending and local stresses separately.',x.plate153,12,'mm')
  }else miss('Column base inputs','Select API 650 14th standard fixed roof and enter positive compression, allowable bearing and plate dimensions.')
 }
 if([x.tilt153,x.col153,x.height153,x.dev153,x.high153].some(v=>v!=null)){
  const lim=D<12?13:D<45?19:D<75?25:32;
  const maximum=(label,value,max,detail)=>has(value)?add('653 reconstruction '+label,detail,fmt(value)+' vs maximum '+fmt(max)+' mm',value>max?'Shortfall':'Screen only'):miss('653 reconstruction '+label,'Enter absolute survey error in mm.');
  if(D>0&&H>0&&!x.deck&&!/floating/i.test(p.roofType)){
   maximum('plumbness',x.tilt153,Math.min(125,10*H),'§10.5.2.1 · top relative to bottom. Separate course tolerance review required.');
   if(x.col153!=null||x.height153!=null){
    if(x.height153>0&&['Cone roof','Flat roof'].includes(p.roofType))maximum('column',x.col153,Math.min(125,10*x.height153),'§10.5.2.1 · fixed column height / 100 capped at 125 mm.');
    else miss('653 reconstruction column','Confirm fixed roof and column height.')
   }
   maximum('radius at 300 mm',x.dev153,lim,'§10.5.3 · Table 10.2a SI, absolute radial error.');
   maximum('upper radius',x.high153,3*lim,'§10.5.3 · above 305 mm, three times base tolerance.')
  }else miss('653 reconstruction survey','Check dimensions and floating roof requirements separately.')
 }
 if([x.net152,x.pit152,x.sum152].some(v=>v!=null)||x.scattered152){
  if(x.scattered152==='yes'&&x.net152>0&&has(x.pit152,x.sum152)&&x.sum152<=200){
   check('653 shell pit ligament','§4.3.2.2(a) · half of reviewed minimum excluding CA',x.pit152,x.net152/2,'mm');
   add('653 shell pit extent','§4.3.2.2(b) · worst vertical 200 mm window. Both conditions must hold. Verify mapping and future corrosion.',fmt(x.sum152)+' vs maximum 50 mm',x.sum152>50?'Shortfall':'Screen only')
  }else miss('653 shell pit evidence','Confirm widely scattered distribution, net minimum, pit ligament and maximum cumulative extent in every 200 mm vertical window.')
 }
 if(x.edition==='14'&&standard){
  if(x.bracing152||[x.depth152,x.radius152,x.count152].some(v=>v!=null)){
   if(p.roofType==='Cone roof'&&p.rise>0&&!x.deck&&!x.roofCase&&x.depth152>0&&['solid','open'].includes(x.bracing152)){
    const exception=x.depth152>375||6*p.rise>D/2||x.bracing152==='open';
    add('Cone rafter restraint','§5.10.4.3 · self-weight requires unrestrained flange review. Additional loads require direct contact. Check lateral bracing independently.', 'Slope '+fmt(2*p.rise/D)+' · '+(exception?'Exclude friction credit':'Confirm contact and load case'),'Review')
    if(x.radius152>0&&x.radius152<=D/2&&Number.isInteger(x.count152)&&x.count152>=3&&has(x.ca118)&&p.roof>x.ca118&&x.fy118>0&&x.load118>0){
     const lim=Math.min(2100,(p.roof-x.ca118)*Math.sqrt(1500*x.fy118/x.load118)),circ=2000*pi*x.radius152;
     add('Cone rafter bays','§5.10.4.4 · arc at entered radius / bay count. Use net gauge, reviewed plate yield and load. Confirm outermost supported radius.','Arc '+fmt(circ/x.count152)+' vs limit '+fmt(lim)+' mm · minimum '+Math.ceil(circ/lim)+' bays',circ/x.count152>lim?'Shortfall':'Screen only')
    }else miss('Cone rafter bays','Set positive end radius within tank, integer bay count ≥ 3, plate CA, yield and design pressure in Supported roof.')
   }else miss('Cone rafter restraint','Check supported cone slope, section type and nominal depth.')
  }

  const t=T[0],b=p.annular>0?p.annularThickness:p.bottom;
  if(x.inner150!=null||x.outer150!=null){
   if(t>=5&&t<=45&&b>0&&b<=13&&has(x.inner150,x.outer150)){
    const need=Math.max(Math.min(t,b),t===5?5:t<=20?6:t<=32?8:10);
    for(const [side,v] of [['Inside',x.inner150],['Outside',x.outer150]])
     add(side+' shell fillet','§5.1.5.7(a) · continuous both sides, larger of thinner plate and tabulated minimum',fmt(v)+' mm · range '+fmt(need)+' to 13 mm',v<need||v>13?'Shortfall':'Screen only')
   }else miss('Shell fillets','Check both continuous welds, 5–45 mm shell and plate under shell ≤ 13 mm. Review thicker ring details separately.')
  }
  if([x.bolts150,x.dbolt150,x.bca150,x.root150,x.uplift150,x.ballow150,x.bfy150,x.seis150].some(v=>v!=null)){
   const n=x.bolts150,d=x.dbolt150,ca=x.bca150,r=x.root150;
   if(Number.isInteger(n)&&n>=4&&D>0){
    const pitch=pi*D/n;
    add('Anchor spacing','§§5.12.2–3 · equally spaced only, π OD / N ≤ 3 m',fmt(pitch)+' m · minimum count '+Math.max(4,Math.ceil(pi*D/3)),pitch>3?'Shortfall':'Screen only');
    if(d>0&&has(ca)&&ca<d&&r>0&&r<=pi*d*d/4){
     const ds=d-ca,area=Math.min(r,pi*ds*ds/4);
     check('Anchor shank','§5.12.6 · diameter after allowance on shank',ds,25,'mm');
     if(has(x.uplift150)&&x.ballow150>0){
      const demand=x.uplift150/n,capacity=area*x.ballow150/1000;
      add('Anchor tension','§§5.12.2, 5.12.5 · reviewed Table 5.20a case only. Lesser root and corroded area '+fmt(area)+' mm² × allowable. Check every load case and chair separately.',fmt(demand)+' kN demand / '+fmt(capacity)+' kN resistance',capacity<demand||ds<25||pitch>3?'Shortfall':'Screen only')
     }else miss('Anchor tension','Confirm one net uplift and its corresponding allowable from Table 5.20a.');
     if(x.seis150>0&&x.bfy150>0)add('Seismic attachment demand','§5.12.13 · mechanically anchored seismic case, min(Fy × nominal root, 3 × seismic uplift / N). Check embedment and shell.',fmt(Math.min(x.bfy150*r/1000,3*x.seis150/n))+' kN per attachment','Review')
    }else miss('Anchor section','Enter diameter, diameter loss and nominal root area. Verify threads independently.')
   }else miss('Anchor layout','Provide at least four equally spaced anchors, integer count and outside diameter.')
  }
 }
 if([x.orig150,x.rem150,x.ringloss150,x.sg150,x.head150,x.diam150].some(v=>v!=null)){
  const t=x.orig150;
  if(x.ring150==='standard'&&x.sg150>0&&x.sg150<1&&t>0&&x.diam150>0&&x.head150>.3048&&has(x.rem150,x.ringloss150)){
   const stress=2.34*(x.diam150/.3048)*(x.head150/.3048-1)/(t/25.4)*.006894757293168;
   const j=[168,186,205,223].findIndex(v=>stress<v),i=[19,25,32,38,Infinity].findIndex(v=>t<=v);
   if(j>=0){
    const base=[[4.32,5.08,5.84,7.62],[4.32,5.59,7.88,9.65],[4.32,6.60,9.65,12.19],[5.59,8.64,11.94,14.99],[6.86,10.16,13.46,17.27]][i][j];
    check('653 annular plate','§4.4.6.2 · Table 4.5a note b in USC converted to '+fmt(stress)+' MPa. Next listed stress band, uniform support. Table minimum '+base+' mm plus allowance.',x.rem150,base+x.ringloss150,'mm')
   }else miss('653 annular plate','Stress outside Table 4.5a. Engineering evaluation required.')
  }else miss('653 annular plate','Confirm nonseismic ring, original shell thickness, product SG below 1, geometry, measured minimum and allowance. See §§4.4.6.3–4 for other cases.')
 }
 if(p.tempRef&&p.designTemp!=null&&p.materialTempLimit!=null)check('Temperature ceiling',p.tempRef,p.materialTempLimit,p.designTemp,'°C');
 else miss('Temperature','Confirm limit and material source in Design');
 if(x.edition==='14'){
  if([x.hole118,x.wall118,x.credit118].some(v=>v!=null)){
   if(x.hole118>0&&x.wall118>0&&has(x.credit118))check('Opening · ordinary shell only','§5.7.2.1 · vertical cut × nominal wall. Confirm effective area, welds, spacing and load limits separately.',x.credit118,x.hole118*x.wall118,'mm²');
   else miss('Opening','Confirm vertical cut, local nominal wall and independently verified credits.');
  }
  if([x.pad120,x.pt120,x.leg120,x.inD120,x.inL120,x.allow120,x.allowI120,x.force120,x.forceI120,x.toe120,x.adj120].some(v=>v!=null)){
   const {hole118:d,wall118:t,pad120:D,pt120:b,leg120:l,inD120:i,inL120:j,allow120:s,allowI120:r,force120:F,forceI120:G}=x;
   if(standard&&[d,t,D,b,l,i,j,s,r].every(v=>Number.isFinite(v)&&v>0)&&D>Math.max(i,d)+2*j&&has(F,G)&&F+G>0){
    const required=Math.min(t,b,40),arc=2*D*Math.acos(d/(2*D));
    add('Pad leg','§5.7.2.7 · min(shell, pad, 40 mm). Full perimeter weld required.',fmt(l)+' vs '+fmt(required)+' mm',l===required?'Screen only':'Review');
    check('Outer fillet','§§5.7.2.6–8 · effective arc 2D acos(d/2D) = '+fmt(arc)+' mm × 0.707 leg × 0.60 allowable. Verify force allocation.',arc*.707*l*.6*s/1000,F,'kN');
    check('Inner fillet','§§5.7.2.5–8 · π × weld diameter × 0.707 leg × 0.60 allowable. Excludes piping loads.',pi*i*.707*j*.6*r/1000,G,'kN');
   }else miss('Pad welds','Confirm standard scope, opening cut and shell, pad geometry, effective legs, allowable stresses and assigned loads.');
   if(has(x.toe120)&&x.adj120>0&&l>0){
    const lim=Math.max(150,8*Math.max(l,x.adj120));
    add('Adjacent openings','§5.7.2.9 · compare toe clearance with max(150 mm, 8 × larger fillet). Check all pairs.',fmt(x.toe120)+' vs '+fmt(lim)+' mm',x.toe120<lim?'Review':'Screen only')
   }else miss('Adjacent openings','Verify neighbouring pad weld sizes and toe clearance or document isolation.')
  }
  if([x.span118,x.fy118,x.load118,x.ca118].some(v=>v!=null)){
   if(p.roofType==='Cone roof'&&!x.roofCase&&!x.deck&&p.roof>x.ca118&&has(x.ca118)&&x.fy118>0&&x.load118>0&&x.span118>0){
    const maxSpan=Math.min(2100,(p.roof-x.ca118)*Math.sqrt(1500*x.fy118/x.load118));
    add('Supported roof · rafter spacing','§5.10.4.4 · min(2100, t net √(1.5 Fy / p)) · convert kPa to MPa. Check bracing and members separately.',fmt(x.span118)+' vs maximum '+fmt(maxSpan)+' mm',x.span118>maxSpan?'Shortfall':'Screen only')
   }else miss('Supported roof','Use a supported cone only, clear self-supporting and deck options, supply net gauge, yield, spacing and load.');
  }
  if(x.deck==='external'){
   if(x.deckKg>0&&x.sg118>0&&x.disp118>0&&x.lost118>0&&x.lost118<=x.disp118&&has(x.rain118)){
    const rho=1000*Math.min(x.sg118,.7),rain=Math.max(250,x.rain118)*A;
    for(const [name,reserve] of [['intact rain',rho*x.disp118-x.deckKg-rain],['two adjacent flooded',rho*(x.disp118-x.lost118)-x.deckKg]])
     add('External deck · '+name,'C.3.4.1 · '+fmt(rho)+' kg/m³ × available displacement minus loaded mass. Primary drains off, no exceptions. Check heel, rim and deck stresses.',fmt(reserve)+' kg reserve',reserve<=0?'Shortfall':'Review')
   }else miss('External deck capacity','C.3.4.1 · enter minimum SG, loaded dry mass, displacement, lost volume for worst adjacent pair and rain.');
  }
  if(x.matSource?.trim()&&p.stress>0&&x.st>0&&x.limSd>0&&x.limSt>0&&x.limGauge>0&&T.length===p.count&&T.length&&Number.isFinite(x.mdmt)&&Number.isFinite(x.qualT)){
   const ok=p.stress<=x.limSd&&x.st<=x.limSt&&Math.max(...T)<=x.limGauge&&x.mdmt>=x.qualT;
   add('Material evidence','Entered vs cited limits · design / hydro MPa, max gauge mm, minimum °C',[[p.stress,x.limSd],[x.st,x.limSt],[Math.max(...T),x.limGauge],[x.mdmt,x.qualT]].map(a=>a.join(' vs ')).join(' · '),ok?'Review':'Shortfall')
  }else miss('Material evidence','Verify edition, grade eligibility, thickness, allowable limits, toughness and test certificates.');
 }
 if(x.installed>0)add('Course stack','Stack minus height',fmt(x.installed-H*1000)+' mm',Math.abs(x.installed-H*1000)>.001?'Review':'Study');
 if(standard&&p.count&&H/p.count<1.8)miss('Plate width','§5.6.1.2 · confirm purchaser agreement below 1800 mm');
 if(x.deck){
  try{const z=deckStudy(p,x);add('Floating roof · separate option','Displacement only · draft / freeboard',fmt(z.draft)+' / '+fmt(z.freeboard)+' m',z.bottom<=0||z.top>H||z.freeboard<=0?'Shortfall':'Study')}
  catch(err){miss('Floating roof',err.message)}
  miss('Deck review','Check compartment flooding, drainage, seals, legs and rim. Option excluded from fixed model mass and CAD.')
 }
 try{
   courses=shell(p,x);
   const sizes=String(x.gauges||'').split(',').map(Number).filter(a=>a>0&&a<=100).sort((a,b)=>a-b);
   const a=courses.map(c=>sizes.find(v=>v>=c.need));if(a.every(Boolean))suggestion=a.join(',');
   add('Shell · '+x.method,x.edition+'th §5.6 · see course trace',courses.length+' courses',courses.some(c=>!c.used)?'Review':courses.some(c=>c.used<c.need)?'Shortfall':'Screen only')
 }catch(e){miss('Shell sizing',e.message)}
 if(standard&&has(x.floorCA)&&p.bottom)check('Floor',x.edition+'th §5.4 · 6 + floor CA',p.bottom,6+x.floorCA,'mm');
 else miss('Floor','Check route, floor CA and nominal plate');
 if(standard&&x.edition==='14'){
  if(x.sug){
   const d=x.nom,h=p.level;
   if(d>0&&Math.abs(d-D)<=.1&&h>0&&h<=H&&d/h>=.1&&d/h<=100&&['I','II','III'].includes(x.sug)){
    const ratio=d/h,k=.866*ratio,b=3.67/ratio,tc=1.8*.578*Math.sqrt(d/Math.tanh(3.68/ratio));
    const wi=ratio>=1.333?Math.tanh(k)/k:1-.218*ratio,wc=.230*ratio*Math.tanh(b);
    const xi=h*(ratio>=1.3333?.375:.5-.094*ratio),xc=h*(1-Math.tanh(b/2)/b);
    const xis=h*(ratio>=1.333?.375*(1+1.333*(k/Math.tanh(k)-1)):.5-.06*ratio),xcs=xc+h*.937/(b*Math.sinh(b));
    add('E.9–11 · first slosh','1.8 × 0.578 √(D / tanh(3.68H/D))',fmt(tc)+' s','Review');
    add('E.24–26 · fractions','Impulsive / convective fractions of product weight',fmt(wi,6)+' / '+fmt(wc,6),'Review');
    add('E.27–32 · lever arms','Impulsive / convective · ringwall then slab',fmt(xi)+' / '+fmt(xc)+' m · '+fmt(xis)+' / '+fmt(xcs)+' m','Review');
    if(x.afE>0&&x.sdsE>0&&!x.deck){
     const wave=.42*d*x.afE,required=x.sug==='III'||x.sug==='II'&&x.sdsE>=.33,target=wave*(x.sug==='III'?1:.7);
     add('E.66 · freeboard','Wave '+fmt(wave)+' m · Table E.7 '+(required?'baseline without alternatives':'recommendation, verify purchaser basis'),fmt(H-h)+' vs '+fmt(target)+' m',required&&H-h<target?'Shortfall':'Review')
    }else miss('Freeboard','Review Af and SDS, containment alternatives and any floating deck.');
    if(x.aiE>0&&x.acE>0&&x.wpE>0&&x.wsE>0&&has(x.wrE,x.wfE,x.xsE,x.xrE)&&x.xsE<=H&&(p.roofType==='Open'?x.wrE===0:x.wrE>0&&x.xrE>=H)&&!x.deck){
     const I=wi*x.wpE,C=wc*x.wpE,vi=x.aiE*(x.wsE+x.wrE+x.wfE+I),vc=x.acE*C;
     const moment=(i,c)=>Math.hypot(x.aiE*(I*i+x.wsE*x.xsE+x.wrE*x.xrE),vc*c);
     add('E.6.1 · base shear','SRSS of '+fmt(vi)+' and '+fmt(vc)+' kN · verify applicable combination',fmt(Math.hypot(vi,vc))+' kN','Review');
     add('E.6.1.5 · moments','Ringwall / slab · SRSS',fmt(moment(xi,xc))+' / '+fmt(moment(xis,xcs))+' kN·m','Review');
     if(has(x.avE,p.ca)&&G>0&&T.length===p.count&&T.every(t=>t>p.ca)){
      T.forEach((t,i)=>{
       const y=h-i*H/p.count;if(y<=0)return;
       const ni=ratio>=1.33?8.48*x.aiE*G*d*h*(y/h-.5*(y/h)**2)*Math.tanh(k):x.aiE*G*d*d*(y<.75*d?5.22*(y/(.75*d)-.5*(y/(.75*d))**2):2.61);
       const nc=1.85*x.acE*G*d*d*Math.cosh(3.68*(h-y)/d)/Math.cosh(3.68*h/d);
       const nh=4.905*G*d*y,dyn=Math.hypot(ni,nc,x.avE*nh/2.5);
       add('E.6.1.4 · course '+(i+1),'At course base only · (static ± dynamic) / net gauge · verify other elevations',fmt((nh-dyn)/(t-p.ca))+' to '+fmt((nh+dyn)/(t-p.ca))+' MPa','Review')
      })
     }else miss('Dynamic hoop','Confirm Av, SG and positive net course thicknesses.');
    }else miss('Seismic actions','Review horizontal coefficients, weights, heights, SRSS applicability and roof type.');
    miss('Annex E review','Verify site spectrum, vertical effects, anchorage, compression, sliding, piping and foundation interaction independently.');
   }else miss('Annex E','Check nominal diameter, fill, group and analysis range.');
  }
  if(x.sy14>0&&x.su14>=x.sy14&&p.stress>0&&x.st>0){
   const sd=Math.min(2*x.sy14/3,.4*x.su14),st=Math.min(.75*x.sy14,3*x.su14/7);
   add('14th stress basis','§5.6.2 · lesser yield / tensile limits, design and test. Confirm Table 5.2 grade and rounding.',fmt(sd)+' / '+fmt(st)+' MPa',p.stress>sd||x.st>st?'Shortfall':'Review')
  }else miss('14th stress basis','Enter specified minimum strengths and adopted stresses.');
  if(has(x.projection)&&x.toe>0)check('Trimmed projection','§5.4.2 and §5.1.5.7(e) · max(50, toe + 13)',x.projection,Math.max(50,x.toe+13),'mm');
  else miss('Projection','Measure projection and outside fillet toe.');
  if(has(x.lapMin))check('Three-plate lap','§5.1.5.4.2 · minimum across laps, shell and annular joints',x.lapMin,300,'mm');
  if(has(x.floorRise))check('Sloped floor','§5.4.4 default rise over nominal radius · verify data sheet',x.floorRise,D*500/120,'mm');
  if(x.roofCase){
   const cone=x.roofCase==='cone',d=x.nom,angle=Math.atan2(2*p.rise,d),deg=angle*180/pi;
   if(d>0&&Math.abs(d-D)<=.1&&x.roofE>0&&x.roofB>0&&x.roofU>0&&has(x.roofCA)&&p.roof>x.roofCA&&!x.deck&&(cone?p.roofType==='Cone roof'&&deg>=9.5&&deg<=37&&x.frameType!=='both':x.roofCase==='dome'&&x.curve>=.8*d&&x.curve<=1.2*d)){
    const c=cone?2000*d/Math.sin(angle):4000*x.curve;
    const B=c*Math.sqrt(x.roofB/(1000*x.roofE)),U=c*Math.sqrt(x.roofU/(1330*x.roofE));
    check(cone?'§5.10.5 · cone':'§5.10.6 · dome option only','Balanced / unbalanced net '+fmt(B)+' / '+fmt(U)+' mm, add CA and apply nominal minimum',p.roof,Math.max(5,Math.max(B,U)+x.roofCA),'mm');
    add('Roof net maximum','Gauge minus CA ≤ 13 mm',fmt(p.roof-x.roofCA)+' mm',p.roof-x.roofCA>13?'Shortfall':'Review');
    if(cone&&x.jointFy>0&&has(x.jointA))check('Roof joint','§5.10.5.2 · pD²/(8 Fa tan θ), verify Figure F.2',x.jointA,1000*Math.max(x.roofB,x.roofU)*d*d/(8*.6*x.jointFy*Math.tan(angle)),'mm²');
    else miss('Roof joint','Verify participating area, strength and geometry.');
   }else miss('Self-supporting roof','Review geometry, loading, modulus, CA and support type. Cone angle 9.5–37°, dome radius 0.8–1.2D. No floating deck.');
  }
  if(x.annBasis==='general'&&x.annYield>0&&p.annularThickness>0&&G>0&&G<=1&&p.level>0&&x.clear>0&&x.clear<=1000*p.annular)
   check('Annulus · 14th §5.5.2','PDF 63–64 · max(600, 2 t √(Fy / (2 × 0.00981 G H)))',x.clear,Math.max(600,2*p.annularThickness*Math.sqrt(x.annYield/(2*.00981*G*p.level))),'mm');
  else miss('14th annulus','Verify required ring, yield, geometry and G ≤ 1. Other routes excluded.');
  miss('14th review','Check material, toughness, §5.9 stability, annexes and connection loads independently.');
 }else if(standard&&p.annular>0&&p.annularThickness&&x.clear>0&&x.clear<=p.annular*1000&&G&&p.level)check('Clear annulus','§5.5 · max(600, 215 t / √(G H))',x.clear,Math.max(600,215*p.annularThickness/Math.sqrt(G*p.level)),'mm');
 else miss('Clear annulus','Enter ring width, thickness and clear internal projection. Review applicability.');
 miss('Annular plate','§5.5 · verify grade group, stress, thickness table and seismic provision');
 if(standard&&x.edition==='14'){
  const c=courses[0];
  if(x.rise121!=null&&has(x.rise121)&&D>0)check('Default bottom slope','§5.4.4 · sloped bottom only, nominal radius / 120. Check purchaser specification.',x.rise121,D*500/120,'mm');
  if(x.drip121!=null||x.over121!=null){
   if(has(x.drip121,x.over121)){
    check('Drip ring gauge','§5.4.5 · specified carbon steel ring, default detail',x.drip121,3,'mm');
    check('Drip ring extension','§5.4.5 · beyond ringwall. Verify downturn, coating and continuous seals separately.',x.over121,75,'mm')
   }else miss('Drip ring','Check both gauge and projection.')
  }
  if(x.group121==='high'&&c&&T[0]>p.ca&&p.stress>0&&x.st>0){
   const sp=(c.td-p.ca)*p.stress/(T[0]-p.ca),st=c.tt*x.st/T[0];
   add('Annular route · §5.5.1','Group IV/IVA/V/VI · product ≤ 160 or test ≤ 171 MPa. Check annexes and overturning independently.',fmt(sp)+' / '+fmt(st)+' MPa · '+(sp<=160||st<=171?'Review lap exception':'Butt-welded annulus required'),sp>160&&st>171&&!(p.annular>0)?'Shortfall':'Review')
  }else if(x.group121==='high')miss('Annular route · §5.5.1','Complete product and test sizing and confirm corrosion allowance before using the exception.');
  if(c&&x.annBasis==='general'&&p.annular>0&&p.annularThickness>0&&has(x.ringCA)&&T[0]>p.ca&&G<=1&&G*p.level<=23&&x.test<=23){
   const s=Math.max((c.td-p.ca)*p.stress/(T[0]-p.ca),c.tt*x.st/T[0]);
   const col=[190,210,220,250].findIndex(v=>s<=v);
   const gauge=t=>[[6,6,7,9],[6,7,10,11],[6,9,12,14],[8,11,14,17],[9,13,16,19]][[19,25,32,40,45].findIndex(v=>t<=v)]?.[col];
   if(gauge(T[0]))check('Annular gauge','§5.5.3 · max stress '+fmt(s)+' MPa · max(product + CA, test). Verify uniform foundation.',p.annularThickness,Math.max(gauge(T[0]-p.ca)+x.ringCA,gauge(T[0])),'mm');
   else miss('Annular gauge','Outside Table 5.1a');
  }else miss('Annular gauge','Check shell run, annulus CA, service and hydro heads and general ring basis.');
  if(x.wind10>0&&x.nom>0&&Math.abs(x.nom-D)<=.1&&T.length===p.count&&T.length&&['gross','net'].includes(x.windWall)&&(x.windWall==='gross'||has(p.ca))){
   const ts=T.map(v=>v-(x.windWall==='net'?p.ca:0)),t=Math.min(...ts),pw=x.wind10+.24;
   if(t>0&&t===ts.at(-1)&&H>0){
    const limit=9.47*t*(t/x.nom)**1.5*1.72/pw,w=H/T.length,ws=ts.map(y=>w*(t/y)**2.5),total=ws.reduce((a,b)=>a+b,0),n=Math.max(1,Math.ceil(total/limit));
    check('Unstiffened height','14th §5.9.6 · transformed height vs capacity at '+fmt(pw)+' kPa incl. drag',limit,total,'m');
    const z=(h,d)=>12*h*d*d*pw/(1.72*Math.min(x.ringFy,210));
    if(x.ringFy>0&&p.roofType==='Open')add('Top girder','§5.9.5.3 · required Z, check effective section',fmt(z(H,Math.min(61,x.nom)))+' cm³','Review');
    if(n<=100){
     let prior=H;
     add('Intermediate rings','Equal transformed spans · assumes top restraint at rim',n-1,'Review');
     for(let j=n-1;j>0;j--){
      let a=total*j/n,i=0;
      while(i<ws.length-1&&a>ws[i])a-=ws[i++];
      const y=w*(i+a/ws[i]),joint=Math.round(y/w);
      const clash=joint>0&&joint<T.length&&Math.abs(y-w*joint)<=.15;
      add('Ring '+(n-j)+' above base','§5.9.6.5–6 · verify restraint and seams',fmt(y)+' m'+(clash?' · seam conflict, relocate and recheck':x.ringFy>0?' · Z ≥ '+fmt(z(prior-y,x.nom))+' cm³':' · yield pending'),clash?'Shortfall':'Review');
      prior=y;
     }
    }else miss('Ring spacing','Excessive transformed span count.');
   }else miss('Wind rings','Check positive minimum gauge at top.');
  }else miss('Wind rings','Enter reviewed 10 m wind pressure, diameter, gauges and basis.');
 }else if(standard&&x.edition==='11'&&x.speed>0&&x.nom>0&&Math.abs(x.nom-D)<=.1&&T.length&&['gross','net'].includes(x.windWall)&&(x.windWall==='gross'||has(p.ca))){
  const ts=T.map(t=>t-(x.windWall==='net'?p.ca:0)),t=ts.at(-1);
  if(t===Math.min(...ts)&&t>0){
   const h1=9.47*t*(t/x.nom)**1.5*(190/x.speed)**2,h2=ts.reduce((s,y)=>s+H/T.length*(t/y)**2.5,0);
   check('Unstiffened height','§5.9.7 · H1 vs Σ h (tTop/t)^2.5',h1,h2,'m');
   add('Intermediate rings','Equal transformed spacing · check location and modulus',Math.max(0,Math.ceil(h2/h1)-1))
  }else miss('Wind rings','Review invalid or non-minimum top thickness')
 }else miss('Wind rings','Need route, nominal diameter, wind speed, gauge and thickness basis');
 const rise=p.roofType==='Cone roof'?p.rise:['Open','Flat roof'].includes(p.roofType)?0:null;
 const F=has(x.qs,x.qr,rise)?x.qs*D*H+x.qr*D*rise/2:null;
 const W=F==null?null:x.qs*D*H*H/2+x.qr*D*rise/2*(H+rise/3);
 if(F!=null)add('Wind · side projected','qS DH + qR D rise/2 · triangular roof',fmt(F)+' kN / '+fmt(W)+' kN·m');
 else miss('Wind','Enter both net pressures and roof geometry');
 if(has(x.roofQ)&&rise!=null&&p.roofType!=='Open')add('Roof vertical load','Net kPa × plan area',fmt(A*x.roofQ)+' kN');
 miss('Roof and penetrations','Support, reinforcement, local loads, vacuum and buckling require independent checks');
 const mass=h=>T.reduce((s,t,i)=>s+pi*(D/2-t/1000)**2*Math.min(H/T.length,Math.max(0,h-i*H/T.length)),0);
 if(M.totalKg>0&&has(x.extra)&&rise!=null){
   const empty=M.totalKg+x.extra;
   if(x.muBase!=null||x.allowBase!=null||x.erectMass!=null||['Empty','Operating','Test','Erection'].some(v=>['Scale','U','F','M'].some(s=>x[v+s]!=null))){
    for(const [v,kg] of [['Empty',empty],['Operating',T.length&&p.level>0&&p.level<=H&&G>0?empty+mass(p.level)*p.liquidDensity:null],['Test',T.length&&x.test>0&&x.test<=H?empty+mass(x.test)*1000:null],['Erection',x.erectMass]]){
     const [scale,U,V,m]=['Scale','U','F','M'].map(s=>x[v+s]),d=x.baseD;
     const label=v+' · rigid base';
     if(!x.caseRef?.trim()||!(kg>0&&x.muBase>0&&d>=D&&x.allowBase>0&&scale>0&&has(U,V,m))){miss(label,'Enter independent factored loads, case reference, friction, base diameter, bearing limit and mass basis.');continue}
     const N=kg*g*scale/1000-U,bearing=4*N/(pi*d*d),flex=32*m/(pi*d**3),margin=N*x.muBase-V;
     if(N<=0||bearing<flex)add(label,'No tensile contact assumed','N = '+fmt(N)+' kN · uplift or partial contact. Reanalyse support.','Contact loss');
     else add(label,'Full disk contact · N/A ± M/Z and μN − lateral',fmt(bearing-flex)+' to '+fmt(bearing+flex)+' kPa · sliding reserve '+fmt(margin)+' kN',margin<0||bearing+flex>x.allowBase?'Shortfall':'Review')
    }
   }
   add('Erection mass','Plate BOM + entered extras',fmt(empty)+' kg');
   if(T.length){
    const z=T.reduce((s,t,i)=>s+(i+.5)*H/T.length*t,0)/T.reduce((a,b)=>a+b,0);
    if(!x.extra||has(x.extraZ))add('Vertical CG','Thin plate centres incl. roof and extras',fmt((M.shellKg*z+(M.roofKg||0)*(H+rise/3)+(x.extra?x.extraZ*x.extra:0))/empty)+' m');
    for(const [label,h,rho] of [['Operating',p.level,p.liquidDensity],['Test',x.test,1000]]){
     if(!(h>0&&h<=H&&rho>0)){miss(label,'Verify fill and density');continue}
     const kg=empty+mass(h)*rho;
     add(label,'Inside course volume · no deductions',fmt(mass(h))+' m³ / '+fmt(kg)+' kg');
     if(label==='Operating'&&has(x.cs))add('Equivalent lateral force','Entered Cs × operating weight · preliminary only',fmt(x.cs*kg*g/1000)+' kN');
    }
   }
   if(has(W,x.press,x.up)){
    const N=empty*g/1000-(x.press+x.up)*A,R=N*D/2;
    add('Empty · wind','(Dead − pressure uplift − roof suction) × D/2',fmt(R)+' kN·m / signed ratio '+(W?fmt(R/W):'undefined'),R<=0||R<W?'Shortfall':'Review');
    if(T.length&&x.minFill!=null&&x.minFill>=0&&x.minFill<=p.level&&G>0){
     const product=mass(x.minFill)*G*g,oper=(N+product)*D/2;
     add('Minimum inventory · wind','(Net dead + retained product) × D/2',fmt(oper)+' kN·m / signed ratio '+(W?fmt(oper/W):'undefined'),oper<=0||oper<W?'Shortfall':'Review');
     if(x.caseRef&&has(x.deadF,x.liveF,x.windF,x.pressF)&&x.windF>0){
       const net=x.deadF*empty*g/1000+x.liveF*product-x.pressF*x.press*A-x.windF*x.up*A,margin=net*D/2-x.windF*W;
       add('Custom wind case',x.caseRef+' · net vertical × D/2 − factored lateral moment',fmt(margin)+' kN·m',margin<=0?'Shortfall':'Review')
     }
    }else miss('Minimum inventory','Enter minimum credited level, liquid density and course thicknesses');
    if(x.bolts>=3&&Number.isInteger(x.bolts)&&x.bcd>0&&x.boltCap>0)check('Rigid bolt circle','Elastic tension envelope · no prying',x.boltCap,Math.max(0,(4*W/x.bcd-N)/x.bolts),'kN');
    else miss('Bolts','Enter quantity, pitch circle and resistance');
    if(x.baseD>0)add('Circular base','N/A ± 32 M/(π D³) · full contact only',fmt(N*4/pi/x.baseD**2-32*W/pi/x.baseD**3)+' … '+fmt(N*4/pi/x.baseD**2+32*W/pi/x.baseD**3)+' kPa',N*x.baseD<8*W?'Contact loss':'Study')
   }else miss('Stability','Confirm vapour pressure, suction and lateral loads');
 }else miss('Mass & stability','Complete plate BOM, roof and attachment mass (enter zero if confirmed)');
 for(const [k,title] of [['in','Inbreathing'],['out','Outbreathing'],['fire','Emergency']]){
   if(x[k+'Duty']>0&&x[k+'Cap']>0)check(title,'Vendor vs required at same reference conditions',x[k+'Cap'],x[k+'Duty'],'Nm³/h');
   else miss(title,'Enter verified vent duty and capacity')
 }
 if(p.nozzles)for(const n of b.spec.nozzles){
   if(n.wall>0&&n.od>2*n.wall&&x.line===n.tag&&x.flow>0&&x.limit>0)check(n.tag+' flow','Velocity ceiling vs Q / bore area',x.limit,x.flow/3600/(pi*((n.od-2*n.wall)/2000)**2),'m/s')
 }
 if(has(x.dp,x.allowDP))check('Filter Δp','Available vs specified',x.allowDP,x.dp,'kPa');
 if(Math.abs(D-3.2)<.00001&&Math.abs(H-3.2)<.00001){
  add('Archived worksheet only','2 × 1524 − 3200','−152 mm · reconcile courses','Review');
  add('Archived worksheet only','Signed moment ratio −348 / 15','−23.2 · review reported positive stability','Review');
  add('Archived worksheet only','700 mm vs 1233.11 mm','Verify annular requirement and applicability','Review');
  add('Archived worksheet only','3 mm vs 36 mm · 3184 vs 3200 mm ID','Reconcile CA, diameter, hydrostatic vs vapour pressure and separate ASME head','Review')
 }
 if(x.prev>0&&x.now>0&&x.years>0&&x.minimum>0){
  const rate=(x.prev-x.now)/x.years;
  add('Local wall trend','Same point · linear loss · no uncertainty allowance',fmt(rate)+' mm/y · '+(rate>0?fmt(Math.max(0,x.now-x.minimum)/rate)+' years to entered limit':'no life extrapolation'),x.now<=x.minimum?'Shortfall':'Review')
 }
 miss('Other required reviews','Site loads, combinations, Annex E, vent sizing, materials and API 653 need authorised sources and qualified verification.');
 try{
   stock=nest(p,x);
   const area=x.stockL*x.stockW*stock.length,kg=stock.reduce((a,s)=>a+s.w*s.h*s.t,0)*p.density/1e9;
   add('Shell stock','Blank area / gross stock',stock.length+' sheets · '+fmt(100*stock.reduce((a,s)=>a+s.area,0)/area)+'% used');
   if(kg>0&&x.price>0)add('Purchase · shell only','Gross stock × density × rate',fmt(kg)+' kg · ZAR '+fmt(kg*x.price,2))
 }catch(e){miss('Nesting',e.message)}
 try{f=fem(p,x,32);const coarse=fem(p,x,16);f.delta=Math.abs(f.peak-coarse.peak)/f.peak;add('Hoop stress','Axisymmetric FE · peak absolute',fmt(f.peak)+' MPa · mesh change '+fmt(f.delta*100)+'%',f.delta>.01?'Refine':'Study')}catch(e){miss('FE model',e.message)}
 return {rows,courses,suggestion,stock,f}
}

function deckStudy(p,x){
 const diameter=p.diameter-2*x.rim/1000;
 requireThat(x.rim>0&&diameter>0&&x.deckKg>0&&p.liquidDensity>0&&x.depth>0&&p.level>0,'Specify operating level, density, radial clearance from OD, deck mass and depth.');
 const draft=x.deckKg/(pi*diameter**2/4*p.liquidDensity),top=p.level+x.depth-draft;
 return {diameter,draft,top,bottom:p.level-draft,freeboard:x.depth-draft}
}
function sections(x){
 const vals=String(x.cuts||'').split(',').map(Number).sort((a,b)=>b-a);
 requireThat(x.bar>0&&x.kerf!=null&&x.kerf>=0&&vals.every(v=>v>0&&v+x.kerf<=x.bar),'Enter a single stock profile length, kerf and positive cut lengths within stock.');
 const bins=[];
 for(const v of vals){
  let b=bins.find(r=>r.left>=v+x.kerf);
  if(!b){b={left:x.bar,parts:[]};bins.push(b)}
  b.parts.push(v);b.left-=v+x.kerf
 }
 return bins
}
// External verification deck. S4 mesh, nodal radial hydrostatic loads, N and mm.
function inp(p,x){
 const ts=walls(p),m=96,n=ts.length*12,R=p.diameter*500,L=p.height*1000/n;
 requireThat(n&&p.liquidDensity&&p.level&&x.E>0&&x.nu!=null&&x.nu>=0&&x.nu<.5,'Incomplete shell model');
 const lines=['*HEADING','Preliminary shell only - check loads, restraints and mesh','*NODE'],loads=[],id=(i,j)=>i*m+j%m+1;
 const z=q=>fmt(q,8);
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
  const a=2*pi*j/m,c=Math.cos(a),s=Math.sin(a),k=id(i,j);
  lines.push([k,z(R*c),z(R*s),z(i*L)].join(','));
  const lo=Math.max(0,i-.5)*L,hi=Math.min(p.level*1000,(i+.5)*L,n*L);
  if(hi>lo){
   const force=p.liquidDensity*g/1e9*(p.level*1000-(hi+lo)/2)*(hi-lo)*2*R*Math.sin(pi/m);
   loads.push(k+',1,'+z(force*c),k+',2,'+z(force*s))
  }
 }
 lines.push('*MATERIAL,NAME=STEEL','*ELASTIC',x.E+','+x.nu);
 ts.forEach((t,l)=>{
   lines.push('*ELEMENT,TYPE=S4,ELSET=C'+(l+1));
   for(let i=l*12;i<(l+1)*12;i++)for(let j=0;j<m;j++)lines.push([id(i,j),id(i,j),id(i,j+1),id(i+1,j+1),id(i+1,j)].join(','));
   lines.push('*SHELL SECTION,ELSET=C'+(l+1)+',MATERIAL=STEEL',String(t))
 });
 return lines.concat(['*NSET,NSET=BASE,GENERATE','1,'+m+',1','*BOUNDARY','BASE,1,6','*STEP','*STATIC','*CLOAD'],loads,['*NODE FILE','U','*EL FILE','S','*END STEP','']).join('\n')
}

const api={supplemental,deckStudy,sections,inp,calculate,shell,books,fmt,walls,nest,fem};root.Analysis74=api;if(typeof module==='object')module.exports=api
})(globalThis);

