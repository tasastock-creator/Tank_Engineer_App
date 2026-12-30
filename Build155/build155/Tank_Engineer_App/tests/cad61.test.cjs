const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const cad = require('../js/cad61');
const example = {D:20,H:12,tag:'Concept tank',roof:'cone',rise:1.6,count:5,plates:12,level:null,
  nozzles:[{tag:'N1',angle:145,z:1.35,od:350,wall:null},{tag:'N2',angle:205,z:2.4,od:250,wall:null},
    {tag:'MH1',angle:175,z:1,od:800,wall:null}],illustrative:true,access:true,material:'',thickness:'',
  annular:.95,floorWidth:2,floorLength:6,bottom:null,roofMm:null};
const recorded = {...example, roof:'unknown',rise:null,count:0,plates:0,nozzles:[],access:false,illustrative:false,
  annular:0,floorWidth:0,floorLength:0};
const filled = {...example,roof:'cone',thickness:'12,10,8,8,6',bottom:10,annularThickness:10,roofMm:5,level:7,
  access:false,nozzles:[{tag:'N1',angle:90,z:2,od:200,wall:8}]};

test('CAD 61 uses a literal data payload and excludes private context and automatic file actions', () => {
  const input = {...example,tag:'Test "a"\n\');assert False #',material:'Acier Ω',sourceNotes:['PRIVATE TEXT'],secret:'PRIVATE KEY'};
  const script = cad.macro(input);
  const payload = JSON.parse(JSON.parse(script.match(/^SPEC = json.loads\((.*)\)$/m)[1]));
  assert.equal(payload.tag,input.tag);
  assert.equal(payload.material,input.material);
  assert.doesNotMatch(script,/PRIVATE|\.saveAs\(|\bopen\(|\bexec\(|subprocess|urllib|https?:/);
  assert.match(script,/NOT FOR CONSTRUCTION/);
});

const py = process.env.FREECAD_PYTHON || '/usr/bin/python3';
const pre = `import sys,math
sys.path.insert(0,'/usr/lib/freecad-python3/lib')
import FreeCAD as App,Part
`;
const canRun = fs.existsSync(py) && spawnSync(py,['-c',pre]).status===0;
function check(title, data, assertions) {
  test(title,{skip:canRun?false:'Set FREECAD_PYTHON to Python with FreeCAD and Part installed'},() => {
    const r = spawnSync(py,['-'],{encoding:'utf8',timeout:60000,
      input: pre+cad.macro(data)+'\nassert all(not x.Shape.isNull() and x.Shape.isValid() for x in parts)\n'+assertions});
    assert.equal(r.status,0,[r.stderr,r.stdout,r.error].join('\n'));
  });
}

check('FreeCAD 61 exact 20 x 12 demo surfaces, floor trims, roof and attachments',example,`
assert len(parts)==24 and len(doc.Shell.Group)==5
assert all(len(x.Shape.Faces)==12 and not x.Shape.Solids for x in doc.Shell.Group)
assert math.isclose(sum(x.Shape.Area for x in doc.Shell.Group),2*math.pi*R*H,rel_tol=1e-8)
assert len(doc.FloorField.Shape.Faces)==30 and len(doc.Annular.Shape.Faces)==16
assert math.isclose(doc.FloorField.Shape.Area+doc.Annular.Shape.Area,math.pi*R*R,rel_tol=1e-8)
assert len(doc.RoofSkin.Shape.Faces)==16 and not doc.RoofSkin.Shape.Solids
assert math.isclose(doc.RoofSkin.Shape.Area,math.pi*R*math.hypot(R,rise),rel_tol=1e-8)
assert doc.PerimeterRails and doc.Treads and doc.Stringers and doc.Handrails
assert len(doc.Connections.Group)==3 and len(doc.Bolts03.Shape.Solids)==16
assert not doc.Neck01.Shape.Solids and doc.getObject('LiquidLevel') is None
assert min(x.Shape.BoundBox.ZMin for x in parts) > -.01
`);
check('FreeCAD 61 recorded-only mode omits unconfirmed divisions and accessories',recorded,`
assert len(parts)==2 and len(doc.Course01.Shape.Faces)==1 and len(doc.FloorField.Shape.Faces)==1
assert not any(x.Shape.Solids for x in parts)
assert all(doc.getObject(x) is None for x in ('Annular','Roof','Access','FloorSeams','Connections','Reference'))
`);
check('FreeCAD 61 solid volumes and east-facing hollow neck follow entered thicknesses',filled,`
for x,t in zip(doc.Shell.Group,T):
    assert len(x.Shape.Solids)==12
    blank=math.pi*(R**2-(R-t)**2)*H/5
    if x.Name=='Course01':
        assert math.isclose(blank-x.Shape.Volume,math.pi*100**2*t,rel_tol=0.0001)
        assert x.Shape.common(Part.makeCylinder(99,500,V(R-200,0,2000),V(1,0,0))).Volume < 0.01
    else:
        assert math.isclose(x.Shape.Volume,blank,rel_tol=1e-8)
assert math.isclose(doc.FloorField.Shape.Volume+doc.Annular.Shape.Volume,math.pi*R*R*10,rel_tol=1e-8)
assert math.isclose(doc.RoofSkin.Shape.Volume,math.pi*R*math.hypot(R,rise)*5,rel_tol=1e-8)
assert 462 < doc.Neck01.Shape.Volume/(math.pi*(100**2-92**2)) < 463
assert math.isclose(doc.Neck01.Shape.BoundBox.XMax,R+450,rel_tol=1e-8)
assert doc.getObject('Access') is None and doc.LiquidLevel.Shape.BoundBox.ZMin==7000
`);
check('FreeCAD 61 recorded flat roof and constant shell gauge do not introduce illustrative accessories',
  {...recorded,roof:'flat',roofMm:6,count:3,thickness:'10'},`
assert math.isclose(doc.RoofSkin.Shape.Volume,math.pi*R*R*6,rel_tol=1e-8)
assert len(doc.Shell.Group)==3 and doc.getObject('VentOutline') is None
assert all(len(o.Shape.Solids)==1 for o in doc.Shell.Group)
`);
