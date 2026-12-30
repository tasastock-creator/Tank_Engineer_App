"""Tank Engineer Pro 051. Local research worker, SI (m, kg, s, Pa)."""
from pathlib import Path
import json,math,sys,os,subprocess,shutil,tempfile,hashlib,statistics
def check(ok,why):
    if not ok: raise ValueError(why)
def number(x):return type(x) in (float,int) and math.isfinite(x) and abs(x)<=1e10
def validate(q):
    keys='D H t level rho steel E nu k cp alpha ref inside outside hi ho time n m solar azimuth pressure wind'.split()
    check(type(q)==dict and set(q)==set(keys) and all(number(v) for v in q.values()),'Invalid numerical study')
    for key in 't rho steel E k cp hi ho time'.split():check(q[key]>0,'Missing '+key)
    check(0.1<=q['D']<=200 and 0.1<=q['H']<=100 and 0<q['level']<=q['H'] and .1<=q['t']<=min(100,40*q['D']),'Geometry outside study limits')
    check(q['n'] in (24,48,72,96) and q['m'] in (12,24,36,48) and type(q['n'])==type(q['m'])==int,'Mesh outside study limits')
    check(0<=q['nu']<.5 and 0<=q['alpha']<=100 and 0<=q['solar']<=5000 and 0<=q['pressure']<=100 and 0<=q['wind']<=20 and 0<=q['azimuth']<=360 and 1<=q['time']<=604800 and all(-273<q[k]<=1500 for k in ['ref','inside','outside']),'Study conditions invalid')
def build(q):
    validate(q)
    n,m=q['n'],q['m']
    R=q['D']/2; t=q['t']/1000; h=q['H']/m
    # Include a mesh ring at the liquid interface.
    L=q['level']; lo=m if L==q['H'] else min(m-1,max(1,round(L/h)))
    if L<q["H"]:
        lo=min(m-6,max(6,round(m*math.sqrt(L)/(math.sqrt(L)+math.sqrt(q["H"]-L)))))
        zs=[L*(1-((lo-i)/lo)**2.4) for i in range(lo+1)]+[L+(q["H"]-L)*(i/(m-lo))**2.4 for i in range(1,m-lo+1)]
    else:zs=[L*i/lo for i in range(lo+1)]
    check(min(b-a for a,b in zip(zs,zs[1:]))>1e-5,'Level too close to mesh boundary')
    def idx(i,j,r):return 1+(i*n+j%n)*2+r
    nodes=[];cells=[];film=[];sun=[];loads=[]
    for i,z in enumerate(zs):
        for j in range(n):
            a=math.tau*j/n
            for r in (R-t,R):nodes.append((r*math.cos(a),r*math.sin(a),z))
            if i==m:continue
            cells.append([idx(l,j+dj,r) for l in [i,i+1] for dj,r in [(0,0),(0,1),(1,1),(1,0)]])
            e=len(cells);mid=(zs[i]+zs[i+1])/2
            if i<lo:
                film.append(f"{e},F6,{q['inside']},{q['hi']}")
            film.append(f"{e},F4,{q['outside']},{q['ho']}")
            fac=max(0,math.cos(a+math.pi/n-math.radians(q['azimuth'])))
            if q['solar']*fac>0:sun.append(f"{e},S4,{fac*q['solar']:.10g}")
            p=max(0,L-mid)*9.80665*q['rho']+q['pressure']*1000
            if p>0:loads.append(f"{e},P6,{p:.10g}")
            if q['wind']*fac>0:loads.append(f"{e},P4,{fac*q['wind']*1000:.10g}")
    ns=[str(i+1)+','+','.join(f'{v:.12g}' for v in pt) for i,pt in enumerate(nodes)]
    es=[str(i+1)+','+','.join(map(str,pt)) for i,pt in enumerate(cells)]
    def mesh(kind):
        return ['*HEADING','Tank Engineer Pro study SI','*NODE,NSET=ALLN']+ns+['*ELEMENT,TYPE='+kind+',ELSET=WALL']+es+['*NSET,NSET=BASE,GENERATE',f'1,{2*n},1','*SOLID SECTION,ELSET=WALL,MATERIAL=METAL','*MATERIAL,NAME=METAL','*DENSITY',str(q['steel'])]
    T=q['time']
    heat=mesh('DC3D8')+['*CONDUCTIVITY',str(q['k']),'*SPECIFIC HEAT',str(q['cp']),'*INITIAL CONDITIONS,TYPE=TEMPERATURE',f"ALLN,{q['ref']}",'*STEP,INC=1000','*HEAT TRANSFER',f'{T/10},{T},{T/100000},{T/10}','*FILM']+film+(['*DFLUX']+sun if sun else [])+['*NODE PRINT,NSET=ALLN,FREQUENCY=1','NT','*NODE FILE','NT','*END STEP']
    def solid(temps):
        return mesh('C3D8I')+['*ELASTIC',f"{q['E']*1e6:.10g},{q['nu']}",'*EXPANSION',f"{q['alpha']*1e-6:.10g}",'*INITIAL CONDITIONS,TYPE=TEMPERATURE',f"ALLN,{q['ref']}",'*BOUNDARY','BASE,1,3','*STEP','*STATIC','*TEMPERATURE']+[f'{i},{v[0]}' for i,v in sorted(temps.items())]+['*DLOAD','WALL,GRAV,9.80665,0,0,-1']+loads+['*NODE PRINT,NSET=ALLN','U','*NODE PRINT,NSET=BASE','RF','*EL PRINT,ELSET=WALL','S','*NODE FILE','U','*EL FILE','S','*END STEP']
    msh=['$MeshFormat','2.2 0 8','$EndMeshFormat','$PhysicalNames','1','3 1 "WALL"','$EndPhysicalNames','$Nodes',str(len(nodes))]+[v.replace(',',' ') for v in ns]+['$EndNodes','$Elements',str(len(es))]+[s.replace(',',' 5 2 1 1 ',1).replace(',',' ') for s in es]+['$EndElements']
    return nodes,cells,zs,heat,solid,msh
