"""Apply Build 160 reference checks to the 159 JS base after version updates."""
from pathlib import Path
base=Path('build160/Tank_Engineer_App/js')
def patch(file,anchor,new):
 p=base/(file+'.js')
 s=p.read_text()
 if new in s:return
 assert s.count(anchor)==1,(file,anchor)
 p.write_text(s.replace(anchor,new,1))
patch('lab110','const plus=[',"""const plus=[
['650 · 14th Annex F · nonrefrigerated fixed cone, standard carbon steel, 0–93 °C, gauge pressure in Design basis','cone160 Verified service and anchorage|shellN160 Shell plus non-attached shell-supported framing N|roofN160 Roof sheet plus attached structure N|fArea160 Fig F.2 participating area after corrosion mm²|fyF160 Lowest adjusted junction yield MPa|frag160 Frangibility assessment|eRoof160 Plate joint and examination|sdRoof160 Roof allowable stress MPa|caRoof160 Roof corrosion allowance mm|roofMin160 Reviewed §5.10 structural and minimum nominal roof thickness mm including CA'],
['650 · 14th F.4.2 · self-anchored only, moments about shell toe in N·m','op160 Normal operating gauge kPa|mdl160 Shell and non-attached framing moment|mdlr160 Roof and attached structure moment|mws160 Horizontal wind moment|mw160 Combined horizontal and vertical wind moment|mf160 Liquid moment per §5.11.2.3'],
['653 · 5th A4 B.3.3 · internal bottom, away from edge','local160 Assessment basis|radB160 Inscribed radius mm|depthB160 Maximum absolute bulge or depression mm'],
['653 · 5th A4 B.3.4 · edge settlement, use reviewed chart readings for this diameter and radius','edge160 B.3.4.6 applicability verified|radE160 Radial extent R mm|depthE160 Measured edge settlement B mm|angleE160 Lap angle from radial centreline °|bew160 B.11 allowable parallel Bew mm|be160 B.12 allowable perpendicular Be mm|extra160 Projected additional movement mm (enter 0 if none)'],
['2000 · 7th Annex F · alternative inert supply study from normal single-wall air basis, SI','gas160 Blanketing level|supply160 Verified available gas flow m³/h|stock160 Available reserve including usable piping m³|group160 Common supply, other tanks as volume m³, flow m³/h, reserve m³ per tank separated by /|normal160 Additional common normal demand m³/h|reduce160 F.3 common supply choice'],""")
patch('lab110',"const strings='base159 ","const strings='group160 base159 ")
patch('lab110','const options={',"""const options={cone160:{'':'No Annex F study',supported:'Self-anchored · supported cone',self:'Self-anchored · self-supporting cone',anchored:'Mechanically anchored · cone'},frag160:{'':'Unverified',yes:'§5.10.2.6 verified frangible',no:'Non-frangible'},eRoof160:{'':'Select verified joint',top:'Lap · top full fillet',both:'Lap · both full fillets',butt:'Full penetration butt · no RT',spot:'Full penetration butt · spot RT',full:'Full penetration butt · full RT'},local160:{'':'No local check',single:'Internal · single pass weld',other:'Other or uncertain'},edge160:{'':'No edge check',lap:'Verified · bottom lap weld',butt:'Verified · butt weld or no weld',other:'Other or uncertain'},gas160:{'':'No inert study',one:'Level 1',two:'Level 2',three:'Level 3'},reduce160:{'':'Choose common supply basis',full:'Full aggregate',half:'Evaluate 50% option'},""")
patch('centre74','const direct=[',"""const direct=[[/^650 F scope|^650 F head|^650 F uplift|^650 F openings/i,'scope160'],[/^650 F junction/i,'joint160'],[/^650 F (base|margin)/i,'wind160'],[/^650 F (area|plate)/i,'area160'],[/^650 F weld/i,'weld160'],[/^650 F failure/i,'fail160'],[/^650 F anchorage/i,'anchor160'],[/^653 local bottom/i,'local160'],[/^653 edge examination/i,'nde160'],[/^653 edge repair/i,'repair160'],[/^653 edge/i,'edge160'],[/^2000 inert (common|protection|level [23])/i,'common160'],[/^2000 inert/i,'inert160'],""")
patch('centre74'," if(/^650 (fill|floor grid|movement|elevations)/i.test(label))", """ if(/^650 F /i.test(label))ref='API 650 · 14th Annex F';
 else if(/^653 (local bottom|edge )/i.test(label))ref='API 653 · 5th A4 Annex B';
 else if(/^2000 inert/i.test(label))ref='API 2000 · 7th Annex F · informative';
 else if(/^650 (fill|floor grid|movement|elevations)/i.test(label))""")
