(function(){
'use strict';
const A=Analysis74,e=TankProject59.esc,F=A.fmt;
let c,d,row,p,x,page,result,base,version,auto119={};
const groups=[
['Design basis','edition Edition|method Sizing method|scope Material route|nom Nominal diameter m|test Hydrotest level m|st Hydro allowable MPa|press Vapour gauge kPa|vac Vacuum magnitude kPa|vdpOK Purchaser permits VDP|source Evidence reference / date|gauges Stock gauges mm, comma list|installed Measured stack mm'],
['Linked design','@floorLength Floor blank length m|@floorWidth Floor blank width m|@diameter Outside diameter m|@height Height m|@level Fill m|@count Equal courses|@plates Plates per course|@thickness Course gauges mm, comma list|@material Material grade|@density Steel kg/m³|@liquidDensity Product kg/m³|@stress Design allowable MPa|@basis Allowable source|@eff Joint factor|@ca Shell CA mm|@designTemp Design °C|@materialTempLimit Grade limit °C|@tempRef Temperature source'],
['Floor and roof','@bottom Floor mm|floorCA Floor CA mm|@annular Ring width m (0 if none)|@annularThickness Ring mm|clear Clear projection mm|@roofType Roof|@rise Rise m|@roof Skin mm|extra Attachments kg|extraZ Attachment CG m'],
['Wind and site','speed 3 s gust km/h|windWall Wind gauge|qs Shell lateral kPa|qr Roof lateral kPa|up Roof suction kPa|roofQ Roof vertical kPa|cs Seismic coefficient Cs|bolts Bolt count|bcd Bolt circle m|boltCap Bolt resistance kN|baseD Base diameter m'],
['Custom wind case','minFill Minimum credited level m|caseRef Case / factor reference|deadF Dead factor|liveF Retained liquid factor|windF Wind factor|pressF Pressure factor'],
['Process and inspection','line Nozzle tag|flow Flow m³/h|limit Velocity limit m/s|dp Filter drop kPa|allowDP Available kPa|inDuty In duty Nm³/h|inCap In capacity Nm³/h|outDuty Out duty Nm³/h|outCap Out capacity Nm³/h|fireDuty Emergency duty Nm³/h|fireCap Emergency capacity Nm³/h|prev Prior UT mm|now Current UT mm|years Interval years|minimum Reviewed limit mm'],
['Floating roof alternative','deck Visual option only|rim OD to rim mm|depth Deck depth m|deckKg Deck mass kg'],
['Stock and finite elements','bar Section stock mm|cuts Section cuts mm, comma list|stockL Stock length mm|stockW Stock width mm|edge Edge mm|kerf Kerf mm|trim Trim per side mm|price ZAR/kg|E Elastic modulus MPa|nu Poisson ratio']
];
const opts={edition:{'':'Select a historical edition',10:'10th · reference',11:'11th · study'},method:{one:'One-foot',vdp:'Variable design point'},scope:{'':'Review basis',standard:'Standard carbon steel',other:'Special / other'},windWall:{'':'Select',gross:'Nominal',net:'Corroded'},deck:{'':'No floating option',internal:'Internal deck',external:'External double deck'},roofType:Object.fromEntries(['Unknown','Flat roof','Cone roof','Open'].map(v=>[v,v]))};
const texts='material basis thickness tempRef source gauges line cuts caseRef'.split(' ');
groups.push(...Lab110.plus);
texts.push(...Lab110.strings);Object.assign(opts,Lab110.options);Object.assign(opts.edition,Lab110.editions);opts.edition['']='Select edition';
const bookName=k=>Lab110.name(k)||A.books.find(b=>b.key===k)?.name;
function field(str){
 const key=str.split(' ')[0],k=key.replace('@',''),l=str.slice(key.length+1),v=(key.startsWith('@')?p:x)[k],attr=' data-field="'+key+'"';
 return '<label>'+e(l)+(opts[k]?'<select'+attr+'>'+Object.entries(opts[k]).map(([a,b])=>'<option value="'+e(a)+'" '+(a===(v??'')?'selected':'')+'>'+e(b)+'</option>').join('')+'</select>':'<input'+attr+' type="'+(texts.includes(k)?'text':k==='vdpOK'?'checkbox':'number')+'" step="any" maxlength="400" value="'+e(v??'')+'" '+(k==='vdpOK'&&v?'checked':'')+'>')+'</label>'
}
function btn(action,title){return '<button type="button" data-act="'+e(action)+'">'+e(title)+'</button>'}
function table(headers,rows){return '<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(a=>'<td'+(['Shortfall','Outside scope','Contact loss','Refine'].includes(a)?' class="bad"':'')+'>'+e(a??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function vault(key,value){
 const db=await new Promise((ok,no)=>{const q=indexedDB.open('TEP.Private74',1);q.onupgradeneeded=()=>q.result.createObjectStore('sources');q.onerror=()=>no(q.error);q.onsuccess=()=>ok(q.result)});
 return new Promise((ok,no)=>{const t=db.transaction('sources',value===undefined?'readonly':'readwrite'),s=t.objectStore('sources'),r=value===undefined?s.get(key):value===null?s.delete(key):s.put(value,key);t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error);db.close()})
}
async function library(){
 const mount=d.querySelector('#vault74');
 for(const b of A.books){
  const file=await vault(b.hash);
  mount.insertAdjacentHTML('beforeend','<section><h3>'+e(b.name)+'</h3>'+e(b.file)+' · '+b.pages+' pages · '+(file?'Verified locally '+btn('forget/'+b.key,'Remove private copy'):'Reference only')+'<p><small>SHA-256 '+b.hash+'</small></p>'+b.refs.map(([n,s])=>'<div class="ref">'+(file&&!window.TankAndroid?btn('read/'+b.key+'/'+n,'PDF '+n):'PDF '+n)+' '+e(s)+'</div>').join('')+'</section>')
 }
}
function trace(){
 const {courses}=result;
 const rows=result.rows.map(([label,math,...rest])=>{
 let ref=/^653|pit|uniform loss|local thinning/i.test(label)?'API 653 · 5th A4 §§4, 6':/^2000|thermal in|thermal out|external fire|air in|air out/i.test(label)?'API 2000 · 7th '+(/fire/i.test(label)?'§3.3.3':'§3.3.2'):'';
 if(!ref&&x.edition==='14'){
 const topic=[[/^E\.|slosh|seismic/i,'Annex E'],[/material/i,'§4 and §5.6.2'],[/deck|floating/i,'Annexes C and H'],[/annul/i,'§5.5'],[/bottom|projection|lap|floor/i,'§§5.1 and 5.4'],[/wind|girder/i,'§§5.9 and 5.11'],[/opening|nozzle|penetration/i,'§5.7'],[/roof/i,'§5.10'],[/anchor/i,'§5.12'],[/shell|course|plate width|liquid head/i,'§5.6']].find(([re])=>re.test(label));
 if(topic)ref='API 650 · 14th '+topic[1]
 }
 return [label,math+(ref?' · Related reading · '+ref:''),...rest]
 });
 return '<h3>Preliminary checks</h3>'+table(['Check','Basis','Result','Status'],rows)+(courses.length?'<h3>Shell · mm</h3><p>Design = 4.9 D G (h − x/1000) / Sd + CA. Water test uses test head, St, SG 1 and zero CA. One-foot x = 300 mm. VDP uses separate effective points, with first-course cap and second-course transitions. Blank offsets denote transition rules. Compare unrounded values.</p>'+table(['Course','Head m','Test m','xD mm','xT mm','Iterations','Design','Test','Min','Need','Used','Governs'],courses.map(q=>[q.i,...[q.h,q.ht,q.xd,q.xt,q.iterations,q.td,q.tt,q.min,q.need,q.used].map(v=>F(v,4)),q.governs])):'')
}
function fe(){
 const f=result.f;if(!f)return '<p>Enter a valid course layout, gauges, product density, level, modulus and Poisson ratio. See Checks for details.</p>';
 return '<h3>Hydrostatic hoop stress · MPa</h3><p>Linear axisymmetric wall strip · nominal wall · clamped foot / free top · no axial loading, openings or roof restraint. No local stress, thermal or buckling assessment.</p><svg viewBox="0 0 420 235" style="width:min(100%,620px)">'+f.points.map((q,i)=>'<rect x="20" y="'+(210-i*190/f.n)+'" width="190" height="'+(190/f.n+.6)+'" fill="hsl('+(240-240*Math.abs(q.mpa)/f.peak)+',80%,50%)"><title>'+F(q.z)+' m · '+F(q.mpa)+' MPa</title></rect>').join('')+Array.from({length:6},(_,i)=>'<rect x="240" y="'+(20+i*32)+'" width="18" height="26" fill="hsl('+48*i+',80%,50%)"/><text x="270" y="'+(38+i*32)+'" fill="currentColor">'+F((5-i)*f.peak/5)+' MPa</text>').join('')+'</svg><p>Absolute scale · '+f.n+' elements · residual '+f.residual.toExponential(2)+' · peak change on doubling mesh '+F(100*f.delta)+'% · base reaction '+F(f.base)+' N/mm. Review convergence independently.</p>'+table(['Elevation m','Radial mm','FE hoop MPa','Free membrane MPa'],f.points.map(q=>[q.z,q.mm,q.mpa,q.free].map(v=>F(v,5))))
}
function nesting(){
 const s=result.stock;if(!s.length)return 'See Checks for missing stock data or a blank that does not fit.';
 return '<h3>Shell blanks · rolling direction along stock length</h3>Mean circumference with entered trim. Verify seam allowances and rolling before cutting.'+s.slice(0,20).map((a,i)=>'<p>Stock '+(i+1)+' · '+a.t+' mm · '+F(100*a.area/a.w/a.h)+'%</p><svg style="width:100%;background:#c4cfd9" viewBox="0 0 '+a.w+' '+a.h+'">'+a.parts.map(t=>'<rect x="'+t.u+'" y="'+t.v+'" width="'+t.w+'" height="'+t.h+'" fill="#157875" stroke="white" stroke-width="3"/><text x="'+(t.u+t.w/2)+'" y="'+(t.v+t.h*.55)+'" text-anchor="middle" font-size="'+Math.min(t.w/6,t.h/4)+'" fill="white">'+t.id+'</text>').join('')+'</svg>').join('')+'<p>Preview limited to 20 sheets. CSV includes every blank.</p>'+btn('csv','Cut list CSV')
}


const pages=['Inputs','Standards','Checks','Nesting','FE model','Review','Deck option','Evidence','Design & integrity','Fabrication','Audit','3D solver','Assembly study'];
function run(){
 validate({home52:{sessions:[{project:p,engineering74:{x,version:0,history:[]}}]}});const b=Rev61.build(p,{sheets:false});
 if(x.edition&&b.p.code!==bookName(x.edition))throw Error('Reselect the applicable edition.');result=A.calculate(b,x);
 return b
}
function evidence(){
 const docs=Review64Sources.list(c.state(),row);
 const findings=Review64Core.scan(p,docs);
 const state=c.state(),points=[];
 for(const insp of state.inspections.filter(v=>v.tankId===row.tankId)){
  const related={...state,active:{...state.active,inspectionId:insp.id}};
  for(const q of Records65.from(related,row))if(q.metric==='ut'&&points.length<50000)points.push(q)
 }
 const by=new Map();
 for(const q of points){
  const k=JSON.stringify([q.label,q.surface,q.x,q.y,q.z]);
  if(!by.has(k))by.set(k,[]);
  by.get(k).push(q)
 }
 const traces=[];
 for(const series of by.values()){
  series.sort((a,b)=>a.date.localeCompare(b.date));
  const a=series[0],b=series.at(-1),years=(Date.parse(b.date)-Date.parse(a.date))/31557600000;
  if(years>0&&series[1]?.date!==a.date&&series.at(-2)?.date!==b.date)traces.push([a.label,a.surface,a.date,b.date,a.value,b.value,F((a.value-b.value)/years,4)])
 }
 return '<h3>Job evidence</h3>Use Home input review to approve source proposals. Only permitted excerpts linked to this job enter this search. Local PDF registration enables page lookup separately.'+table(['Record','Edition','Reference'],docs.map(q=>[q.title,q.edition,q.clause]))+table(['Field','Status','Reference matches'],findings.map(q=>[q.label||q.key,q.status,Review64Core.references(q,docs.filter(r=>r.kind==='standard')).length]))+'<h3>UT comparison · linked inspections (up to 50,000 readings)</h3>'+points.length+' UT points · '+traces.length+' matched histories. Match by label, surface and exact coordinates. Excludes duplicate endpoint dates. Check instrument uncertainty, geometry and repairs before interpretation.'+table(['ID','Surface','From','To','First mm','Last mm','Loss mm/y'],traces.slice(0,500))+'<p>Up to 500 matched pairs shown. No API 653 disposition.</p>'
}
function review(b){
 const old=row.engineering74||{},changes=[];
 for(const [k,v] of Object.entries(b.p))if(JSON.stringify(base[k])!==JSON.stringify(v))changes.push([k,JSON.stringify(base[k]),JSON.stringify(v)]);
 for(const [k,v] of Object.entries(x))if(v!==(old.x||{})[k])changes.push([k,old.x?.[k],v]);
 return '<h3>Review proposed changes</h3>'+table(['Input','Saved','Draft'],changes)+'<p>Approving saves inputs only. Shortfalls and incomplete checks remain open. Re-export affected files after rebuilding.</p>'+btn('commit','Approve inputs & rebuild')+' '+btn('json','Export study JSON')+' '+btn('print','Print / PDF')+'<h3>Prior calculation records</h3>'+table(['Saved','Model','Source'],(old.history||[]).map(a=>[a.at,a.version,a.x.source]))
}
let teardown;
function cleanup(){if(teardown)teardown();teardown=null}
let jump114=null;
function show(i){
 cleanup();
 const main=d.querySelector('main');page=i;
 d.querySelectorAll('[data-act^="tab"]').forEach((el,j)=>el.classList.toggle('primary',el.dataset.act==='tab'+i));
 main.scrollTop=0;
 if(i===1){
 main.innerHTML='<h3>Original API 650 files</h3><p>Register only copies licensed for local storage. Stored in this browser profile, outside backups and AI requests. Clearing app data removes them. On Android use the original PDF in your reader at the page shown. Selecting a design edition is separate.</p><label><input type="checkbox" id="rights74"> I have permission for this private copy</label><input type="file" id="pdf74" multiple accept="application/pdf,.pdf"><p id="pdfstatus"></p><input id="search74" placeholder="Filter clause locators"><div id="vault74"></div>';
 main.insertAdjacentHTML('beforeend','<section><h3>Link new standard · PDF</h3><p>Store a permitted PDF locally with a manual reference. A file hash identifies this copy only. Rules remain unavailable until verified separately. On Android select Link device PDF after registering, then select the same PDF in the device picker. Keep that file on this device.</p><input id="edition110" maxlength="160" placeholder="Standard, edition, addenda and errata"><input id="extra110" type="file" accept=".pdf"><div id="docs110"></div></section>');
 const host111=document.createElement('section');main.prepend(host111);
 const jump=jump114;jump114=null;window.Private111(host111,vault,jump,download).catch(err=>host111.textContent='Library error • '+err.message);
 const area=main.querySelector('#docs110');
 async function list(){
 const records=await vault('registry110')||[];area.replaceChildren();
 for(const v of records){
 const item=document.createElement('p');item.textContent=v.label+' · SHA-256 '+v.key+' ';
 if(window.TankAndroid)item.insertAdjacentHTML('beforeend',btn('link114/'+v.key,'Link device PDF')+btn('open114/'+v.key,'Open device PDF'));
 else item.insertAdjacentHTML('beforeend',btn('extra/'+v.key,'Open local copy'));
 item.insertAdjacentHTML('beforeend',btn('remove/'+v.key,'Remove'));area.append(item)
 }}
 main.querySelector('#extra110').onchange=async ev=>{
 try{
 const f=ev.target.files[0],label=main.querySelector('#edition110').value.trim();
 if(!label||!main.querySelector('#rights74').checked||f.size>160e6||!(await f.slice(0,5).text()).startsWith('%PDF-'))throw Error('Confirm permission and supply a labelled PDF under 160 MB.');
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),a=>a.toString(16).padStart(2,'0')).join('');
 if(A.books.some(b=>b.hash===key))throw Error('Use the historical file picker above.');
 const all=await vault('registry110')||[];
 if(all.some(v=>v.key===key))throw Error('File already registered.');
 await vault('pdf'+key,new Blob([f],{type:'application/pdf'}));await vault('registry110',[...all,{key,label}]);await list()
 }catch(err){notice(err.message)}
 };
 Promise.all([library(),list()]).catch(err=>notice(err.message));return
 }
 if(!row){main.innerHTML='Create or open a Home design to link the calculations.';return}
 const book=A.books.find(b=>b.key===x.edition);
 const banner=(p.trial119?'<p style="color:#ae1027">Unverified design scenario · estimates included</p>':'')+'<p>'+e(bookName(x.edition)||'Edition pending')+' · '+e(x.source||'Evidence pending')+'</p>';
 if(i===0){
 main.innerHTML='<p><b>Revision 068 · engineering preview.</b> Use Design &amp; integrity, Fabrication, Audit and 3D solver for the new studies. Select Review to approve and save inputs.</p><p>SI inputs · blanks remain unknown. Values stay in draft until Review. Select Standards to verify the historical source. Use Home research to review authorised excerpts.</p>'+groups.map(([name,list],j)=>'<details '+(j<2?'open':'')+'><summary>'+name+'</summary><div class="grid74">'+list.split('|').map(field).join('')+'</div></details>').join('')+'<p id="us74"></p>'+btn('tab2','Preview checks');units();
 for(const el of main.querySelectorAll('[data-field]')){
  const key=el.dataset.field;
  if(key.startsWith('@')?p.trial119?.[key.slice(1)]:Object.hasOwn(auto119,key))el.classList.add('estimate119')
 }
 main.insertAdjacentHTML('afterbegin',Live119.guide(3)+(p.trial119?'<p style="color:#ae1027">Trial scenario · review all red inputs. Zero wind, vacuum and pressure are baseline assumptions. Enter governing loads and confirm film coefficients, temperatures and material properties before analysis. Do not use for release.</p>':''));
 return
 }
 try{
 const b=run();
 if(i===12){teardown=Assembly114.mount({main,p:b.p,x,row,version,download,notice,table});return}if(i>=8){teardown=Lab110.mount({main,i,b,x,row,e,table,download,vault,notice,version,restore:v=>{p=structuredClone(v.p);x=structuredClone(v.x);show(5);notice('Prior inputs staged. Recheck source and design before saving.')}});return}
 main.innerHTML=banner+([null,null,()=>trace()+(result.suggestion?'<p>Proposed gauges from entered stock · '+e(result.suggestion)+' mm '+btn('apply','Stage for review')+'</p>':'')+btn('print','Print / PDF'),nesting,fe,()=>review(b),()=>'<h3>Floating roof alternative</h3>Reference guide · API 650 (14th) Annex C for external decks and Annex H for internal decks. Static displacement at the entered liquid level. Use cutaway or plan view. Indicative sectors only. This study does not update fixed-roof CAD, loads or BOM.',evidence][i])();
 if(i===2){
  for(const tr of main.querySelectorAll('table:first-of-type tbody tr')){
   const label=tr.cells[0]?.textContent||'';
   const direct=[[/Cone snow/i,'snow155'],[/653 replacement/i,'repair155'],[/2000 bench/i,'leak155'],[/Column protection/i,'wear154'],[/653 geometry/i,'geom154'],[/2000 installation/i,'pv154'],[/Column base/i,'base153'],[/653 reconstruction/i,'survey153'],[/2000 remote/i,'remote153'],[/Cone rafter/i,'rafter152'],[/653 shell pit/i,'pit152'],[/bare tank sensitivity/i,'bare152'],[/653 annular plate/i,'ring150'],[/2000 .*isolation/i,'bank150'],[/shell fillet/i,'fillet150'],[/Anchor spacing|Anchor layout/,'bolt150'],[/Anchor shank|Anchor section|Anchor tension/,'shank150'],[/Seismic attachment/,'attach150']].find(([re])=>re.test(label));
   if(direct){tr.cells[0].insertAdjacentHTML('beforeend',Live119.link(direct[1]));continue}
   const match=[[/653.*roof/i,'inspection'],[/653.*(external|UT)/i,'ut'],[/external fire/i,'fire'],[/air in|air out|normal vent/i,'flowIn'],[/material evidence/i,'stress'],[/opening/i,'nozzles'],[/annul/i,'annular'],[/shell ·/i,'thickness'],[/supported roof/i,'rise'],[/bottom|projection/i,'bottom'],[/liquid head/i,'liquidDensity'],[/anchor/i,'anchor']].find(([re])=>re.test(label));
   if(match&&(x.edition==='14'||['fire','ut','inspection','flowIn'].includes(match[1])))tr.cells[0].insertAdjacentHTML('beforeend',Live119.link(match[1]))
  }
  const links=[...(x.edition==='14'?[[14,56,'Shell fillets'],[14,150,'Anchorage'],[14,151,'Uplift cases'],[14,153,'Bolt area'],[14,154,'Seismic attachments'],[14,81,'Opening area'],[14,96,'Pad welds and spacing §§5.7.2.5–9'],[14,143,'Supported roof'],[14,239,'Buoyancy'],[14,52,'Lap joints'],[14,56,'Projection'],[14,66,'Allowables'],[14,144,'Cone'],[14,146,'Roof joint'],[14,147,'Dome'],[14,265,'Sloshing'],[14,268,'Effective weight'],[14,269,'Lever arms'],[14,270,'Dynamic hoop'],[14,271,'Moments'],[14,277,'Wave'],[14,278,'Freeboard'],[14,62,'Floor'],[14,63,'Annulus'],[14,65,'Shell minima'],[14,68,'One foot'],[14,72,'Variable point'],[14,64,'Ring gauge'],[14,130,'Top girder'],[14,132,'Unstiffened height'],[14,138,'Intermediate rings']]:[]),[65305,22,'653 · Roof'],[65305,25,'Profile'],[65305,27,'Service stress'],[65305,28,'Local wall'],[65305,26,'653 · Shell'],[65305,41,'In-service annulus'],[65305,38,'Bottom'],[65305,39,'Bottom minima'],[65305,40,'Critical zone'],[65305,49,'Inspection'],[200007,16,'2000 · Transfer'],[200007,17,'Thermal out'],[200007,18,'Thermal in'],[200007,19,'Insulation'],[200007,20,'Fire'],[200007,21,'Heat input'],[200007,22,'Wetted area and Table 5'],[200007,24,'Table 7'],[200007,26,'Fire factor'],[200007,27,'Emergency credit'],[200007,31,'Vent isolation']];
  main.insertAdjacentHTML('afterbegin','<details open><summary>Check the source pages · supplied editions</summary>'+links.map(([ed,pg,label])=>btn('page/'+ed+'/'+pg,label+' · p'+pg)).join('')+'</details>')
 }
 if(i===2&&book){
 main.insertAdjacentHTML('afterbegin','<details><summary>Source pages for this study</summary>'+book.refs.map(([n,t])=>'<p>PDF '+n+' · '+e(t)+'</p>').join('')+btn('tab1','Open reference register')+'</details>')
 }
 if(i===3&&x.cuts){
  const bars=A.sections(x);
  main.insertAdjacentHTML('afterbegin','<h3>Section cuts · one profile</h3>'+table(['Bar','Cuts mm','Remnant mm'],bars.map((r,i)=>[i+1,r.parts.join(' + '),F(r.left)])))
 }
 if(i===4&&result.f){
  const host=document.createElement('div');main.prepend(host);
  teardown=Model61.mount(host,{...b.spec,fe:result.f,roof:'open',access:false,illustrative:false,nozzles:[]});
  host.insertAdjacentHTML('afterend',btn('inp','Export external S4 study (.inp)')+'<p>External deck requires independent solver verification. The colour field uses the built-in axisymmetric solution. Select a band for signed stress.</p>')
 }
 if(i===6){
  if(!x.deck)throw Error('Choose a deck option and geometry in Inputs.');
  const floating=A.deckStudy(b.p,x);
  if(floating.bottom<=0||floating.freeboard<=0||floating.top>p.height)throw Error('Deck outside operating envelope. Review displacement and clearance.');
  main.insertAdjacentHTML('beforeend','<p>Draft '+F(floating.draft)+' m · freeboard '+F(floating.freeboard)+' m</p>');
  const host=document.createElement('div');main.append(host);
  teardown=Model61.mount(host,{...b.spec,floating,roof:x.deck==='external'?'open':b.spec.roof})
 }
 }catch(err){main.innerHTML='<p class="bad">'+e(err.message)+'</p>'+btn('tab0','Correct inputs')}
}
function units(){d.querySelector('#us74').textContent='US equivalents · OD '+F(p.diameter/.3048)+' ft · H '+F(p.height/.3048)+' ft · allowable '+(p.stress?F(p.stress*145.037738,1):'—')+' psi · CA '+(p.ca!=null?F(p.ca/25.4,4):'—')+' in'}
function notice(msg){d.querySelector('output').textContent=msg}
function open(reader=false){
 row=Job62.find(c.state());version=row?.designVersion;
 base=row?Job62.bundle(c.state()).p:{};p=structuredClone(base);
 x=structuredClone(row?.engineering74?.x||{method:'one'});
 const stale=row?.engineering74&&(row.engineering74.version!==version||row.engineering74.code!==p.code);
 if(stale)x={method:'one'};
 auto119=(!row?.engineering74||stale)?Live119.params(p):{};
 Object.assign(x,auto119);
 if(!stale&&row?.engineering74?.estimates119)auto119={...row.engineering74.estimates119};
 d=document.createElement('dialog');d.id='centre74';
 d.innerHTML='<header>'+btn('close','← Back')+'<strong>Calculation Centre · '+e(row?.jobCode||'Library')+' · R068</strong></header><nav>'+pages.map((t,j)=>btn('tab'+j,t)).join('')+'</nav><output></output><main></main><footer>Engineering study only · independent review required before use</footer>';
 document.body.append(d);d.onclose=ev=>{cleanup();ev.target.remove()};d.showModal();
 d.oninput=ev=>{
 const a=ev.target,k=a.dataset.field;
 if(a.id==='search74')d.querySelectorAll('.ref').forEach(t=>t.hidden=!t.textContent.toLowerCase().includes(a.value.toLowerCase()));
 if(!k)return;
 if(k.startsWith('@')){if(p.trial119)delete p.trial119[k.slice(1)]}else delete auto119[k];
 a.classList.remove('estimate119');
 const obj=k.startsWith('@')?p:x,key=k.replace('@','');
 obj[key]=a.type==='checkbox'?a.checked:a.type==='number'?(a.value===''?null:+a.value):a.value;
 if(key==='edition')p.code=bookName(x.edition)||base.code;
 units()
 };
 d.onchange=async ev=>{
 if(ev.target.id!=='pdf74')return;
 try{
 if(!d.querySelector('#rights74').checked)throw Error('Confirm local storage permission first.');
 for(const file of ev.target.files){
 if(file.size>160e6)throw Error('File exceeds limit');
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer()),hash=Array.from(new Uint8Array(digest),a=>a.toString(16).padStart(2,'0')).join('');
 if(!A.books.some(b=>b.hash===hash))throw Error('Unrecognised file or edition. No rule assignment for '+file.name);
 await vault(hash,file)
 }
 show(1);notice('Verified and stored locally.')
 }catch(err){notice(err.message)}
 };
 d.onclick=async ev=>{
 const a=ev.target.closest('[data-act]')?.dataset.act;if(!a)return;
 if(!['close','tab0','tab1'].includes(a)&&page===0){
 const bad=d.querySelector('input:invalid');if(bad){bad.reportValidity();return}
 }
 notice('');
 try{
 if(a==='close')return d.close();
 if(a.startsWith('tab'))return show(+a.slice(3));
 const [op,key,n]=a.split('/'),book=A.books.find(b=>b.key===key);
 if(['link114','open114'].includes(op)&&/^[0-9a-f]{64}$/.test(key)&&window.TankAndroid){
  if(op==='link114')TankAndroid.chooseReference('doc'+key);else TankAndroid.openReference('doc'+key);return
 }
 if(op==='page'){jump114={key,page:n};show(1);return}
 if((op==='extra'||op==='remove')&&/^[0-9a-f]{64}$/.test(key)){
 if(op==='remove'){if(confirm('Remove this private copy?')){window.TankAndroid?.forgetReference('doc'+key);await vault('pdf'+key,null);await vault('registry110',(await vault('registry110')).filter(b=>b.key!==key));show(1)}}
 else{const w=window.open('about:blank','_blank');if(!w)throw Error('Enable PDF windows.');const url=URL.createObjectURL(await vault('pdf'+key));w.location.href=url;setTimeout(()=>URL.revokeObjectURL(url),300000)}
 return}
 if(op==='forget'){if(confirm('Remove the registered copy on this device?')){await vault(book.hash,null);show(1)}return}
 if(op==='read'){const w=window.open('about:blank','_blank');if(!w)throw Error('Enable PDF pop-ups for the app.');const url=URL.createObjectURL(await vault(book.hash));w.location.href=url+'#page='+Number(n);setTimeout(()=>URL.revokeObjectURL(url),300000);return}
 const b=run(),id=row.jobCode+'-v'+version+'-study',data={id,at:new Date().toISOString(),status:'Preview only',inputs:b.p,x,standard:A.books.find(b=>b.key===x.edition),...result};
 if(a==='apply'){if(p.trial119)delete p.trial119.thickness;p.thickness=result.suggestion;show(5)}
 if(a==='json')download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),id+'.json');
 if(a==='inp')download(new Blob([A.inp(b.p,x)],{type:'text/plain'}),id+'.inp');
 if(a==='csv')download(new Blob([['sheet,id,gauge_mm,x_mm,y_mm,length_mm,width_mm',...result.stock.flatMap((s,i)=>s.parts.map(t=>[i+1,t.id,s.t,t.u,t.v,t.w,t.h].join(',')))].join('\r\n')],{type:'text/csv'}),id+'.csv');
 if(a==='print'){
 const w=window.open('','_blank');w.document.write('<!doctype html><meta charset="utf-8"><style>@page{size:A4 landscape}body{font:10pt sans-serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:4px}tr{break-inside:avoid}.bad{color:#b00}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><h1>'+e(id)+' · DRAFT / NOT FOR CONSTRUCTION</h1>'+e(bookName(x.edition)||'No standard selected')+' · '+e(data.at)+trace()+'<h3>Model and basis</h3><pre>'+e(JSON.stringify([b.p,x],null,2))+'</pre>');w.document.close();w.print()
 }
 if(a==='commit'){
 const s=c.state(),next=structuredClone(s),current=Job62.find(next);
 if(current?.id!==row.id||current.designVersion!==version)throw Error('Design changed. Please reopen.');
 const before={at:current.engineering74?.at||data.at,p:base,x:current.engineering74?.version===version?current.engineering74.x:{method:'one'},version};
 const r=Job62.edit(next,b.p,'Calculation Centre',c.uid),old=r.engineering74;
 const history=old?[...old.history.slice(-8),{at:old.at,x:old.x,version:old.version}]:[];
 r.snapshots110=[...(r.snapshots110||[]).slice(-4),before];r.engineering74={estimates119:auto119,version:r.designVersion,at:data.at,x,code:b.p.code,history};
 validate(next);
 const prev={...s};Object.assign(s,next);try{c.save()}catch(err){Object.assign(s,prev);throw err}
 d.close();c.home.openJob(r,0);c.go('AI Home')
 }
 }catch(err){notice(err.message)}
 };
 show(reader||!row?1:0);if(stale)notice('Design changed. Reconfirm calculation inputs. Previous record retained in project history on save.')
}
function validate(s){
 for(const r of Job62.jobs(s)){
 if(r.snapshots110!=null){
 if(!Array.isArray(r.snapshots110)||r.snapshots110.length>5||JSON.stringify(r.snapshots110).length>220000)throw Error('Invalid snapshot list');
 for(const a of r.snapshots110){
 if(!a?.p||!Number.isInteger(a.version)||!Number.isFinite(Date.parse(a.at)))throw Error('Invalid snapshot');
 Rev61.build(a.p,{sheets:false});validate({home52:{sessions:[{project:a.p,engineering74:{version:a.version,x:a.x,history:[]}}]}})
 }}
 const v=r.engineering74;if(v==null)continue;
 if(v.x?.gauges&&String(v.x.gauges).split(',').some(a=>!(Number(a)>0&&Number(a)<=100)))throw Error('Check stock gauges. Use comma-separated millimetres.');
 if(!Array.isArray(v.history)||v.history.length>9||!Number.isInteger(v.version)||!v.x||typeof v.x!=='object'||Array.isArray(v.x)||JSON.stringify(v).length>165000)throw Error('Invalid calculation record');
 for(const item of [v,...v.history]){
 if(!item?.x||typeof item.x!=='object')throw Error('Invalid calculation history');
 for(const [k,a] of Object.entries(item.x)){
 if(a==null)continue;
 if(Object.hasOwn(opts,k)?!Object.hasOwn(opts[k],a):texts.includes(k)?typeof a!=='string'||a.length>400:k==='vdpOK'?typeof a!=='boolean':!Number.isFinite(a)||a<(['temp118','inside','outside','ref','gasT','groundT','mdmt','qualT','endAir','endLiquid','endGas'].includes(k)?-273:0)||a>1e10)throw Error('Check calculation input '+k)
 }
 }
 }
}
window.Centre74={validate,init(ctx){c=ctx;document.addEventListener('click',ev=>{if(ev.target.closest('#calc74,#api114,[data-centre74]')&&!document.getElementById('centre74'))open(!!ev.target.closest('#api114'))})}}
})();