def solve(folder,name,lines):
    (folder/(name+'.inp')).write_text('\n'.join(lines)+'\n')
    cmd=os.environ.get('TANK_CCX') or shutil.which('ccx')
    check(cmd,'Install CalculiX ccx on PATH or set TANK_CCX to its executable')
    with (folder/(name+'.log')).open('w') as log:
        proc=subprocess.run([cmd,'-i',name],cwd=folder,stdout=log,stderr=subprocess.STDOUT,timeout=600)
    raw=(folder/(name+'.log')).read_text(errors='replace')
    check(proc.returncode==0 and 'Job finished' in raw and '*ERROR' not in raw and '*WARNING' not in raw,'Check '+name+'.log for solver errors or warnings')
    return (folder/(name+'.dat')).read_text().splitlines()
def blocks(lines,name,skip):
    rows=[]
    for l in lines:
        if l.strip().lower().startswith(name):
            rows.append({});continue
        if not rows:continue
        fields=l.split()
        if fields and fields[0].isdigit():
            if rows[-1] is not None:rows[-1].setdefault(int(fields[0]),[]).extend(map(float,fields[skip:]))
        elif fields and rows[-1] is not None and name!='temperatures':
            break
    return rows
def run(data,out):
    q=data['study']; nodes,cells,zs,heat,solid,msh=build(q)
    (out/'shell.msh').write_text('\n'.join(msh)+'\n')
    ht=solve(out,'heat',heat)
    series=blocks(ht,'temperatures',1)
    check(len(series)==10 and all(len(v)==len(nodes) for v in series),'Incomplete thermal output')
    temps=series[-1]
    low=min(q['ref'],q['inside'],q['outside'])
    high=max(q['ref'],q['inside'],q['outside']+q['solar']/q['ho'])
    excursion=max(max(low-t[0],t[0]-high,0) for v in series for t in v.values())
    check(excursion<=.5,'Boundary temperatures exceeded by more than 0.5 C. Refine the mesh or revise thermal modelling.')

    static=solve(out,'solid',solid(temps))
    u=blocks(static,'displacements',1)[0];s=blocks(static,'stresses',2)[0];rf=blocks(static,'forces',1)[0]
    check(len(u)==len(nodes) and len(s)==len(cells) and len(rf)==q['n']*2,'Incomplete structural output')
    def mises(a,b,c,d,e,f):return math.sqrt(.5*((a-b)**2+(a-c)**2+(b-c)**2)+3*(d*d+e*e+f*f))/1e6
    results=[]
    for i,cell in enumerate(cells):
        v=s[i+1];check(len(v)==48,'Expected eight stress samples')
        results.append([max(mises(*v[j:j+6]) for j in range(0,len(v),6)),max(math.hypot(*u[k])*1000 for k in cell),statistics.mean(temps[k][0] for k in cell[::4]+cell[3::4]),statistics.mean(temps[k][0] for k in cell[1::4]+cell[2::4])])
    r=q['D']/2
    weight=.5*q['n']*math.sin(math.tau/q['n'])*(r*r-(r-q['t']/1000)**2)*q['H']*q['steel']*9.80665
    # CCX reports internal nodal forces. Subtract tributary mass at fixed nodes.
    weight*=1-zs[1]/2/q['H']
    err=abs(sum(v[2] for v in rf.values())-weight)/weight
    check(err<.01,'Vertical reaction balance above 1%')
    history=[[min(a[0] for a in v.values()),max(a[0] for a in v.values())] for v in series]
    frames=[[[round(sum(frame[k][0] for k in cell[::4]+cell[3::4])/4,6),round(sum(frame[k][0] for k in cell[1::4]+cell[2::4])/4,6)] for cell in cells] for frame in series]
    times=[float(line.split()[-1]) for line in ht if line.strip().lower().startswith('temperatures')]
    check(len(times)==10 and abs(times[-1]-q['time'])<max(.001,q['time']*1e-5),'Incomplete time history')
    res=dict(times=times,frames=frames,scope='Study only. Inspect mesh, residuals and time history. No design approval.',boundaryExcursionC=excursion,job=data['job'],study=q,z=zs,values=results,temperatureRangeByStep=history,verticalResidual=err,sha256={k.name:hashlib.sha256(k.read_bytes()).hexdigest() for k in out.glob('*.inp')})
    (out/'results110.json').write_text(json.dumps(res,allow_nan=False))
    return res
def online(raw):
    check(len(raw)<16000,'Invalid payload')
    data=json.loads(raw)
    check(type(data)==dict and set(data)=={'study','job'} and type(data['job'])==str and len(data['job'])<300,'Invalid job')
    with tempfile.TemporaryDirectory(prefix='TEP-local-') as work:
        return json.dumps(run(data,Path(work)),allow_nan=False).encode()
if __name__=='__main__' and sys.argv[1:]==['--pipe']:
    sys.stdout.buffer.write(online(sys.stdin.buffer.read(16001)))
elif __name__=='__main__':
    src=Path(sys.argv[1]) if len(sys.argv)>1 else Path(input('Path to study JSON: ').strip().strip('"'))
    check(src.stat().st_size<64000,'Study too large')
    data=json.loads(src.read_text(encoding='utf-8-sig'));validate(data['study'])
    folder=Path(tempfile.mkdtemp(prefix='TankStudy-',dir=src.resolve().parent))
    print('Run folder',folder,flush=True)
    run(data,folder)
    print('Import results110.json in Calculation Centre > 3D solver')