patch('design119','const fields={',"""const fields={scope160:[311,'F.1–2 · pressure route',14],joint160:[314,'F.4.1 · junction',14],wind160:[315,'F.4.2–3 · pressure limits',14],area160:[316,'F.5–6 · area and plate',14],weld160:[317,'F.6.1 · joints',14],fail160:[318,'F.7 · ring failure',14],anchor160:[319,'F.8 · anchors',14],local160:[126,'B.3.3 · internal bottom',65305],shellF160:[68,'§5.6.3 · one-foot',14],figF160:[313,'Fig F.2 · ring details',14],be160:[130,'Fig B.12 · Be',65305],nde160:[127,'B.3.4.1–3 · examination',65305],edge160:[128,'B.3.4.4–5 · edge',65305],repair160:[129,'B.3.4.6–7 · applicability',65305],inert160:[83,'F.2 · inert supply',200007],common160:[84,'F.2–3 · levels and aggregation',200007],""")
patch('analysis74',' survey159(p,x,T,standard,add,miss);',""" cone160(p,x,add,miss);
 settlement160(p,x,add,miss);
 survey159(p,x,T,standard,add,miss);""")
patch('analysis74',' const bank158=!!',""" if(x.gas160&&(x.ventMode!=='normal'||!['Flat roof','Cone roof'].includes(p.roofType)||x.deck))hold('2000 inert basis','Requires the single-wall fixed roof, non-flashing normal air calculation as a comparison basis.');
 const bank158=!!""")
patch('analysis74','  if(x.ventCheck158===',"""  if(x.gas160&&x.ventMode==='normal')inert160(x,tin,add,hold);
  if(x.ventCheck158===""")
patch('analysis74',"  hold('Normal venting',","""  if(x.gas160&&x.ventMode==='normal')hold('2000 inert basis','Resolve normal breathing inputs first.');
  hold('Normal venting',""")
