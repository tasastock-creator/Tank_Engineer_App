'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process'),fs=require('node:fs');
const cad=require('../js/cad61');
const spec={D:20,H:12,count:5,plates:12,roof:'cone',rise:1.6,access:true,illustrative:true,accessType:'tower',siteView:true,annular:1.1,floorWidth:2,floorLength:6,
 nozzles:[{tag:'N1',angle:145,z:1.35,od:350,service:'Inlet study'},{tag:'N2',angle:205,z:2.9,od:250,service:'Outlet study'},{tag:'MH1',angle:175,z:1,od:800,service:'Access study'}]};
const payload=s=>JSON.parse(JSON.parse(cad.macro(s).match(/^SPEC = json.loads\((.*)\)$/m)[1]));
test('R007 FreeCAD includes only public project geometry and shared placement metadata',()=>{
 const x=payload({...spec,sources64:{text:'PRIVATE'},accessKey:'PRIVATE',question:'PRIVATE',secret:'PRIVATE'});
 a.equal(x.study.F,4);a.equal(x.study.steps,68);a.equal(x.study.A,28);a.deepEqual(x.study.pipes,[0,1]);a.equal(x.study.manway,2);
 a.doesNotMatch(JSON.stringify(x),/PRIVATE/);
 a.equal(payload({...spec,illustrative:false}).study,undefined)
});
const py=process.env.FREECAD_PYTHON||'/usr/bin/python3';
const pre='import sys,math\nsys.path.insert(0,"/usr/lib/freecad-python3/lib")\nimport FreeCAD as App,Part\n';
const can=fs.existsSync(py)&&spawnSync(py,['-c',pre]).status===0;
function check(name,s,assertions){
 test(name,{skip:can?false:'Requires Python with FreeCAD'},()=>{
  const result=spawnSync(py,['-'],{input:pre+cad.macro(s)+'\nfor obj in parts:\n    assert not obj.Shape.isNull() and obj.Shape.isValid(),obj.Name\n'+assertions,encoding:'utf8',timeout:120e3});
  a.equal(result.status,0,[result.error,result.stderr,result.stdout].join('\n').slice(-1250))
 })
}
check('R007 native FreeCAD tower, site and piping placement for 20 x 12 diesel concept',spec,`assert len(doc.Treads.Shape.Solids)==68 and len(doc.Landings.Shape.Solids)==4
assert len(doc.Shell.Group)==5 and doc.PerimeterRails
assert doc.TowerPad and doc.ManwayDeck and doc.FireRing and doc.Bridge and doc.Instrument
assert doc.ServiceRun01 and doc.ServiceRun02 and doc.SupportColumn and doc.AnchorChairs and doc.GaugeGuide
assert math.isclose(doc.Landscape.Shape.BoundBox.XLength,32000,abs_tol=.01)
assert math.isclose(doc.TowerPad.Shape.BoundBox.ZMax,-40,abs_tol=.01)
assert math.isclose(doc.Treads.Shape.BoundBox.ZMax,12000,abs_tol=.01)
assert math.isclose(doc.Treads.Shape.BoundBox.ZMin,12000/68-75,abs_tol=.01)
assert math.isclose(doc.Bridge.Shape.BoundBox.ZMax,12000,abs_tol=.01)
assert doc.getObject('ServiceRun03') is None`);

check('R007 native curved wrap clears the tower and hides site geometry',{...spec,accessType:'wrap',siteView:false},`
assert doc.Treads and doc.Stringers and doc.Handrails and doc.FireRing
assert all(doc.getObject(x) is None for x in ('Bridge','Site','TowerPad','Instrument'))
`);
check('R007 recorded assembly never emits provisional structures or site equipment',{...spec,illustrative:false},`
assert doc.Neck01 and doc.Course01 and doc.RoofSkin
assert all(doc.getObject(x) is None for x in ('ServiceRun01','Bridge','Access','Site','TowerPad','Instrument','AnchorChairs','FireRing'))
`);
