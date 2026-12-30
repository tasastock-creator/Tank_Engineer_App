"""Build 159. Apply after bump159.py. No licensed source assets are changed."""
from pathlib import Path
base=Path('build159/Tank_Engineer_App/js')
def patch(file,anchor,new):
 p=base/(file+'.js')
 s=p.read_text()
 if new in s:return
 assert s.count(anchor)==1,(file,anchor)
 p.write_text(s.replace(anchor,new,1))
patch('lab110','const plus=[',"""const plus=[
['650 · 14th §7.3.7 · hydrotest planning, shell settlement measured','plan159 Test plan|rise159 Proposed constant rise mm/h|hold159 Specified full hold h (blank uses 24)|change159 Maximum water level change during one reading set mm'],
['650 §7.3.7.7 or 653 · 5th A4 Annex B · matched shell stations, same benchmark, north clockwise, positive up','mode159 Survey use|base159 Baseline elevations mm, comma separated|now159 Current elevations mm, comma separated|fy159 Verified shell yield MPa for Annex B|fit159 Annex B applicability'],
['2000 · 7th §5.3.2.2 · Eq. 25, air bench, constant test properties, full lift','device159 Test route|atm159 Ambient absolute kPa|dp159 Evaluation differential magnitude kPa|area159 Minimum flow area cm²|k159 Heat capacity ratio|temp159 Inlet temperature K|mass159 Air molecular mass kg/kmol|z159 Inlet compressibility|demand159 Required flow Nm³/h air|low159 Valve minimum test differential magnitude kPa|high159 Valve maximum test differential magnitude kPa|flows159 Four separate devices at equally spaced settings from min to max, measured Nm³/h comma list'],""")
patch('lab110',"const strings='survey158 ","const strings='base159 now159 flows159 survey158 ")
patch('lab110','const options={',"""const options={plan159:{'':'No schedule',survey:'Settlement measured · equal courses'},mode159:{'':'No survey check',fill:'650 · hydrotest',service:'653 · in service'},fit159:{'':'Review conditions',valid:'Confirmed B.3.2 scope and distinct tilt',other:'Special pattern / uncertain'},device159:{'':'Select route',cover:'Manhole · full lift confirmed',pressure:'Pressure valve · four full-open tests',vacuum:'Vacuum valve · four full-open tests'},""")
patch('centre74','const direct=[',"""const direct=[[/650 fill/i,'fill159'],[/650 (floor grid|movement|elevations)/i,'stop159'],[/653 station count/i,'count159'],[/653 settlement limit/i,'limit159'],[/653 tilt/i,'tilt159'],[/2000 (valve fit|cover flow|valve capacity)/i,'fit159'],[/2000 (air bench|valve test)/i,'bench159'],""")
patch('design119','const fields={',"""const fields={fill159:[174,'§7.3.7.6 · water filling',14],stop159:[175,'§7.3.7.7–9 · settlement',14],count159:[106,'§12.5.2 · stations',65305],tilt159:[117,'B.2.2.4 · tilt',65305],limit159:[124,'B.3.2.1 · deflection',65305],bench159:[40,'§5.3.2.2.1 · theoretical flow',200007],fit159:[42,'§5.3.2.2.2 / 5.3.3 · capacity',200007],""")
patch('analysis74','function supplemental(p,x,add){',r"""// SI only. Independent checks never silently replace a project limit.
function survey159(p,x,t,standard,add,miss){
 const D=p.diameter,H=p.height,n=p.count,L=pi*D;
 const ok=(...a)=>a.every(v=>Number.isFinite(v)&&v>0);
 const basis=standard&&x.edition==='14'&&ok(D,H);
 const shellMin=Math.max(8,Math.ceil(L/10));
 const measured=x.mode159==='fill';
 if(x.plan159||[x.rise159,x.hold159,x.change159].some(v=>v!=null)){
  if(!basis||x.plan159!=='survey'||!ok(x.test)||x.test>H||!Number.isInteger(n)||n<1||n>60||t.length!==n||!t.every(v=>ok(v)&&v<D*500)||(x.installed!=null&&Math.abs(x.installed-1000*H)>.001)){
   miss('650 fill basis','Confirm 14th edition standard shell, course gauges, equal course heights, survey requirement and water level within the shell.')
  }else{
   const ranges=t[0]<22?[[H*(n-1)/n,460],[H,300]]:[[H/3,460],[2*H/3,300],[H,230]];
   const hold=x.hold159??24;
   let start=0,hours=0,step=0;
   for(const [end,limit] of ranges){
    const stop=Math.min(end,x.test);
    if(stop<=start)continue;
    const time=1000*(stop-start)/limit;
    const entered=ok(x.rise159);
    add('650 fill stage '+(++step),'§7.3.7.6 · bottom course '+fmt(t[0])+' mm · water '+fmt(start)+' to '+fmt(stop)+' m. '+(entered?'Proposed '+fmt(x.rise159)+' mm/h.':'Proposed rate missing.'),limit+' mm/h maximum · '+fmt(time,5)+' h minimum',entered&&x.rise159>limit?'Shortfall':'Review');
    start=stop;hours+=time
   }
   if(!ok(x.rise159))miss('650 fill comparison','Supply a positive proposed constant rise to compare each stage.');
   if(!ok(hold)||hold<24)miss('650 fill duration','Confirm full-level hold of at least 24 h, including any project extension.');
   else add('650 fill duration','Lower bound at stage limits plus '+fmt(hold)+' h hold. Verify §5.8.5, purchaser restrictions, temperature, measurement pauses and draining separately.',fmt(hours+hold,5)+' h · filling alone '+fmt(hours,5)+' h','Review');
   add('650 fill readings','§7.3.7.6 · include pre-fill and post-drain sets. Confirm any waiver of intermediate sets. Equal shell stations at ≤ 10 m spacing.',shellMin+' shell stations · water marks '+[.25,.5,.75,1].map(f=>fmt(x.test*f,5)).join(' / ')+' m','Review');
   const lines=Math.max(4,Math.ceil(L/20)),div=Math.ceil(D/3);
   add('650 floor grid','§7.3.7.9 · before and after test. Angular step '+fmt(180/lines)+'° · perimeter spacing '+fmt(L/(2*lines))+' m.',lines+' diameters · '+(div+1)+' points per line including ends · spacing '+fmt(D/div)+' m','Review');
   if(Number.isFinite(x.change159)&&x.change159>=0)add('650 fill reading set','Water rise during one set against 300 mm maximum.','Change '+fmt(x.change159)+' mm',x.change159>300?'Shortfall':'Review');
   else miss('650 fill reading set','Enter maximum water elevation change during one measurement set.')
  }
 }
 if(!x.mode159&&!x.base159&&!x.now159&&!x.fit159&&x.fy159==null)return;
 const label=measured?'650 movement':'653 tilt';
 if(!['service','fill'].includes(x.mode159)||!ok(D,H)||measured&&!basis){
  miss(label+' basis','Choose service survey or 14th edition standard hydrotest. Confirm shell dimensions and material basis.');return
 }
 const parse=v=>String(v??'').split(',').map(raw=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw.trim())?Number(raw):NaN);
 const base=parse(x.base159),curr=parse(x.now159),N=curr.length;
 const required=measured?shellMin:Math.max(shellMin,2*Math.ceil(D/(2*.3048*10)));
 if(!measured)add('653 station count','§12.5.2 and Fig B.1 · round D in feet / 10 upward to even, at least 8 and spacing ≤ 10 m.',required+' minimum · even count','Review');
 if(N!==base.length||N>180||N<2||![...base,...curr].every(v=>Number.isFinite(v)&&Math.abs(v)<1e7)){
  miss(label+' readings','Pair each baseline and current station in the same order. Use decimal mm, no duplicate endpoint or blanks.');return
 }
 const arc=L/N,s=base.map((v,i)=>v-curr[i]),low=Math.min(...s),high=Math.max(...s);
 if(measured){
  // Still report hazards when the sampling grid is too sparse.
  const diffs=s.map((v,i)=>Math.abs(v-s[(i+1)%N])),worst=Math.max(...diffs),i=diffs.indexOf(worst),rate=10*worst/arc;
  const stop=rate>13||low>50;
  add('650 movement · adjacent','§7.3.7.7 · baseline minus current, downward positive. Stations '+(i+1)+'–'+((i+1)%N+1)+' · '+fmt(worst)+' mm over '+fmt(arc)+' m, including wraparound.',fmt(rate,5)+' mm per 10 m · threshold 13',rate>13?'Shortfall':'Review');
  add('650 movement · uniform','Smallest paired drop screens uniform movement. Review every local drop over 50 mm even if movement varies.',fmt(low)+' mm minimum · '+fmt(high)+' mm maximum',low>50?'Shortfall':'Review');
  if(stop)add('650 movement · stop','§7.3.7.7 · purchaser evaluation and clearance required.','STOP filling and report','Shortfall');
  else miss('650 movement · clearance',high>50?'Local movement over 50 mm. Hold for evaluation.':'Review the complete survey with the purchaser. No clearance inferred.');
  if(N<required)miss('650 elevations','Survey too sparse. Use at least '+required+' equally spaced stations.');
  return
 }
 if(N<required||N%2){miss('653 tilt readings','Use at least '+required+' equally spaced stations with an even total.');return}
 const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length;
 const mean=avg(s),u=s.map(v=>v-mean),wave=f=>s.map((_,i)=>f(2*pi*i/N)),c=wave(Math.cos),b=wave(Math.sin);
 const cos=2*avg(u.map((v,i)=>v*c[i])),sin=2*avg(u.map((v,i)=>v*b[i])),tilt=Math.hypot(cos,sin);
 const rem=u.map((v,i)=>v-cos*c[i]-sin*b[i]),ss=a=>sum(a.map(v=>v*v)),syy=ss(u);
 add('653 tilt · movements','B.2.2.4 · positive down · minimum paired drop '+fmt(low)+' mm. Equal spacing '+fmt(arc)+' m.','Average '+fmt(mean)+' mm · amplitude '+fmt(tilt)+' mm','Review');
 if(high===low||syy<=0){miss('653 tilt fit','Uniform readings do not identify a tilt plane. Check benchmark, nozzles, piping and attachments.');return}
 const r2=1-ss(rem)/syy;
 add('653 tilt fit','Least squares · R² = 1 − residual SS / total SS. Required ≥ 0.9 for this route.',fmt(r2,7)+' R² · fitted slope '+fmt(2*tilt/D,6)+' mm/m',r2<.9?'Outside scope':'Review');
 if(r2<.9||x.fit159!=='valid'||!ok(x.E,x.fy159)||x.fy159>=x.E){
  miss('653 settlement limit','Confirm identifiable tilt, B.3.2 applicability, shell yield and elastic modulus. Poor fit requires B.2.2.5 review. Exclude abrupt changes, low discontinuities, column folds and combined edge settlement.');return
 }
 // Si sign here is positive down, opposite elevation. Compare magnitudes.
 const S=rem.map((v,i)=>v-(rem[(i+N-1)%N]+rem[(i+1)%N])/2);
 const peak=Math.max(...S.map(Math.abs)),index=S.findIndex(v=>Math.abs(v)===peak);
 const limit=1000*11*arc*arc*x.fy159/(2*x.E*H);
 add('653 tilt · governing station','Residual minus mean of both neighbours. Station '+(index+1)+' · '+fmt(index*360/N)+'° clockwise from north · positive down.',fmt(S[index],6)+' mm · residual '+fmt(rem[index],6)+' mm','Review');
 add('653 settlement limit','B.3.2.1 · all stations · 11 L² Y / (2 E H), converted to mm. Check localised effects and serviceability separately.',fmt(limit,6)+' mm limit · peak '+fmt(peak,6)+' mm · margin '+fmt(limit-peak,6)+' mm',peak>limit?'Shortfall':'Review')
}
function supplemental(p,x,add){""")
patch('analysis74',' liquid158(p,x,add,miss);',""" survey159(p,x,T,standard,add,miss);
 bench159(x,add,miss);
 liquid158(p,x,add,miss);""")
