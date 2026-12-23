(function(root){'use strict';
const number=(v,label,min,max)=>{if(v===null||v===undefined||String(v).trim()==='')throw Error('Enter '+label+'.');let n=Number(v);if(!Number.isFinite(n)||n<min||n>max)throw Error(label+' must be '+min+'–'+max+'.');return n};
const round=n=>Math.round(n*1000)/1000;
function job(raw){
 const diameter=number(raw.diameter,'diameter (m)',0.1,200)*1000,height=number(raw.height,'height (m)',0.1,100)*1000, bottom=number(raw.bottom,'bottom thickness (mm)',0.1,100),roof=number(raw.roof,'roof thickness (mm)',0.1,100),rise=number(raw.rise,'roof rise (m)',0,50)*1000,density=number(raw.density,'material density (kg/m³)',100,20000);
 const count=number(raw.count,'course count',1,60),plates=number(raw.plates,'plates per course',1,100);if(!Number.isInteger(count)||!Number.isInteger(plates))throw Error('Course and plate counts must be integers.');
 const thickness=String(raw.thickness??'').split(',').map(x=>number(x,'course thickness (mm)',0.1,100));if(thickness.length!==1&&thickness.length!==count)throw Error('Enter one thickness or exactly one per course.'); if(thickness.some(t=>t>=diameter/2))throw Error('Shell thickness must be less than radius.');
 const tag=String(raw.tag||'Tank').replace(/[^A-Za-z0-9_-]/g,'_').slice(0,60)||'Tank';
 let nozzles=[];if(String(raw.nozzles||'').trim())nozzles=String(raw.nozzles).trim().split(/\r?\n/).map((line,i)=>{let p=line.split(',');if(p.length!==5)throw Error('Nozzle '+(i+1)+': expected tag, elevation m, angle degrees, OD mm, wall mm.');let z=number(p[1],'nozzle elevation',0,height/1000)*1000,angle=number(p[2],'nozzle angle',0,359.999),od=number(p[3],'nozzle OD',1,Math.min(2000,diameter/3)),wall=number(p[4],'nozzle wall',0.1,100);if(wall>=od/2||z<od/2||z+od/2>height)throw Error('Nozzle wall or elevation outside shell envelope.');return {tag:String(p[0]).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,40)||'N'+(i+1),z,angle,od,wall}});if(nozzles.length>50)throw Error('Maximum 50 nozzle envelopes.');
 return {schema:'tank-freecad-53',tag,diameter,height,bottom,roof,rise,density,plates,courses:Array.from({length:count},(_,i)=>({height:height/count,thickness:thickness[i]??thickness[0]})),nozzles};
}
function materials(j){let r=j.diameter/2,k=j.density/1e9,rows=j.courses.map((c,i)=>({component:'Shell course '+(i+1),count:j.plates,lengthMm:round(2*Math.PI*(r-c.thickness/2)/j.plates),widthMm:round(c.height),thicknessMm:c.thickness,massKg:round(Math.PI*(r*r-(r-c.thickness)**2)*c.height*k)}));rows.push({component:'Bottom disc envelope',count:1,lengthMm:j.diameter,widthMm:j.diameter,thicknessMm:j.bottom,massKg:round(Math.PI*r*r*j.bottom*k)},{component:'Roof envelope',count:1,lengthMm:j.diameter,widthMm:j.diameter,thicknessMm:j.roof,massKg:round(Math.PI*r*Math.hypot(r,j.rise)*j.roof*k)});for(const n of j.nozzles)rows.push({component:'Nozzle '+n.tag,count:1,lengthMm:250,widthMm:n.od,thicknessMm:n.wall,massKg:round(Math.PI*((n.od/2)**2-(n.od/2-n.wall)**2)*250*k)});return rows}
const csv=rows=>['Component,Quantity,Concept length mm,Width mm,Thickness mm,Estimated mass kg',...rows.map(r=>Object.values(r).join(','))].join('\n')+'\n';
function macro(j){return '# Tank Engineer Pro Build 53 — concept geometry only; review before executing.\nimport FreeCAD as App\nimport Part, math, json\nJ = json.loads('+JSON.stringify(JSON.stringify(j))+')\n'+PY}
const PY=`doc=App.newDocument("TankConcept")
doc.Label=J["tag"]+" - CONCEPT ONLY"
r=J["diameter"]/2
group=doc.addObject("App::DocumentObjectGroup","TankAssembly")
def cylinder(name, radius, height, z=0):
    o=doc.addObject("Part::Cylinder",name)
    o.Radius=radius
    o.Height=height
    o.Placement.Base=App.Vector(0,0,z)
    return o
def cut(name,a,b):
    o=doc.addObject("Part::Cut",name)
    o.Base=a
    o.Tool=b
    if App.GuiUp:
        a.ViewObject.Visibility=False
        b.ViewObject.Visibility=False
    group.addObject(o)
    return o
z=0
for i,c in enumerate(J["courses"],1):
    a=cylinder("Outer_%d"%i,r,c["height"],z)
    b=cylinder("Inner_%d"%i,r-c["thickness"],c["height"],z)
    o=cut("ShellCourse_%d"%i,a,b)
    o.Label="Shell course %d"%i
    z+=c["height"]
floor=cylinder("Bottom",r,J["bottom"],-J["bottom"])
group.addObject(floor)
if J["rise"]>0:
    # Shared base, different apex heights: conceptual tapered roof solid.
    # This is not constant normal plate thickness, or a fabrication surface.
    a=doc.addObject("Part::Cone","RoofOuter")
    b=doc.addObject("Part::Cone","RoofInner")
    for o,h in ((a,J["rise"]+J["roof"]),(b,J["rise"])):
        o.Radius1=r
        o.Radius2=0
        o.Height=h
        o.Placement.Base=App.Vector(0,0,z)
    o=cut("RoofConcept",a,b)
    o.Label="Tapered roof concept (not constant thickness)"
else:
    group.addObject(cylinder("FlatRoof",r,J["roof"],z))
for i,n in enumerate(J["nozzles"],1):
    a=cylinder("NozzleOuter_%d"%i,n["od"]/2,250)
    b=cylinder("NozzleInner_%d"%i,n["od"]/2-n["wall"],250)
    ang=math.radians(n["angle"])
    direction=App.Vector(math.cos(ang),math.sin(ang),0)
    position=App.Vector(r*direction.x,r*direction.y,n["z"])
    for o in (a,b):
        o.Placement=App.Placement(position,App.Rotation(App.Vector(0,0,1),direction))
    o=cut("Nozzle_%d"%i,a,b)
    o.Label=n["tag"]+" (envelope; no shell opening)"
doc.recompute()
if App.GuiUp:
    import FreeCADGui as Gui
    Gui.activeDocument().activeView().viewAxonometric()
    Gui.activeDocument().activeView().fitAll()
    try:
        import TechDraw, os
        template=App.getResourceDir()+"Mod/TechDraw/Templates/A4_Landscape_blank.svg"
        if not os.path.isfile(template):
            raise RuntimeError("A4 template unavailable")
        page=doc.addObject("TechDraw::DrawPage","ConceptGA")
        tp=doc.addObject("TechDraw::DrawSVGTemplate","ConceptTemplate")
        tp.Template=template
        page.Template=tp
        for name,axis,x,y in (("Elevation",App.Vector(0,-1,0),75,105),("Plan",App.Vector(0,0,1),220,105)):
            view=doc.addObject("TechDraw::DrawViewPart",name)
            view.Source=group.Group
            view.Direction=axis
            view.ScaleType="Custom"
            view.Scale=75.0/max(J["diameter"],J["height"]+J["rise"]+J["roof"])
            page.addView(view)
            view.X=x
            view.Y=y
        doc.recompute()
        print("Concept TechDraw page created. Add verified dimensions/title block manually.")
    except Exception as err:
        print("TechDraw setup unavailable: "+str(err))
print("Concept assembly created. Save As FCStd or select assembly components to Export STEP. Verify before use.")
`;
returnRoot();
function returnRoot(){const api={job,materials,csv,macro};if(typeof module==='object'&&module.exports)module.exports=api;else root.TankFreeCADCore=api}
})(typeof globalThis==='object'?globalThis:this);
