// Run the linked modules against two actual Job62 assets and a separate legacy tank.
const assert=require('node:assert/strict'), http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base=path.resolve(__dirname,'..');
const scripts=['engineering','studio','advanced-core','advanced-ui','freecad53-core','freecad53-ui','project59-core','sheets61','rev61-core','model61','cad61','job62'];
const head=fs.readFileSync(path.join(base,'index.html'),'utf8').split('</head>')[0].replace(/<script[^>]*>[\s\S]*?<\/script>/gi,'');
const html=head+'</head><body><div id="content"></div>'+scripts.map(x=>'<script src="js/'+x+'.js"></script>').join('')+'</body></html>';
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),file=path.join(base,u.pathname);
 if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end(html)}
 if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');
 res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  for(const width of [1350,390]){
   const page=await browser.newPage({viewport:{width,height:820}}),errors=[];
   page.setDefaultTimeout(6500);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept('A'));
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await page.evaluate(()=>{
    const s={tanks:[],inspections:[],clients:[],sites:[],active:{},home52:{sessions:[]}};
    let i=0;const uid=k=>k+(++i);
    const designs=[{tag:'TA-20',diameter:20,height:12,product:'Diesel',roofType:'Unknown'},
     {tag:'TB-14',diameter:14,height:8,product:'Water',roofType:'Cone roof',rise:1.2,level:6,liquidDensity:998,density:7800,
      thickness:'12,10,8,6',bottom:8,roof:6,material:'TEST MATERIAL',count:4,plates:8,floorWidth:2,floorLength:6,annular:.5,
      nozzles:'F17,1,60,200,8,Fill\nMH9,2,145,600,9,Manway',stress:150,eff:.85,ca:1.2,basis:'Design memo D-02',
      code:'API 650 Test edition',site:'Site loading register',clause:'Owner reference',designTemp:40,wps:'WPS-F',heat:'Soak study'}];
    const rows=designs.map((project,j)=>({id:'job'+j,events:[],project}));
    for(const r of rows){s.home52.sessions.push(r);Job62.attach(s,r,uid)}
    s.tanks.push({id:'old',tankNumber:'Existing',diameterM:6,shellHeightM:4,siteId:s.sites[0].id,roofType:'Open'});
    const tank=()=>s.tanks.find(t=>t.id===s.active.tankId),bundle=()=>Job62.bundle(s);
    const ctx={tank,bundle,state:()=>s,uid,inspection:()=>s.inspections.find(i=>i.id===s.active.inspectionId),settlement:()=>null,
      esc:v=>TankProject59.esc(v),notice:t=>window.statusMessage=t,download:(body,name,mime)=>window.file={body,name,mime},
      save(){},go:n=>show(n),render:()=>show(window.currentTab)};
    const studio=TankStudio(ctx),apps=[studio,TankAdvanced(ctx),TankFreeCAD(ctx)];
    function show(tab){
     studio.clear();window.currentTab=tab;
     const app=apps.find(a=>a.tabs.includes(tab));
     document.querySelector('#content').innerHTML=app.views[tab]();app.bind(tab);
    }
    window.testJob={show,bundle,state:s,select:index=>Job62.select(s,rows[index]?.tankId||'old'),
      edit:values=>Job62.edit(s,values,'Test edit',uid)};
   });
   const show=(tab,index)=>page.evaluate(([tab,index])=>{if(index!=null)testJob.select(index);testJob.show(tab)},[tab,index]);
   const click=id=>page.locator('#'+id).click(),val=id=>page.inputValue('#'+id);
   const body=()=>page.locator('#content').innerText();
   await show('3D Workspace',0);
   await page.waitForSelector('#jobAssembly62 canvas');await click('jobMacro62');
   assert(await page.evaluate(()=>file.body===Cad61.macro(testJob.bundle().spec)&&file.name.includes('TA-20')));
   await click('exportObj');assert(await page.evaluate(()=>file.body===Model61.obj(testJob.bundle().spec)));
   await show('Technical Drawings');
   const choices=await page.locator('#jobSheet62 option').evaluateAll(options=>options.map(o=>o.value));
   assert.deepEqual(choices,['GA-101','SH-201','BT-301','RF-401','NZ-501','WD-601','SP-701','SC-801','AC-901']);
   for(const id of choices){
    await page.selectOption('#jobSheet62',id);
    await click('dxExport');
    assert(await page.evaluate(id=>file.body===testJob.bundle().sheets.find(x=>x.id===id).dxf&&file.name.includes(id),id));
    await click('svgExport');
    assert(await page.evaluate(id=>file.body===testJob.bundle().sheets.find(x=>x.id===id).svg&&document.querySelector('#drawSheet svg')!=null,id));
   }
   await click('drawSave');await show('Drawing Revisions');assert.match(await body(),/AC-901/);
   await show('Drawing Revisions',1);assert.doesNotMatch(await body(),/AC-901/);
   await show('Nozzle / Manway Details',0);
   assert.equal(await val('oTag'),'');assert.equal(await page.locator('#opening62').count(),0);
   assert.match(await body(),/Illustrative/);
   await show('Fabrication & Weld Maps');assert.equal(await val('fCounts'),'');
   await show('Material Takeoff');assert.equal(await val('matD'),'');assert.match(await body(),/Pending/);
   await show('FreeCAD Engineering Centre');for(const id of ['count','roof','rise','nozzles','plates','density'])assert.equal(await val('fc_'+id),'');
   await click('fc_job_macro');assert(await page.evaluate(()=>file.body===Cad61.macro(testJob.bundle().spec)));
   await show('FreeCAD Engineering Centre',1);
   assert.equal(await val('fc_diameter'),'14');assert.equal(await val('fc_count'),'4');assert.equal(await val('fc_nozzles'),'F17,1,60,200,8\nMH9,2,145,600,9');
   await click('fc_job_macro');assert(await page.evaluate(()=>file.body===Cad61.macro(testJob.bundle().spec)&&file.name.includes('TB-14')));
   await page.check('#fc_confirm');await click('fc_build');assert.equal(await page.isDisabled('#fc_macro'),false);
   await show('Engineering Studio');
   assert.equal(await val('esS'),'150');assert.equal(await val('esE'),'0.85');assert.equal(await val('esSG'),'0.998');
   await click('esRun');assert.equal(await page.locator('#esResults tbody tr').count(),4);
   await show('Material Takeoff');assert.equal(await val('matD'),'7800');assert.equal(await val('matBottom'),'8');
   await page.click('[data-job-table="Material takeoff"]');
   assert(await page.evaluate(()=>file.body===Rev61.csv(testJob.bundle().tables['Material takeoff'])));
   await show('Capacity / Dip Tables');assert.equal(await val('dipLevel'),'6');assert.match(await body(),/923\.628/);
   await show('Code & Design Basis');assert.equal(await val('bEdition'),'Test edition');assert.equal(await val('bClause'),'Owner reference');
   await show('Structural Load Cases');assert.equal(await val('lRho'),'998');assert.equal(await val('lRef'),'Site loading register');
   await show('Fabrication & Weld Maps');assert.equal(await val('fCounts'),'8,8,8,8');assert.match(await body(),/WPS-F/);
   await page.selectOption('#jobSheet62','WD-601');await click('dxExport');
   assert(await page.evaluate(()=>file.body===testJob.bundle().sheets.find(s=>s.id==='WD-601').dxf));
   await show('Nozzle / Manway Details');
   assert.equal(await val('oTag'),'F17');assert.equal(await val('oWall'),'8');assert.equal(await val('oProj'),'');
   await page.selectOption('#opening62','1');assert.equal(await val('oTag'),'MH9');assert.equal(await val('oOD'),'600');
   await show('Technical Drawings');await page.evaluate(()=>{window.file=null;testJob.edit({diameter:15})});
   await click('svgExport');assert(await page.evaluate(()=>!file&&statusMessage.includes('changed')));
   await show('3D Workspace');assert.match(await body(),/15 m/);
   await show('Technical Drawings',2);assert.equal(await page.locator('#jobSheet62').count(),0);
   assert.equal(await page.locator('[data-draw-kind]').count(),4);
   await show('3D Workspace');assert(await page.isVisible('#showNozzles'));
   await show('Material Takeoff');assert.equal(await val('matD'),'7850');
   await show('FreeCAD Engineering Centre');assert.equal(await page.locator('#fc_job_macro').count(),0);
   assert.deepEqual(errors,[]);console.log(width,'linked design modules, nine sheets, trial inputs, job edit and unlinked fallback PASS');await page.close();
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
