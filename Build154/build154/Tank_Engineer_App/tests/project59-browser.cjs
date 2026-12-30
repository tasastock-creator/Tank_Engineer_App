const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const q="Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Give a set of animated Visuals as well shoeing liquid flow and Heat tolerances, Use FreeCAD and my authorised API standards.";
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{for(const width of [1440,390]){
const context=await browser.newContext({viewport:{width,height:940},isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
let errors=[],dialogs=[];const p=await context.newPage();
p.setDefaultTimeout(10000);p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)});p.on('dialog',d=>{dialogs.push(d.message());d.accept()});
const snapshot=async name=>p.screenshot({path:'/tmp/r61-'+width+name+'.png'});
const tab=async i=>p.locator('.r61-tabs button').nth(i).click();
const click=async s=>p.locator(s).click();
const download=async (s,file)=>{const [d]=await Promise.all([p.waitForEvent('download'),click(s)]);a.equal(d.suggestedFilename(),file);let path='/tmp/r61-'+width+'-'+file;await d.saveAs(path);a(fs.statSync(path).size>300);return path};
const fits=async label=>{let result=await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);a(result[0]<=result[1]+2,label+' horizontal overflow '+result)};
await p.goto((process.env.WEB||'http://127.0.0.1:8686')+'/index.html?rev=007');await p.fill('#h52Name','Engineer');await click('#h52NameForm button[type=submit]');
a.equal(await p.inputValue('#h52Mode'),'free');a.equal(await p.inputValue('#h52Free'),'auto');
await p.fill('#h52Question',q);await click('#h52Send');await p.waitForSelector('#p59_model canvas');await p.waitForTimeout(450);
await snapshot('main');await fits('assembly');a.match(await p.locator('.r61-metrics').innerText(),/769.911/);
a(!/F-003|FloorA3|Crossref read|no known roof/i.test(await p.locator('#home52').innerText()));
const act=async value=>p.locator('#p59_model button').filter({hasText:value}).first().click();
for(let label of ['Cutaway','Explode','Roof framing','Liquid level','Animate'])await act(label);
await p.waitForTimeout(320);await snapshot('liquid');await act('Pause');
await download('#r61-macro','Tank-R007.FCMacro');await download('#r61-view','assembly.html');await download('#p59_zip','Tank_Engineering_REV_007.zip');await download('#p59_report','Tank_Engineering_REV_007.html');
await tab(1);await snapshot('draw');await fits('drawing');
for(let i=0;i<9;i++){await p.selectOption('#r61-sheet',String(i));let id=['GA-101','SH-201','BT-301','RF-401','NZ-501','WD-601','SP-701','SC-801','AC-901'][i];a.match(await p.innerText('#r61-paper'),new RegExp(id));await download('#r61-dxf',id+'.dxf')}
await click('#r61-plus');a(await p.evaluate(()=>document.getElementById('r61-paper').scrollWidth>document.getElementById('r61-paper').clientWidth));await click('#r61-fit');
for(let i=2;i<=6;i++){await tab(i);await fits('tab'+i);if(i===2){await snapshot('materials');await download('[data-r61-csv="Material takeoff"]','material-takeoff.csv')}}
await p.selectOption('#r61-mode','recorded');await tab(0);a.match(await p.innerText('.r61-grid aside'),/unknown/i);
await tab(5);await p.fill('#r61_level','13');await click('#r61-edit button[type=submit]');a.match(await p.innerText('#r61-error'),/exceeds/);
for(let [name,value] of Object.entries({level:8,liquidDensity:850,density:7850,count:5,plates:12,thickness:'10,9,8,7,6',ca:1,eff:.9,stress:150,basis:'Test only',annular:1.1,floorWidth:2,floorLength:6,operatingTemp:60,designTemp:50,flowIn:500,flowOut:275,tag:'TEST-61'}))await p.fill('#r61_'+name,String(value));
await p.fill('[name=nozzles]','N1,2.4,35,350,10,Inlet');await click('#r61-edit button[type=submit]');
a.match(await p.innerText('.r61-alert'),/overlaps seam/i);await tab(3);a.match(await p.locator('[data-r61-panel="3"]').innerText(),/2513.274/);
await p.fill('#h52Question','What is my tank capacity?');await click('#h52Send');a.match(await p.innerText('.r61-follow'),/3.?769/);a.equal(await p.locator('#p59_project').count(),1);
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
await p.waitForFunction(()=>document.getElementById('storageState').textContent==='Saved on device');
await context.setOffline(true);await p.reload();await click('#h52Saved');await p.locator('[data-h52-history]').first().click();await tab(5);a.equal(await p.inputValue('#r61_tag'),'TEST-61');a.equal(await p.inputValue('#r61_level'),'8');await tab(0);await p.waitForSelector('#p59_model canvas');
await click('#h52Saved');await p.locator('[data-h52-delete]').first().click();a.equal(await p.locator('[data-h52-history]').count(),0);
a.deepEqual(errors,[]);a.equal(dialogs.length,1);console.log('PASS',width,'assembly, CAD, report, ZIP, nine DXFs, schedules, validation, project answers, offline saved work and deletion');
await context.close()
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