patch('analysis74','function supplemental(p,x,add){',r"""// API 2000, SI air test. Pairs are absolute; tests use differential magnitudes.
// Subcritical only. No conversion to product gas, or credit against tank demand.
function bench159(x,add,miss){
 const {device159:mode,dp159:dp,atm159:atm,area159:A,k159:k,temp159:T,mass159:M,z159:Z,low159:lo,high159:hi,demand159:duty}=x;
 if(!mode&&!x.flows159&&[dp,atm,A,k,T,M,Z,lo,hi,duty].every(v=>v==null))return;
 const pos=(...v)=>v.every(a=>Number.isFinite(a)&&a>0);
 if(!['pressure','vacuum','cover'].includes(mode)||!pos(dp,atm,A,k,T,M,Z)||k<=1||k>2){
  miss('2000 air bench basis','Confirm full opening, test direction, positive area, absolute ambient pressure, differential magnitude and air properties with 1 < k ≤ 2.');return
 }
 const critical=(2/(k+1))**(k/(k-1));
 function calc(diff){
  const pi=mode==='vacuum'?atm:atm+diff,po=mode==='vacuum'?atm-diff:atm,r=po/pi;
  if(!(r>critical&&r<1))return null;
  // Avoid cancellation near equal inlet and outlet pressure.
  const term=r**(2/k)*-Math.expm1((k-1)*Math.log(r)/k);
  const q=125.15*pi*A*Math.sqrt(term*k/((k-1)*M*Z*T));
  return pos(q)?{q,r,pi,po}:null
 }
 const target=calc(dp);
 if(!target){miss('2000 air bench ratio','Outside subcritical test domain. Check absolute inlet and outlet pressure. Critical pressure ratio '+fmt(critical,6)+'.');return}
 add('2000 air bench theory','Eq. 25 · absolute inlet '+fmt(target.pi,6)+' kPa, outlet '+fmt(target.po,6)+' kPa · area '+fmt(A)+' cm² · ratio '+fmt(target.r,7)+'.',fmt(target.q,6)+' Nm³/h air · theoretical','Review');
 function report(name,why,q){
  if(!pos(q)){miss(name,'Check flow calculation inputs.');return}
  add(name,why+' Full lift and common test properties required. No credit for piping or installation.',fmt(q,6)+' Nm³/h air'+(pos(duty)?' · margin '+fmt(q-duty,6):''),pos(duty)&&q<duty?'Shortfall':'Review');
  if(!pos(duty))miss('2000 air bench comparison','Enter positive required flow on the same normal air basis.')
 }
 if(mode==='cover'){
  report('2000 cover flow','§5.3.3 · 0.5 × Eq. 25.',target.q/2);
  if(x.theory157!=null&&Math.abs(target.q-x.theory157)>.001)miss('2000 air bench reconciliation','Manually reviewed theoretical flow differs. Compare properties and pressure basis. No values overwritten.');
  return
 }
 const measured=list158(x.flows159,4);
 if(!pos(lo,hi)||!(lo<hi)||!measured||!pos(...measured)){
  miss('2000 valve fit','Enter positive increasing design differential limits and four positive measured flows from individual full-open devices at the two limits and equally spaced intermediates.');return
 }
 const data=[];
 for(let j=0;j<4;j++){
  const d=j===3?hi:lo+j*(hi-lo)/3;
  const reading=calc(d);
  if(!reading){miss('2000 valve fit','At least one test falls outside the subcritical pressure range.');return}
  const K=measured[j]/reading.q;
  if(!(pos(K)&&K<=1)){miss('2000 valve fit','Test '+(j+1)+' has an implausible coefficient. Check units, properties and calibration.');return}
  data.push({K,r:reading.r,d,q:reading.q})
 }
 const sum=f=>data.reduce((s,v)=>s+f(v),0),r0=sum(v=>v.r)/4,k0=sum(v=>v.K)/4,den=sum(v=>(v.r-r0)**2);
 if(!(den>1e-20)){miss('2000 valve fit','Insufficient pressure ratio spread to fit a curve.');return}
 const slope=sum(v=>(v.r-r0)*(v.K-k0))/den,predict=r=>k0+slope*(r-r0);
 let valid=true;
 data.forEach((v,i)=>{
  const fit=predict(v.r),error=Math.abs(v.K-fit)/fit,good=fit>0&&fit<=1&&error<=.05+1e-12;
  valid=valid&&good;
  add('2000 valve test '+(i+1),'Eq. 24 · differential '+fmt(v.d,6)+' kPa · measured '+fmt(measured[i],6)+' / theoretical '+fmt(v.q,6)+' Nm³/h · outlet/inlet '+fmt(v.r,7)+'.',fmt(v.K,7)+' K · fitted '+fmt(fit,7)+(fit>0?' · deviation '+fmt(error*100,5)+'%':''),good?'Review':'Shortfall')
 });
 if(!valid){miss('2000 valve fit','Linear fit outside the ±5% band or implausible coefficient. Review curve and tests. No capacity assigned.');return}
 if(dp<lo||dp>hi){miss('2000 valve fit','Evaluation outside tested pressure range. No extrapolation.');return}
 const fitted=predict(target.r);
 add('2000 valve fit','Linear least squares K = '+fmt(k0,7)+' + ('+fmt(slope,7)+') × (ratio − '+fmt(r0,7)+'). All four relative errors within 5%.',fmt(fitted,7)+' fitted K','Review');
 report('2000 valve capacity','§5.3.2.2.2 · 0.95 × fitted K × Eq. 25.',.95*fitted*target.q)
}
function supplemental(p,x,add){""")
(base.parent/'tests'/'standard159.test.cjs').write_bytes(Path('standard159.test.cjs').read_bytes())
patch('centre74'," if(!ref&&x.edition==='14'){",""" if(/^650 (fill|floor grid|movement|elevations)/i.test(label))ref='API 650 · 14th §7.3.7';
 else if(/^653 (station count|settlement limit|tilt)/i.test(label))ref='API 653 · 5th A4 §12.5.2 and Annex B';
 else if(/^2000 (air bench|valve|cover flow|full lift)/i.test(label))ref='API 2000 · 7th §§5.3.2–5.3.3';
 else if(/^2000 (bench|plateau)/i.test(label))ref='API 2000 · 7th §5.4';
 if(!ref&&x.edition==='14'){""")
