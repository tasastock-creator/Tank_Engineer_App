"""Add an on-device, read-only integrity check without embedding any text in source control."""
from pathlib import Path
p=Path('build159/Tank_Engineer_App/js/private111.js')
s=p.read_text()
assert 'verify159' not in s and 'id="text111"' in s
s=s.replace('<button id="text111">','<button id="verify159">Verify offline library</button> <span id="report159" role="status"></span><br><button id="text111">')
s=s.replace(' let pages=[],edition=',""" const verify=root.querySelector('#verify159'),report=root.querySelector('#report159');
 const expected159={"10": [340, "e2dc0eeb0e292ce34f2fbb8e5c41a5cba123365b508315c4f8282033a0494562"], "11": [449, "bc8253712338edcbc77f2ef6edfa22e654a6c1775b25251f2ebc7267bcb55b9e"], "14": [542, "6a9f6a41ff1feefb1266df73a10b409c613546125b92ac46246180743f4cc63b"], "200007": [94, "f27381a8b70e646055b810f71ee6492c1c042420f79a52af026fd830c07e1ce3"], "65303": [114, "030f286cbcadce73b539041777aa9aeb193823f5431eb725c8b755ee1cdd4066"], "65305": [192, "9de706eeefd92b60340171e3edc881c1c6fca9e3aa4bd97b737ad5fe4a7a8f45"]};
 let checking=false,cancelled=false;
 verify.onclick=async()=>{
  if(checking){cancelled=true;return}
  checking=true;cancelled=false;verify.textContent='Stop verification';
  const hash=async data=>new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  let total=0,active='';
  try{
   if(!globalThis.crypto?.subtle)throw Error('Local integrity checking needs a current browser or Android System WebView.');
   for(const [id,[count,digest]] of Object.entries(expected159)){
    active=Array.from(ed.options).find(o=>o.value===id)?.textContent||id;
    const hashes=new Uint8Array((count+1)*32);
    for(let i=0;i<=count;i+=5){
     if(!verify.isConnected||cancelled){report.textContent='Verification stopped. No files changed.';return}
     report.textContent='Checking '+active+' · '+total+' of 1,731 previews';
     await Promise.all(Array.from({length:Math.min(5,count+1-i)},async(_,j)=>{
      const n=i+j;
      const r=await fetch('js/refs111/'+id+(n?'-'+n+'.page':'')+'.txt',{cache:'no-store'});
      if(!r.ok)throw Error(n?'Missing page '+n:'Missing search text');
      hashes.set(await hash(await r.arrayBuffer()),n*32);
      if(n)total++
     }))
    }
    const hex=Array.from(await hash(hashes),n=>n.toString(16).padStart(2,'0')).join('');
    if(hex!==digest)throw Error('Files differ from the original install. Back up work and reinstall the signed package.')
   }
   report.textContent='Verified locally · 6 search indexes and 1,731 page previews. This checks installed files only. Verify OCR against the original standards.';
  }catch(e){report.textContent='Verification incomplete · '+active+' '+e.message}
  finally{checking=false;verify.textContent='Verify offline library'}
 };
 let pages=[],edition=""")
p.write_text(s)
