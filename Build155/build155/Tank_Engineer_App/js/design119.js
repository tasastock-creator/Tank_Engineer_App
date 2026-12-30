/* Local concept generation. No approval, test, inspection or site evidence is generated. */
(function(root){
'use strict';
const esc=s=>TankProject59.esc(String(s)),round=n=>+n.toFixed(3);
const fields={snow155:[58,'§5.2.1(h) · snow',14],repair155:[82,'§9.12 · replacement',65305],leak155:[42,'§5.4.2 · leakage',200007],wear154:[144,'§5.10.4.7 · column protection',14],geom154:[93,'§10.5 · survey',65305],pv154:[31,'§3.7.1 · installation',200007],base153:[143,'§5.10.4.7 · base',14],survey153:[92,'§10.5 · reconstruction',65305],remote153:[26,'Table 9 · note f',200007],rafter152:[143,'§5.10.4.3–4 · rafters'],pit152:[26,'§4.3.2.2 · shell pits',65305],bare152:[26,'Table 9 · environment',200007],
 fillet150:[56,'§5.1.5.7 · fillets'],bank150:[31,'§3.7.1 · isolation',200007],ring150:[41,'Table 4.5a',65305],bolt150:[150,'§5.12 · spacing'],shank150:[153,'§5.12.5 · anchor section'],attach150:[154,'§5.12.13 · attachment'],
 material:[32,'4.2.2 · candidate plate grades'],density:[32,'4.2.2 · plate specifications'],liquidDensity:[68,'5.6.3 · product gravity'],level:[68,'5.6.3 · design head'],thickness:[68,'5.6.3 · one-foot calculation'],count:[65,'5.6.1 · course width and minima'],plates:[52,'5.1 · joint layout'],roofType:[140,'5.10 · roof design'],roof:[140,'5.10.2.2 · plate thickness'],rise:[143,'5.10.4 · supported cones'],bottom:[62,'5.4 · floor plates'],floorWidth:[62,'5.4 · width'],floorLength:[62,'5.4 · bottom'],annular:[63,'5.5 · annular width'],annularThickness:[64,'5.5.3 · annular gauge'],nozzles:[81,'5.7.2 · opening reinforcement'],pipeDensity:[44,'4.5 · pipe materials'],pipeMaterial:[44,'4.5 · pipe specification'],ca:[60,'5.3.2 · corrosion allowance'],stress:[66,'Table 5.2a · design and test stresses'],basis:[66,'Table 5.2a · stress basis'],eff:[52,'5.1 · joints'],weldMethod:[187,'9.2 · procedure qualification'],wps:[187,'9.2 · procedure qualification'],designTemp:[419,'Annex M · elevated temperatures'],operatingTemp:[419,'Annex M · applicability'],materialTempLimit:[36,'4.2.9 · impact testing'],site:[57,'5.2 · loads'],flowIn:[15,'3.3.2 · transfer and thermal venting',200007],flowOut:[15,'3.3.2 · normal venting',200007],clause:[65,'5.6.1 · minima'],code:[1,'Edition cover'],inspection:[22,'4.2 · roof evaluation',65305],ut:[49,'6.3 · inspection intervals',65305],fire:[20,'3.3.3 · emergency venting',200007],access:[126,'5.8.10 · walkways and stairs'],anchor:[150,'5.12 · anchorage'],spacing:[97,'5.7.3 · weld spacing']};
const labels={14:'650 · 14th',65305:'653 · 5th A4',200007:'2000 · 7th'};
const diesel='https://www.dmre.gov.za/Portals/0/Energy_Website/files/media/explained/Energy-Price-Report-2023.pdf#page=48';
function link(k){
 if(!Object.hasOwn(fields,k))return '';
 const [page,text,book=14]=fields[k];
 return '<button class="source119" type="button" data-read119="'+k+'">API '+labels[book]+' · '+text+' ↗</button>'
}
function links(keys){return '<div class="sources119">'+keys.split(' ').map(link).join('')+'</div>'}
function guide(i){return links(['thickness roofType nozzles access','plates bottom spacing rise','material pipeMaterial weldMethod annular','stress thickness site flowIn fire','code inspection ut wps','material thickness flowOut','code site ut fire'][i]||'code')}
function read(k){
 if(!Object.hasOwn(fields,k))return;
 const [pg,title,key=14]=fields[k],d=document.createElement('dialog');
 d.id='read119';d.style.cssText='width:min(920px,94vw);max-height:90vh;border:1px solid #92ada9;border-radius:14px;padding:0;color:#17313a;background:white';
 d.innerHTML='<div style="position:sticky;top:0;background:white;padding:12px;border-bottom:1px solid #ccc"><button style="float:right" type="button">Close ×</button><b>API '+labels[key]+' · '+title+'</b><br><button type="button">← Previous</button> <span></span> <button type="button">Next →</button></div><div style="padding:16px"><small>Installed scan · verify OCR and equations against the original. Related clauses may continue on adjacent pages.</small><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.55 system-ui"></pre><img style="width:100%" alt="Original page preview"></div>';
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 const [close,prev,next]=d.querySelectorAll('button');close.onclick=()=>d.close();prev.disabled=next.disabled=true;
 let page=pg;
 const pre=d.querySelector('pre');
 fetch('js/refs111/'+key+'.txt').then(r=>r.json()).then(({pages})=>{
 function paint(){
  d.querySelector('span').textContent='PDF page '+page+' / '+pages.length;
  prev.disabled=page===1;next.disabled=page===pages.length;
  pre.textContent=pages[page-1]||'No OCR. Check the image.';
  const token=title.split(' · ')[0].replace('Table ','');
  if(page===pg&&token.includes('.')&&pre.textContent.includes(token)){
   const s=pre.textContent,i=s.indexOf(token),m=document.createElement('mark');m.textContent=s.slice(i,s.indexOf('\n',i)>i?s.indexOf('\n',i):i+token.length);
   pre.replaceChildren(s.slice(0,i),m,s.slice(i+m.textContent.length));d.scrollTop=Math.max(0,m.offsetTop-150)
  }else d.scrollTop=0;
  Page120.show(d.querySelector('img'),key,page)
 }
 prev.onclick=()=>{page--;paint()};next.onclick=()=>{page++;paint()};paint()
 }).catch(()=>pre.textContent='Page unavailable. Check the local installation or open PDF page '+pg+' in your original copy.')
}
const missing=v=>v==null||/^(unknown|unconfirmed|)$/i.test(String(v).trim());
function seed(raw,q='',edits=null,files=[]){
 const p={...raw},old=p.trial119||{},a={},D=+p.diameter,H=+p.height;
 if(!edits&&(/floating|stainless|alumini?um|pressuri[sz]ed|horizontal|cryogenic|dome|spherical|acid|LPG|API\s*620/i.test(q+' '+(p.material||''))||p.code&&!/650.*14/i.test(p.code)))return p;
 if(!(D>=3&&D<=60&&H>=2&&H<=30)){
  if(edits&&Object.keys(old).length)throw Error('Automatic concept range is 3–60 m diameter and 2–30 m high. Recheck the design basis.');
  return p
 }
 const locked=new Set(edits||[]);
 if(edits&&old.thickness&&!locked.has('thickness')&&raw.thickness!==''&&String(raw.thickness)!==''&&!raw.material)locked.add('material');
 if(edits)for(const k of Object.keys(old))if(!locked.has(k))p[k]=null;
 delete p.trial119;
 if(!edits&&q){
   const rows=Review64Core.scan(p,[{id:'brief',title:'Request',kind:'project',text:q.replace(/[,;]\s+(?=[a-z])/gi,'\n'),allowAI:false},...files.map((f,i)=>({id:'file'+i,title:f.name,kind:'project',text:f.body,allowAI:false}))]);
   for(const r of rows){
    if(r.status==='conflict')throw Error('Resolve conflicting '+r.label+' values before automatic sizing.');
    if(r.status==='suggested'&&r.candidates[0].sourceId!=='brief'){locked.add(r.key);continue}
    if(r.status==='suggested'&&missing(p[r.key])&&!['wps','review','site','heat','tempRef','materialTempLimit'].includes(r.key))p[r.key]=['count','plates','bottom','roof','rise','liquidDensity','level','ca','eff','stress','annular','annularThickness','designTemp','operatingTemp','density','floorWidth','floorLength','flowIn','flowOut'].includes(r.key)?Number(r.candidates[0].value):r.candidates[0].value
   }
   for(const [k,re] of Object.entries({ca:/(\d+(?:\.\d+)?)\s*mm\s*(?:ca\b|corrosion allowance)/i,bottom:/(\d+(?:\.\d+)?)\s*mm\s*(?:bottom|floor)/i,roof:/(\d+(?:\.\d+)?)\s*mm\s*roof/i,thickness:/(\d+(?:\.\d+)?)\s*mm\s*shell/i,count:/(\d+)\s*(?:shell )?courses/i,level:/(\d+(?:\.\d+)?)\s*m\s*(?:fill|liquid level)/i})){
    const m=q.match(re);if(m&&missing(p[k])&&!locked.has(k))p[k]=k==='thickness'?m[1]:+m[1]
   }
   if(missing(p.product)&&/crude oil/i.test(q))p.product='Crude oil';
   if(missing(p.material)&&/\b(?:A36M?|S355\w*(?:\+N)?|A516\s*(?:Gr\.?)?\s*70)\b/i.test(q))p.material=q.match(/\b(?:A36M?|S355\w*(?:\+N)?|A516\s*(?:Gr\.?)?\s*70)\b/i)[0];
 }
 function put(k,v,note){if(missing(p[k])&&!locked.has(k)&&(!edits||Object.hasOwn(old,k))){p[k]=v;a[k]=note}}
 const service=/^(diesel|water)$/i.test(p.product);
 put('code','API 650 · 14th · limited screening','Candidate scope for a vertical atmospheric welded carbon steel tank. Confirm contract and jurisdiction.');
 put('clause','§§4, 5.1–5.7, 5.10 and 9 · review scope','Reading list only. Confirm applicable annexes.');
 put('material','ASTM A36M','Trial carbon steel. Confirm group, toughness, thickness, temperature and traceability.');
 const steel=/^(?:ASTM )?A36M?$/i.test(p.material);
 if(steel)put('density',7850,'Typical plate density, kg/m³. Verify certificate.');
 put('count',p.thickness&&String(p.thickness).includes(',')?p.thickness.split(',').length:Math.ceil(H/2.4),'Equal courses up to 2.4 m. Check minimum width.');
 put('plates',Math.max(3,Math.ceil(Math.PI*D/9)),'Circumference divided into nominal lengths up to 9 m. Check seam spacing.');
 put('ca',3,'Trial common allowance from the example worksheet. Verify each component separately.');
 put('level',round(.9*H),'90% of height for volume study. Verify freeboard and overfill limits.');
 if(service)put('liquidDensity',/^water$/i.test(p.product)?1000:840,/water/i.test(p.product)?'Nominal fresh water at ambient conditions.':'Diesel density from DMRE Energy Price Report 2023, Table B.4. Verify product at design temperature.');
 put('roofType','Cone roof','Supported cone concept. Verify structure, loading and frangibility.');
 if(p.roofType==='Cone roof')put('rise',round(.08*D),'Trial cone rise of 8% of diameter.');
 if(p.roofType!=='Open')put('roof',Math.ceil(5+Number(p.ca)),'Minimum basis plus trial allowance. Support and load checks outstanding.');
 put('bottom',Math.ceil(6+Number(p.ca)),'6 mm corroded basis plus trial allowance. Confirm projection, laps and joint details.');
 put('floorWidth',2,'Trial 2 m stock. Confirm availability.');put('floorLength',9,'Trial 9 m stock. Confirm cutting plan.');
 put('annular',round(Math.min(D*.18,Math.max(.8,D*.05))),'Proposed ring width for layout only. Check necessity and §5.5 minimum.');
 if(p.annular>0)put('annularThickness',Math.max(10,+p.bottom),'Trial gauge at least 10 mm. Check bottom course stresses and material group.');
 put('pipeMaterial','ASTM A106 Grade B','Trial carbon steel nozzle neck. Check compatibility, pipe class and temperature.');
 if(/A106/.test(p.pipeMaterial))put('pipeDensity',7850,'Typical carbon steel pipe density.');
 put('weldMethod','SMAW · trial','Planning process only. Obtain qualified WPS and PQR.');
 if(service){
  put('operatingTemp',25,'Ambient trial in °C. Obtain process data.');put('designTemp',Math.max(50,+p.operatingTemp),'Trial upper temperature in °C. Review excursions and minimum design metal temperature.');
  const volume=Math.PI*D*D*p.level/4;
  put('flowIn',round(volume/24),'Illustrative 24 h fill. Obtain maximum pump rate before sizing vents.');
  put('flowOut',round(volume/36),'Illustrative 36 h drawdown. Confirm operating duty.');
  if(/diesel/i.test(p.product)){put('filterCount',1,'Trial single inlet strainer. Confirm process requirement.');if(p.filterCount>0)put('filterSpec','Inlet basket strainer · trial','Verify mesh, pressure drop and pump requirements.')}
 }
 if(steel&&p.designTemp!==''&&p.designTemp!=null&&p.designTemp>=0&&p.designTemp<=93){
   put('stress',160,'Table 5.2a, trial A36M product stress in MPa. Verify thickness and material qualifications.');
   put('eff',1,'Full joint assumption for this scenario. Confirm joint details and examination.');
   put('basis','Trial A36M · API 650 14th Table 5.2a · verify joints','Study basis. No weld qualification or release.');
   if(p.eff==1&&p.stress==160&&p.liquidDensity>0&&p.ca!=null&&p.count>=1&&p.count<=60&&p.level>0&&p.level<=H){
    const t=Array.from({length:p.count},(_,i)=>Math.ceil(Math.max(D<15?(!i&&D>3.2?6:5):D<36?6:8,4.9*D*p.liquidDensity/1000*Math.max(0,p.level-i*H/p.count-.3)/160+Number(p.ca),4.9*D*Math.max(0,H-i*H/p.count-.3)/171)));
    if(Math.max(...t)<=40)put('thickness',t.join(','),'Bottom first, whole mm. Max of erection floor, 4.9 × OD × positive head above 0.3 m × SG / 160 + CA and full-height water test / 171. OD proxy, atmospheric A36M only. Review dry courses and stock.')
   }
 }
 if(edits&&old.thickness&&!locked.has('thickness')&&!p.thickness&&p.count&&raw.thickness&&[1,+p.count].includes(String(raw.thickness).split(',').length)){
  put('thickness',raw.thickness,'Previous trial gauge retained for geometry only. Changed conditions require independent resizing.')
 }
 const flow=Math.max(+p.flowIn||0,+p.flowOut||0),pipe=[[114.3,6.02],[168.3,7.11],[219.1,8.18],[323.9,9.53],[406.4,12.7],[508,12.7],[610,12.7]].find(([od,t])=>Math.PI*((od-2*t)/2000)**2*2*3600>=flow);
 function port(h,angle){
  if(!(p.count&&p.plates))return round(h)+','+angle;
  const w=H/p.count,i=Math.min(p.count-1,Math.floor(h/w)),pitch=360/p.plates,shift=i%2?0:.5;
  const z=i*w+Math.min(.7*w,Math.max(.3*w,h-i*w)),bearing=(Math.round(angle/pitch-shift)+shift)*pitch;
  return round(z)+','+round(bearing%360)
 }
 if(flow&&pipe)put('nozzles','N1,'+port(H*.69,65)+','+pipe.join(',')+',Inlet\nN2,'+port(H*.08,196)+','+pipe.join(',')+',Outlet\nMH1,'+port(H*.12,310)+',610,10,Access','Trial bore for 2 m/s target, indicative wall and access sizes. Verify reinforcement, joint spacing and loads.');
 p.trial119=a;return p
}
root.Live119={seed,guide,links,link,fields,diesel};
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target.closest('[data-read119]');if(b)read(b.dataset.read119)});
})(globalThis);
Object.assign(Live119,{
 note(p){
 const a=Object.entries(p.trial119||{});
 if(!a.length)return '';
 const names=Object.fromEntries(Review64Core.fields.map(f=>[f.key,f.label]));
 return '<details class="assumptions119"><summary>'+a.length+' red estimates · review assumptions and API pages</summary><p>For design study only. Red trial values feed the linked model, tables and drawings. Edit in Design inputs. Reference pages explain the checks. Layout, stock, pump rates and operating conditions are assumptions.</p>'+a.map(([k,n])=>'<p><b>'+TankProject59.esc(names[k]||k)+'</b> · <strong style="color:#ac1328">'+TankProject59.esc(String(p[k]))+'</strong><br>'+TankProject59.esc(n)+' '+Live119.link(k)+'</p>').join('')+'</details>'
 },
 web(p){
 return (/diesel/i.test(p.product)?'<a target="_blank" rel="noopener noreferrer" href="'+Live119.diesel+'">DMRE · diesel reference density · Table B.4 ↗</a> · ':'')+'<a target="_blank" rel="noopener noreferrer" href="https://www.api.org/products-and-services/individual-certification-programs/certifications/api653">API · inspection resources ↗</a>'
 },
 params(p){
 if(!p.trial119||p.code!==Lab110.name('14'))return {};
 const z={edition:'14',method:'one',nom:p.diameter,test:p.height,press:0,vac:0,scope:'standard',source:'Estimate only · atmospheric trial, OD proxy. Verify inputs.',floorCA:p.ca,roofCA:p.ca,ringCA:p.ca,installed:p.height*1000,formulation:'shell',assemblyMesh:'a',E:200000,nu:.3,k:45,cp:480,alpha:12,ref:20,inside:p.operatingTemp,gasT:p.operatingTemp,outside:20,groundT:20,hi:200,ho:12,gasFilm:6,groundFilm:4,time:3600,solar:0,azimuth:0,wind:0,roofQ:0};
 if(/^(ASTM )?A36M?$/i.test(p.material))Object.assign(z,{st:171,sy14:250,su14:400});
 return z
 }
});
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const anchor=e.target.closest('.web119 a[href]');
 if(anchor&&window.TankAndroid?.openReferenceURL){e.preventDefault();TankAndroid.openReferenceURL(anchor.href)}
});

