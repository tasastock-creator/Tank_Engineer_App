from pathlib import Path
web=Path('build160/Tank_Engineer_App')
def read(f):return (web/f).read_text()
def write(f,s):(web/f).write_text(s)
def splice(s,l,r,v):
 a=s.index(l);b=s.index(r,a);return s[:a]+v+s[b:]
def patch(s,k,v):
 assert s.count(k)==1,k
 return s.replace(k,v)
f='js/home52-ui.js'
s=splice(read(f),'function savedWork(){','function history(){',Path('selection160.js').read_text())
s=splice(s,"document.querySelectorAll('[data-h52-delete]')","if(session?.project&&!savedOpen&&!editing","bindSaved160();")
write(f,s)
f='js/storage.js'
s=patch(read(f),'function record(state,onStatus){',Path('remove160.js').read_text()+"""
function record(state,onStatus){
 if(stale160()){onStatus('Saved work changed in another window. Reload the app before saving.',true);return Promise.resolve(false)}""")
s=patch(s,'return {load,record,','return {load,record,removeSnapshot,')
write(f,s)
f='js/legacy.js'
s=patch(read(f),'const home52=TankHome52({state:()=>state,',"""async function deleteSaved160(next){
 const base=state;
 Job62.remember(next);
 next.version=65;
 next.savedAt26=Math.max(Date.now(),Number(base.savedAt26||0)+1);
 await TankStorage.removeSnapshot(next,base.savedAt26);
 if(state===base){
  Object.assign(base,next);updateContext();
  storageNotice(TankStorage.isNative()?'Saved on device (encrypted vault)':'Saved on device')
 }
}
const home52=TankHome52({state:()=>state,deleteSaved:deleteSaved160,""")
write(f,s)
f='studio.css'
write(f,read(f)+'\n'+Path('saved160.css').read_text())
f='tests/project59-browser.cjs'
s=patch(read(f),"await p.locator('[data-h52-delete]').first().click();","await p.locator('[data-h52-delete]').first().click();await click('#confirm160');await p.waitForSelector('#savedNotice160:not(:empty)');")
s=patch(s,'a.equal(dialogs.length,1);','a.equal(dialogs.length,0);')
write(f,s)
