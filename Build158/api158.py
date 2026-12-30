"""Build 158 source-only additions for the existing Calculation Centre."""
from pathlib import Path
base=Path('build158/Tank_Engineer_App/js')
def patch(file,a,b):
 p=base/(file+'.js')
 s=p.read_text()
 if b in s:return
 assert s.count(a)==1,(file,a)
 p.write_text(s.replace(a,b,1))
patch('lab110','const plus=[',"""const plus=[
['650 · 14th §5.2.5 · storage volume, level measured from flat floor','heel158 Minimum operating level m|reserve158 Overfill reserve depth below design liquid level m'],
['650 · 14th §5.2.1(k) · fixed cone, Exposure C','gust158 Three-second gust km/h|basis158 Wind speed basis|roof158 Cone support basis'],
['653 · 5th A4 §4.3.3 · existing welded carbon steel, equal courses, common grade','serviceType158 Evaluation scope|survey158 Controlling thicknesses in mm, bottom up, comma separated|joints158 Original joint E, one or comma separated|future158 Expected service loss in mm, one or comma separated|yield158 Specified minimum yield MPa|tensile158 Specified minimum tensile MPa|sg158 Highest service SG|pointCourse158 Optional local course number|pointZ158 Local bottom elevation above floor m|pointT158 Reviewed local controlling thickness mm'],
['2000 · 7th §3.3.2 · non-flashing liquid, normal working rates','ventCheck158 Reverse-check transfer rates from installed capacities'],
['2000 · 7th §3.3.3.3 · independent devices at fire conditions, Nm³/h air','normalBank158 Normal vent capacities at fire, comma separated, 0 for none|fireBank158 Additional emergency capacities, comma separated, 0 for none'],""")
patch('lab110',"const strings='bankIn150 ","const strings='survey158 joints158 future158 normalBank158 fireBank158 bankIn150 ")
patch('lab110','const options={',"""const options={basis158:{'':'Select source',reviewed:'Reviewed design V after factors',asce:'ASCE 7-10 or later · raw speed'},roof158:{'':'Choose basis',supported:'Supported · §5.10.4 confirmed',other:'Other fixed cone'},serviceType158:{'':'Select scope',existing:'Existing welded shell · non-reconstructed',other:'Other / review'},ventCheck158:{'':'No reverse check',yes:'Check both directions'},""")
patch('centre74','const direct=[',"""const direct=[[/650 storage/i,'cap158'],[/650 wind action/i,'wind158'],[/653 service/i,'service158'],[/653 hydro local/i,'localHt158'],[/653 hydro/i,'hydro158'],[/2000 transfer/i,'duty158'],[/2000 fire bank/i,'fire158'],""".replace('/653 service/i','/653 service review/i'))
patch('design119','const fields={',"""const fields={cap158:[60,'§5.2.5 · working capacity',14],wind158:[58,'§5.2.1(k) · wind',14],service158:[26,'§4.3.3.1 · whole course',65305],hydro158:[32,'§4.3.3.2 · hydrotest',65305],localHt158:[33,'§4.3.3.2(b) · local test',65305],duty158:[17,'§3.3.2 · transfer',200007],fire158:[27,'§3.3.3.3 · emergency vents',200007],""")
patch('analysis74','function supplemental(p,x,add){',r"""// Decimal lists reject empty cells, unit suffixes and implicit zeroes.
function list158(raw,count=0,single=false){
 const cells=String(raw??'').split(',').map(s=>s.trim());
 if(cells.length>100||!cells.every(s=>/^(?:\d+\.?\d*|\.\d+)$/.test(s)&&Number.isFinite(Number(s))))return null;
 if(count&&cells.length!==count)return single&&cells.length===1?Array(count).fill(+cells[0]):null;
 return cells.map(Number)
}
function liquid158(p,x,add,hold){
 const n=p.count,D=x.nom,H=p.height,sg=x.sg158,Y=x.yield158,T=Math.min(x.tensile158,550);
 const local=[x.pointCourse158,x.pointZ158,x.pointT158].some(v=>v!=null);
 if(!(x.serviceType158||x.survey158||x.joints158||x.future158||local||[Y,x.tensile158,sg].some(v=>v!=null)))return;
 const design='653 service review',test='653 hydro',pos=(...v)=>v.every(a=>Number.isFinite(a)&&a>0);
 if(x.serviceType158!=='existing'||x.scope!=='standard'||!Number.isInteger(n)||n<1||n>60||!pos(D,H,p.diameter,sg,Y,x.tensile158,p.level)||Y>x.tensile158||D>61||Math.abs(p.diameter-D)>.1||p.level>H||x.press!==0||x.vac!==0||!Number.isFinite(p.designTemp)||p.designTemp<0||p.designTemp>93||(x.installed!=null&&Math.abs(x.installed-H*1000)>.001)){
  hold(design,'Use a standard existing welded carbon steel shell, equal courses, reconciled nominal D ≤ 61 m, ambient pressure, 0–93 °C, common grade and confirmed highest SG.');hold(test,'Resolve shell basis before evaluating test limits.');return
 }
 const gauges=list158(x.survey158,n),eff=list158(x.joints158,n,true),loss=list158(x.future158,n,true);
 if(!gauges||!eff||!loss||!gauges.every(t=>t>0)||!eff.every(v=>v>0&&v<=1)){
  hold(design,'Enter one positive measured controlling thickness per course. Supply original 0 < E ≤ 1 and nonnegative future loss as single values or one per course.');
  hold(test,'Check the measured shell and efficiency series.');return
 }
 const cases=[],testKnown=pos(x.test)&&x.test<=H;
 const calc=(i,t,z,b)=>{
  const S=Math.min(Y*(i<2?.80:.88),T*(i<2?.429:.472)),St=Math.min(Y*(i<2?.88:.9),T*(i<2?.472:.519)),E=eff[i],net=t-loss[i],head=Math.max(0,p.level-z-b),need=Math.max(2.5,4.9*head*D*sg/(S*E)),tag=(b?'course ':'local ')+(i+1);
  const ht=z+b+St*E*t/(4.9*D),liquid=z+b+S*E*net/(4.9*D*sg);
  const ok=t>=2.5,remaining=net>=2.5;
  add(design+' · '+tag,'S '+fmt(S)+' MPa · E '+fmt(E)+' · max(2.5, 4.9 × '+fmt(head)+' × D × SG / SE) vs measured minus future loss.',fmt(need)+' mm required · '+fmt(net,5)+' mm available · margin '+fmt(net-need,5)+' mm',net<need?'Shortfall':'Review');
  add(test+' '+tag,'St '+fmt(St)+' MPa · elevation '+fmt(z)+' + '+b+' + St × '+fmt(E)+' × '+fmt(t)+' / (4.9D). Current controlling gauge only.',ok?fmt(ht,5)+' m from floor':'Below 2.5 mm floor',!ok||testKnown&&x.test>ht?'Shortfall':'Review');
  cases.push({tag,ht,liquid,ok,remaining})
 };
 gauges.forEach((t,i)=>calc(i,t,H*i/n,.3));
 if(local){
  const i=x.pointCourse158-1,z=x.pointZ158;
  if(!Number.isInteger(i)||i<0||i>=n||!Number.isFinite(z)||z<i*H/n||z>=(i+1)*H/n||!pos(x.pointT158)){
   hold(test+' local','Supply the affected course, local base elevation within it and reviewed controlling thickness. No governing limit reported.');return
  }
  calc(i,x.pointT158,z,0)
 }
 const low=key=>cases.reduce((a,b)=>a[key]<b[key]?a:b),s=low('liquid'),t=low('ht');
 if(cases.every(c=>c.remaining))add(design+' · controlling','Liquid load only · lesser of shell height and the limits from entered locations. Highest SG '+fmt(sg)+' with T capped at 550 MPa.',fmt(Math.min(H,s.liquid),5)+' m · '+(s.liquid>H?'shell height':s.tag),p.level>s.liquid?'Shortfall':'Review');
 else add(design+' · controlling','Minimum net wall breached. No level recommendation.','Below 2.5 mm','Shortfall');
 if(!cases.every(c=>c.ok))add(test+' controlling','Minimum measured wall breached. No limit reported.','Below 2.5 mm','Shortfall');
 else if(testKnown)add(test+' controlling','§4.3.3.2 · lesser test height from entered cases, capped at shell height. Check local assessments, foundation and all non-liquid actions independently.',fmt(Math.min(H,t.ht),5)+' m · '+(t.ht>H?'shell height':t.tag)+' · proposed '+fmt(x.test)+' m',x.test>t.ht?'Shortfall':'Review');
 else hold(test+' controlling','Enter proposed water test elevation above floor, within shell height.')
}
function supplemental(p,x,add){""")
patch('analysis74',' if([x.radius157,',""" liquid158(p,x,add,miss);
 if(x.heel158!=null||x.reserve158!=null){
  if(standard&&x.edition==='14'&&!x.deck&&['Cone roof','Flat roof'].includes(p.roofType)&&Number.isInteger(p.count)&&p.count>0&&T.length===p.count&&T.every(t=>t>0&&2*t<D*1000)&&H>0&&p.level>0&&p.level<=H&&has(x.heel158,x.reserve158)&&x.heel158+x.reserve158<=p.level&&(x.installed==null||Math.abs(x.installed-H*1000)<=.001)){
   const dy=H/p.count,volume=h=>T.reduce((s,t,i)=>s+pi*(D/2-t/1000)**2*Math.min(dy,Math.max(0,h-i*dy)),0);
   const v=volume(p.level),heel=volume(x.heel158),work=volume(p.level-x.reserve158)-heel,over=v-work-heel;
   add('650 storage maximum','§5.2.5 · sum of internal course areas × wetted heights. Assumes constant OD, flat floor, no internals or calibration corrections.',fmt(v)+' m³ at '+fmt(p.level)+' m','Review');
   add('650 storage working','Maximum minus minimum inventory '+fmt(heel)+' m³ minus reserve '+fmt(over)+' m³. Confirm purchaser limits and overfill protection separately.',fmt(work)+' m³ · normal upper level '+fmt(p.level-x.reserve158)+' m','Review')
  }else miss('650 storage basis','Confirm standard 14th fixed roof, valid shell geometry, design level, minimum operating level and non-overlapping reserve depth.')
 }
 if(x.gust158!=null||x.basis158||x.roof158){
  if(standard&&x.edition==='14'&&D>0&&H>0&&!x.deck&&p.roofType==='Cone roof'&&p.rise>0&&x.gust158>0&&['reviewed','asce'].includes(x.basis158)&&['supported','other'].includes(x.roof158)){
   const V=x.gust158*(x.basis158==='asce'?.78:1),factor=(V/190)**2,ps=.89*factor,pr=x.roof158==='supported'?0:1.48*factor,force=ps*D*H;
   add('650 wind action · velocity','§5.2.1(k) · '+(x.basis158==='asce'?'raw ASCE 7-10 or later × 0.78 once':'reviewed design speed without further factoring')+' · Exposure C route only.',fmt(V)+' km/h','Review');
   add('650 wind action · shell','0.89 × (V/190)² × projected shell area · base moment at H/2. Excludes appurtenances and localized effects.',fmt(ps)+' kPa · '+fmt(force)+' kN · '+fmt(force*H/2)+' kN·m','Review');
   add('650 wind action · roof',pr?'1.48 × (V/190)² × plan area. Wind alone, no pressure cap.':'Zero uplift relies on separate §5.10.4 confirmation. Verify support and attachment details.',fmt(pr)+' kPa · '+fmt(pr*A)+' kN uplift','Review');
   if(x.speed!=null&&Math.abs(x.speed-V)>.001||x.qs!=null&&Math.abs(x.qs-ps)>.001||x.up!=null&&Math.abs(x.up-pr)>.001)miss('650 wind action · reconciliation','Independent wind inputs differ. Review speeds, pressure bases and load combinations. No values overwritten.')
  }else miss('650 wind action · basis','Confirm standard 14th fixed cone, positive three-second gust, wind basis and cone support.')
 }
 if([x.radius157,""")