globalThis.Page120={
 decode(u){
 let w=(u[0]<<8)+u[1],h=(u[2]<<8)+u[3],a=0,b=4294967295,p=8,v=new DataView(u.buffer,u.byteOffset).getUint32(4);
 if(!w||!h||w*h>2e7)throw Error('Invalid page');
 const n=new Uint32Array(65536).fill(1),m=new Uint32Array(65536).fill(1),bits=new Uint8Array(w*h);
 for(let y=0;y<h;y++){let l=0,r=0,s=0;
 for(let x=0;x<w;x++){let i=y*w+x;
 if(!x){for(let j=0;j<3;j++)r=2*r+(y?bits[i-w+j]:0);for(let j=0;j<2;j++)s=2*s+(y>1?bits[i-2*w+j]:0)}
 r=(2*r+((y&&x+3<w)?bits[i-w+3]:0))&127;
 s=(2*s+((y>1&&x+2<w)?bits[i-2*w+2]:0))&31;
 let c=(s<<11)+(r<<4)+l,t=a+Math.floor((b-a)*n[c]/(n[c]+m[c]));
 if(v<=t){bits[i]=1;b=t;n[c]+=2}else{a=t+1;m[c]+=2}
 if(n[c]+m[c]>32768){n[c]=(n[c]+1)>>>1;m[c]=(m[c]+1)>>>1}
 l=(2*l+bits[i])&15;
 while((a>>>24)===(b>>>24)){a=(a<<8)>>>0;b=((b<<8)|255)>>>0;v=((v<<8)|u[p++])>>>0}
 }}
 if(p!==u.length)throw Error('Page length');
 return {w,h,bits}
 },
 async show(im,key,page){
 const url='js/refs111/'+key+'-'+page+'.page.txt';im.dataset.scan=url;im.removeAttribute('src');
 try{const r=await fetch(url);if(!r.ok)throw Error();const u=new Uint8Array(await r.arrayBuffer());if(im.dataset.scan!==url)return;
 const {w,h,bits}=this.decode(u),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),pixels=new Uint32Array(img.data.buffer);
 for(let i=0;i<bits.length;i++)pixels[i]=bits[i]?0xff000000:0xffffffff;
 ctx.putImageData(img,0,0);im.src=canvas.toDataURL()
 }catch{if(im.dataset.scan===url)im.alt='Page scan unavailable. Verify the installed files.'}
 }
};
