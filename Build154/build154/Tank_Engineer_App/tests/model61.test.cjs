/* node --test tests/model61.test.cjs */
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const model=require('../js/model61.js');
const design={
  D:20,H:12,count:5,plates:12,roof:'cone',rise:1.6,annular:.85,floorWidth:2.4,floorLength:6,
  access:true,illustrative:true,nozzles:[{tag:'N1',angle:145,z:1.35,od:350},
    {tag:'N2',angle:205,z:2.4,od:250},{tag:'MH1',angle:175,z:1,od:800}]
};
const recorded={D:20,H:12,count:0,plates:0,roof:'unknown',annular:0,floorWidth:0,floorLength:0,access:false,nozzles:[]};
function parse(spec){
  const text=model.obj(spec);
  assert.doesNotMatch(text,/NaN|Infinity/);
  const groups=[],vertices=[],faces=[];
  let g;
  for(const line of text.split('\n')){
    if(line.startsWith('o ')){g={name:line.slice(2),points:[]};groups.push(g)}
    if(line.startsWith('v ')){
      const xyz=line.slice(2).split(' ').map(Number);
      assert.ok(xyz.length===3&&xyz.every(Number.isFinite));
      vertices.push(xyz);g.points.push(xyz);
    }
    if(line.startsWith('f ')){
      const abc=line.slice(2).split(' ').map(Number);
      assert.ok(abc.length===3&&abc.every(t=>Number.isSafeInteger(t)&&t>0&&t<=vertices.length));
      faces.push(abc);
    }
  }
  return {text,groups,vertices,faces};
}
test('20 × 12 assembly has 60 indexed plates, 16 roof and annular sectors, staggered shell seams and three tagged connections',()=>{
  const {groups,faces,text}=parse(design);
  assert.equal(groups.filter(g=>g.name.includes('Shell_plate')).length,60);
  assert.equal(groups.filter(g=>g.name.includes('Annular_plate')).length,16);
  assert.equal(groups.filter(g=>g.name.includes('Roof_plate_sector')).length,16);
  assert.equal(groups.filter(g=>g.name.includes('Radial_framing')).length,16);
  for(const tag of ['N1','N2','MH1'])assert.ok(text.includes('_'+tag+'_'));
  const plate=(i)=>groups.find(g=>g.name.includes(i)).points[0];
  assert.deepEqual(plate('C01-P01').slice(0,2),[0,10]);
  assert.ok(Math.abs(plate('C02-P01')[0]-10*Math.sin(Math.PI/12))<1e-6);
  assert.ok(faces.length>10000);
  for(const group of groups.filter(g=>g.name.includes('access_stair'))){
    assert.ok(group.points.every(p=>p[2]>=0));
  }
});
test('Unspecified recorded inputs keep a plain full-height shell and undivided floor',()=>{
  const {text,groups}=parse(recorded);
  assert.doesNotMatch(text,/Shell_plate|Roof_plate|Annular_plate|guardrail|access_stair|Manway|Radial_framing|Nozzle/);
  const points=groups.find(g=>g.name.includes('Shell_envelope')).points;
  assert.equal(Math.max(...points.map(p=>p[2])),12);
  assert.equal(Math.min(...points.map(p=>p[2])),0);
  assert.equal(Math.max(...points.map(p=>p[0])),10);
  assert.equal(Math.min(...points.map(p=>p[0])),-10);
});
test('OBJ preserves ENU alignment, suppresses user directives and keeps notes out of exchange',()=>{
  const {text,groups}=parse({...recorded,nozzles:[{tag:'W\nmtllib private.mtl',angle:270,z:2,od:400}],notes:'PRIVATE PROJECT MEMO'});
  assert.doesNotMatch(text,/^mtllib|PRIVATE PROJECT MEMO/m);
  const points=groups.find(g=>g.name.includes('Nozzle')).points;
  assert.ok(Math.min(...points.map(p=>p[0]))< -10.44);
  assert.ok(points.every(p=>Math.abs(p[1])<1));
});
test('Shaded render, cutaway, framing, exploded and liquid views rasterize distinct project geometry and support picking',()=>{
  // Exercise the software depth buffer without requiring a native graphics module.
  const W=320,H=240;
  let current;
  const c=new Proxy({
    createLinearGradient(){return {addColorStop(){}}},
    createRadialGradient(){return {addColorStop(){}}},
    getImageData(){return {data:new Uint8ClampedArray(W*H*4)}},
    putImageData(im){current=im.data}
  },{get:(o,key)=>key in o?o[key]:()=>{}});
  const canvas={width:W,height:H,getContext(){return c}};
  const out=[];
  for(const options of [{},{cutaway:true},{exploded:true},{framing:true},{cutaway:true,liquid:true,level:4}]){
    const result=model.render(canvas,design,options);
    assert.ok(current.some(v=>v>0));out.push(current);
    if(out.length===1){
      assert.match(result.pick(160,120).label,/Shell plate/);
      assert.equal(result.pick(1,1),null);
    }
  }
  for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++)assert.ok(out[i].some((v,k)=>v!==out[j][k]));
});
test('Recorded roof and nozzle geometry suppresses unselected secondary steel and accessories',()=>{
  const {text}=parse({...recorded,illustrative:false,roof:'cone',rise:1.6,nozzles:[design.nozzles[0]]});
  assert.match(text,/Roof_envelope/);
  assert.match(text,/N1_NoZZle/i);
  assert.doesNotMatch(text,/Roof_plate|Eaves|Radial_framing|guardrail|Vent/);
});
test('Standalone HTML escapes data, bundles a viewer and excludes secrets and notes',()=>{
  const tag='</script><script>window.spurious=true</script>';
  const html=model.viewer({...design,flowIn:500,flowOut:275,tempRef:'Sheet A',tag,notes:'EXCLUDE_NOTES',secret:'EXCLUDE_KEY'});
  assert.equal(html.match(/<\/script>/g).length,1);
  assert.doesNotMatch(html,/EXCLUDE_KEY|EXCLUDE_NOTES|<script src=|<\/script><script>/);
  assert.ok(html.includes('connect-src \'none\''));
  const match=html.match(/;const data=(\{.+?\});document\.querySelector\("h1"\)/);
  const snapshot=JSON.parse(match[1]);
  assert.equal(snapshot.tag,tag);
  assert.equal(snapshot.flowIn,500);
  assert.equal(snapshot.tempRef,'Sheet A');
});
