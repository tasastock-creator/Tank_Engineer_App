const fs=require('fs');
const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
for(const width of [1420,390]){
 const p=await br.newPage({viewport:{width,height:870}}),errors=[];p.setDefaultTimeout(8500);
 p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});p.on('dialog',q=>{console.log(q.message());q.dismiss()});
 try{
 await p.goto('http://127.0.0.1:8786/index.html?rev=051');await p.fill('#h52Name','Engineer');await p.click('#h52NameForm button[type=submit]');
 await p.fill('#h52Question','Design TK-0002, a 20 m diameter, 12 m high diesel storage tank.');await p.click('#h52Send');
 await p.waitForSelector('#p59_model canvas');await p.click('#calc74');
 const action=k=>p.click('[data-act="'+k+'"]'),sel=k=>'[data-field="'+k+'"]';
 await action('tab1');
 if(width>500){
 await p.check('#rights74');await p.setInputFiles('#pdf74',['upload/api.650.2007.pdf','upload/api-std-650-standard.pdf']);await p.waitForSelector('[data-act="forget/10"]');a.equal(await p.locator('[data-act^="forget/"]').count(),2)
 }
 await action('tab2');a.match(await p.innerText('#centre74 main'),/Pending/);
 await action('tab0');await p.selectOption(sel('edition'),'11');await p.selectOption(sel('scope'),'standard');
 for(const [k,v] of Object.entries({nom:20,test:12,st:170,press:0,vac:0,source:'Synthetic fixture',gauges:'6,8,10,12,16','@level':12,'@count':6,'@plates':8,'@thickness':10,'@material':'TEST','@density':7850,'@liquidDensity':840,'@stress':140,'@basis':'Synthetic', '@eff':1,'@ca':2,'@designTemp':25}))await p.fill(sel(k),String(v));
 await p.locator('#centre74 summary').filter({hasText:'Stock and finite'}).click();
 for(const [k,v] of Object.entries({stockL:16000,stockW:2400,edge:10,trim:5,kerf:4,E:200000,nu:.3}))await p.fill(sel(k),String(v));
 await p.locator('#centre74 summary').filter({hasText:'Floating roof'}).click();
 await p.selectOption(sel('deck'),'external');
 for(const [k,v] of Object.entries({rim:100,depth:.8,deckKg:40000,'@level':11.1}))await p.fill(sel(k),String(v));
 await action('tab6');await p.waitForSelector('#centre74 canvas');await p.waitForTimeout(300);
 await action('tab0');
 await p.locator('#centre74 summary').filter({hasText:'3D solver'}).click();
 await p.selectOption(sel('mesh'),'coarse');
 for(const [k,v] of Object.entries({k:45,cp:480,alpha:12,ref:20,inside:60,outside:20,hi:200,ho:12,time:3600,solar:200,azimuth:0,wind:0,'@level':12,'@floorWidth':1.8,'@floorLength':5}))await p.fill(sel(k),String(v));
 await p.locator('#centre74 summary').filter({hasText:'Floor and roof'}).click();await p.fill(sel('@annular'),'0');await p.fill(sel('@bottom'),'8');
 await p.locator('#centre74 summary').filter({hasText:'Fabrication'}).click();
 for(const [k,v] of Object.entries({floorTrim:2,sheetL:12000,sheetW:2500}))await p.fill(sel(k),String(v));
 await action('tab8');a.match(await p.innerText('#centre74 main'),/Integrity/);
 await action('tab9');await p.waitForSelector('#svg110');
 await action('tab10');
 const [audit]=await Promise.all([p.waitForEvent('download'),p.click('#audit110')]);a.match(audit.suggestedFilename(),/zip$/);
 await action('tab11');const [req]=await Promise.all([p.waitForEvent('download'),p.click('#req110')]);
 const temp=fs.mkdtempSync(require('os').tmpdir()+'/site110-'),rq=temp+'/job.json';
 await req.saveAs(rq);
 require('child_process').execFileSync('python3',[require('path').resolve(__dirname,'../../../desktop110/common/study110.py'),rq]);
 const f=temp+'/'+fs.readdirSync(temp).find(k=>k.startsWith('TankStudy-'))+'/results110.json';
 await p.setInputFiles('#file110',f);await p.waitForSelector('#shape110 canvas');await p.selectOption('#metric110','3');await p.waitForTimeout(420);
 a.match(await p.innerText('#legend110'),/Outer wall/);
 await action('tab0');await p.fill(sel('@level'),'11.1');

 await action('tab2');await p.waitForSelector('[data-act="apply"]');
 await action('tab3');await p.waitForSelector('[data-act="csv"]');const [dl]=await Promise.all([p.waitForEvent('download'),action('csv')]);a.match(dl.suggestedFilename(),/csv$/);
 await action('tab7');a.match(await p.innerText('#centre74 main'),/UT comparison/);await action('tab4');await p.waitForSelector('#centre74 canvas');await p.waitForTimeout(400);await p.waitForSelector('#centre74 svg');await action('tab2');await action('apply');await action('commit');await p.waitForSelector('#centre74',{state:'detached'});
 await p.click('#calc74');a.equal(await p.inputValue(sel('source')),'Synthetic fixture');await action('close');a.deepEqual(errors,[]);console.log('Passed',width)
 }catch(err){console.log((await p.innerText('body')).slice(-1100));throw err}
}
}finally{await br.close()}
})();
