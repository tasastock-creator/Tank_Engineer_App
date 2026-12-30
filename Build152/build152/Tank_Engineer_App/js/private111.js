window.privateIndex114={"10": {"sha256": "4f3b080d97560c57094d768d2447de34c746383eb8cc5c5f943adc053a23ad93", "pages": 340}, "11": {"sha256": "e8d8ad4996adc5797b0c998e533c1e6696f304c590118180b62fa7adaccb1e8b", "pages": 449}, "14": {"sha256": "223245598077acf11d3348e04d8deea036a01826b5a25bae13a3680a9791427f", "pages": 542}, "200007": {"sha256": "9759005fff37a7904c3ac4c8d41d2f05a3230c026a0939aa08f121acd8a33d37", "pages": 94}, "65303": {"sha256": "7b917fb9098e241cf49a4eab481489e3d46c0d128647f900b49c82b711217294", "pages": 114}, "65305": {"sha256": "d7ad37899fd7608e3507a727f76e8cc1b6c2c177a484505962bcd042b4b0e6a3", "pages": 192}};
/* Personal offline reference reader. No design-rule or AI connection. */
window.Private111=async function(root,vault,jump,download){
 root.innerHTML=`<h3>API 650, 653 &amp; 2000 · Private reader</h3>
 <p>1,731 pages installed · six editions. Search one edition or enter a PDF page such as #68. Page numbers follow the PDF. OCR and reduced page previews are for reference. Verify equations and values in your original.</p>
 <select aria-label="Reference edition" id="ed111" style="max-width:100%"><option value="200007">API 2000 · 7th · March 2014 · Reaffirmed April 2020</option><option value="65305">API 653 · 5th · Addendum 4, July 2025</option><option value="65303">API 653 · 3rd · Addendum 1, September 2003</option><option value="14">API 650 · 14th · August 2025</option><option value="11">API 650 · 11th · June 2007</option><option value="10">API 650 · 10th · November 1998</option></select>
 <input id="find111" aria-label="Search phrase or PDF page" placeholder="Search or jump to #15">
 <button id="prev111">Previous page</button> <button id="next111">Next page</button> <button id="go111" class="primary">Search</button>
 <div id="topics111" style="display:flex;flex-wrap:wrap;gap:5px;margin:10px 0"></div>
 <button id="text111">Save edition text</button> <button id="new111">Link new standard · TXT</button> <button id="pdf111">Link new standard · PDF</button> <button id="back111" data-act="tab2" hidden>Return to checks</button>
 <details><summary style="cursor:pointer;padding:12px 0">Update standards</summary>
 <p>Import an authorised UTF-8 TXT file with form feeds between pages, or an Ed TXT file from your reference pack. For a PDF, use Link new standard · PDF below the reader. Use a new label for every update. Earlier copies remain available in the selector. Text updates do not change calculations or saved jobs. Use the PDF register below for the original.</p>
 <input id="label111" maxlength="90" placeholder="Standard, edition and date"><input type="file" id="file111" accept=".txt,text/plain">
 <label><input id="permit111" type="checkbox"> I have permission to store this copy locally</label>
 <button id="add111">Stage update</button><div id="stage111"></div>
 <p>Keep the original files. Updates are local to this device and browser profile. Clearing app data removes updates.</p></details>
 <p role="status" id="status111"></p><div id="list111"></div><button id="more111">Show more</button>`;
 const get=id=>root.querySelector('#'+id+'111'),ed=get('ed'),out=get('list'),status=get('status');
 function add(host,tag,text){const a=document.createElement(tag);a.textContent=text;host.append(a);return a}
 let pages=[],edition='',seq=0,hits=[],at=0,hash='',term='';
 const norm=s=>s.replace(/\s+/g,' ').trim();
 function next(){
  for(const i of hits.slice(at,at+10)){
   const s=norm(pages[i]),k=Math.max(0,s.toLowerCase().indexOf(term)-45),d=add(out,'details','');
   const head=add(d,'summary','PDF '+(i+1)+'  ·  '+(s.slice(k,k+135)||'No text captured')+(s.length>k+135?'…':''));
   head.style.cssText='padding:12px 0;border-top:1px solid #8996a655;cursor:pointer;overflow-wrap:anywhere';
   const key=edition,text=pages[i];
   d.ontoggle=()=>{
    if(!d.open||d.children.length>1)return;
    if(/^\d+$/.test(key)){
     const frame=add(d,'div','');frame.style.cssText='overflow:auto;max-height:62vh';
     const im=add(frame,'img','');Page120.show(im,key,i+1);im.alt='Page preview unavailable. Consult original PDF.';
     im.style.cssText='display:block;width:100%;max-width:none;cursor:zoom-in';
     im.onclick=()=>im.style.width=im.style.width==='100%'?'200%':'100%';
    }
    const p=add(d,'div','');p.className='ocr114';d.insertBefore(p,head.nextSibling);
    if(!text)p.textContent='Blank or no text captured. Check page image.';
    else if(term&&!term.startsWith('#')){
     const line=text;const start=line.toLowerCase().indexOf(term);
     if(start<0)p.textContent=text;
     else{p.append(line.slice(0,start));add(p,'mark',line.slice(start,start+term.length));p.append(line.slice(start+term.length))}
    }else p.textContent=text;
    p.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;padding:12px 0';
   };
   if(hits.length===1)d.open=true
  }
  at+=10;get('more').hidden=at>=hits.length
 }
 function search(){
  term=norm(get('find').value).toLowerCase();out.replaceChildren();hits=[];at=0;
  pages.forEach((s,i)=>{if(/^#\d+$/.test(term)?i+1===Number(term.slice(1)):norm(s).toLowerCase().includes(term))hits.push(i)});
  status.textContent=hits.length+' of '+pages.length+' pages · '+(edition.startsWith('u-')?'Text update':'Embedded')+' · Source SHA-256 '+hash.slice(0,12)+'…'+(edition==='14'?' · PDF page 10 is blank.':'');
  status.title=hash;next()
 }
 async function load(){
  const token=++seq,key=ed.value;get('topics').replaceChildren();out.replaceChildren();pages=[];get('more').hidden=true;status.textContent='Opening local edition…';
  try{
   let item;
   if(key.startsWith('u-'))item=await vault(key);
   else{
    const r=await fetch('js/refs111/'+key+'.txt');if(!r.ok)throw Error('Missing embedded index');item=await r.json()
   }
   if(token!==seq)return;
   if(!item?.pages?.length)throw Error('Index unavailable');
   pages=item.pages;hash=item.sha;edition=key;
   const topics=get('topics');topics.replaceChildren();
   if(['65305','65303','200007'].includes(key)){
    for(const label of key==='200007'?['Normal venting', 'Emergency venting', 'Inbreathing', 'Outbreathing', 'Fire exposure', 'Vacuum', 'Venting devices', 'Testing']:['Corrosion rate','Minimum thickness','Interval','Settlement','Repair','Alteration','Reconstruction',...(key==='65305'?['Remaining life']:[])]){
     const button=add(topics,'button',label);button.type='button';
     button.onclick=()=>{get('find').value=label;search()}
    }
   }
   search()
  }catch(err){if(token===seq)status.textContent=err.message}
 }
 ed.onchange=()=>{get('find').value='';load()};get('go').onclick=search;get('more').onclick=next;
 get('find').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}};
 get('pdf').onclick=()=>document.getElementById('edition110').focus();
 get('new').onclick=()=>{root.querySelector('details').open=true;get('label').focus()};
 get('text').onclick=()=>{
  if(!pages.length||edition!==ed.value)return;
  const name=ed.selectedOptions[0].text;
  const prefix=({'14':'650 • Edition 14','11':'650 • Edition 11','10':'650 • Edition 10','65305':'653 • Edition 5','65303':'653 • Edition 3','200007':'2000 • Edition 7'})[edition];
  const raw=prefix?pages.map((s,i)=>'=== API '+prefix+' • PDF page '+(i+1)+' ===\n'+s).join('\n\n'):pages.join('\f');
  download(new Blob([raw],{type:'text/plain;charset=utf-8'}),name.replace(/[^a-z0-9]+/gi,'_')+'.txt')
 };
 for(const [name,delta] of [['next',1],['prev',-1]])get(name).onclick=()=>{
  if(!pages.length)return;
  const value=get('find').value.trim(),current=/^#\d+$/.test(value)?Number(value.slice(1)):0;
  get('find').value='#'+Math.max(1,Math.min(pages.length,current+delta));search()
 };
 const stage=get('stage');
 function option(v){ed.add(new Option(v.label,v.key))}
 for(const v of await vault('updates111')||[])option(v);
 get('add').onclick=async()=>{
  stage.replaceChildren();
  try{
   const f=get('file').files[0],label=get('label').value.trim();
   if(!get('permit').checked||!label||!f||!f.size||f.size>16000000||!f.name.toLowerCase().endsWith('.txt'))throw Error('Confirm permission, label the edition and select a TXT file up to 16 MB.');
   const bytes=await f.arrayBuffer(),raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r/g,'');
   if(raw.includes('\0')||!raw.trim()||raw.startsWith('%PDF-'))throw Error('Invalid text file');
   const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
   const key='u-'+sha,parts=raw.split(/^=== API (?:65[03]|2000) • Edition \d+ • PDF page \d+ ===$/m);
   const arr=(parts.length>1?parts.slice(1):raw.replace(/\f\s*$/,'').split('\f')).map(x=>x.trim());
   if(!arr.some(Boolean)||arr.length>5000)throw Error('Check page separators');
   if(await vault(key)||Array.from(ed.options).some(o=>o.text===label))throw Error('Duplicate file or label');
   const diff=arr.filter((s,i)=>s!==pages[i]).length+Math.max(0,pages.length-arr.length);
   add(stage,'p',label+' · '+arr.length+' pages · '+diff+' page positions differ from '+ed.selectedOptions[0].text+' · SHA-256 '+sha).style.overflowWrap='anywhere';
   const save=add(stage,'button','Install this copy');
   save.onclick=async()=>{
    try{
     if(!get('permit').checked)throw Error('Confirm permission first');
     save.disabled=true;
     const old=await vault('updates111')||[];
     if(old.some(v=>v.key===key||v.label===label))throw Error('Duplicate edition');
     await vault(key,{sha,pages:arr});
     try{await vault('updates111',[...old,{key,label}])}catch(e){await vault(key,null);throw e}
     option({key,label});ed.value=key;get('find').value='';stage.textContent='Installed locally. Choose any earlier edition above to switch back.';await load()
    }catch(err){stage.textContent=err.message}
   }
  }catch(err){stage.textContent=err.message}
 };
 if(jump){ed.value=jump.key;get('find').value='#'+jump.page;get('back').hidden=false}
 await load();
 if(jump&&out.querySelector('details'))out.querySelector('details').open=true
};
