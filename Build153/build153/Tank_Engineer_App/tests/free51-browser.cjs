const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
for(const device of ['desktop','mobile','native-mock']){
const c=await browser.newContext({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:1000},isMobile:device==='mobile',hasTouch:device==='mobile',acceptDownloads:true});let calls=[],errors=[];
const cross={status:'ok',message:{items:[{DOI:'10.1000/example',title:['Tank corrosion example'],publisher:'Test',published:{'date-parts':[[2025]]},type:'journal-article'}]}};
const pub={PropertyTable:{Properties:[{CID:962,MolecularFormula:'H2O',MolecularWeight:'18.015'}]}};
const nasa={parameters:{T2M:{units:'C'},WS10M:{units:'m/s'}},header:{fill_value:-999},properties:{parameter:{T2M:{20251101:20,20251102:-999},WS10M:{20251101:3,20251102:5}}}};
if(device==='native-mock')await c.addInitScript(({cross,pub,nasa})=>{window.readCalls=[];window.TankAndroid={readFreeEngineering:(id,s,...args)=>{window.readCalls.push({s,args});setTimeout(()=>window.tankFree51Result(id,true,JSON.stringify({crossref:cross,pubchem:pub,nasa}[s])),30)}}},{cross,pub,nasa});
await c.route(/https:\/\/(api\.crossref\.org|pubchem\.ncbi\.nlm\.nih\.gov|power\.larc\.nasa\.gov)\//,async route=>{const req=route.request(),url=req.url();a.equal(req.method(),'GET');a(!url.includes('secret'));a(!req.headers().authorization);calls.push(url);await route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(url.includes('crossref')?cross:url.includes('pubchem')?pub:nasa)})});
const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:8686/index.html');
const go=async()=>{await p.locator('#nav [data-tab="Free Engineering Research"]').evaluate(e=>e.click());await p.locator('#f51Source').waitFor()};await go();
a(await p.locator('#f51TopicPanel').isVisible());a(!await p.locator('#f51CIDPanel').isVisible()); 
await p.locator('#f51Read').click();a.match(await p.locator('#f51Status').textContent(),/Approve/);a.equal(calls.length,0);
await p.locator('#f51Guide').click();a.match(await p.locator('#f51Output').innerText(),/Offline guidance/);a.equal(calls.length,0);
await p.locator('#f51Preview').click();a.match(await p.locator('#f51PreviewText').textContent(),/api.crossref.org/);
async function read(){await p.locator('#f51Consent').check();await p.locator('#f51Read').click();await p.waitForFunction(()=>document.getElementById('f51Status').textContent.includes('Public result received'));a(!await p.locator('#f51Consent').isChecked())}
await read();a.match(await p.locator('#f51Output').innerText(),/Tank corrosion example/);await p.locator('#f51Save').click();a.match(await p.locator('#f51Status').textContent(),/saved locally/);
await p.locator('#f51Source').selectOption('pubchem');a(await p.locator('#f51CIDPanel').isVisible());await p.locator('#f51CID').fill('962');await p.waitForTimeout(3100);await read();a.match(await p.locator('#f51Output').innerText(),/18.015/);
await p.locator('#f51Source').selectOption('nasa');await p.locator('#f51Lat').fill('-29.8587');await p.locator('#f51Lon').fill('31.0218');await p.locator('#f51Start').fill('2025-11-01');await p.locator('#f51End').fill('2025-11-02');await p.waitForTimeout(3100);await read();a.match(await p.locator('#f51Output').innerText(),/Missing/);a.match(await p.locator('#f51Output').innerText(),/Temperature days: 1 \/ 2/);
if(device==='native-mock'){a.equal(calls.length,0);a.equal(await p.evaluate(()=>window.readCalls.length),3)}else{a.equal(calls.length,3);a(calls[2].includes('latitude=-29.859'));await p.waitForFunction(()=>document.getElementById('storageState').textContent==='Saved on device');await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);await c.setOffline(true);await p.reload();await go();await p.locator('#f51Saved').selectOption({index:1});await p.locator('#f51Load').click();a.match(await p.locator('#f51Output').innerText(),/Tank corrosion example/);}
a.deepEqual(errors,[]);console.log(device,'approved reads, consent, previews, local guidance, persistence or native dispatch PASS');await c.close();
}await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
