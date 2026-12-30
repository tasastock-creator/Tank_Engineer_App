// Revision 007 · run the actual linked modules, then verify the exported macro in FreeCAD when available.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{spawnSync}=require('node:child_process');
const source=path.join(__dirname,'..','js');
const py=process.env.FREECAD_PYTHON||'/usr/bin/python3';
const pre="import sys,math\nsys.path.insert(0,'/usr/lib/freecad-python3/lib')\nimport FreeCAD, Part\n";
const installed=spawnSync(py,['-c',pre]).status===0;
function cadCheck(script,checks){
 if(!installed)return;
 const r=spawnSync(py,['-'],{input:pre+script+'\nassert all(p.Shape.isValid() for p in parts)\n'+checks,encoding:'utf8',timeout:45000});
 assert.equal(r.status,0,r.stderr+r.stdout);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  await page.setContent('<main id="content"></main>');
  for(const s of ['engineering','studio','advanced-core','advanced-ui','pro-core','pro-ui','freecad53-core','freecad53-ui','project59-core','sheets61','rev61-core','cad61','job62'])
    await page.addScriptTag({path:path.join(source,s+'.js')});
  await page.evaluate(()=>{
    const s={findings:[],ut:[],clients:[],sites:[],tanks:[],inspections:[],active:{},home52:{sessions:[]}};
    let i=0;const uid=k=>k+(++i);
    const r={id:'job63',events:[],project:{tag:'JOB-014',diameter:14,height:8,product:'Water',
     roofType:'Flat roof',roof:5,count:4,plates:8,thickness:'12,10,8,6',density:7800,bottom:8,annular:.5,
     pipeMaterial:'Pipe grade BX',pipeDensity:7700,weldMethod:'GTAW',filterSpec:'Project strainer F1',filterCount:0,
     nozzles:'P01,1,65,200,8,Transfer',material:'Grade A',illustrative:false}};
    s.home52.sessions.push(r);Job62.attach(s,r,uid);
    const ctx={tank:()=>Job62.asset(s,r),state:()=>s,inspection:()=>s.inspections[0],bundle:()=>Job62.bundle(s),
      download:(body,name)=>window.file={body,name},esc:TankProject59.esc,notice:message=>window.notice=message,uid};
    const studio=TankStudio(ctx),apps=[studio,TankAdvanced(ctx),TankPro(ctx),TankFreeCAD(ctx)];
    window.show=tab=>{
     studio.clear();window.file=null;
     const app=apps.find(x=>x.tabs.includes(tab));
     document.querySelector('#content').innerHTML=app.views[tab]();app.bind(tab);
    };
    window.update=changes=>Job62.edit(s,changes,'QA edit',uid);
    window.bundle=ctx.bundle;
  });
  const show=tab=>page.evaluate(t=>show(t),tab),body=()=>page.locator('#content').innerText();
  const file=async selector=>{await page.click(selector);return page.evaluate(()=>{if(!window.file)throw Error(window.notice||'No file generated');return window.file.body})};
  const macro=async()=>file('#fc_job_macro');
  await show('FreeCAD Engineering Centre');
  const first=await macro();
  cadCheck(first,`
assert not doc.Annular.Shape.Solids
assert doc.FloorField.Shape.Solids and doc.RoofSkin.Shape.Solids
assert doc.Assembly.FilterCount=='0'
assert doc.Assembly.PipeMaterialReference=='Pipe grade BX'
assert doc.Assembly.WeldMethodReference=='GTAW'
assert doc.Connection01.ServiceReference=='Transfer'
assert math.isclose(doc.RoofSkin.Shape.Volume,math.pi*7000**2*5,rel_tol=1e-8)
`);
  await page.evaluate(()=>update({annularThickness:12,thickness:'15,12,10,8',roofType:'Cone roof',rise:1.5,roof:7,filterCount:2,
     nozzles:'P02,1.5,90,250,12,Outlet'}));
  await page.click('#fc_job_macro');
  assert.match(await page.locator('#fc_job_status').innerText(),/changed/);
  await show('FreeCAD Engineering Centre');
  const second=await macro();assert.notEqual(first,second);
  const payload=JSON.parse(JSON.parse(second.match(/^SPEC = json.loads\((.*)\)$/m)[1]));
  assert.equal(payload.annularThickness,12);assert.equal(payload.filterCount,2);assert.equal(payload.roofMm,7);
  assert.equal(payload.nozzles[0].tag,'P02');assert.equal(payload.thickness,'15,12,10,8');
  cadCheck(second,`
assert math.isclose(doc.Annular.Shape.Volume,math.pi*(7000**2-6500**2)*12,rel_tol=1e-8)
assert math.isclose(doc.FloorField.Shape.Volume,math.pi*6500**2*8,rel_tol=1e-8)
assert math.isclose(doc.RoofSkin.Shape.Volume,math.pi*7000*math.hypot(7000,1500)*7,rel_tol=1e-8)
assert math.isclose(doc.Course01.Shape.Volume,math.pi*(7000**2-6985**2)*2000,rel_tol=1e-8)
assert math.isclose(doc.Neck01.Shape.Volume,math.pi*(125**2-113**2)*450,rel_tol=1e-8)
assert doc.Assembly.FilterCount=='2'
assert doc.Connection01.ServiceReference=='Outlet'
`);
  assert.equal(await page.inputValue('#fc_nozzles'),'P02,1.5,90,250,12');
  assert.equal(await page.inputValue('#fc_rise'),'1.5');
  const job=JSON.parse(await file('#fc_job_json'));assert(job.materialSummary.complete);
  assert(job.pipingAndWelding.some(r=>r[0]==='P02'));
  await show('Material Takeoff');
  assert.equal(await page.inputValue('#matAnnular'),'12');
  assert.match(await body(),/Pipe grade BX/);assert.match(await body(),/Project strainer F1/);
  const savedSummary=await file('[data-job-table="Material summary"]');
  assert.equal(savedSummary,await page.evaluate(()=>Rev61.csv(bundle().tables['Material summary'])));
  await page.fill('#matAnnular','');await page.click('#matRun');
  assert.match(await page.locator('#matResult').innerText(),/Pending plate groups.*Annular ring/);
  assert.equal(await page.evaluate(()=>bundle().p.annularThickness),12);
  for(const tab of ['Fabrication & Weld Maps','Nozzle / Manway Details','Code & Design Basis']){
   await show(tab);assert.match(await body(),/GTAW/);assert.match(await body(),/Project strainer F1/);
  }
  await show('Fabrication & Cost Control');
  assert.equal(await file('#job63Summary'),savedSummary);
  assert.equal(await file('#job63Pipe'),await page.evaluate(()=>Rev61.csv(bundle().tables['Piping and welding'])));
  await show('Report & Handover Centre');
  const html=await file('#job62Report');
  assert.match(html,/Project strainer F1/);assert.match(html,/Net plate total/);
  assert.deepEqual(errors,[]);
  console.log('Revision 007 job materials, exported CSV, handover, edited nozzle, shell, annulus and roof',installed?'and native FreeCAD geometry PASS':'PASS (FreeCAD unavailable)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
