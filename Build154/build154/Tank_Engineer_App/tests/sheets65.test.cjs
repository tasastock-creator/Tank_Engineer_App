const {test}=require('node:test');
const assert=require('node:assert/strict');
globalThis.TankProject59=require('../js/project59-core.js');
require('../js/rev61-core.js');
require('../js/site65.js');
require('../js/sheets61.js');

const design={diameter:20,height:12,product:'Diesel',tag:'TK-002'};
function build(changes={}){
  const {sheets,spec}=Rev61.build({...design,...changes});
  return {ga:sheets[0],site:sheets[6],section:sheets[7],access:sheets[8],spec};
}
const sample=build();
function radii({dxf}){
  return dxf.split('\r\n0\r\nCIRCLE\r\n').slice(1).map(item=>Number(item.match(/\r\n40\r\n([^\r]+)/)[1]));
}
function labels({svg}){
  return Array.from(svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g),m=>m[1]);
}
test('Diesel job draws a coordinated site, through section and tower in the index and exports',()=>{
  const {ga,site,section,access,spec}=sample;
  const layout=Site65({spec,mode:'layout'});
  assert.equal(spec.accessType,'tower');
  for(const [drawing,code] of [[site,'SP-701'],[section,'SC-801'],[access,'AC-901']]){
    assert.equal(drawing.id,code);
    assert.ok(labels(ga).includes(code));
    assert.ok(drawing.dxf.includes('TK-002'));
    assert.ok(drawing.dxf.includes('NOT FOR CONSTRUCTION'));
    assert.ok(drawing.dxf.endsWith('0\r\nEOF\r\n'));
    assert.doesNotMatch(drawing.svg+drawing.dxf,/NaN|undefined|Infinity/);
  }
  const r=radii(site);
  for(const mm of [16000,12400,10650,10000,layout.fireRadius*1000,layout.outerR*1000])assert.ok(r.includes(mm),String(mm));
  const tags=labels(site);
  for(const tag of ['Roof hatch','Service vent','Jointed apron','Stair tower','5735.8','-8191.5'])assert.ok(tags.includes(tag),tag);
  assert.match(section.svg,/Cut axis 28° \/ 208°/);
  assert.match(section.svg,/Diesel/);
  assert.ok(!section.svg.includes('LIQUID  +'));
  const t=labels(access);
  assert.ok(t.includes('Spiral tower')&&t.includes('68'));
  for(const z of [3000,6000,9000,12000])assert.ok(t.includes('+'+z));
  assert.ok(t.includes('176.47'));
});
test('Changing tank dimensions, levels and access route regenerates all three studies',()=>{
  const {site,section,access}=build({diameter:24,height:14,level:9.25,accessType:'wrap',bottom:7,weldMethod:'Process A',wps:'WPS-20'});
  assert.ok(radii(site).includes(18000)&&!radii(site).includes(16000));
  assert.ok(labels(site).includes('Shell stair'));
  assert.ok(!labels(site).includes('Stair tower'));
  assert.match(section.svg,/Ø 24000 × 14000 mm/);
  assert.match(section.svg,/Cut axis 90° \/ 270°/);
  assert.match(section.svg,/LIQUID  \+9250/);
  assert.match(section.svg,/FLOOR 7 mm/);
  assert.match(section.svg,/Process A/);
  assert.match(section.svg,/WPS-20/);
  assert.ok(labels(access).includes('Shell wrap')&&!labels(access).includes('Spiral tower'));
  assert.ok(labels(access).includes('78'));
  assert.match(access.svg,/DEVELOPED ACCESS PATH/);
  assert.match(access.svg,/130°/);
  for(const key of ['site','section','access'])assert.notEqual(sample[key].dxf,{site,section,access}[key].dxf);
});
test('Recorded-only job with no site information suppresses all auxiliary ideas',()=>{
  const {ga,site,section,access}=build({illustrative:false,access:true,accessType:'tower',siteView:true});
  assert.match(site.svg,/Site geometry withheld/);
  assert.match(section.svg,/Support surface unassigned/);
  assert.match(access.svg,/No access geometry generated/);
  assert.ok(!radii(site).includes(16000));
  for(const sheet of [ga,site,section,access]){
    assert.doesNotMatch(sheet.svg,/Spiral tower|Ring main|Roof hatch|Service vent|Manway deck|Jointed apron|Grass extent|LIQUID  \+|N1|MH1/);
  }
});
test('Landscape and stair visibility are independent',()=>{
  const hidden=build({siteView:false}),bare=build({access:false});
  assert.match(hidden.site.svg,/Site geometry withheld/);
  assert.ok(!radii(hidden.site).includes(12400));
  assert.match(hidden.access.svg,/Spiral tower/);
  assert.ok(radii(bare.site).includes(12400));
  assert.match(bare.access.svg,/Access withheld/);
  assert.doesNotMatch(bare.site.svg,/Stair tower|Manway deck/);
});
test('Study graphics stay on A3 across scales, and arbitrary input stays plain text',()=>{
  for(const [D,H] of [[.1,.1],[2,3],[6,50],[200,3],[200,100]]){
    const spec={D,H,product:'<script>test</script>',access:true,illustrative:true,roof:'flat',level:H*.5};
    const sheets=Sheets61.generate(spec).slice(6);
    for(const {id,svg,dxf} of sheets){
      assert.doesNotMatch(svg+dxf,/NaN|undefined|Infinity/);
      assert.doesNotMatch(svg,/<script/);
      for(const [,x,y,r] of svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.-]+)"/g))
        assert.ok(+x-r>0&&+x+(+r)<1680&&+y-r>0&&+y+(+r)<1188,[D,H,id,x,y,r].join(' '));
      for(const [,x,y] of svg.matchAll(/<(?:text|line) x1?="([\d.-]+)" y1?="([\d.-]+)"/g))
        assert.ok(+x>0&&+x<1680&&+y>0&&+y<1188,[D,H,id,x,y].join(' '));
    }
    assert.match(sheets[1].svg,/&lt;script&gt;/);
  }
});
