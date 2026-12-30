/* R051 | Additional study tools. No code acceptance or return-to-service decisions. */
(function(root){
'use strict';
const plus=[
['650 · 14th §5.2.1(h) · cone snow study','ground155 Ground snow kPa|snow155 Shell study snow addition|snowAxis155 Sector centre ° from +X'],
['653 · 5th A4 §9.12 · cone roof replacement','repair155 Repair route|gauge155 New nominal plate mm|allow155 Repair CA mm|live155 Specified live load kPa|net155 Reviewed net structural requirement mm'],
['2000 · 7th §5.4.2 · PV valve bench test','method155 Test method|size155 Nominal vent size mm|set155 Adjusted set magnitude kPa|observed155 Measured pressure magnitude kPa|rate155 Measured leak m³/h'],
['650 · 14th §5.10.4.7 · column protection','wear154 Wear plate nominal mm|weld154 Minimum wear fillet mm|guide154 Free guided travel mm|attachment154 Guide arrangement'],
['653 · 5th A4 §§10.5.4–6 · reconstruction','peak154 Peaking on 900 mm radius board mm|band154 Banding on 900 mm vertical board mm|base154 Foundation type|local154 Worst absolute local elevation error mm|global154 Worst absolute overall elevation error mm'],
['2000 · 7th §3.7.1 · vent installation','inlet154 Relief valve inlet ID mm|bore154 Minimum isolation flow area mm²|full154 Isolation valve type|lossIn154 Inlet losses kPa|lossOut154 Outlet losses kPa|drop154 Required device differential at rated flow kPa|budget154 Available system differential kPa'],
['650 · 14th §5.10.4.7 · unstiffened column base','reaction153 Governing column load kN|soil153 Allowable bearing kPa|width153 Plate width mm|length153 Plate length mm|plate153 Nominal gauge mm'],
['653 · 5th A4 §10.5 · reconstructed tank survey','tilt153 Maximum shell offset mm|col153 Fixed column offset mm|height153 Fixed column height m|dev153 Maximum absolute radius error at 300 mm|high153 Maximum absolute radius error above 305 mm'],
['2000 · 7th Table 9 · remote impoundment review','fall153 Fall over first 15 m in mm|storage153 Impoundment capacity m³|largest153 Largest draining tank m³|distance153 Minimum liquid clearance m|route153 Other drainage routes reviewed'],
['650 · 14th §5.10.4 · radial rafters','bracing152 Rafter type|depth152 Nominal depth mm|count152 Equal radial bays at shell|radius152 Rafter end radius m'],
['653 · 5th A4 §4.3.2.2 · shell pits','scattered152 Distribution|net152 Minimum acceptable shell excluding CA mm|pit152 Least remaining shell at pit mm|sum152 Worst pit length sum along any vertical 200 mm window mm'],
['650 · 14th §5.1.5.7 · shell to floor','inner150 Inside fillet mm|outer150 Outside fillet mm'],
['650 · 14th §5.12 · equally spaced anchor bolts','bolts150 Bolt count|dbolt150 Nominal bolt diameter mm|bca150 Diameter corrosion loss mm|root150 Nominal thread root area mm²|uplift150 Governing net uplift kN|ballow150 Allowable for that case MPa|bfy150 Minimum yield MPa|seis150 Total seismic uplift kN'],
['653 · 5th A4 §4.4.6 · annular inspection','ring150 Assessment basis|orig150 Original bottom shell course mm|diam150 Diameter m|head150 Product height m|sg150 Product SG|rem150 Annular minimum measured mm|ringloss150 Required allowance mm'],
['2000 · 7th §3.7.1 · single device isolation','bankIn150 Installed inlet capacities Nm³/h air, comma separated|bankOut150 Installed outlet capacities Nm³/h air, comma separated'],
['650 · 14th §§5.4–5.5 · bottom details','group121 First course allowable basis|drip121 Carbon steel drip ring thickness mm|over121 Ringwall overhang mm|rise121 Bottom rise to centre mm (default slope only)'],
['653 · 5th A4 Table 4.4a · general bottom','bottom121 Confirmed leak protection classification'],
['2000 · 7th §§3.3.3.3.3–6 · fire review','hex121 Similarity to hexane at relief confirmed|normal121 Available normal vent capacity at fire conditions Nm³/h air|extra121 Additional emergency capacity Nm³/h air'],
['653 · 5th A4 §4.4.5.4 · bottom critical zone','lower120 Lower course required thickness mm|cz120 Projected minimum at next inspection mm'],
['3D shell panels · optional directional sun · enter both or leave both empty for original exposure','sunAz120 Solar azimuth ° CCW from east|sunEl120 Solar elevation ° above horizon'],
['650 · 14th §§5.7.2.5–9 · ordinary concentric circular pad only, continuous equal-leg fillets, clear of bottom','pad120 Pad outside diameter mm|pt120 Pad thickness mm|leg120 Outer leg mm|inD120 Inner weld diameter mm|inL120 Inner leg mm|allow120 Reviewed lesser outer design allowable MPa|allowI120 Reviewed lesser inner design allowable MPa|force120 Assigned outer force kN|forceI120 Assigned inner force kN|toe120 Adjacent toe clearance mm|adj120 Adjacent fillet size mm'],
['653 · 5th A4 §6.3.3 · shell UT history','point118 Matched location ID|prior118 Previous thickness mm|years118 Survey separation years|tol118 Absolute uncertainty per reading mm'],
['650 · 14th §5.7.2.1 · ordinary reinforced shell opening','hole118 Vertical cut mm|wall118 Nominal local shell mm|credit118 Verified effective reinforcement mm²'],
['650 · 14th §5.10.4.4 · supported cone','span118 Maximum circumferential spacing mm|fy118 Roof plate yield MPa|load118 Governing uniform load kPa|ca118 Roof corrosion allowance mm'],
['650 · 14th C.3.4.1 · double deck','sg118 Minimum design SG|disp118 Intact displacement capacity m³|lost118 Worst adjacent pair lost m³|rain118 Accumulated rainfall mm'],
['653 · 5th A4 §4.2.1.2 · roof inspection','avg118 Lowest 250 × 250 mm mean mm|holeRoof118 Through holes'],
['2000 · 7th Table 2 · cooling','vap118 Vapour class|temp118 Average storage °C'],
['Foundation study · shell panels','supportMode Vertical restraint|bed Soil stiffness MN/m³|tieN Equally spaced ties (0 for none)|tieK Axial stiffness per tie kN/mm'],
['Annex E · 14th SI, SRSS','sug Seismic use group|sdsE Design SDS in g|afE Reviewed wave coefficient Af in g|aiE Reviewed impulsive Ai in g|acE Reviewed convective Ac in g|avE Vertical Av in g|wpE Product kN|wsE Shell incl. attachments kN|wrE Roof kN|wfE Floor kN|xsE Shell CG m|xrE Roof CG m'],
['Transient shell study','cycle Boundary history|endAir Final ambient °C|endLiquid Final liquid °C|endGas Final gas °C|endSun Final solar W/m²|blanket Exterior shell and roof insulation mm|blanketK Conductivity W/mK'],
['650 · 14th edition plate checks','sy14 Specified minimum yield MPa|su14 Specified minimum tensile MPa|projection Trimmed projection mm|toe Fillet toe from shell OD mm|lapMin Least three-plate lap clearance mm|floorRise Centre rise if slope required mm'],
['650 · unstiffened roof','roofCase Roof basis|roofB Governing balanced kPa|roofU Governing unbalanced kPa|roofCA Roof CA mm|roofE Modulus at maximum temperature MPa|curve Dome radius m|jointFy Least joint yield at temperature MPa|jointA Net participating area mm²'],
['653 · local thinning','localBasis Minimum source|localZ Bottom of measured span above floor m|yield653 Verified yield MPa|tensile653 Verified tensile MPa|t2 Least wall excluding pits mm|localMin Reviewed local minimum mm|futureLoss Additional loss until inspection mm|span Measured profile span mm|profiles Equally spaced readings in mm per plane, comma separated. Separate planes with /'],
['2000 · fire and containment','fireMode Fire input basis|wetArea Reviewed wetted area m²|fireP Design pressure kPa gauge|exposed Area outside containment m²'],
['Material evidence · single shell grade','matSource Grade and toughness record|limSd Verified design stress ceiling MPa|limSt Verified hydro stress ceiling MPa|limGauge Verified maximum gauge mm|mdmt Minimum metal °C|qualT Qualified minimum °C'],
['Rigid base · reviewed combined loads','muBase Friction coefficient|allowBase Allowable contact kPa|erectMass Partial erection mass kg'],
...['Empty','Operating','Test','Erection'].map(v=>[v+' · separate case',v+'Scale Gravity factor|'+v+'U Net uplift kN|'+v+'F Lateral kN|'+v+'M Overturning kN·m']),
['Assembly study','formulation Structural method|geom121 Shell membrane|offset155 Stress-free roof offset ±mm (blank for ideal)|wave155 Circumferential waves|axis155 Wave axis ° from +X|predict155 Adaptive starting estimate|path152 Cone roof continuation · Green elastic rigid floor|mat150 Constitutive model|yield150 Initial yield MPa|hard150 Isotropic hardening modulus MPa|buck150 Stability · unframed rigid base|areaCol150 Tied centre column area mm²|inertiaCol150 Weak axis inertia mm⁴|kCol150 Effective length factor|tempCol150 Uniform column temperature °C|emis121 Exterior emissivity 0–1 (bare shell and roof to ambient)|timeSteps Thermal increments|rafN Radial rafters (default 4, must divide sectors)|frameType Shell reinforcement|rimWidth Rim radial width mm|rimDepth Rim vertical depth mm|rafWidth Rafter width mm|rafDepth Rafter depth mm'],
['650 · 14th edition','wind10 Reviewed wind pressure at 10 m before drag kPa|ringFy Least shell and ring yield at temperature MPa|ringCA Annular CA mm'],
['653 · scattered pits','pitMode Inspection basis|pitT Reviewed minimum excluding CA mm|pitLeft Least wall remaining mm|pitSum Worst summed pit extent per vertical 200 mm'],
['2000 · single wall insulation','insMode Factor source|insH Film coefficient W/m²K|insL Insulation mm|insK Conductivity W/mK|insArea Insulated area m²|allArea Shell and roof area m²'],
['API 650 / 653 · limited screening','annYield Annular ambient yield MPa|annBasis Annulus basis|inService Inspection route|lossRate Verified uniform loss mm/y|course653 Existing course number|s653 Reviewed service allowable MPa|e653 Service joint efficiency|sg653 Highest SG|rtbc Repaired underside minimum mm|rtip Repaired product-side minimum mm|or653 Internal horizon years|topRate Top loss mm/y|underRate Underside loss mm/y'],
['API 2000 · 7th edition, SI','ventMode Vapour behaviour|pumpIn Max fill m³/h|pumpOut Max discharge m³/h|vpress Vapour pressure kPa abs|volume Tank volume m³|lat Absolute latitude °|coolC Table 2 coefficient C|ventR Insulation factor R|airEq Reviewed Nm³ air per actual m³ vapour|fireQ Fire input W, Table 3|fireF Environmental factor, Table 9|latent Latent heat J/kg|relK Relieving temperature K|mol Relative molecular mass'],
['Assembly study · thermal boundaries','gasT Gas °C|gasFilm Gas film W/m²K|groundT Foundation °C|groundFilm Foundation conductance W/m²K|assemblyMesh Assembly mesh'],

['Project authority and review','original Original code / edition|assessment Assessment standard / edition|updates Addenda and corrections|jurisdiction Site and governing requirements|ownerSpec Owner specification|reviewer Reviewer and role|reviewDate Review date YYYY-MM-DD|disposition Open issues / decision record'],
['3D solver · constant gauge shell only','mesh Mesh sectors × height|k Conductivity W/m·K|cp Heat capacity J/kg·K|alpha Expansion µm/m·K|ref Stress-free initial °C|inside Product °C|outside Ambient °C|hi Liquid film W/m²K|ho Outside film W/m²K|time Duration seconds|solar Absorbed solar peak W/m²|azimuth Source angle from east ° CCW|wind Peak external wind kPa'],
['Design studies · entered loads','strength Yield at temperature MPa|tensile Tensile at temperature MPa|roofSpan Rafter span m|spacing Tributary width m|sectionZ Elastic modulus Z cm³|sectionI Second moment cm⁴|reinforce Effective pad area mm²|areaNeed Required pad area mm²|nozzleLoad Axial pipe load kN|moment Branch moment kN·m|slosh Wave height m|imp Impulsive mass kg|conv Convective mass kg|ai Impulsive acceleration m/s²|ac Convective acceleration m/s²|zi Impulsive height m|zc Convective height m|mu Friction coefficient|speedLoss Drainage duty m³/h|drainCap Drain capacity m³/h|flood Flooded volume m³|rain Ponded depth mm'],
['Integrity and survey · same datum','asBuilt Original measured wall mm|unc UT uncertainty ±mm|priorOlder Earliest UT mm|ageOlder Years since earliest|target Years to next review|diamA Survey diameter A m|diamB Orthogonal B m|survey Equally spaced elevations mm from north clockwise|instrument Instrument and calibration|repair Repair plan and extent|post Post-repair UT mm|nde NDE reference|inspector Inspector / inspection date|testDecision Test requirement and authority|witness Independent review record'],
['Fabrication · estimate only','heatNo Heat number|certificate Material certificate|labour Labour hours|rate Labour ZAR/h|weldRate Weld cost ZAR/m|transport Freight ZAR|overhead Overhead %|install Erection ZAR|stockPrice Floor stock ZAR/kg|floorTrim Floor trim per side mm|sheetL Floor master length mm|sheetW Floor master width mm']
];
const strings='bankIn150 bankOut150 point118 profiles matSource original assessment updates jurisdiction ownerSpec reviewer reviewDate disposition survey instrument repair nde inspector testDecision witness heatNo certificate'.split(' ');
const options={predict155:{'':'Previous equilibrium',yes:'Secant predictor · adaptive runs'},snow155:{'':'Report only',balanced:'Add balanced snow to roof load',sector:'Add 135° unbalanced sector to roof load'},repair155:{'':'Choose repair basis',supported:'Supported cone',self:'Self-supporting cone'},method155:{'':'Choose method',rate:'Rate at 75% of set',pressure:'Pressure at table rate'},attachment154:{'':'Confirm arrangement',free:'Free vertical travel, guides off floor plate',other:'Restrained or welded to bottom'},base154:{'':'Choose datum',ring:'Horizontal concrete ringwall',plain:'Horizontal without ringwall',incline:'Sloped concrete ringwall',grade:'Sloped without ringwall'},full154:{'':'Check valve type',yes:'Full bore confirmed',no:'Reduced bore'},route153:{'':'Pending',clear:'No serious exposure confirmed',risk:'Exposure or unknown'},path152:{'':'Standard Newton',energy:'Elastic post-buckling · energy path',adaptive:'Adaptive transition · 16 initial divisions',fine:'Adaptive transition · 32 initial divisions',r64:'Adaptive transition · 64 initial divisions',r128:'Adaptive transition · 128 initial divisions'},scattered152:{'':'Confirm pit distribution',yes:'Widely scattered · reviewed'},bracing152:{'':'Check member type',solid:'Solid web',open:'Truss or open web'},ring150:{'':'Check basis',standard:'Required nonseismic annulus · uniform support'},mat150:{'':'Elastic',j2:'J2 membrane · Green strain only'},buck150:{'':'Off',yes:'Final elastic buckling screen'}, group121:{'':'Confirm allowable basis',high:'Group IV, IVA, V or VI',other:'Other group'},bottom121:{'':'Confirm protection',none:'No detection and containment',both:'Detection and containment verified',lining:'API 652 reinforced lining over 1.27 mm verified'},hex121:{'':'Use fluid properties',yes:'Reviewed hexane-like fluid · Tables 5 and 7'}, geom121:{'':'Linear',green:'Experimental nonlinear · Green strain'}, holeRoof118:{'':'Check survey',yes:'Holes present',no:'None found'},vap118:{'':'Manual C',hex:'Similar to hexane',high:'Higher or unknown'}, localBasis:{'':'Reviewed minimum',calc:'653 welded shell · existing, not reconstructed'},supportMode:{'':'Rigid floor',soil:'Compression bed and optional ties'},sug:{'':'Select group',I:'SUG I',II:'SUG II',III:'SUG III'},cycle:{'':'Constant',ramp:'Linear ramp',wave:'One cycle, peak at halfway'},roofCase:{'':'Select basis',cone:'Self-supporting cone',dome:'Separate dome alternative'},fireMode:{'':'Manual Q',area:'Calculate Table 3 Q',ground:'Vertical at grade · auto area and Table 3 Q'},frameType:{'':'Unreinforced',rim:'Solid rectangular rim',both:'Rim and radial rafters'},formulation:{'':'Beam grid',shell:'Shell panels · two thermal surfaces'},timeSteps:{'':'10','20':'20','40':'40'},pitMode:{'':'Choose basis',wide:'Verified widely scattered pits'},insMode:{'':'Manual R',calc:'Calculate R from areas'},annBasis:{'':'Choose basis',general:'General required ring',other:'Other / review'},inService:{'':'Select route',unknown:'Shell UT · unknown corrosion rate',uniform:'653 fifth, A4 · uniform shell loss'},ventMode:{'':'Choose route',double:'Double wall · non-flashing · air inlet',normal:'Single wall · non-flashing · air inlet',special:'Other / review'},assemblyMesh:{'':'Choose resolution',a:'12 sectors',b:'20 sectors',c:'28 sectors',g:'24 sectors · panels',h:'36 sectors · panels'},mesh:{'':'Choose mesh',coarse:'24 × 12',medium:'48 × 24',fine:'72 × 36',dense:'96 × 48'}};
const editions={'12':'12th · reference only','13':'13th · reference only','14':'14th · limited screening'};
const name=k=>editions[k]?'API 650 · '+editions[k]:null;
const f=v=>Number.isFinite(v)?String(+v.toFixed(4)):'—',pos=(...vs)=>vs.every(v=>Number.isFinite(v)&&v>0),non=(...vs)=>vs.every(v=>Number.isFinite(v)&&v>=0),ok=(b,msg)=>{if(!b)throw Error(msg)};
function profile(v){
 const a=String(v).split(',').map(t=>t.trim()?Number(t):NaN),n=a.length;
 ok(n>=6&&n<=180&&a.every(y=>Number.isFinite(y)&&Math.abs(y)<1e6),'Enter 6–180 equally spaced readings without a duplicate endpoint.');
 const avg=a.reduce((s,t)=>s+t,0)/n,sum=fn=>a.reduce((s,t,i)=>s+2*t*fn(2*Math.PI*i/n)/n,0);
 const c=sum(Math.cos),s=sum(Math.sin),r=a.map((y,i)=>y-avg-c*Math.cos(2*Math.PI*i/n)-s*Math.sin(2*Math.PI*i/n));
 return {avg,tilt:Math.hypot(c,s),r,peak:Math.max(...r.map(Math.abs))}
}
function integrity(p,x){
 const rows=[],add=(a,b,v)=>rows.push([a,b,v]),pending=a=>add(a,'Insufficient verified evidence','Pending');
 if(pos(x.now,x.prev,x.years,x.minimum)&&non(x.unc)){
  const short=(x.prev-x.now)/x.years,long=pos(x.priorOlder,x.ageOlder)&&x.ageOlder>x.years?(x.priorOlder-x.now)/x.ageOlder:null;
  const loss=Math.max(short+2*x.unc/x.years,long==null?0:long+2*x.unc/x.ageOlder);
  const margin=x.now-x.unc-x.minimum;
  add('Loss rate','Short / long · mm/year',f(short)+' / '+f(long));
  add('Uncertainty envelope','Largest nonnegative rate with two measurement errors',f(loss)+' mm/year');
  add('Lower measured margin','Current − uncertainty − entered minimum',f(margin)+' mm');
  add('Time to entered limit','Linear projection · same point and service',margin<=0?'At or below limit':loss>0?f(margin/loss)+' years':'No extrapolation');
  if(pos(x.target))add('Review horizon','Lower margin − rate × years',f(margin-loss*x.target)+' mm');
 }else pending('Wall trend');
 if(pos(x.post,x.now))add('Repair change','Post-repair − current',f(x.post-x.now)+' mm');
 if(pos(x.diamA,x.diamB))add('Two-axis difference','Absolute difference only',f(Math.abs(x.diamA-x.diamB)*1000)+' mm');
 if(x.survey){const q=profile(x.survey);add('First harmonic tilt','Peak-to-peak / diameter',f(2*q.tilt/p.diameter)+' mm/m');add('Out-of-plane maximum','Residual after removing mean and tilt',f(q.peak)+' mm');q.r.forEach((v,i)=>add('Station '+(i+1),f(360*i/q.r.length)+'° residual',f(v)+' mm'))}
 else pending('Settlement survey');
 return rows
}
function design(b,x){
 const p=b.p,rows=[],add=(label,math,v)=>rows.push([label,math,v]),need=field=>add(field,'Confirm inputs and applicability','Pending');
 const A=Math.PI*p.diameter**2/4;
 if(pos(x.strength,x.tensile,p.stress))add('Strength ratios','Allowable / yield and tensile at stated temperature',f(p.stress/x.strength)+' / '+f(p.stress/x.tensile));
 if(pos(x.roofSpan,x.spacing,x.roofQ,x.sectionZ,x.E,x.sectionI)){
  const L=x.roofSpan*1000,w=x.spacing*x.roofQ,M=w*L**2/8;
  add('Simply supported rafter','Uniform load · wL²/8',f(M/1e6)+' kN·m');
  add('Bending / deflection','M/Z and 5wL⁴/(384EI)',f(M/(1000*x.sectionZ))+' MPa / '+f(5*w*L**4/(384*x.E*x.sectionI*1e4))+' mm')
 }else need('Rafter bending');
 if(pos(x.areaNeed)&&non(x.reinforce))add('Pad area margin','Entered effective − required',f(x.reinforce-x.areaNeed)+' mm²');
 const n=p.nozzles&&b.spec.nozzles.find(r=>r.tag===x.line);
 if(n?.wall&&non(x.nozzleLoad,x.moment)){
  const D=n.od,d=D-2*n.wall,a=Math.PI*(D*D-d*d)/4,Z=Math.PI*(D**4-d**4)/(32*D);
  add('Gross pipe stress','|F|/A + |M|/Z · excludes local shell stress',f(x.nozzleLoad*1000/a+x.moment*1e6/Z)+' MPa')
 }else need('Recorded nozzle and line tag');
 if(pos(p.level)&&non(x.slosh))add('Geometric freeboard','Height − level − wave',f(p.height-p.level-x.slosh)+' m');
 if(non(x.ai,x.ac,x.imp,x.conv,x.zi,x.zc)){
  const a=x.imp*x.ai/1000,c=x.conv*x.ac/1000;
  add('Two-component SRSS','Independent component forces / moments only',f(Math.hypot(a,c))+' kN / '+f(Math.hypot(a*x.zi,c*x.zc))+' kN·m')
 }else need('Seismic component response');
 if(non(x.qs,x.qr,x.up,x.press,x.extra,x.mu)&&pos(b.materialSummary.totalKg)&&['Cone roof','Flat roof','Open'].includes(p.roofType)){
  const W=(b.materialSummary.totalKg+x.extra)*.00980665-(x.up+x.press)*A;
  add('Empty sliding margin','Friction × net normal − lateral wind',W<=0?'Contact lost':f(W*x.mu-p.diameter*(p.height*x.qs+(p.roofType==='Cone roof'?p.rise*x.qr/2:0)))+' kN')
 }
 if(x.deck&&non(x.rain,x.flood)&&pos(x.rim,x.depth,x.deckKg,p.liquidDensity)&&x.rim*2<p.diameter*1000){
  const a=Math.PI*(p.diameter-2*x.rim/1000)**2/4;
  add('Deck reserve volume','Cylindrical envelope less mass displacement, ponding and lost buoyancy',f(a*x.depth-x.flood-(x.deckKg+a*x.rain)/p.liquidDensity)+' m³')
 }
 if(non(x.drainCap,x.speedLoss))add('Drain margin','Capacity − duty',f(x.drainCap-x.speedLoss)+' m³/h');
 if(pos(p.level))add('Overfill headroom','Outer cylindrical envelope only',f(A*(p.height-p.level))+' m³');
 if(pos(p.flowIn)&&non(p.flowOut)&&p.flowIn>p.flowOut&&pos(p.level))add('Time to shell top','Gross geometric estimate · no shutdown allowance',f(60*A*(p.height-p.level)/(p.flowIn-p.flowOut))+' min');
 return rows
}
function spec(p,x){
 const list=Analysis74.walls(p);
 ok(list.length&&new Set(list).size===1,'Only uniform, recorded shell thickness is supported. Tapered or stepped walls require another study.');
 const n=({coarse:24,medium:48,fine:72,dense:96})[x.mesh];
 const s={D:p.diameter,H:p.height,t:list[0],level:p.level,rho:p.liquidDensity,steel:p.density,E:x.E,nu:x.nu,pressure:x.press,n,m:n/2};
 for(const k of 'k cp alpha ref inside outside hi ho time solar azimuth wind'.split(' '))s[k]=x[k];
 ok(Object.values(s).every(Number.isFinite)&&pos(s.level,s.rho,s.steel,s.E,s.k,s.cp,s.hi,s.ho,s.time)&&s.nu>=0&&s.nu<.5&&x.vac===0,'Enter all 3D inputs, densities, modulus, Poisson ratio, level, pressure and zero vacuum for this shell study.');
 ok(s.solar<=5000&&s.wind<=20&&s.azimuth<=360&&s.pressure<=100&&s.alpha<=100&&s.time>=1&&s.time<=604800&&[s.ref,s.inside,s.outside].every(v=>v>-273&&v<=1500),'Thermal or loading inputs exceed worker limits.');
 return s
}
function read(data,request){
 const {n,m,H}=request.study;
 ok(data.job===request.job&&Object.keys(request.study).every(k=>request.study[k]===data.study?.[k]),'Result belongs to another job, revision or input set.');
 ok(data.z?.length===m+1&&data.z[0]===0&&Math.abs(data.z[m]-H)<1e-7&&data.z.every((v,i)=>Number.isFinite(v)&&(!i||v>data.z[i-1]))&&data.values?.length===n*m&&data.values.every(row=>row.length===4&&row.every(Number.isFinite))&&non(data.verticalResidual)&&data.verticalResidual<.01,'Incomplete mesh or unbalanced solution.');
 ok(data.temperatureRangeByStep?.length===10&&data.temperatureRangeByStep.every(a=>a.length===2&&a.every(Number.isFinite)),'Missing time history.');
 ok(data.times?.length===10&&data.times.every(Number.isFinite)&&data.frames?.length===10&&data.frames.every(g=>g.length===n*m&&g.every(r=>r.length===2&&r.every(Number.isFinite))),'Incomplete thermal fields.');
 return data
}


function shop(b,x){
 const p=b.p,rows=[],sheets=[],files=[];
 const length=p.plates&&p.count?b.tables['Weld map'].slice(1).reduce((s,r)=>s+Number(r[2]),0):null;
 if(length)rows.push(['Shell seams','Girth and longitudinal only',f(length)+' m']);
 if(pos(p.floorLength,p.floorWidth,p.bottom,p.density,x.sheetL,x.sheetW)&&non(p.annular,x.kerf,x.floorTrim,x.edge)){
  const R=p.diameter*500-p.annular*1000;
  const pieces=Sheets61.floor(b.spec).map(a=>({...a,w:1000*(a.x2-a.x1)+2*x.floorTrim,h:1000*(a.y2-a.y1)+2*x.floorTrim})).sort((a,b)=>b.h-a.h||b.w-a.w);
  for(const a of pieces){
   const gap=x.kerf;
   ok(a.w<=x.sheetL-2*x.edge+1e-5&&a.h<=x.sheetW-2*x.edge+1e-5,'Floor blank exceeds stock. Increase master dimensions.');
   let placed=false;
   for(let i=0;i<=sheets.length&&!placed;i++){
    if(!sheets[i])sheets.push({lanes:[],parts:[]});
    const s=sheets[i];
    let lane=s.lanes.find(q=>q.height>=a.h&&q.next+a.w<=x.sheetL-x.edge+1e-5);
    if(!lane){
     const prev=s.lanes.at(-1),y=prev?prev.y+prev.height+gap:x.edge;
     if(y+a.h>x.sheetW-x.edge+1e-5)continue;
     lane={y,height:a.h,next:x.edge};s.lanes.push(lane)
    }
    const u=lane.next,v=lane.y;
    s.parts.push({...a,u,v});lane.next+=a.w+gap;placed=true
   }
  }
  const net=pieces.reduce((s,a)=>s+a.area,0),gross=sheets.length*x.sheetL*x.sheetW/1e6;
  ok(Math.abs(net-Math.PI*(R/1000)**2)<1e-5,'Floor area reconciliation failed');
  rows.push(['Floor field',pieces.length+' blanks · '+sheets.length+' sheets',f(net/gross*100)+'% net'],['Unused field stock','Including trim and kerf',f(gross-net)+' m²']);
  if(pos(x.stockPrice))rows.push(['Floor purchase','Excludes annulus','ZAR '+f(gross*p.bottom/1000*p.density*x.stockPrice)]);
  sheets.forEach((s,i)=>{
   const art=s.parts.map(a=>{
    const x0=a.u+x.floorTrim-a.x1*1000,y0=a.v+x.floorTrim-a.y1*1000;
    const rect='x="'+(a.u+x.floorTrim)+'" y="'+(a.v+x.floorTrim)+'" width="'+(a.w-2*x.floorTrim)+'" height="'+(a.h-2*x.floorTrim)+'"';
    return '<clipPath id="'+a.tag+'"><rect '+rect+'/></clipPath><circle cx="'+x0+'" cy="'+y0+'" r="'+R+'" clip-path="url(#'+a.tag+')" fill="#90cdc3"/><rect x="'+a.u+'" y="'+a.v+'" width="'+a.w+'" height="'+a.h+'" fill="none" stroke="#163649" stroke-width="2"/><text x="'+(a.u+a.w/2)+'" y="'+(a.v+a.h/2)+'" text-anchor="middle" font-size="'+Math.min(a.w/6,a.h/3,135)+'">'+a.tag+'</text>'
   }).join('');
   files.push({name:'Floor-'+(i+1)+'.svg',body:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+x.sheetL+' '+x.sheetW+'" width="'+x.sheetL+'mm" height="'+x.sheetW+'mm">'+art+'</svg>'})
  })
 }
 if(length&&non(x.labour,x.rate,x.weldRate,x.install,x.transport,x.overhead)){
  const z=length*x.weldRate+x.labour*x.rate+x.transport+x.install;
  rows.push(['Conversion subtotal','Labour, shell welds, freight, erection, overhead · excludes materials and tax','ZAR '+f(z*(1+x.overhead/100))])
 }
 return {rows,files,sheets}
}
function survey(txt){
 const rows=txt.trim().split(/\r?\n/).map(a=>a.split(',').map(s=>s.trim()?Number(s):NaN));
 ok(rows.length>=3&&rows.length<=100000&&rows.every(a=>a.length===6&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<1e8)),'Use 3–100,000 paired XYZ points in metres, six columns, no header.');
 const avg=i=>rows.reduce((s,r)=>s+r[i],0)/rows.length,c=Array.from({length:6},(_,i)=>avg(i));
 let dot=0,cross=0;
 for(const [a,b,,d,e] of rows){
  dot+=(a-c[0])*(d-c[3])+(b-c[1])*(e-c[4]);cross+=(a-c[0])*(e-c[4])-(b-c[1])*(d-c[3])
 }
 ok(Math.hypot(dot,cross)>1e-8,'Survey control has no horizontal spread.');
 const angle=Math.atan2(cross,dot),a=Math.cos(angle),b=Math.sin(angle);
 const dif=rows.map(([x,y,z,u,v,w])=>Math.hypot((x-c[0])*a-(y-c[1])*b+c[3]-u,(x-c[0])*b+(y-c[1])*a+c[4]-v,z-c[2]+c[5]-w));
 return [angle*180/Math.PI,c[3]-a*c[0]+b*c[1],c[4]-b*c[0]-a*c[1],c[5]-c[2],Math.sqrt(dif.reduce((s,v)=>s+v*v,0)/rows.length),dif.reduce((a,b)=>Math.max(a,b),0)]
}
function mount(ctx){
 const {main,i,b,x,row,e,table,download,vault,notice,version}=ctx,p=b.p;
 const id=row.jobCode+'-v'+version,job=row.id+'@'+version;
 const out=(v,title)=>download(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}),id+'-'+title+'.json');
 const report=(title,body)=>'<h3>'+e(title)+'</h3><p>'+e(body)+'</p>';
 const click=(id,fn)=>{main.querySelector('#'+id).onclick=async()=>{try{await fn()}catch(err){notice(err.message)}}};
 const fields=[['Design approval','jurisdiction ownerSpec original source reviewer reviewDate'],['Existing asset','assessment instrument inspector repair nde testDecision witness'],['Traceability','heatNo certificate']];
 if(i===8){
  main.innerHTML=report('Design studies','Related reading · API 650 (14th) §§5.2, 5.7, 5.10–5.12 and Annex E. API 653 (5th A4) §§4 and 6, Annex B. Preliminary mechanics. Review assumed load distributions, coordinate systems and supplied coefficients independently. No API or site compliance verdict.')+table(['Check','Basis','Value'],design(b,x))+report('Integrity and repair record','Current and earlier UT readings must represent the same point. Confirm measurement units, uncertainty, service and dates. No API 653 disposition.')+table(['Assessment','Method','Result'],integrity(p,x))+'<button id="get110">Export study</button>';
  click('get110',()=>out({job,inputs:p,x,design:design(b,x),integrity:integrity(p,x),status:'Review only'},'assessment'));return
 }
 if(i===9){
  const q=shop(b,x);
  main.innerHTML=report('Floor stock and fabrication','Reference guide · API 650 (14th) §§5.1, 5.4, 5.5, 6 and 9. Enter floor blank length, width and annular width in Inputs. Master stock is in mm. Fixed orientation, rectangular separation, curved field contours. Verify cutting allowances. Excludes annular stock. No CNC output.')+table(['Group','Scope','Result'],q.rows)+(q.files.length?'<button id="svg110">All layouts ZIP</button>'+q.files.slice(0,10).map((s,i)=>'<h4>Sheet '+(i+1)+'</h4>'+s.body.replace('<svg ','<svg style="width:100%;height:auto" ')).join(''):'')+report('Survey control fit','Levelled survey coordinates only. Fit horizontal rotation and translation to paired points. Select CSV with source X,Y,Z and target X,Y,Z in metres, no header.')+'<input type="file" id="survey110" accept=".csv"><section id="res110"></section>';
  if(q.files.length)click('svg110',()=>download(new Blob([TankProject59.zip(q.files.concat({name:'positions.json',body:JSON.stringify(q.sheets)}))],{type:'application/zip'}),id+'-floor.zip'));
  main.querySelector('#survey110').onchange=async ev=>{try{const file=ev.target.files[0];ok(file.size<1e7,'Survey file too large');main.querySelector('#res110').innerHTML=table(['Yaw °','ΔX m','ΔY m','ΔZ m','RMS m','Max m'],[survey(await file.text()).map(f)])}catch(err){notice(err.message)}};return
 }
 if(i===10){
  const flags=fields.map(([title,keys])=>[title,keys.split(' ').filter(k=>!x[k]?.trim()).join(', ')||'Recorded · verify']);
  const hist=row.snapshots110||[];
  main.innerHTML=report('Coverage and change history','Each saved input set creates a local snapshot. Staging an earlier version requires a new input review. Full backup preserves all retained snapshots. The latest five are kept per design.')+table(['Area','Missing evidence'],flags)+table(['Standard','Use in this release'],[['API 650 10th','Reference only'],['API 650 11th','Selected historical studies only'],['API 650 12th–13th','Manual review only'],['API 650 14th','Selected shell, floor, annulus, wind and roof checks'],['API 653 fifth A4','Course, profile, pitting, bottom and interval screens'],['API 2000 seventh','Selected SI flow and fire calculations'],['Assembly','Grillage or faceted shells with optional frame. No release.'],['Other editions and annexes','Verify applicability and licensed access']])+report('Engineering hold','All engineering outputs require independent review. Any change requires rechecking dependent results, drawings and manufacturing data.')+'<button id="audit110">Download review ZIP</button><h3>Saved input history</h3>'+hist.map((v,j)=>'<p>'+e(v.at)+' · v'+e(v.version)+' <button id="stage'+j+'">Stage prior inputs</button></p>').join('');
  hist.forEach((v,j)=>click('stage'+j,()=>ctx.restore(v)));
  click('audit110',async()=>{
    const files=Rev61.build(p).sheets.flatMap(s=>['svg','dxf'].map(k=>({name:'Drawings/'+s.id+'.'+k,body:s[k]})));
    files.push({name:'Draft.json',body:JSON.stringify({status:'DRAFT / NO RELEASE',job,p,x,flags,release:155,referenceIndex:window.privateIndex114,courses:Analysis74.calculate(b,x).courses,results:Analysis74.calculate(b,x).rows,design:design(b,x),integrity:integrity(p,x),tables:b.tables,prior:hist},null,2)});
    const hashes=[];
    for(const file of files)hashes.push(await Assembly114.digest(file.body)+'  '+file.name);
    files.push({name:'SHA256SUMS.txt',body:hashes.join('\n')+'\n'});
    download(new Blob([TankProject59.zip(files)],{type:'application/zip'}),id+'-private-review.zip')
  });return
 }
 if(i===11){
  const request={job,study:spec(p,x)};
  main.innerHTML=report('3D solver · CalculiX','Uniform cylindrical wall with fixed base and free rim. One brick across the wall. Static pressure, gravity, directional wind and transient thermal expansion. Excludes roof, bottom, penetrations, restraints above base, buckling and nonlinearities.')+
  '<button id="req110">Export solver request</button><p>Run study110.py from the desktop folder with this JSON. Install ccx separately. Import results110.json from the run folder. Re-export and solve again after edits. Compare multiple meshes before interpreting peaks.</p><input id="file110" type="file" accept=".json"><section id="result110"></section>';
  click('req110',()=>out(request,'solver'));
  const div=main.querySelector('#result110');
  if(location.origin==='http://127.0.0.1:8751'){
   div.insertAdjacentHTML('beforebegin','<button id="run110">Run locally · Python + ccx</button>');
   const button=main.querySelector('#run110');
   click('run110',async()=>{
    button.disabled=true;button.textContent='Solving heat and stress…';
    try{
     const res=await fetch('/__study110',{method:'POST',headers:{'Content-Type':'application/json','X-Tank-Engineer':'110'},body:JSON.stringify(request)});
     if(!res.ok)throw Error(res.status===409?'Solver busy':'Check local Python 3 and CalculiX. Export a request for diagnostic logs.');
     const result=await res.json();if(active)display(result)
    }finally{button.disabled=false;button.textContent='Run locally · Python + ccx'}
   })
  }
  let dispose,active=true;
  function display(raw){
   const a=read(raw,request);if(!active)return;dispose?.();dispose=null;
   const labels=['Equivalent stress MPa','Displacement mm','Inner wall °C','Outer wall °C'];
   const q=a.study,low=Math.min(q.ref,q.inside,q.outside),high=Math.max(q.ref,q.inside,q.outside+q.solar/q.ho);
   const alert=a.temperatureRangeByStep.some(([lo,hi])=>lo<low-.01||hi>high+.01);
   div.innerHTML=(alert?'<p class="bad">Temperature outside boundary envelope. Numerical oscillation possible. Reject for design and refine the model.</p>':'')+'<select id="metric110">'+labels.map((s,k)=>'<option value="'+k+'">'+s+'</option>').join('')+'</select><label id="stepLabel110" hidden>Thermal time <span></span><input id="step110" type="range" min="0" max="9" value="9"></label><div id="shape110"></div><div id="legend110"></div><p>Base vertical imbalance '+f(a.verticalResidual*100)+'% · final time '+q.time+' s · no convergence approval</p>'+table(['Step','Min °C','Max °C'],a.temperatureRangeByStep.map(([l,h],i)=>[i+1,f(l),f(h)]));
   div.insertAdjacentHTML('beforeend','<button id="save110">Save results JSON</button>');
   click('save110',()=>out(a,'results'));
   function render(){
    dispose?.();
    const metric=+div.querySelector('select').value,step=+div.querySelector('#step110').value;
    div.querySelector('#stepLabel110').hidden=metric<2;
    div.querySelector('#stepLabel110 span').textContent=a.times[step]+' s';
    const vals=metric<2?a.values.map(v=>v[metric]):a.frames[step].map(v=>v[metric-2]);
    const min=metric<2?Math.min(...vals):Math.min(...a.temperatureRangeByStep.map(v=>v[0])),max=metric<2?Math.max(...vals):Math.max(...a.temperatureRangeByStep.map(v=>v[1]));
    div.querySelector('#legend110').innerHTML='<div style="height:10px;background:linear-gradient(to right,blue,cyan,lime,yellow,red)"></div>'+f(min)+' → '+f(max)+' · '+labels[metric]+' · select a cell to probe';
    dispose=Model61.mount(div.querySelector('#shape110'),{...b.spec,access:false,roof:'open',illustrative:false,nozzles:[],fe:{mesh:true,vals,min,max,z:a.z,n:q.n,m:q.m,label:labels[metric]}})
   }
   div.querySelector('select').onchange=render;div.querySelector('#step110').onchange=render;render()
  }
  main.querySelector('#file110').onchange=async ev=>{try{const file=ev.target.files[0];ok(file.size<5e6,'Result too large');display(JSON.parse(await file.text()))}catch(err){notice(err.message)}};
  return ()=>{active=false;dispose?.()}
 }
}
const api={plus,options,strings,name,editions,mount,spec,read,shop,integrity,design,survey,profile};
root.Lab110=api;if(typeof module==='object')module.exports=api
})(globalThis);

