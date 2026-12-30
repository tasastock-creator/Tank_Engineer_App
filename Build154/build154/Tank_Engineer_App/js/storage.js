window.TankStorage=(()=>{
let db=null,queue=Promise.resolve(),fatal=false,authoritative=false,native=typeof window.TankAndroid?.vaultLoad==='function';
const KEY='tank-engineer-pro-browser-v7';
async function open(){if(db)return db;return new Promise((resolve,reject)=>{const r=indexedDB.open('tank-engineer-field',1);r.onupgradeneeded=()=>r.result.createObjectStore('snapshots');r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Database blocked by another tab'))})}
async function legacyLoad(){await open();return new Promise((resolve,reject)=>{let r=db.transaction('snapshots','readonly').objectStore('snapshots').get('active');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function clearLegacy(){await open();await new Promise((resolve,reject)=>{let tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').delete('active');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});for(let i=1;i<=7;i++)localStorage.removeItem('tank-engineer-pro-browser-v'+i)}
async function load(){if(native){let result=TankAndroid.vaultLoad();if(typeof result!=='string'||!result.startsWith('OK:')){fatal=true;throw Error('Native encrypted vault could not be opened. Do not overwrite.')}if(result.length>3){try{let x=JSON.parse(result.slice(3));if(!x||!Array.isArray(x.tanks)||!Array.isArray(x.inspections))throw Error();authoritative=true;return x}catch{fatal=true;throw Error('Native snapshot invalid')}}}
 try{return await legacyLoad()}catch(e){if(native){fatal=true;throw Error('Legacy database migration could not be verified. No data was erased.')}throw e}}
function record(state,onStatus){
 let snap=structuredClone(state);
 if(native){if(fatal){onStatus('VAULT LOCKED — no save attempted',true);return Promise.reject(Error('Native vault locked')).catch(()=>{})}onStatus('Encrypting device snapshot…');
  queue=queue.catch(()=>{}).then(async()=>{let response=TankAndroid.vaultSave(JSON.stringify(snap));if(response!=='OK')throw Error(String(response));try{await clearLegacy();onStatus('Saved on device (encrypted vault)')}catch{onStatus('Vault saved; legacy copies not fully removed',true)}}).catch(e=>onStatus('NOT SAVED — export encrypted backup now',true));return queue;
 }
 let local=false;try{localStorage.setItem(KEY,JSON.stringify(snap));local=true}catch{}onStatus(local?'Saved locally; database pending…':'Saving to database…');queue=queue.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{if(!db){reject(Error('Database unavailable'));return}let tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').put(snap,'active');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})).then(()=>onStatus('Saved on device'),()=>onStatus(local?'Saved in browser copy only':'NOT SAVED — export a backup now',!local));return queue;
}
return {load,record,isNative:()=>native,isAuthoritative:()=>authoritative,isFatal:()=>fatal};
})();
