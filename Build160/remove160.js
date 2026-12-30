// Confirm deletion only after the authoritative storage backend has committed.
// A per-origin barrier keeps an older open tab from writing its pre-delete copy.
const mark160=KEY+'-deleted-at';
function generation160(){try{return localStorage.getItem(mark160)}catch{return null}}
let observed160=generation160();
function stale160(){return !native&&generation160()!==observed160}
function removeSnapshot(next,stamp){
 const conflict='Saved work changed in another window. Reload the app and review the latest list.';
 const p=queue.catch(()=>{}).then(async()=>{
  if(fatal)throw Error('Device vault locked.');
  const json=JSON.stringify(next);
  if(native){
   if(TankAndroid.vaultSave(json)!=='OK')throw Error('The device vault could not save the change. Check free space and try again.');
   try{await clearLegacy()}catch{}
   return
  }
  if(stale160())throw Error(conflict);
  let cache=null;
  try{cache=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(Number(cache?.savedAt26)>stamp)throw Error(conflict);
  // Check the current snapshot inside the same read-write transaction.
  if(db)await new Promise((resolve,reject)=>{
   const tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots'),read=store.get('active');
   let changed=false;
   read.onsuccess=()=>{
    if(stale160()||Number(read.result?.savedAt26)>stamp){changed=true;tx.abort();return}
    store.put(next,'active')
   };
   tx.oncomplete=resolve;
   tx.onabort=()=>reject(Error(changed?conflict:'Device database unavailable. Check free space and try again.'))
  });
  try{localStorage.setItem(KEY,json)}catch{
   if(!db)throw Error('Device storage unavailable. Check free space and try again.');
   // The database is newer and authoritative. Remove a stale cache if possible.
   try{localStorage.removeItem(KEY)}catch{}
  }
  try{localStorage.setItem(mark160,String(next.savedAt26));observed160=generation160()}catch{}
 });
 queue=p.catch(()=>{});return p
}
