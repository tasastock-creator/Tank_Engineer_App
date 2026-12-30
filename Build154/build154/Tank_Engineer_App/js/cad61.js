/* Revision 067 • offline Open CASCADE assembly generator. No evaluation of input as Python. */
(function (root) {
  'use strict';
  if (!root.Site65 && typeof module==='object' && module.exports && typeof require==='function') require('./site65');
  function publicData(spec) {
    // Whitelist the geometry only. Never embed source notes, chat, secrets or project history.
    const data = {};
    for (const key of ['tag','D','H','count','plates','roof','rise','level','material','thickness',
      'bottom','annular','annularThickness','pipeMaterial','pipeDensity','weldMethod','filterSpec','filterCount',
      'floorWidth','floorLength','roofMm','illustrative','access','accessType','siteView']) {
      data[key] = spec[key] ?? null;
    }
    data.nozzles = (spec.nozzles || []).map(({tag,angle,z,od,wall,service}) => ({tag,angle,z,od,wall:wall ?? null,service:service ?? ''}));
    // Reuse the viewer's coordinates. Persist only numeric locations and nozzle indices.
    if (data.illustrative && (data.siteView!==null || data.accessType!==null) && root.Site65){
      const {pipes,manway,...study}=root.Site65({spec:data,mode:'layout'});
      data.study={...study,pipes:pipes.map(n=>data.nozzles.indexOf(n)),manway:manway?data.nozzles.indexOf(manway):null};
    }
    return data;
  }
  function macro(spec) {
    const data=publicData(spec);
    const encoded = JSON.stringify(JSON.stringify(data).replace(/[\u0080-\uffff]/g,
      c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')));
    return HEADER + 'SPEC = json.loads(' + encoded + ')\n' + BODY;
  }
  const HEADER = `# -*- coding: utf-8 -*-
# Tank Engineer Pro | Build 154 | Revision 067 | CONCEPT ONLY - NOT FOR CONSTRUCTION
# Review before running in FreeCAD. Creates a NEW document, never saves or sends data.
# Change project inputs in the app and regenerate this macro to update the whole assembly.
# Dimensional inputs in metres except plate thickness, nozzle OD and wall in mm.
# +Y is north, +Z up. Azimuth clockwise from north. Datum z=0 is the top of the floor.
# Course OD = D. Empty thickness produces a surface, never a guessed volume.
# This is a generated snapshot. Components do not track subsequent in-document edits.
import json
import math
import FreeCAD as App
import Part
`;
  const BODY = `
V = App.Vector
Z = V(0, 0, 1)
O = V()
R, H = float(SPEC['D'])*500, float(SPEC['H'])*1000
C, P = int(SPEC['count'] or 1), int(SPEC['plates'] or 1)
roof = SPEC['roof'] or 'unknown'
rise = float(SPEC['rise'] or 0)*1000 if roof == 'cone' else 0
bottom = float(SPEC['bottom'] or 0)
annular_mm = float(SPEC['annularThickness'] or 0)
roof_mm = float(SPEC['roofMm'] or 0)
annular = float(SPEC['annular'] or 0)*1000
W = float(SPEC['floorWidth'] or 0)*1000
L = float(SPEC['floorLength'] or 0)*1000
wall = str(SPEC['thickness'] or '').strip()
T = [float(t) for t in wall.split(',')] if wall else [0]
if len(T) == 1:
    T *= C
if not (0 < R <= 100000 and 0 < H <= 100000 and 1 <= C <= 60 and 1 <= P <= 100):
    raise ValueError('Check shell dimensions and course / plate counts')
if len(T) != C or any(not 0 <= t < R for t in T) or not (0 <= annular < R):
    raise ValueError('Check course thickness list and annular width')
if any(not math.isfinite(t) or t < 0 for t in (annular_mm,bottom,roof_mm)):
    raise ValueError('Check bottom, annular and roof thicknesses in mm')
if roof == 'cone' and rise <= 0:
    raise ValueError('A cone requires a positive rise')
for nz in SPEC['nozzles']:
    if not (0 < nz['od'] and 0 <= (nz['wall'] or 0) < nz['od']/2 and 0 <= nz['z']*1000 <= H):
        raise ValueError('Check nozzle elevation, diameter and wall')
doc = App.newDocument('TankR051')
doc.Label = (SPEC['tag'] or 'Tank') + ' | R051 | CONCEPT ONLY'
steel = (0.66, 0.76, 0.80)
pale = (0.81, 0.86, 0.87)
graphite = (0.21, 0.30, 0.36)
trim = (0.03, 0.50, 0.51)
yellow = (1.0, 0.66, 0.04)
copper = (0.78, 0.33, 0.15)
parts = []
TEP_VIEW = {}

def group(name, label, parent=None):
    obj = doc.addObject('App::DocumentObjectGroup', name)
    obj.Label = label
    if parent is not None:
        parent.addObject(obj)
    return obj

def info(obj, key, value):
    obj.addProperty('App::PropertyString', key, 'R051 snapshot')
    setattr(obj, key, str(value))
    obj.setEditorMode(key, 1)

def feature(parent, name, label, shape, color, note='Concept geometry', transparent=0):
    if isinstance(shape, list):
        shape = Part.Compound(shape)
    obj = doc.addObject('Part::Feature', name)
    obj.Shape = shape
    obj.Label = label
    parent.addObject(obj)
    info(obj, 'Review', note)
    if App.GuiUp:
        v = obj.ViewObject
        v.ShapeColor = color
        v.LineColor = (0.10,0.18,0.23)
        v.LineWidth = 1.0
        v.Deviation = 0.10
        v.Transparency = transparent
    TEP_VIEW[obj.Name] = (color,transparent)
    parts.append(obj)
    return obj

def point(a, r, z):
    t = math.radians(a)
    return V(r*math.sin(t), r*math.cos(t), z)

def sector(profile, start, sweep):
    # Revolve a line into an analytic face or a closed meridian into a solid.
    p = [V(0,r,z) for r,z in profile]
    obj = Part.makeLine(*p) if len(p)==2 else Part.Face(Part.makePolygon(p+[p[0]]))
    obj = obj.revolve(O, -Z, sweep)
    if len(p) == 2 and profile[0][0] >= profile[1][0]:
        obj.reverse()  # Skin normals point outwards and upwards
    if start:
        obj.rotate(O, -Z, start)
    return obj

def radial_set(profile, n, offset=0):
    pitch = 360.0 / n
    return [sector(profile, offset+i*pitch, pitch) for i in range(n)]

def rod(a, b, radius):
    v = b-a
    return Part.makeCylinder(radius, v.Length, a, v/v.Length)

def thickness_note(t):
    return ('%g mm' % t) if t else 'surface / thickness unknown'

def note_series(obj, t):
    info(obj, 'PlateThickness', thickness_note(t))
    info(obj, 'GradeReference', SPEC['material'] or 'Unspecified')

root = group('Assembly', 'TANK  /  REV 067  /  PRELIMINARY')
info(root, 'Issue', 'Concept only. No structural, access, safety or code approval.')
info(root, 'Basis', 'Illustrative layout' if SPEC['illustrative'] else 'Project inputs, with illustrative accessories')
info(root, 'Reference', 'Clockwise from +Y north. Level datum = floor top. Shell diameter treated as OD.')
info(root, 'ProjectJSON', json.dumps(SPEC, ensure_ascii=True))
info(root, 'Update', 'Change inputs in Tank Engineer, re-export and rerun. Snapshot only.')
info(root, 'RoofBasis', roof)
info(root, 'PipeMaterialReference', SPEC['pipeMaterial'] or 'Unspecified')
info(root, 'PipeDensityReference', ('%g kg/m3'%SPEC['pipeDensity']) if SPEC['pipeDensity'] else 'Unspecified')
info(root, 'WeldMethodReference', SPEC['weldMethod'] or 'Unspecified')
info(root, 'FilterSpecification', SPEC['filterSpec'] or 'Unspecified')
info(root, 'FilterCount', SPEC['filterCount'] if SPEC['filterCount'] is not None else 'Unspecified')
info(root, 'RecordScope', 'Pipe material, filters and weld process are design references only. No filter geometry, weld qualification or fitting selection.')
info(root, 'Scope', 'OD holes for recorded necks with wall data. Weld sizing, reinforcement, fit and loads require review.')
shell = group('Shell', '01  /  Shell courses', root)
for i, t in enumerate(T):
    b, e = H*i/C, H*(i+1)/C
    profile = [(R,b), (R,e)]
    if t:
        profile += [(R-t,e), (R-t,b)]
    offset = (i % 2)*180/P
    plates = radial_set(profile, P, offset)
    # Only recorded openings with a known wall. Cut through the near wall only.
    for nz in SPEC['nozzles']:
        rad, center = nz['od']/2, nz['z']*1000
        if not nz['wall'] or center+rad <= b or center-rad >= e:
            continue
        if rad >= R-t or center-rad < 0 or center+rad > H:
            raise ValueError('Opening outside the supported shell region')
        axis = point(nz['angle'],1,0)
        cutter = Part.makeCylinder(rad,R+2,Z*center,axis)
        touched = False
        for j, plate in enumerate(plates):
            if not plate.BoundBox.intersect(cutter.BoundBox):
                continue
            cut = plate.cut(cutter)
            if cut.isNull() or not cut.isValid():
                raise ValueError('Check opening at '+nz['tag'])
            if cut.Area != plate.Area:
                touched = True
            plates[j] = cut
        if not touched:
            raise ValueError('Opening does not intersect shell: '+nz['tag'])

    caption = 'C%02d'%(i+1) if SPEC['count'] else 'Shell envelope'
    if SPEC['plates']:
        caption += '  /  %d panels'%P
    obj = feature(shell, 'Course%02d'%(i+1), caption+'  /  '+thickness_note(t),
                  plates, steel if i%2 == 0 else (0.63,0.73,0.77), 'Equal-height course. Recorded openings with wall data cut at neck OD.')
    note_series(obj, t)
    if SPEC['plates']:
        info(obj, 'Pattern', '%d panels, first seam %g deg CW from north'%(P,offset))
    info(obj, 'ElevationRange', '%g to %g mm'%(b,e))

floor = group('Floor', '02  /  Floor and annular layout', root)
inner = R - annular
def bottom_profile(r0, r1, thickness):
    profile = [(r0,0), (r1,0)]
    if thickness:
        profile += [(r1,-thickness), (r0,-thickness)]
    return profile
obj = feature(floor, 'FloorField', 'Floor field  /  '+thickness_note(bottom),
              sector(bottom_profile(0,inner,bottom),0,360), pale, 'No protrusion, lap or weld allowances')
note_series(obj, bottom)
if annular:
    obj = feature(floor, 'Annular', 'Annular ring  /  16 illustrative bays  /  '+thickness_note(annular_mm),
                  radial_set(bottom_profile(inner,R,annular_mm),16), trim, 'Independent annular thickness. Sector count illustrative. Check shell bearing, fit and lap.')
    note_series(obj, annular_mm)
if W > 0 and L > 0:
    # Keep the horizontal band centred at zero. Alternate transverse joint pitch.
    seams, pieces = [], []
    disk = sector([(0,0),(inner,0)],0,360)
    use_faces = (2*math.ceil(inner/W)+1)*(2*math.ceil(inner/L)+2) <= 550
    half = int(math.ceil(inner/W))
    if (half*2+1)*(2*math.ceil(inner/L)+2) > 30000:
        info(floor, 'SeamStatus', 'Dense layout omitted. Review floor plate dimensions.')
    else:
        for j in range(-half, half+1):
            y0, y1 = (j-.5)*W, (j+.5)*W
            if abs(y0) < inner and not use_faces:
                x = math.sqrt(inner**2-y0**2)
                seams.append(Part.makeLine(V(-x,y0,0), V(x,y0,0)))
            for k in range(-math.ceil(inner/L), math.ceil(inner/L)+1):
                x = (k + .5*(j%2))*L
                if use_faces:
                    # Native circular trims at the perimeter. Omit tangencies and empty cells.
                    dx, dy = max(0,x,-x-L), max(0,y0,-y1)
                    if math.hypot(dx,dy) < inner - 1e-6:
                        block = Part.makePlane(L,W,V(x,y0,0))
                        for face in disk.common(block).Faces:
                            pieces.append(face.extrude(-Z*bottom) if bottom else face)
                    continue
                if abs(x) >= inner:
                    continue
                y = math.sqrt(inner**2-x**2)
                lo, hi = max(y0,-y), min(y1,y)
                if hi-lo > .001:
                    seams.append(Part.makeLine(V(x,lo,0), V(x,hi,0)))
        if pieces:
            split = Part.Compound(pieces)
            size = split.Volume / bottom if bottom else split.Area
            if abs(size-disk.Area) < max(1,1e-6*disk.Area) and split.isValid():
                field = doc.getObject('FloorField')
                field.Shape = split
                info(field,'Layout','%d net pieces. No laps, protrusion or allowances.'%len(pieces))
            else:
                info(floor, 'SeamStatus','Trim check failed. Intact field retained. See plan.')
        if seams:
            feature(floor, 'FloorSeams', 'Panel joint map  /  illustrative', seams, graphite, 'Centre lines only. No lap or weld width.')

closed = roof in ('cone','flat')
if closed:
    top = group('Roof', '03  /  Roof skin and framing', root)
    skin = [(R,H), (0,H+rise)]
    # Constant normal thickness on a straight generatrix, cut vertically at the eave.
    offset_z = roof_mm*math.hypot(R,rise)/R
    if roof_mm:
        skin += [(0,H+rise+offset_z), (R,H+offset_z)]
    bays = 16 if SPEC['illustrative'] else 1
    obj = feature(top, 'RoofSkin', roof.capitalize()+' roof  /  '+thickness_note(roof_mm),
                  radial_set(skin,bays), pale, 'Hide skin to inspect the interior. No opening deductions.')
    note_series(obj, roof_mm)
    if SPEC['illustrative']:
        # Framing symbols are intentionally spatial placeholders, not structural sizing.
        scale = min(1, R/3000, H/3000)
        eaves = [(R,H), (R+120*scale,H), (R+120*scale,H-20*scale), (R+20*scale,H-20*scale), (R+20*scale,H-140*scale), (R,H-140*scale)]
        feature(top, 'Eaves','Eaves ring  /  illustrative',sector(eaves,0,360),graphite,'Profile is schematic. Rim and compression requirements unverified.')
        framing = []
        for i in range(16):
            a = i*22.5
            framing.append(rod(point(a,R*.07,H+rise*.93-65*scale),
                               point(a,R*.97,H+rise*.03-65*scale), 55*scale))
        for q in (.07,.34,.68,.97):
            framing.append(Part.makeTorus(q*R,45*scale,V(0,0,H+rise*(1-q)-65*scale)))
        feature(top, 'RoofFraming', 'Radials and rings  /  illustrative', framing, trim,
                'Symbolic support axes only. Span, section, support and loads unverified.')
        vent_base = V(0,0,H+rise+offset_z)
        vent = [next(f for f in Part.makeCylinder(325*scale,590*scale,vent_base).Faces if isinstance(f.Surface,Part.Cylinder)),
                Part.makeCone(480*scale,125*scale,180*scale,vent_base+Z*(590*scale))]
        feature(top, 'VentOutline', 'Vent symbol  /  illustrative', vent, graphite,
                'Position and outline only. No vent rating, opening or process specification.')

if SPEC['nozzles']:
    connections = group('Connections','04  /  External connections',root)
    for i, n in enumerate(SPEC['nozzles']):
        tag = str(n['tag'] or 'N%d'%(i+1))
        a, z, r, w = n['angle'], 1000*n['z'], n['od']/2, n['wall'] or 0
        axis = point(a,1,0)
        tangent = point(a+90,1,0)
        base = axis*R + Z*z
        bank = group('Connection%02d'%(i+1), '%s  /  OD %g  /  %g deg'%(tag,r*2,a), connections)
        info(bank, 'Elevation', '%g mm'%z)
        info(bank, 'ServiceReference', n['service'] or 'Unspecified')
        info(bank, 'Basis', '450 mm projection study. OD cut if wall provided. Verify joint and reinforcement.')
        neck = Part.makeCylinder(r,450,base,axis)
        if w:
            inner = R-max(T)
            reach = R-math.sqrt(inner**2-r**2)+2
            start = base-axis*reach
            neck = Part.makeCylinder(r,450+reach,start,axis).cut(Part.makeCylinder(r-w,450+reach,start,axis))
            neck = neck.cut(Part.makeCylinder(inner,H+4,V(0,0,-2),Z))
        else:
            neck = next(f for f in neck.Faces if isinstance(f.Surface,Part.Cylinder))
        obj = feature(bank, 'Neck%02d'%(i+1), '%s  /  neck  /  %s'%(tag,thickness_note(w)),
                      neck, trim, 'Indicative projection. Confirm service and projection.')
        info(obj, 'NeckWall', thickness_note(w))
        if SPEC['illustrative']:
            def ring_at(x,outer,bore,length):
                origin = base+axis*x
                return Part.makeCylinder(outer,length,origin,axis).cut(Part.makeCylinder(bore,length,origin,axis))
            accessories = [ring_at(0,r+160,r,18), ring_at(410,r+100,r,40)]
            if tag.upper().startswith(('MH','MAN')):
                accessories.append(Part.makeCylinder(r+100,24,base+axis*450,axis))
            feature(bank, 'Flange%02d'%(i+1), tag+'  /  indicative collar and flange', accessories,
                    copper, 'Accessory placeholders only. Flat pad symbol, no fit, bolt holes, pressure class or opening detail.')
            count = 8 if r*2 < 400 else 16
            bolts = []
            for j in range(count):
                t = 2*math.pi*j/count
                at = base+axis*(474 if len(accessories)==3 else 450)+(Z*math.cos(t)+tangent*math.sin(t))*(r+52.5)
                bolts.append(Part.makeCylinder(16,22,at,axis))
            feature(bank, 'Bolts%02d'%(i+1), tag+'  /  fastener symbols', bolts, graphite,
                    'Illustrative count, pitch and head size only.')

# Optional site details share the browser placement basis. All dimensions
# here are visual allowances. These symbolic solids are excluded from MTO.
site = SPEC.get('study')
tower = bool(site and SPEC['access'] and SPEC['accessType']=='tower')
if site:
    k, A = site['k'], site['A']
    blue, navy = (0.08,0.44,0.84), (0.09,0.23,0.48)
    green, scarlet = (0.07,0.51,0.27),(0.84,0.13,0.08)
    S = 1000*k
    deck_note = 'Placement study only. Exclude these symbols from material takeoff and construction.'
    def radial(a, dr, z, transverse=0):
        return point(a,R+dr*S,z*S)+point(a+90,transverse*S,0)
    def box_axis(a, x0,x1,y0,y1,z0,z1):
        # x radial, y transverse. Local metre units scaled by S.
        block=Part.makeBox((y1-y0)*S,(x1-x0)*S,(z1-z0)*S,V(y0*S,R+x0*S,z0*S))
        block.rotate(O,-Z,a)
        return block
    if SPEC['siteView']:
        civil=group('Site','07  /  Civil and landscape study',root)
        info(civil,'Basis',deck_note)
        plinth_z = -max(50*k,bottom,annular_mm)
        grade = min(site['ground']*1000,plinth_z-40*k)
        feature(civil,'GroundSection','SO  /  Earth section',Part.makeCylinder(R+6*S,.69*S,V(0,0,grade-.78*S)),(0.47,0.31,0.20),deck_note)
        feature(civil,'Landscape','G  /  Grass cover',Part.makeCylinder(R+6*S,.09*S,V(0,0,grade-.09*S)),(0.34,0.59,0.17),deck_note)
        feature(civil,'Plinth','PL  /  Concrete seat',Part.makeCylinder(R+.65*S,plinth_z-grade,V(0,0,grade)),(0.72,0.73,0.72),deck_note)
        apron_profile=[(R+.65*S,grade),(R+2.4*S,grade),(R+2.4*S,grade+.032*S),(R+.65*S,grade+.032*S)]
        feature(civil,'ConcreteApron','CO  /  Perimeter paving',radial_set(apron_profile,min(96,max(24,int(R/160)))),(0.76,0.79,0.79),deck_note)
        if tower:
            feature(civil,'TowerPad','STB  /  Access tower pad',box_axis(A,1.6,4.8,-1.6,1.6,-.34,-.04),steel,deck_note)
        for i in site['pipes']:
            n=SPEC['nozzles'][i]
            feature(civil,'Apron%02d'%(i+1),'PB  /  '+str(n['tag'])+' service pad',
                    box_axis(n['angle'],.64,4.6,-.65,.65,-.34,-.252),steel,deck_note)
    if tower:
        deck=group('Access','05  /  Independent spiral tower study',root)
        info(deck,'Basis',deck_note)
        origin=point(A,R+site['towerOffset']*1000,0)
        def tread_pt(a,r,z):
            return origin+point(a,r,z)
        flights, tn=site['F'],site['treads']
        bay=H/flights
        ri,ro=1000*site['innerR'],1000*site['outerR']
        first=site['base']
        post=1.37*S
        pitch=300/tn
        treads,landings,guards=[],[],[]
        stair=[rod(origin-Z*(40*k),origin+Z*(H+90*k),240*k)]
        for j in range(4):
            a=A+45+90*j
            stair.append(rod(tread_pt(a,post,-40*k),tread_pt(a,post,H+30*k),56*k))
            stair.append(rod(tread_pt(a,post,-40*k),tread_pt(a,post,80*k),140*k))
            for f in range(flights):
                if j==1 and f==0:
                    continue
                for q in range(4):
                    ab=a+q*22.5
                    z=f*bay+40*k+(bay-90*k)*q/4
                    stair.append(rod(tread_pt(ab,post,z),tread_pt(ab+22.5,post,z+(bay-90*k)/4),26*k))
        for f in range(flights):
            z=(f+1)*bay
            landing=sector([(ri,z),(ro,z),(ro,z-75*k),(ri,z-75*k)],first-60,60)
            landing.translate(origin)
            landings.append(landing)
            stair.append(Part.makeTorus(post,43*k,origin+Z*(z-110*k)))
            if f<flights-1:
                for level in (.55*S,1.1*S):
                    segment=Part.makeTorus(ro,37*k,origin+Z*(z+level),Z,0,360,60)
                    segment.rotate(origin,Z,90-first)
                    guards.append(segment)
            for i in range(tn):
                a=first+i*pitch
                z0=f*bay+i*bay/tn
                z1=z0+bay/tn
                step=sector([(ri,z1),(ro,z1),(ro,z1-75*k),(ri,z1-75*k)],a,pitch)
                step.translate(origin)
                treads.append(step)
                stair.append(rod(tread_pt(a,ro,z0-50*k),tread_pt(a+pitch,ro,z1-50*k),56*k))
                if i%3==0:
                    guards.append(rod(tread_pt(a,ro,z0),tread_pt(a,ro,z0+1.1*S),39*k))
                for level in (.55*S,1.1*S):
                    guards.append(rod(tread_pt(a,ro,z0+level),tread_pt(a+pitch,ro,z1+level),39*k))
            guards.append(rod(tread_pt(first-60,ro,z),tread_pt(first-60,ro,z+1.1*S),39*k))
        feature(deck,'Treads','ST  /  %d helical treads'%len(treads),treads,pale,deck_note)
        feature(deck,'Landings','ST  /  %d platforms'%flights,landings,green,deck_note)
        feature(deck,'Stringers','ST  /  Tower mast, posts and stringers',stair,green,deck_note)
        half=site['bridgeWidth']/(2*k)
        run=site['bridgeRun']/k
        bridge=[box_axis(A,-.05,run,-half,half,H/S-.12,H/S)]
        for side in (-1,1):
            off=side*half
            bridge.append(rod(radial(A,0,H/S-1.06,off),radial(A,run,H/S-.08,off),64*k))
            for f in (0,.5,1):
                guards.append(rod(radial(A,run*f,H/S,off),radial(A,run*f,H/S+1.1,off),43*k))
            for level in (.55,1.1):
                guards.append(rod(radial(A,-.08,H/S+level,off),radial(A,run,H/S+level,off),45*k))
                guards.append(rod(radial(A,run,H/S+level,off),tread_pt(A+180-side*30,ro,H+level*S),45*k))
        feature(deck,'Bridge','LP  /  Roof transfer bridge',bridge,green,deck_note)
        feature(deck,'Handrails','ST  /  Tower and bridge rails',guards,yellow,deck_note)
        if closed:
            rr=R-80*k
            alpha=math.degrees(math.asin(half*S/rr))
            rails=[]
            for level in (.07,.55,1.1):
                arch=Part.makeTorus(rr,46*k,Z*(H+level*S),Z,0,360,360-2*alpha)
                arch.rotate(O,Z,90-A+alpha)
                rails.append(arch)
            N=max(18,min(96,math.ceil(2*math.pi*R/(1.48*S))))
            for i in range(N+1):
                a=A+alpha+i*(360-2*alpha)/N
                rails.append(rod(point(a,rr,H),point(a,rr,H+1.1*S),41*k))
            feature(deck,'PerimeterRails','GR  /  Roof rails with bridge opening',rails,yellow,deck_note)
    extra=group('Accessories','08  /  Equipment placement study',root)
    info(extra,'Basis',deck_note)
    if closed:
        vents=[]
        for a,rr in [(175,R*.55),(295,R*.56),(83,R*.62)]:
            z=H+rise*(1-rr/R)+offset_z+310*k*rise/R
            vents.extend([Part.makeCylinder(.30*S,.12*S,point(a,rr,z-.08*S-.62*S*rise/R)),
                          Part.makeCylinder(.16*S,.55*S+.62*S*rise/R,point(a,rr,z-.62*S*rise/R)),
                          Part.makeCone(.28*S,.085*S,.17*S,point(a,rr,z+.54*S))])
        feature(extra,'ServiceVents','SV  /  Roof vent symbols',vents,blue,deck_note)
        rr=R-.96*S
        z=H+rise*(1-rr/R)+offset_z
        feature(extra,'RoofHatch','MH-R  /  Roof access study',
                [Part.makeCylinder(.42*S,.20*S+.96*S*rise/R,point(50,rr,z-.48*S*rise/R)),
                 Part.makeCylinder(.50*S,.07*S,point(50,rr,z+.20*S+.48*S*rise/R))],navy,deck_note)
        feature(extra,'SupportColumn','SC  /  Central roof support study',
                [Part.makeCylinder(.56*S,.19*S),Part.makeCylinder(.24*S,H+rise-.30*S),
                 Part.makeCone(.24*S,.54*S,.59*S,V(0,0,H+rise-.78*S))],steel,deck_note)
        rr=R-.7*S
        z=H+rise*(1-rr/R)
        feature(extra,'GaugeGuide','LI  /  Gauge and guide',
                [Part.makeCylinder(.11*S,z,point(256,rr,0)),Part.makeCylinder(.21*S,.7*S,point(256,rr,z)),
                 Part.makeCylinder(.035*S,1.30*S,point(256,rr,z+.7*S))],blue,deck_note)
    clips=[]
    for a in site['anchors']:
        clips.extend([box_axis(a,-.02,.39,-.20,.20,-.05,.035),
                      box_axis(a,-.015,.335,-.17,.17,.36,.415),
                      rod(radial(a,.22,0),radial(a,.22,.51),41*k)])
        for y in (-.13,.13):
            clips.append(box_axis(a,-.01,.29,y-.015,y+.015,.03,.37))
    if clips:
        feature(extra,'AnchorChairs','AC  /  Base anchor chair symbols',clips,navy,deck_note)
    fr,fh=site['fireRadius']*1000,site['fireElevation']*1000
    feature(extra,'FireRing','FR  /  Fire water ring and riser study',
            [Part.makeTorus(fr,.069*S,Z*fh),
             rod(point(83,fr,fh),radial(83,.26,fh/S-.1),.084*S),
             rod(radial(83,.26,.27),radial(83,.26,fh/S-.075),.085*S),
             rod(radial(83,.26,.27),radial(83,.54,.025),.085*S),
             rod(radial(83,.54,.025),radial(83,.54,-.30),.085*S)],scarlet,deck_note)
    if site['instrument']:
        feature(extra,'Instrument','FT  /  Local instrument position',
                [box_axis(107,1.42,1.76,-.24,.24,-.268,-.177),rod(radial(107,1.59,-.20),radial(107,1.59,.98),77*k),
                 box_axis(107,1.43,1.75,-.35,.35,.92,1.70),box_axis(107,1.4,1.94,-.41,.41,1.70,1.76)],navy,deck_note)
    if site['manway'] is not None:
        a=SPEC['nozzles'][site['manway']]['angle']
        platform=[box_axis(a,.12,2.2,-1.1,1.10,.165,.3)]
        for j in range(3):
            z=.30-.142*(j+1)
            platform.append(box_axis(a,.85,2.,1.1+j/3,1.41+j/3,z-.07,z))
        for side in (-1,1):
            for x in (.60,2.05):
                platform.append(rod(radial(a,x,-.05 if x<.65 else -.268,side),radial(a,x,.3,side),.066*S))
        feature(extra,'ManwayDeck','MS  /  Local entry deck and steps',platform,green,deck_note)
    for i in site['pipes']:
        n=SPEC['nozzles'][i]
        a,z,q=n['angle'],n['z']*1000,n['od']/2
        route=[]
        def span(x0,z0,x1,z1,radius):
            start,end=radial(a,x0/S,z0/S),radial(a,x1/S,z1/S)
            if (end-start).Length>.01:
                route.append(rod(start,end,radius))
        span(450,z,.70*S,z,q)
        x=.70*S
        dz=abs(z-.50*S)
        sense=-1 if z>=.50*S else 1
        radius=max(.34*S,1.28*q)
        theta=math.acos(max(0,1-dz/(2*radius)))
        vertical=max(0,dz-2*radius)
        if dz>.1:
            path=[]
            for j in range(7):
                t=theta*j/6
                path.append((x+radius*math.sin(t),z+sense*radius*(1-math.cos(t))))
            x+=radius*math.sin(theta)
            zz=path[-1][1]+sense*vertical
            path.append((x,zz))
            for j in range(1,7):
                t=theta*(1-j/6)
                path.append((x+radius*(math.sin(theta)-math.sin(t)),zz+sense*radius*(math.cos(t)-math.cos(theta))))
            x=path[-1][0]
            for p1,p2 in zip(path,path[1:]):
                span(p1[0],p1[1],p2[0],p2[1],q)
        span(x,.50*S,3.90*S,.50*S,q)
        for x in (2.21,2.89,3.78):
            span((x-.066)*S,.50*S,(x+.066)*S,.50*S,q+85*k)
        route.extend([rod(radial(a,2.55,.50),radial(a,2.55,.50+q/S+.46),.095*S),
                      Part.makeTorus(.25*S,.029*S,radial(a,2.55,.50+q/S+.46))])
        for x in (1.80,3.45):
            route.append(box_axis(a,x-.16,x+.16,-.27,.27,-.30,-.20))
            for side in (-.17,.17):
                route.append(rod(radial(a,x,-.20,side),radial(a,x,.50-q/S,side),.055*S))
        feature(extra,'ServiceRun%02d'%(i+1),str(n['tag'])+'  /  Pipe route and valve study',route,blue,deck_note)


if SPEC['illustrative'] and SPEC['access'] and not tower:
    access = group('Access','05  /  Indicative access route',root)
    basis = 'Illustrative geometry. Step pitch, landings, guardrail, fall protection, supports and clearance require design.'
    info(access, 'Basis', basis)
    scale = min(1.0, R/3000, H/3000)
    r0, r1 = R+160*scale, R+1160*scale
    steps = max(8, min(220, math.floor(H/(180*scale)+.5)))
    treads, structure, guards = [], [], []
    for j in range(steps):
        a = 130 - 100*(j+1)/steps
        z = H*(j+1)/steps
        if j%9 == 0:
            seat = max(70*scale, z-120*scale)
            structure.append(rod(point(a,R,seat),point(a,r1,seat),65*scale))
            if j and seat > 800*scale:
                structure.append(rod(point(a,R,seat-650*scale),point(a,r1-80*scale,seat),51*scale))
        treads.append(sector([(r0,z),(r1,z),(r1,z-51*scale),(r0,z-51*scale)], a, 100/steps))
    treads.append(sector([(R,H),(r1,H),(r1,H-120*scale),(R,H-120*scale)],20,10))
    feature(access,'Treads','Helical treads and landing  /  illustrative', treads, graphite, basis)
    intervals = max(6,min(80,math.ceil(math.radians(100)*r1/(1300*scale))))
    for r in (r0,r1):
        for j in range(intervals+1):
            a, z = 130-100*j/intervals, H*j/intervals
            guards.append(rod(point(a,r,z),point(a,r,z+1100*scale),23*scale))
            if j:
                for off in (580,1100,-80):
                    start = point(a+100/intervals,r,max(60*scale,z-H/intervals+off*scale))
                    end = point(a,r,max(60*scale,z+off*scale))
                    if off < 0:
                        structure.append(rod(start,end,54*scale))
                    else:
                        guards.append(rod(start,end,22*scale))
    for a,b in ((30,25),(25,20)):
        guards.append(rod(point(b,r1,H),point(b,r1,H+1100*scale),23*scale))
        for off in (560,1100):
            guards.append(rod(point(a,r1,H+off*scale),point(b,r1,H+off*scale),22*scale))
    for off in (560,1100):
        guards.append(rod(point(20,r1,H+off*scale),point(20,R,H+off*scale),22*scale))
    feature(access,'Stringers','Stair stringer symbols',structure, graphite,basis)
    feature(access,'Handrails','Stair and landing rails',guards,yellow,basis)
    if closed:
        # Leave the 20 to 30 degree landing gap open.
        guards = []
        edge_r = R-80*scale
        for off in (70,560,1100):
            arc = Part.makeTorus(edge_r,(50 if off == 70 else 27)*scale,V(0,0,H+(off+35)*scale),Z,0,360,350)
            arc.rotate(O,Z,70)
            guards.append(arc)
        posts = max(18,min(128,math.ceil(2*math.pi*R/1550)))
        for j in range(posts+1):
            a = 30 + 350*j/posts
            guards.append(rod(point(a,edge_r,H), point(a,edge_r,H+1135*scale),37*scale))
        feature(access,'PerimeterRails','Roof perimeter  /  landing gap', guards, yellow,basis)

if SPEC['level'] is not None and 0 < float(SPEC['level'])*1000 <= H:
    datum = group('Reference','06  /  Reference geometry',root)
    level = float(SPEC['level'])*1000
    plane = sector([(0,level), (R-max(T),level)], 0, 360)
    feature(datum, 'LiquidLevel', 'Liquid datum  /  %g mm'%level, plane, (0.04,0.51,0.80),
            'Entered level only. Reference surface, no liquid simulation.',55)
doc.recompute()
if App.GuiUp:
    import FreeCADGui as Gui
    view = Gui.activeDocument().activeView()
    view.viewAxonometric()
    view.fitAll()
App.Console.PrintMessage('Revision 067  |  Concept assembly. Review each group before Save As or STEP export.\\n')
`;
  const api = {macro,data:publicData,geometryScript:()=>HEADER+BODY};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Cad61 = api;
})(globalThis);