patch('analysis74','function supplemental(p,x,add){',r"""// Build 160. Independent SI checks. Never relax the atmospheric shell route.
function cone160(p,x,add,miss){
 const D=x.nom,P=x.press,route=x.cone160;
 if(!route){if(x.edition==='14'&&P>0)miss('650 F scope','Select verified nonrefrigerated cone service and anchorage for the Annex F screen.');return}
 const pos=(...q)=>q.every(n=>Number.isFinite(n)&&n>0),non=(...q)=>q.every(n=>Number.isFinite(n)&&n>=0);
 if(!['supported','self','anchored'].includes(route)||x.edition!=='14'||x.scope!=='standard'||x.vac!==0||x.deck||p.roofType!=='Cone roof'||!non(p.designTemp)||p.designTemp>93||!pos(D,p.diameter,p.height,p.rise,P)||P>18||Math.abs(D-p.diameter)>.1||!x.source?.trim()){
  miss('650 F scope','F.1 · verify 14th edition, evidence, standard carbon steel, 0–93 °C, fixed cone geometry, diameter, 0 < pressure ≤ 18 kPa and zero vacuum.');return
 }
 const area=pi*D**2/4,tan=2*p.rise/D,sin=tan/Math.hypot(1,tan),uplift=P*area*1000,dead=x.roofN160,fy=x.fyF160,steel=x.fArea160;
 const pressure=(label,text,v)=>add('650 F '+label,text,fmt(v,6)+' kPa vs '+P+' design',v<P?'Shortfall':'Review');
 const G=p.liquidDensity/1000;
 if(pos(G,p.level,P/(9.8*G))&&p.level<=p.height){
  const delta=P/(9.8*G);
  add('650 F head','F.2.1 · H + P/(9.8G). Added head '+fmt(delta,6)+' m'+(P<1?' included conservatively below 1 kPa.':'.')+' For design only, not the actual fill level.',fmt(p.level+delta,6)+' m','Review');
  // The elevated head affects design pressure. A separate water and air test evaluation is still required.
  const T=walls(p);
  if(x.method==='one'&&D<=61&&p.eff===1&&p.material&&p.basis&&non(p.ca)&&pos(p.stress)&&Number.isInteger(p.count)&&p.count>0&&p.count<=60&&T.length===p.count&&T.every(t=>pos(t)&&t<500*D)&&(x.installed==null||Math.abs(x.installed-p.height*1000)<.001)&&p.level-(p.count-1)*p.height/p.count>.3){
   T.forEach((t,i)=>{
    const h=p.level+delta-i*p.height/p.count,td=4.9*D*(h-.3)*G/p.stress+p.ca;
    add('650 F head · course '+(i+1),'F.2.1 + §5.6.3 · 4.9 D ('+fmt(h,6)+' − 0.3) G/Sd + CA. Design only. Minimum, hydrotest and combined actions separate.',fmt(td,6)+' mm design vs '+t+' installed',t<td?'Shortfall':'Review')
   })
  }else miss('650 F head · courses','Requires one-foot, D ≤ 61 m, full efficiency, stress and grade, CA, equal courses and all design points submerged.')
 }else miss('650 F head','Confirm SG and liquid level within the shell.');
 if(P>2)add('650 F openings','F.2.4 · check roof manways and nozzles against §§5.7.1–6 or a reviewed alternative.','Additional checks required','Review');
 if(pos(dead,x.shellN160)){
  const weight=dead+x.shellN160,must=uplift>weight;
  add('650 F uplift','F.1.2–3 · 1000 P πD²/4 vs nominal shell, framing and roof. '+(must?'F.8 mechanical anchorage required.':'Check F.2–7 and other uplift cases.'),fmt(uplift)+' N vs '+fmt(weight)+' N',must&&route!=='anchored'?'Shortfall':'Review');
 }else miss('650 F uplift','Supply separate nominal shell and roof weights including their applicable structure.');
 if(route==='anchored')miss('650 F anchorage','F.8 · verify §5.12 attachments and counterbalance for corroded design with wind and nominal test cases. No anchor capacity inferred.');
 if(pos(dead,fy,steel,steel*fy*tan,D**2,200*D**2*P/(fy*tan))){
  const component=.00127*dead/D**2,limit=steel*fy*tan/(200*D**2)+component,required=Math.max(0,200*D**2*(P-component)/(fy*tan));
  pressure('junction','F.4.1 · A Fy tan θ / (200D²) + 0.00127 DLR / D². Corroded area, tan θ = '+fmt(tan,6)+'. Joint only.',limit);
  add('650 F area','F.5.1 · max(0, 200D² (P − '+fmt(component,6)+') / (Fy tan θ)). Verify Fig F.2 welds and applicable §5.10 minimum separately.',fmt(required,5)+' mm² vs '+steel+' provided',steel<required?'Shortfall':'Review');
  if(x.frag160==='yes'){
   const failure=1.6*limit-.000746*dead/D**2;
   add('650 F failure','F.7 · 1.6 × F.4.1 pressure − 0.000746 DLR/D². Estimated local ring failure for verified frangible details only.',fmt(failure,6)+' kPa','Review');
   pressure('margin','F.4.3 · suggested frangible design ceiling 0.8 × F.7 result. Separate from base uplift.',.8*failure)
  }else if(x.frag160!=='no')miss('650 F failure','Assess §5.10.2.6 before applying F.7.')
 }else miss('650 F junction','Provide positive nominal roof weight, corroded participating area and adjusted yield.');
 if(route!=='anchored'){
  const {mdl160:m,mdlr160:r,mws160:w,mw160:wind,mf160:f,op160:op}=x;
  if(non(op,w)&&op<=P&&pos(m,r)&&(route==='supported'||non(wind,f)&&wind>=w)){
   const k=8/(pi*1000*D**3),fp=Math.max(.4,op/P),c=k*(m/1.5+r-w)/fp;
   const cases=route==='supported'?[c]:[k*(m/1.5+r-.6*wind),k*((m+f)/2+r-wind)/fp,c];
   pressure('base','F.4.2 · '+(route==='supported'?'supported cone':'minimum of three cases')+', §5.2.2 Fp = '+fmt(fp,6)+'. Signed limits '+cases.map(n=>fmt(n,6)).join(' / ')+' kPa. Negative indicates loss of reserve.',Math.min(...cases))
  }else miss('650 F base','Confirm operating pressure ≤ design, positive dead moments, horizontal wind and, for self-supporting roofs, combined wind and liquid moment.')
 }
 const E=new Map([['top',.35],['both',.65],['butt',.70],['spot',.85],['full',1]]).get(x.eRoof160);
 if(pos(E,x.sdRoof160,dead,p.roof,x.roofMin160)&&non(x.caRoof160)&&x.roofMin160>x.caRoof160){
  const net=Math.max(0,P-dead/(1000*area)),plate=net*(D/2)/(sin*x.sdRoof160*E)+x.caRoof160,need=Math.max(x.roofMin160,plate);
  add('650 F plate','F.6.1 · max(0, pressure − nominal roof load) = '+fmt(net,6)+' kPa. Net × R/(cos α Sd E) + CA = '+fmt(plate,6)+' mm. Include reviewed §5.10 minimum.',fmt(need,6)+' mm required vs '+p.roof+' provided',p.roof<need?'Shortfall':'Review');
  const lap=E<.7;
  add('650 F weld','F.6.1 · confirm joint details and radiography.'+(lap?' Pressure-controlled lap check uses 13 mm net maximum.':''),'E = '+E+' · '+fmt(p.roof-x.caRoof160)+' mm net',lap&&plate>=x.roofMin160&&p.roof-x.caRoof160>13?'Shortfall':'Review')
 }else miss('650 F plate','Confirm roof weight, plate, allowable, joint, CA and reviewed §5.10 nominal minimum.')
}
function settlement160(p,x,add,miss){
 const non=(...q)=>q.every(n=>Number.isFinite(n)&&n>=0),pos=(...q)=>q.every(n=>Number.isFinite(n)&&n>0);
 if(x.local160){
  const r=x.radB160,b=x.depthB160;
  if(x.local160==='single'&&pos(r,p.diameter)&&r<p.diameter*500&&non(b)){
   const limit=.031*r;
   add('653 local bottom','B.3.3 · 0.031 × '+r+' mm inscribed radius. Excludes edge. Above limit requires repair or rigorous evaluation.',fmt(limit,5)+' mm limit vs '+b+' measured',b>limit?'Shortfall':'Review')
  }else miss('653 local bottom','Verify internal location, single pass weld, positive inscribed radius within tank and absolute movement.')
 }
 if(!x.edge160)return;
 const {edge160:joint,radE160:r,depthE160:b,be160:be,bew160:bew,angleE160:angle,extra160:future}=x;
 const lap=joint==='lap';
 if(!(lap||joint==='butt')||!pos(p.diameter,r,be,bew)||r>Math.min(1800,p.diameter*500)||p.diameter<6||be<bew||!non(b)||lap&&(!non(angle)||angle>90)){
  miss('653 edge repair','B.3.4.6 · verify bottom thickness, corrosion and slow settlement. Require both chart readings for D ≥ 6 m, R within 1800 mm and tank radius, Be ≥ Bew and lap angle 0–90°.');return
 }
 const parallel=lap&&angle>=70,radial=!lap||angle<=20;
 const limit=parallel?bew:radial?be:be-(be-bew)*Math.sin(angle*pi/180);
 add('653 edge weld','B.3.4.1–4 · reviewed B.11/B.12 limits '+bew+' / '+be+' mm at D '+p.diameter+' m and R '+r+' mm. '+(parallel?'Near-parallel lap · Bew':radial?'Be applies':'Be − (Be − Bew) sin '+angle+'°'),fmt(limit,6)+' mm limit vs '+b+' measured',b>limit?'Shortfall':'Review');
 const threshold=.75*limit,inspect=b>=threshold,breakover=b>=.75*bew;
 add('653 edge examination','B.3.4 · flag equality for review. '+(inspect?'Review visual and MT/PT of bottom and shell welds. ':'')+(breakover?'Check welds within 300 mm each side of breakover and MT/PT suspect areas. ':'')+'Evaluate indications separately.',fmt(threshold,5)+' mm · 75% of limit · '+(inspect||breakover?'Inspection review':'Below trigger'),'Review');
 add('653 edge repair','B.3.4.7 · if repairing the shell-to-bottom joint, evaluate secondary stress before considering hydrotest waiver.',fmt(be/2)+' mm · '+(b>be/2?'Above half Be':'At or below half Be'),'Review');
 if(non(future)){
  const total=b+future;
  add('653 edge forecast','B.3.4.5 · measured plus projected additional settlement until next inspection. Verify significant movement and pad erosion with a settlement engineer.',fmt(total,6)+' mm vs '+fmt(limit,6)+' limit',total>limit?'Shortfall':'Review')
 }else miss('653 edge forecast','Provide projected additional movement or confirm zero. No extrapolation assumed.')
}
function inert160(x,tin,add,miss){
 const level=['one','two','three'].indexOf(x.gas160),non=(...q)=>q.every(n=>Number.isFinite(n)&&n>=0);
 if(level<0||!non(tin,x.pumpOut,x.pumpIn,x.vpress,x.airEq)||x.airEq===0){miss('2000 inert basis','Complete the normal single-wall breathing calculation and select a verified blanketing level.');return}
 const k=[.1,.2,.5][level],f=[.04,.08,.12][level],flow=k*tin+x.pumpOut,stock=f*x.volume;
 if(!non(flow,stock)){miss('2000 inert basis','Recheck units and magnitudes.');return}
 const report=(prefix,q,v)=>{
  for(const [title,need,available,units] of [['flow',q,x.supply160,'m³/h'],['reserve',v,x.stock160,'m³']]){
   const ok=non(available);
   add(prefix+' '+title,'Inert gas at consistent supply conditions. Include usable piping reserve. '+(ok?'Review installed basis.':'Available quantity not supplied.'),fmt(need,6)+' '+units+' required'+(ok?' · margin '+fmt(available-need,6):''),ok&&available<need?'Shortfall':'Review')
  }
 };
 const L='2000 inert level '+(level+1);
 add(L,'F.2 · '+k+' × C Ri V^0.7 + discharge, '+f+' × V. Separate alternative to air basis. Check normal vents and fire relief independently.',fmt(flow,6)+' m³/h · '+fmt(stock,6)+' m³ reserve','Review');
 add('2000 inert protection','F.2 · independent safeguards review required.',[
  'Verify oxygen and pressure monitoring, vacuum alarm and flame arrester with endurance rating.',
  'Verify monitoring, alarm, discharge trip and approved end-of-line deflagration arrester.',
  'Verify redundant monitoring, positive pressure, gas delivery, high-enough trip pressure and discharge shutdown.'
 ][level],'Review');
 if(!x.group160&&!x.reduce160&&x.normal160==null){report(L,flow,stock);return}
 const others=String(x.group160||'').split('/').map(s=>s.split(',').map(n=>n.trim()));
 if(!['full','half'].includes(x.reduce160)||!non(x.normal160)||!others.every(t=>t.length===3&&t.every(v=>/^(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number.isFinite(+v)&&+v>0))){
  miss('2000 inert common','F.3 · confirm additional normal demand, reduction choice and one volume,flow,reserve triple per other tank.');return
 }
 const data=[[x.volume,flow,stock],...others.map(t=>t.map(Number))],sum=i=>data.reduce((a,t)=>a+t[i],0),max=Math.max(...data.map(t=>t[0])),requested=x.reduce160==='half',allowed=5*max<=sum(0),factor=requested&&allowed ? .5 : 1;
 const total=sum(1)*factor+x.normal160,reserve=sum(2)*factor;
 if(!non(total,reserve,sum(0))){miss('2000 inert common','Check common supply quantities.');return}
 add('2000 inert common','F.3 · largest share '+fmt(100*max/sum(0),5)+'%. Aggregate flow and reserve × '+factor+'. Add unreduced normal demand '+x.normal160+' m³/h. '+(requested&&!allowed?'Reduction denied above 20%.':'')+' No interconnected-vapour credit.',data.length+' tanks','Review');
 report('2000 inert common',total,reserve)
}
function supplemental(p,x,add){""")
(base.parent/'tests'/'standard160.test.cjs').write_bytes(Path('standard160.test.cjs').read_bytes())
patch('centre74',"   if(direct){tr.cells[0].insertAdjacentHTML('beforeend',Live119.link(direct[1]));continue}",r"""   if(direct){
    const extra=/^653 edge weld/i.test(label)?'be160':/^650 F head · course /i.test(label)?'shellF160':/^650 F area/i.test(label)?'figF160':null;
    tr.cells[0].insertAdjacentHTML('beforeend',Live119.link(direct[1])+(extra?Live119.link(extra):''));continue
   }""")
