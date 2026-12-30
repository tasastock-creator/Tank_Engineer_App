(function(){
'use strict';
if(!window.TankAndroid||location.origin!=='https://appassets.androidplatform.net')return;
const nativeClick=HTMLAnchorElement.prototype.click;const oldOpen=window.open;
window.open=function(url,...args){if(url===''||url==='about:blank'){let html='',sent=false;const send=()=>{if(!sent){sent=true;TankAndroid.printHtml(html)}};return {document:{write:x=>html+=String(x),close:send},focus(){},print:send,close(){}}}return oldOpen.call(window,url,...args)};

let active=false;async function exportAnchor(a){if(active){alert('Finish the current file export first.');return;}active=true;try{const src=a.href;if(!src.startsWith('blob:')&&!src.startsWith('data:'))throw Error('Only generated local files can be exported');const b=await (await fetch(src)).blob();if(b.size>40*1024*1024)throw Error('Export exceeds Android file limit (40 MB)');let r=new FileReader();let data=await new Promise((ok,bad)=>{r.onload=()=>ok(r.result);r.onerror=bad;r.readAsDataURL(b)});TankAndroid.saveFile(String(a.download||'Tank_Engineer_Export').slice(0,150),b.type||'application/octet-stream',String(data).split(',')[1]);}catch(e){active=false;alert(e.message||'Android export failed');}}
window.tankAndroidExportComplete=()=>{active=false};
HTMLAnchorElement.prototype.click=function(){if(this.download&&(this.href.startsWith('blob:')||this.href.startsWith('data:'))){exportAnchor(this);return}return nativeClick.call(this)};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[download]');if(a&&(a.href.startsWith('blob:')||a.href.startsWith('data:'))){e.preventDefault();exportAnchor(a)}},true);
})();
