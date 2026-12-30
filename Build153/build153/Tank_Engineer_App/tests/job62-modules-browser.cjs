// Run with a local Playwright Chromium install or CHROME_BIN=/path/to/chrome.
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({viewport:{width:1150,height:930}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.setContent('<main></main>');
    await page.context().setOffline(true);
    for(const name of ['engineering','advanced-core','pro-core','ultimate-core','ai38-core','free51-core',
      'sheets61','cad61','model61','project59-core','rev61-core','pro-ui','ultimate-ui','ai38-ui','free51-ui']){
      await page.addScriptTag({path:path.resolve(__dirname,'../js/'+name+'.js')});
    }
    await page.evaluate(()=>{
      const s=window.db={tanks:[],inspections:[],findings:[],ut:[],nozzles:[],shellLayouts:[],shellCourses:[],sites:[],
        free51:{records:[]},ai38:{notes:[]},advanced27:{imports:[]},ultimate50:{people:[]}};
      const jobs={};
      for(const [i,k] of ['A','B'].entries()){
        const d=20-i*6,h=12-i*4,code='Job'+k;
        jobs[k]=Rev61.build({...TankProject59.parse('Design a '+d+' m diameter, '+h+' m high diesel tank.'),tag:code,
          count:4,plates:12,thickness:'8',material:'Grade-'+k,level:5-i,liquidDensity:834+i,code:'Basis-'+k,
          roofType:'Cone roof',rise:1.1+i,clause:'Section-'+k});
        s.tanks.push({id:k,tankNumber:code,homeSessionId:'s'+k,diameterM:d,shellHeightM:h,maxLiquidLevelM:5-i});
        s.inspections.push({id:'i'+k,tankId:k});
        s.findings.push({id:'f'+k,inspectionId:'i'+k,description:'Finding-'+k});
        s.ut.push({id:'u'+k,tankId:k,inspectionId:'i'+k,location:'Measurement-'+k,current:9.345+i,requiredMinimum:4.567});
        s.free51.records.push({id:'read'+k,tankId:k,source:'crossref',retrievedAt:'Date-'+k,rows:[{title:'Reference-'+k}],notes:[]});
        s.ai38.notes.push({id:'note'+k,tankId:k,title:'Private-'+k,category:'Authorised',reference:'Ref-'+k,body:'Private report '+k});
        s.ultimate50.people.push({id:'owner'+k,tankId:k,name:'Person-'+k});
      }
      s.ut.push({id:'bad-link',tankId:'B',inspectionId:'iA',location:'Foreign-linked record'});
      s.inspections.push({id:'prior',tankId:'A'});s.ut.push({id:'prior-ut',inspectionId:'prior',location:'Prior reading'});
      let owner='A',seq=0;
      window.messages=[];window.files=[];window.choose=k=>{owner=k};
      const ctx={tank:()=>s.tanks.find(t=>t.id===owner),state:()=>s,bundle:()=>jobs[owner],
        inspection:()=>s.inspections.find(i=>i.tankId===owner),uid:()=>String(++seq),esc:TankProCore.esc,save(){},render(){},
        notice:(s,kind)=>messages.push({s,kind}),go(){},download:(text,name,type)=>files.push({name,text,type})};
      const modules=[TankPro(ctx),TankUltimate(ctx),TankAI38(ctx),TankFree51(ctx)];
      window.show=(name,job)=>{
        if(job)owner=job;
        const module=modules.find(m=>m.tabs.includes(name));
        document.querySelector('main').innerHTML=module.views[name]();module.bind(name);
      };
      window.manual=()=>{delete ctx.bundle;delete s.tanks[0].homeSessionId;owner='A'};
    });
    const show=(name,job='A')=>page.evaluate(([name,job])=>show(name,job),[name,job]);
    const text=()=>page.locator('main').innerText();
    const value=selector=>page.locator(selector).inputValue();
    const click=id=>page.locator('#'+id).click({timeout:3000});
    const file=()=>page.evaluate(()=>files.at(-1));
    await show('3D Assembly Studio');
    assert.equal(await page.locator('#job62Assembly canvas').count(),1);
    await click('job62Viewer');assert.match((await file()).text,/JobA/);
    await show('Drawing Pack Studio');assert.equal(await page.locator('#job62Sheet option').count(),9);
    await page.selectOption('#job62Sheet',{index:2});await click('job62DXF');assert.match((await file()).name,/JobA_BT-301/);
    await click('job62Print');assert.equal(((await file()).text.match(/<svg/g)||[]).length,9);
    await show('Plate Nesting');assert.doesNotMatch(await value('#nsCSV'),/P-01/);await click('job62Blanks');
    assert.match(await value('#nsCSV'),/C01-P01/);assert.equal(await value('#nsW'),'');
    await show('Digital Twin Inspector');assert.match(await text(),/Prior reading/);assert.match(await text(),/9\.345/);assert.doesNotMatch(await text(),/Foreign-linked record|Measurement-B/);
    await click('job62Evidence');assert.match((await file()).text,/Finding-A/);assert.doesNotMatch((await file()).text,/Finding-B|Measurement-B|Foreign-linked record/);
    await show('Report & Handover Centre');await click('job62Report');const report=await file();
    assert.match(report.text,/Finding-A/);assert.match(report.text,/GA-101/);assert.match(report.text,/Prior reading/);assert.match(report.text,/4\.567/);
    assert.doesNotMatch(report.text,/Finding-B|Measurement-B|Foreign-linked record/);
    await show('Report & Handover Centre','B');await click('rpJSON');assert.doesNotMatch((await file()).text,/Finding-A|Measurement-A|Prior reading|Foreign-linked record/);
    await show('Calculation Verification Centre','B');assert.equal(await value('#cvD'),'14');assert.equal(await value('#cvRho'),'835');
    await show('Professional CAD Exchange','B');assert.equal(await value('#cxRoof'),'cone');assert.equal(await value('#cxRise'),'2.1');
    await click('cxJob62Macro');assert.match((await file()).text,/JobB/);assert.doesNotMatch((await file()).text,/JobA/);
    await show('Structural Result Viewer');assert.equal((await value('#feCSV')).trim().split('\n').length,1);
    await show('Reality Capture Studio','B');assert.equal(await value('#rcRadius'),'7');assert.equal(await value('#rcCX'),'');
    await show('3D Tank Farm Designer','B');await page.fill('#fmJobX','55');await page.fill('#fmJobY','9');await click('fmJobAdd');
    assert.match(await value('#fmCSV'),/JobB,Tank,55,9,14,14,8/);
    await show('Enterprise Review Centre');assert.match(await text(),/Person-A/);assert.doesNotMatch(await text(),/Person-B/);
    await show('Drawing Intelligence');await click('diJob62');assert.match(await value('#diRows'),/Diameter,20000,,/);assert.equal(await value('#diAsBuilt'),'');
    await show('Private Knowledge Centre','B');assert.match(await text(),/Private-B/);assert.doesNotMatch(await text(),/Private-A/);
    await show('AI Workbench');await click('wbJobReview');assert.match(await text(),/JobA/);assert.equal(await value('#wbQuestion'),'');
    await show('AI Workbench','B');assert.doesNotMatch(await text(),/JobA/);
    await show('Free Engineering Research');assert.equal(await page.locator('#f51Saved option').count(),2);
    await page.selectOption('#f51Saved','readA');await click('f51Load');assert.match(await text(),/Reference-A/);
    await show('Free Engineering Research','B');assert.doesNotMatch(await text(),/Reference-A|Date-A/);
    assert.equal(await page.locator('#f51Output').innerText(),'');
    // A callback originating in A must not deposit results in B after switching.
    await show('Free Engineering Research');
    await page.evaluate(async()=>{
      TankFree51Core.browserRead=()=>new Promise(resolve=>{window.finishLate=resolve});
      TankFree51Core.parse=()=>({source:'crossref',retrievedAt:'2020-01-01',rows:[{title:'Late job A data'}],notes:[]});
      document.getElementById('f51Consent').checked=true;
      window.lateRead=document.getElementById('f51Read').onclick();
      show('Free Engineering Research','B');
      finishLate('{}');await lateRead;
    });
    assert.doesNotMatch(await text(),/Late job A data/);assert.equal(await page.locator('#f51Save').isDisabled(),true);
    await show('Report & Handover Centre');
    await page.evaluate(()=>{window.late=document.getElementById('rpJSON');show('Report & Handover Centre','B')});
    const before=await page.evaluate(()=>files.length);
    await page.evaluate(()=>late.click());
    assert.equal(await page.evaluate(()=>files.length),before);
    await page.evaluate(()=>manual());await show('Plate Nesting');assert.match(await value('#nsCSV'),/P-01/);
    const messages=await page.evaluate(()=>messages.filter(r=>r.kind==='danger'));assert.deepEqual(messages,[]);assert.deepEqual(errors,[]);
    console.log('Build 62 linked modules and cross-job isolation passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
