/* Read-only public research: no free-text egress, no keys, no LLM, no project attachments. */
(function(root){'use strict';
const topics={
 corrosion:{label:'Tank corrosion and thickness surveys',q:'aboveground storage tank corrosion thickness inspection',guidance:['Compare matched readings from the same measurement location and calibration basis.','Check measurement uncertainty, technique, surface preparation and damage mechanism.','Open Corrosion Intelligence Pro for observed trend recording.'],workspace:'Corrosion Intelligence Pro'},
 settlement:{label:'Tank settlement and foundation',q:'aboveground storage tank shell settlement foundation survey',guidance:['Record the reference plane, elevation survey method and dates.','Check out-of-roundness and settlement evidence against the applicable licensed standard with a qualified engineer.','Open Reality Capture Studio for measured radial comparisons.'],workspace:'Reality Capture Studio'},
 fabrication:{label:'Tank fabrication and welding',q:'welded steel storage tank fabrication weld inspection',guidance:['Verify material certificates, weld maps, WPS and qualification evidence.','Distinguish a literature reference from a qualified fabrication procedure.','Open Advanced Fabrication Centre for conceptual layout records.'],workspace:'Advanced Fabrication Centre'},
 integrity:{label:'Tank inspection and integrity',q:'aboveground storage tank inspection asset integrity risk corrosion',guidance:['Confirm asset identity, service history, evidence completeness and applicable code edition.','Keep unreviewed references separate from approved findings or operating decisions.','Open Risk Screening Centre for an evidence register, not quantitative RBI.'],workspace:'Risk Screening Centre'},
 design:{label:'Tank engineering design',q:'aboveground cylindrical steel storage tank engineering structural design',guidance:['Confirm design basis, measured dimensions, verified material data and specified load cases.','Use independent code calculations and engineering approval for design or fitness decisions.','Open Calculation Verification Centre for transparent hydrostatic geometry only.'],workspace:'Calculation Verification Centre'}
};
const sources={
 crossref:{label:'Crossref — research metadata',docs:'https://www.crossref.org/documentation/retrieve-metadata/rest-api/',disclaimer:'Bibliographic metadata only; title and DOI are not evidence of a finding, peer review, open-access status or applicable design method.'},
 nasa:{label:'NASA POWER — historical environment',docs:'https://power.larc.nasa.gov/docs/services/api/temporal/daily/',disclaimer:'Gridded historical daily values, not a site survey, forecast, design gust, return-period wind speed, design temperature or load basis.'},
 pubchem:{label:'NIH PubChem — compound identity',docs:'https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest',disclaimer:'Compound identity and molecular weight only. Not product density, mixture data, SDS, flash point, corrosion compatibility or a materials selection criterion.'}
};
const MAX=512*1024;
function val(v,l,min,max){if(v===null||v===undefined||String(v).trim()===''||!Number.isFinite(+v)||+v<min||+v>max)throw Error(l+' invalid');return +v}
function date(v){let s=String(v||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)throw Error('Use a valid date');return s}
function request(source,params,now=new Date()){
 if(!Object.hasOwn(sources,source))throw Error('Source is not on the free read-only allowlist');
 let p=params||{},u,inputs,args;
 if(source==='crossref'){let t=String(p.topic||'');if(!Object.hasOwn(topics,t))throw Error('Select an approved research topic');u='https://api.crossref.org/works?query.bibliographic='+encodeURIComponent(topics[t].q)+'&rows=5&select=DOI,title,published,publisher,type';inputs={topic:t};args=[t,'','','']}
 if(source==='pubchem'){let cid=String(p.cid||'').trim();if(!/^[1-9]\d{0,8}$/.test(cid))throw Error('Enter one positive numeric PubChem CID (up to 9 digits)');u='https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/'+cid+'/property/MolecularFormula,MolecularWeight/JSON';inputs={cid};args=[cid,'','','']}
 if(source==='nasa'){let lat=val(p.lat,'Latitude',-90,90),lon=val(p.lon,'Longitude',-180,180),start=date(p.start),end=date(p.end),day=86400000,days=(Date.parse(end)-Date.parse(start))/day+1;if(days<1||days>31||start<'1981-01-01'||end>=now.toISOString().slice(0,10))throw Error('Select 1–31 completed historical days from 1981 onwards');let a=lat.toFixed(3),b=lon.toFixed(3);u='https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,WS10M&community=RE&longitude='+b+'&latitude='+a+'&start='+start.replaceAll('-','')+'&end='+end.replaceAll('-','')+'&format=JSON';inputs={lat:a,lon:b,start,end};args=[a,b,start,end]}
 return{source,url:u,inputs,args};
}
const txt=(s,m=300)=>typeof s==='string'?s.trim().slice(0,m):'';
function parse(r,raw,at=new Date().toISOString()){
 let d;if(typeof raw==='string'){if(new TextEncoder().encode(raw).length>MAX)throw Error('Public response exceeds 512 KiB');try{d=JSON.parse(raw)}catch{throw Error('Source did not return valid JSON')}}else d=raw;
 if(!d||typeof d!=='object'||Array.isArray(d))throw Error('Invalid public result');
 let result={source:r.source,requestUrl:r.url,inputs:r.inputs,retrievedAt:at,documentation:sources[r.source].docs,disclaimer:sources[r.source].disclaimer};
 if(r.source==='crossref'){
  let items=d.message?.items;if(d.status!=='ok'||!Array.isArray(items))throw Error('No Crossref metadata result');
  let rows=[];for(let x of items.slice(0,5)){if(!x||typeof x!=='object')continue;let doi=txt(x.DOI,250),title=txt(x.title?.[0],500),pub=txt(x.publisher,180),year=x.published?.['date-parts']?.[0]?.[0];if(!/^10\.\d{4,9}\/[^\s<>"{}]{1,220}$/i.test(doi)||!title)continue;rows.push({title,doi,publisher:pub,year:Number.isInteger(year)&&year>=1600&&year<=2100?year:null,type:txt(x.type,60),url:'https://doi.org/'+encodeURI(doi).replace(/[?#]/g,c=>encodeURIComponent(c))})}result.rows=rows;
  result.notes=[...topics[r.inputs.topic].guidance,'Read the actual publication through an authorised source; the app has not read or verified its conclusions.'];result.workspace=topics[r.inputs.topic].workspace;
 }else if(r.source==='pubchem'){
  let p=d.PropertyTable?.Properties;if(!Array.isArray(p)||p.length!==1||String(p[0]?.CID)!==r.inputs.cid)throw Error('Compound identity not confirmed by source');
  let x=p[0],formula=txt(x.MolecularFormula,120),weight=Number(x.MolecularWeight);if(!formula||!Number.isFinite(weight)||weight<=0||weight>1e7)throw Error('Chemical properties missing or invalid');
  result.rows=[{cid:r.inputs.cid,formula,molecularWeight:weight,unit:'g/mol',url:'https://pubchem.ncbi.nlm.nih.gov/compound/'+r.inputs.cid}];
  result.notes=['Confirm the CID and chemical identity against the supplier’s current SDS.','Use independently verified actual liquid density at relevant temperature for tank calculations; molecular weight alone does not give liquid density.','Confirm product mixture, compatibility and corrosion allowances with qualified engineering review.'];result.workspace='Calculation Verification Centre';
 }else if(r.source==='nasa'){
  let data=d.properties?.parameter,units=d.parameters,fill=d.header?.fill_value,rows=[];
  if(!data||!data.T2M||!data.WS10M||typeof data.T2M!=='object'||typeof data.WS10M!=='object')throw Error('NASA POWER weather data unavailable');
  const temperatureUnit=txt(units?.T2M?.units,30),windUnit=txt(units?.WS10M?.units,30);
  if(!['C','degC','°C'].includes(temperatureUnit)||!['m/s','m s-1','m s^-1'].includes(windUnit))throw Error('Unexpected weather units; verify source');
  const from=Date.parse(r.inputs.start),to=Date.parse(r.inputs.end),number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v!==fill&&v!==-999&&v>=min&&v<=max?v:null;
  for(let t=from;t<=to;t+=86400000){let day=new Date(t).toISOString().slice(0,10),key=day.replaceAll('-','');rows.push({date:day,temperatureC:number(data.T2M[key],-100,80),windSpeedMps:number(data.WS10M[key],0,150)})}
  result.rows=rows;const summarize=k=>{let a=rows.map(x=>x[k]).filter(x=>x!==null);return{count:a.length,mean:a.length?a.reduce((s,x)=>s+x,0)/a.length:null,min:a.length?Math.min(...a):null,max:a.length?Math.max(...a):null}};
  result.summary={temperatureC:summarize('temperatureC'),windSpeedMps:summarize('windSpeedMps'),expectedDays:rows.length};result.notes=['These are regional retrospective daily averages; missing readings remain missing.','Obtain the applicable site design loads, extreme wind and certified survey/weather basis separately. Never use the values directly for code design or operating limits.','No design or safety determination was generated.'];result.workspace='Code & Design Basis';
 }else throw Error('Unapproved source');
 return result;
}
async function browserRead(req,fetcher=fetch){let checked=request(req?.source,req?.inputs);if(checked.url!==req.url)throw Error('Unapproved public request');let r=await fetcher(checked.url,{method:'GET',headers:{Accept:'application/json'},redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Free source returned HTTP '+r.status+'; retry later (no paid fallback).');if(r.redirected||!String(r.headers.get('content-type')||'').toLowerCase().includes('json'))throw Error('Unexpected free-source response');let declared=Number(r.headers.get('content-length'));if(Number.isFinite(declared)&&declared>MAX)throw Error('Public response exceeds 512 KiB');if(!r.body)throw Error('Streaming response unavailable');let reader=r.body.getReader(),decoder=new TextDecoder(),chunks=[],bytes=0;try{for(;;){let {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX)throw Error('Public response exceeds 512 KiB');chunks.push(decoder.decode(value,{stream:true}))}chunks.push(decoder.decode());return chunks.join('')}finally{await reader.cancel().catch(()=>{})}}
const api={topics,sources,MAX,request,parse,browserRead};if(typeof module==='object'&&module.exports)module.exports=api;else root.TankFree51Core=api;
})(globalThis);