patch('analysis74'," if(!['normal','double'].includes(x.ventMode)",""" const bank158=!!(x.normalBank158||x.fireBank158);
 if(!['normal','double'].includes(x.ventMode)||!['Flat roof','Cone roof'].includes(p.roofType)||x.deck){
  if(x.ventCheck158)hold('2000 transfer basis','Confirm non-flashing fixed roof with air inlet.');
  if(bank158)hold('2000 fire bank basis','Confirm fixed roof and supported vent mode.')
 }
 if(!['normal','double'].includes(x.ventMode)""")
patch('analysis74','  const flow=(n,t,v,cap)=>',"""  if(x.ventCheck158==='yes'){
   const reverse=(label,installed,thermal,conversion,required)=>{
    if(!pos(installed,conversion)||!non(required)){hold(label,'Supply installed capacity at relief, requested pump rate and fluid conversion basis.');return}
    const available=installed-thermal,limit=available/conversion;
    add(label,'Installed air capacity '+fmt(installed)+' minus thermal demand '+fmt(thermal)+' Nm³/h, divided by '+fmt(conversion,5)+'. Independent capacity screen only. Confirm simultaneous limits, devices and piping.',available<0?'Thermal deficit '+fmt(-available)+' Nm³/h':fmt(limit,5)+' m³/h vs '+fmt(required)+' requested',limit<required?'Shortfall':'Review')
   };
   reverse('2000 transfer · discharge',x.inCap,tin,1,x.pumpOut);
   reverse('2000 transfer · filling',x.outCap,tout,non(x.vpress)&&pos(x.airEq)?x.airEq*(x.vpress>5?2:1):null,x.pumpIn)
  }
  const flow=(n,t,v,cap)=>""")
