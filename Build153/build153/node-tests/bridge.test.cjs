'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),
 path=require('node:path'),http=require('node:http'),os=require('node:os');
const bridge=require('../../desktop151/common/freecad/bridge.cjs');
const Cad61=require('../Tank_Engineer_App/js/cad61.js');
const specimen=Cad61.data({D:20,H:12,tag:'TK-0002',thickness:'',count:5,plates:12,access:true,accessType:'tower',siteView:true,
 roof:'cone',rise:1.6,illustrative:true,annular:1.1,floorWidth:2,floorLength:6,level:null,nozzles:[
  {tag:'N1',angle:145,z:1.35,od:350,service:'Inlet study'},
  {tag:'N2',angle:205,z:2.9,od:250,service:'Outlet study'},
  {tag:'MH1',angle:175,z:1,od:800,service:'Access study'}
 ]});
async function withServer(fn) {
 const server=http.createServer(bridge.handle);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 function post(action='probe',body={},headers={},method='POST'){
  const raw=Buffer.from(typeof body==='string'?body:JSON.stringify(body));
  return new Promise((resolve,reject)=>{
   const req=http.request({hostname:'127.0.0.1',port:server.address().port,path:'/__freecad66/'+action,method,
    headers:{'Host':'127.0.0.1:8751','Origin':'http://127.0.0.1:8751','Content-Type':'application/json',
      'Content-Length':raw.length,'X-Tank-Engineer':'66',...headers}},res=>{
    const chunks=[];
    res.on('data',chunk=>chunks.push(chunk));
    res.on('end',()=>{
     const b=Buffer.concat(chunks);
     resolve({status:res.statusCode,headers:res.headers,body:res.headers['content-type']==='application/zip'?b:JSON.parse(b)});
    });
   });
   req.on('error',reject);req.end(raw);
  });
 }
 try{await fn(post)}finally{server.close()}
}
test('Desktop CAD requests require the exact local origin, host, API header and bounded geometry',()=>withServer(async post=>{
 for(const [args,code] of [
  [['probe',{}, {Host:'localhost:8751'}],403],
  [['probe',{}, {Origin:'https://example.com'}],403],
  [['probe',{}, {'X-Tank-Engineer':''}],403],
  [['probe',{}, {'Content-Type':'text/plain'}],415],
  [['probe',{}, {},'GET'],405],
  [['probe?path=file'],404], [['build','x'],400],
  [['build','{"D":20,"H":1e900}'],400],
  [['probe',{}, {'X-Tank-Engineer':['66','66']}],400],
  [['probe',{filename:'foo'}],400], [['open',{cmd:'select me'}],400],
  [['build','x'.repeat(256*1024+1)],413]
 ]){
  const r=await post(...args);
  assert.equal(r.status,code);assert.equal(r.body.ok,false);
  assert.equal(r.headers['cache-control'],'no-store');assert.equal(r.headers['access-control-allow-origin'],undefined);
 }
}));
test('Portable desktop CLI receives only the local worker, locks one job and writes unique local documents',
 {skip:process.platform==='win32'},()=>withServer(async post=>{
 const home=fs.mkdtempSync(path.join(os.tmpdir(),'test tank app '));
 const prev={...process.env};
 const cmd=path.join(home,'FreeCADCmd'),gui=path.join(home,'FreeCAD');
 try{
  process.env.HOME=home;process.env.TEP_FREECAD_CMD=cmd;process.env.TEP_FREECAD_GUI=gui;
  assert.equal((await post()).status,503);
  fs.writeFileSync(gui,'#!/usr/bin/env node\nprocess.exit(0)',{mode:0o700});
  const mock=function(){
   const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
   assert.deepEqual(process.argv.slice(2),[path.join(process.env.TEP_ENGINE,'worker.py')]);
   assert.equal(fs.realpathSync(process.env.TEP_WORK),process.cwd());
   const save=(name,body)=>fs.writeFileSync(name,JSON.stringify(body));
   if(!fs.existsSync('input.json'))save('probe.json',{ok:true,version:'test version'});
   else {
    const job=JSON.parse(fs.readFileSync('input.json'));
    if(job.D===10)save('error.json',{error:'Example error'});
    else {
     save('report.json',{ok:true,version:'test version',parts:2,solids:1});
     for(const ext of ['step','FCStd','zip'])fs.writeFileSync('Tank.'+ext,'test fixture only');
    }
   }
  };
  fs.writeFileSync(cmd,'#!/usr/bin/env node\n('+mock.toString()+')()', {mode:0o700});
  const [x,y]=await Promise.all([post(),post()]);
  assert.deepEqual([x.status,y.status].sort(),[200,409]);
  assert.equal((await post('build',{...specimen,D:10})).status,422);
  const z=await post('build',specimen);
  assert.equal(z.status,200);assert.equal(z.headers['x-freecad-parts'],'2');
  const docs=[];
  for(let i=0;i<2;i++){
   const r=await post('open',{...specimen,tag:'../../TK;1'});
   assert.equal(r.status,200);
   assert.equal(path.dirname(r.body.path),path.join(home,'Documents','Tank Engineer','FreeCAD'));
   assert.ok(fs.existsSync(r.body.path));docs.push(r.body.path);
  }
  assert.notEqual(docs[0],docs[1]);
 }finally{
  for(const key of ['HOME','TEP_FREECAD_CMD','TEP_FREECAD_GUI'])if(prev[key]===undefined)delete process.env[key];else process.env[key]=prev[key];
  fs.rmSync(home,{recursive:true,force:true});
 }
}));
test('Optional native FreeCADCmd probe and 20 m by 12 m assembly export',
 {skip:process.env.TEP_TEST_NATIVE!=='1'},()=>withServer(async post=>{
 const r=await post();assert.equal(r.status,200,r.body.error);
 const z=await post('build',specimen);
 assert.equal(z.status,200,z.body.error);
 assert.equal(z.body.subarray(0,2).toString(),'PK');assert.ok(+z.headers['x-freecad-parts']>10);
 for(const name of ['Tank.FCStd','Tank.step','report.json'])assert.ok(z.body.includes(name));
 console.log('FreeCAD',r.body.version,z.headers['x-freecad-parts'],'parts',z.body.length,'bytes');
}));
