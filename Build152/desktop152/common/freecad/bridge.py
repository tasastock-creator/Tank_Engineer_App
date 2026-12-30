"""Same-origin FreeCAD bridge for the Python portable launcher. Standard library only."""
import json, os, re, shutil, secrets, signal, subprocess, sys, tempfile, threading
from pathlib import Path

ENGINE = Path(__file__).resolve().parent
WORKER = ENGINE / 'worker.py'
CONFIG = ENGINE.parent / 'freecad-path.txt'
WIN = sys.platform == 'win32'
MAC = sys.platform == 'darwin'
CMD = ('FreeCADCmd.exe',) if WIN else ('FreeCADCmd','freecadcmd','freecadcmd-python3')
GUI = ('FreeCAD.exe',) if WIN else ('FreeCAD','freecad','freecad-python3')
HOST = '127.0.0.1:8751'
LOCK = threading.Lock()

class Problem(Exception):
    def __init__(self,status,text):
        self.status=status
        super().__init__(text)

def appdirs(app):
    return [app/'Contents'/loc for loc in ('MacOS','Resources/bin','bin','Resources')]

def variants(base,pattern):
    try:
        return sorted((a for a in base.iterdir() if re.fullmatch(pattern,a.name,re.I)),
                      key=lambda p: [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)',p.name)],reverse=True)
    except OSError:
        return []

def standard_dirs():
    dirs=[]
    if WIN:
        for key in ('ProgramW6432','ProgramFiles','ProgramFiles(x86)','LOCALAPPDATA'):
            if not os.environ.get(key): continue
            base=Path(os.environ[key])
            if key=='LOCALAPPDATA':base=base/'Programs'
            dirs.extend(f/'bin' for f in variants(base,r'FreeCAD(?:[ ._-].*)?'))
    elif MAC:
        for base in (Path('/Applications'), Path.home()/'Applications'):
            dirs.extend(appdirs(base/'FreeCAD.app'))
            for v in variants(base,r'FreeCAD[ ._-].*\.app'):dirs.extend(appdirs(v))
        dirs.extend([Path('/opt/homebrew/bin'),Path('/usr/local/bin')])
    else:
        dirs.extend(map(Path,('/usr/bin','/usr/local/bin','/usr/lib/freecad/bin','/opt/FreeCAD/bin')))
    dirs.extend(Path(d) for d in os.get_exec_path() if Path(d).is_absolute())
    return list(dict.fromkeys(dirs))

def executable(p):
    return p.is_absolute() and p.is_file() and os.access(str(p),os.X_OK)

def pick(dirs,names):
    return next((d/n for d in dirs for n in names if executable(d/n)),None)

def gui(p):
    return p.name.lower() in {n.lower() for n in GUI}

def configured(value,gui_only=False):
    p=Path(value.strip().strip('"'))
    if not p.is_absolute() or re.search(r'[\x00-\x1f]',str(p)):
        raise Problem(503,'Set an absolute path to your local FreeCAD installation.')
    if MAC and p.suffix.lower()=='.app':
        p=(None if gui_only else pick(appdirs(p),CMD)) or pick(appdirs(p),GUI)
    names=GUI if gui_only else GUI+CMD
    if not p or p.name.lower() not in {n.lower() for n in names} or not executable(p):
        raise Problem(503,'Check the configured path to the FreeCAD application or FreeCADCmd executable.')
    return p

def detect(open_app):
    choice=os.getenv('TEP_FREECAD_CMD')
    if not choice and CONFIG.is_file():
        try:
            if CONFIG.stat().st_size>4096:raise ValueError
            choice=CONFIG.read_text(encoding='utf-8-sig').strip()
        except (OSError,ValueError):
            raise Problem(503,'Check freecad-path.txt beside the launcher.')
    dirs=standard_dirs()
    cmd=configured(choice) if choice else pick(dirs,CMD) or pick(dirs,GUI)
    if not cmd:
        raise Problem(503,'FreeCAD was not found. Install FreeCAD or set its absolute path in freecad-path.txt beside the launcher.')
    app=None
    if open_app:
        setting=os.getenv('TEP_FREECAD_GUI')
        adjacent=[cmd.parent]
        for parent in cmd.parents:
            if parent.suffix.lower()=='.app':adjacent.extend(appdirs(parent))
        app=configured(setting,True) if setting else cmd if gui(cmd) else pick(adjacent+dirs,GUI)
        if not app:raise Problem(503,'The desktop FreeCAD application is missing. Download the package or set TEP_FREECAD_GUI.')
    return cmd,app

def execute(cmd,work,probe):
    env=dict(os.environ,TEP_ENGINE=str(ENGINE),TEP_WORK=str(work),PYTHONNOUSERSITE='1',PYTHONDONTWRITEBYTECODE='1')
    for k in ['PYTHONHOME','PYTHONPATH','PYTHONSTARTUP']:env.pop(k,None)
    argv=[str(cmd)]+(['--console'] if gui(cmd) else [])+[str(WORKER)]
    try:
        proc=subprocess.Popen(argv,cwd=str(work),env=env,shell=False,stdin=subprocess.DEVNULL,
             stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=not WIN,
             creationflags=subprocess.CREATE_NO_WINDOW if WIN else 0)
    except OSError:
        raise Problem(503,'FreeCAD could not start. Check the installation and application permissions.')
    try:
        return proc.wait(timeout=30 if probe else 180)
    except subprocess.TimeoutExpired:
        try:
            if WIN:proc.kill()
            else:os.killpg(proc.pid,signal.SIGKILL)
        except OSError:proc.kill()
        proc.wait()
        raise Problem(504,'FreeCAD timed out. Try a simpler assembly or export a macro.')

def result(work,name):
    p=work/name
    if p.is_symlink() or not p.is_file() or p.stat().st_size>1048576:return {}
    try:
        data=json.loads(p.read_text(encoding='utf-8'))
        return data if isinstance(data,dict) else {}
    except ValueError:return {}

def open_file(work,app,tag):
    folder=Path.home()/'Documents'/'Tank Engineer'/'FreeCAD'
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    stem=re.sub('[^a-zA-Z0-9_-]+','_',str(tag or 'Tank'))[:55]
    dest=folder/('Tank-'+stem+'-R051-'+secrets.token_hex(6)+'.FCStd')
    with (work/'Tank.FCStd').open('rb') as src, dest.open('xb') as out:
        if not WIN:os.chmod(str(dest),0o600)
        shutil.copyfileobj(src,out)
    try:
        subprocess.Popen([str(app),str(dest)],stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,
                         shell=False,cwd=str(folder),start_new_session=not WIN,creationflags=subprocess.DETACHED_PROCESS if WIN else 0)
    except OSError:
        raise Problem(503,'File saved in Documents/Tank Engineer/FreeCAD. Start FreeCAD manually.')
    return str(dest)

def receive(h,probe):
    def one(name):
        values=h.headers.get_all(name,[])
        return values[0] if len(values)==1 else ''
    if (one('Host')!=HOST or one('Origin')!='http://'+HOST or one('X-Tank-Engineer')!='66'
        or ('Sec-Fetch-Site' in h.headers and one('Sec-Fetch-Site')!='same-origin')):
        raise Problem(403,'Use Tank Engineer on this computer.')
    if not re.fullmatch(r'application/json(?:\s*;\s*charset\s*=\s*"?utf-8"?)?',one('Content-Type'),re.I) or 'Content-Encoding' in h.headers:
        raise Problem(415,'Use UTF-8 JSON.')
    length=one('Content-Length')
    if 'Transfer-Encoding' in h.headers or not re.fullmatch('[0-9]{1,12}',length) or int(length)<1:
        raise Problem(400,'A JSON body with a known length is required.')
    if int(length)>262144:raise Problem(413,'The CAD request exceeds 256 KiB.')
    raw=h.rfile.read(int(length))
    try:
        if len(raw)!=int(length):raise ValueError()
        data=json.loads(raw.decode('utf-8-sig'))
        if not isinstance(data,dict) or (bool(data) if probe else any(type(data.get(k)) not in (float,int) for k in ('D','H'))):raise ValueError()
        json.dumps(data,allow_nan=False)
    except (ValueError,RecursionError):
        raise Problem(400,'Expected a tank geometry object or an empty probe.')
    return raw,data

def respond(h,status,**data):
    h.answer(status,'application/json; charset=utf-8',json.dumps(data).encode())

def handle(h):
    h.close_connection=True
    probe=h.path=='/__freecad66/probe'
    opening=h.path=='/__freecad66/open'
    try:
        if not (probe or opening or h.path=='/__freecad66/build'):raise Problem(404,'Unknown CAD action.')
        raw,data=receive(h,probe)
        if not LOCK.acquire(False):raise Problem(409,'A FreeCAD job is already running. Wait for it to finish.')
        try:
            cmd,app=detect(opening)
            with tempfile.TemporaryDirectory(prefix='tank-engineer-') as folder:
                work=Path(folder)
                if not probe:(work/'input.json').write_bytes(raw)
                code=execute(cmd,work,probe)
                issue=result(work,'error.json')
                if issue:raise Problem(422,str(issue.get('error') or 'FreeCAD rejected the geometry.')[:500])
                report=result(work,'probe.json' if probe else 'report.json')
                if code or report.get('ok') is not True or not report.get('version'):
                    raise Problem(503,'FreeCAD could not complete its checks. Verify the installation and the local worker files.')
                version=re.sub(r'[^\x20-\x7e]','',str(report['version']))[:100]
                if probe:return respond(h,200,ok=True,version=version,engine=cmd.name)
                parts=report.get('parts')
                if type(parts)!=int or parts<1:raise Problem(422,'No verified CAD components were produced.')
                for name in ('Tank.FCStd','Tank.step','Tank.zip'):
                    file=work/name
                    if not file.is_file() or file.is_symlink() or file.stat().st_size<10:raise Problem(500,'Incomplete output from FreeCAD.')
                if opening:
                    return respond(h,200,ok=True,version=version,parts=parts,path=open_file(work,app,data.get('tag')))
                h.connection.settimeout(60)
                h.cad_headers={'X-FreeCAD-Version':version,'X-FreeCAD-Parts':str(parts),'X-FreeCAD-Solids':str(int(report.get('solids',0))),
                    'Content-Disposition':'attachment; filename="Tank-R051-FreeCAD.zip"'}
                h.answer(200,'application/zip',file=work/'Tank.zip')
        finally:LOCK.release()
    except (BrokenPipeError,ConnectionResetError):return
    except Problem as exc:respond(h,exc.status,ok=False,error=str(exc))
    except (OSError,ValueError,TypeError):respond(h,500,ok=False,error='Local transfer failed. Check the FreeCAD installation and available disk space.')