patch('analysis74',"}else hold('Normal venting','Enter tank volume, latitude, reviewed Table 2 C and insulation factor (0,1].');","""}else {
  hold('Normal venting','Enter tank volume, latitude, reviewed Table 2 C and insulation factor (0,1].');
  if(x.ventCheck158)hold('2000 transfer basis','Resolve thermal flow requirements first.')
 }""")
patch('analysis74'," hold('Venting review'", """ if(bank158){
  const normal=list158(x.normalBank158),extra=list158(x.fireBank158);
  if(!normal||!extra||!pos(required121))hold('2000 fire bank evidence','Provide both lists of nonnegative installed capacities under fire conditions, zero for none, and complete the fire demand calculation.');
  else {
   const total=a=>a.reduce((s,t)=>s+t,0),N=total(normal),E=total(extra),all=N+E,largest=Math.max(...normal,...extra),lost=all-largest;
   add('2000 fire bank · all available','§§3.3.3.3.5–6 · normal '+fmt(N)+' plus emergency '+fmt(E)+' minus fire demand '+fmt(required121)+' Nm³/h air. List independent devices once at common fire conditions.',fmt(all-required121)+' Nm³/h margin',all<required121?'Shortfall':'Review');
   add('2000 fire bank · one unavailable','Optional sensitivity only, not an API redundancy requirement. Remove largest rating '+fmt(largest)+' Nm³/h. Verify common-mode restrictions separately.',fmt(lost-required121)+' Nm³/h margin',lost<required121?'Shortfall':'Review');
   if(x.normal121!=null&&Math.abs(N-x.normal121)>.001||x.extra121!=null&&Math.abs(E-x.extra121)>.001||x.fireCap!=null&&Math.abs(all-x.fireCap)>.001)hold('2000 fire bank reconciliation','Check separate capacity entries against the lists. No credit transferred across calculations.')
  }
 }
 hold('Venting review'""")
