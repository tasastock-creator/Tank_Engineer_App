'use strict';
// The page supplies geometry only. All programs, scripts and output locations
// are selected locally, outside the HTTP request. No shell or network service.
const fs = require('node:fs');
const files = fs.promises;
const path = require('node:path');
const os = require('node:os');
const {randomBytes} = require('node:crypto');
const {spawn} = require('node:child_process');
const {pipeline} = require('node:stream/promises');
const {TextDecoder} = require('node:util');

const HOST = '127.0.0.1:8751', BASE = 'http://' + HOST;
const MAX_INPUT = 256 * 1024;
const ENGINE = __dirname;
const WORKER = path.join(ENGINE, 'worker.py');
const CONFIG = path.resolve(ENGINE, '..', 'freecad-path.txt');
const WINDOWS = process.platform === 'win32', MAC = process.platform === 'darwin';
const CMD = WINDOWS ? ['FreeCADCmd.exe'] : ['FreeCADCmd', 'freecadcmd', 'freecadcmd-python3'];
const GUI = WINDOWS ? ['FreeCAD.exe'] : ['FreeCAD', 'freecad', 'freecad-python3'];
const PROBE = '/__freecad66/probe', BUILD = '/__freecad66/build', OPEN = '/__freecad66/open';
let busy = false;
class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function send(res, status, body) {
  if (res.destroyed || res.writableEnded) return;
  if (res.headersSent) { res.destroy(); return; }
  const b = Buffer.from(JSON.stringify(body));
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Content-Length':b.length});
  res.end(b);
}

function executable(file) {
  try {
    if (!path.isAbsolute(file) || !fs.statSync(file).isFile()) return false;
    fs.accessSync(file, fs.constants.X_OK);
    return true;
  } catch { return false; }
}
function isGui(file) {
  return GUI.some(name => path.basename(file).toLowerCase() === name.toLowerCase());
}
function candidates(dirs, names) {
  return dirs.flatMap(d => names.map(n => path.join(d,n)));
}
function appDirs(app) {
  return ['MacOS','Resources/bin','bin','Resources'].map(d => path.join(app,'Contents',d));
}
function subdirs(dir, match) {
  try {
    return fs.readdirSync(dir).filter(s=>match.test(s)).sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(s=>path.join(dir,s));
  } catch { return []; }
}
function standardDirs() {
  let dirs = [];
  if (WINDOWS) {
    for (const base of [process.env.ProgramW6432, process.env.ProgramFiles, process.env['ProgramFiles(x86)'],
       process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA,'Programs')]) {
      if (base && path.isAbsolute(base))
        dirs.push(...subdirs(base,/^FreeCAD(?:[ ._-].*)?$/i).map(d=>path.join(d,'bin')));
    }
  } else if (MAC) {
    for (const dir of ['/Applications',path.join(os.homedir(),'Applications')]) {
      dirs.push(...appDirs(path.join(dir,'FreeCAD.app')));
      for (const app of subdirs(dir,/^FreeCAD[ ._-].*\.app$/i)) dirs.push(...appDirs(app));
    }
    dirs.push('/opt/homebrew/bin','/usr/local/bin');
  } else {
    dirs.push('/usr/bin','/usr/local/bin','/usr/lib/freecad/bin','/opt/FreeCAD/bin');
  }
  dirs.push(...(process.env.PATH||'').split(path.delimiter).filter(d=>path.isAbsolute(d)));
  return [...new Set(dirs)];
}
function override(value, guiOnly) {
  let p = String(value).trim().replace(/^"([^"]+)"$/, '$1').replace(/[\\/]+$/,'');
  if (!path.isAbsolute(p) || /[\x00-\x1f]/.test(p))
    throw new Problem(503,'Set an absolute local path to the installed FreeCAD application.');
  if (MAC && /\.app$/i.test(p)) {
    const dirs = appDirs(p);
    p = (!guiOnly && candidates(dirs,CMD).find(executable)) || candidates(dirs,GUI).find(executable) || '';
  }
  const names = guiOnly ? GUI : [...GUI,...CMD];
  if (!names.some(n=>n.toLowerCase() === path.basename(p).toLowerCase()) || !executable(p))
    throw new Problem(503,'Check the configured FreeCAD path. Select the installed FreeCAD or FreeCADCmd executable.');
  return p;
}
function detect(needsGui) {
  let configured = process.env.TEP_FREECAD_CMD;
  if (!configured && fs.existsSync(CONFIG)) {
    try {
      if (fs.statSync(CONFIG).size>4096) throw new Error();
      configured = fs.readFileSync(CONFIG,'utf8').trim();
    } catch { throw new Problem(503,'Check freecad-path.txt beside the desktop launcher.'); }
  }
  const dirs = standardDirs();
  const cmd = configured ? override(configured,false) :
    candidates(dirs,CMD).find(executable) || candidates(dirs,GUI).find(executable);
  if (!cmd) throw new Problem(503,'FreeCAD was not found. Install FreeCAD or set its absolute path in freecad-path.txt beside the launcher.');
  let gui;
  if (needsGui) {
    const app = cmd.match(/^(.*\.app)\/Contents\//i);
    const adjacent = [path.dirname(cmd),...(app?appDirs(app[1]):[])];
    gui = process.env.TEP_FREECAD_GUI ? override(process.env.TEP_FREECAD_GUI,true) :
      isGui(cmd) ? cmd : candidates([...adjacent,...dirs],GUI).find(executable);
    if (!gui) throw new Problem(503,'The FreeCAD desktop application was not found. Download the CAD package or set TEP_FREECAD_GUI.');
  }
  return {cmd,gui};
}
async function payload(req, probe) {
  const ct = req.headers['content-type'] || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*"?utf-8"?)?$/i.test(ct) || 'content-encoding' in req.headers)
    throw new Problem(415,'Use UTF-8 JSON.');
  const len = Number(req.headers['content-length']);
  if ('transfer-encoding' in req.headers || !/^[0-9]{1,12}$/.test(req.headers['content-length']) || len < 1)
    throw new Problem(400,'A JSON body with a known length is required.');
  if (len>MAX_INPUT) throw new Problem(413,'The CAD request exceeds 256 KiB.');
  const chunks=[];
  let n=0;
  for await (const chunk of req) {
    n+=chunk.length;
    if (n>len || n>MAX_INPUT) throw new Problem(413,'The CAD request exceeds its declared size.');
    chunks.push(chunk);
  }
  if (n!==len) throw new Problem(400,'Incomplete request.');
  const raw = Buffer.concat(chunks);
  let data;
  try {
    data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw), (_,v)=>{
      if(typeof v==='number'&&!Number.isFinite(v)) throw new Error();
      return v;
    });
  }
  catch { throw new Problem(400,'Invalid JSON.'); }
  if (!data || typeof data!=='object' || Array.isArray(data) ||
      (probe ? Object.keys(data).length>0 : typeof data.D!=='number'||typeof data.H!=='number'))
    throw new Problem(400,'Expected a tank geometry object or an empty probe.');
  return {raw,data};
}

function execute(cmd, work, probe, res) {
  return new Promise((resolve,reject)=>{
    // Only the fixed packaged worker is passed to FreeCAD, never submitted code.
    const env={...process.env,TEP_WORK:work,TEP_ENGINE:ENGINE,PYTHONNOUSERSITE:'1',PYTHONDONTWRITEBYTECODE:'1'};
    delete env.PYTHONHOME; delete env.PYTHONPATH; delete env.PYTHONSTARTUP;
    const child=spawn(cmd,isGui(cmd)?['--console',WORKER]:[WORKER],{
      cwd:work,env,stdio:'ignore',shell:false,detached:!WINDOWS,windowsHide:true
    });
    let stopped;
    function stop(error) {
      if (stopped || !child.pid || child.exitCode!==null || child.signalCode!==null) return;
      stopped=error;
      try {
        if (WINDOWS) child.kill('SIGKILL');
        else process.kill(-child.pid,'SIGKILL');
      } catch { try { child.kill('SIGKILL'); } catch {} }
    }
    const cancel=()=>stop(new Problem(499,'CAD request cancelled.'));
    const timer=setTimeout(()=>stop(new Problem(504,'FreeCAD timed out. Try a simpler layout or the macro export.')),probe?30000:180000);
    res.once('close',cancel);
    process.once('exit',cancel);
    if(res.destroyed) cancel();
    child.once('error',()=>{stopped=new Problem(503,'FreeCAD could not start. Check the local installation and application permissions.');});
    child.once('close',code=>{
      clearTimeout(timer);res.removeListener('close',cancel);process.removeListener('exit',cancel);
      if(stopped) reject(stopped);else resolve(code);
    });
  });
}
async function readResult(name) {
  try {
    const st=await files.lstat(name);
    if (!st.isFile() || st.size>1024*1024) return null;
    return JSON.parse(await files.readFile(name,'utf8'));
  } catch { return null; }
}
async function checkedFile(name) {
  const st=await files.lstat(name);
  if (!st.isFile() || st.size < 10) throw new Problem(500,'FreeCAD did not create a complete output.');
  return st.size;
}
async function openDocument(gui,work,tag) {
  const dir=path.join(os.homedir(),'Documents','Tank Engineer','FreeCAD');
  const stem=String(tag||'Tank').replace(/[^A-Za-z0-9_-]+/g,'_').slice(0,55);
  const dest=path.join(dir,'Tank-'+stem+'-R051-'+randomBytes(6).toString('hex')+'.FCStd');
  await files.mkdir(dir,{recursive:true,mode:0o700});
  await files.copyFile(path.join(work,'Tank.FCStd'),dest,fs.constants.COPYFILE_EXCL);
  if(!WINDOWS) await files.chmod(dest,0o600);
  await new Promise((resolve,reject)=>{
    const child=spawn(gui,[dest],{cwd:dir,detached:true,stdio:'ignore',shell:false});
    child.once('error',()=>reject(new Problem(503,'The native document was saved but FreeCAD could not start. Check Documents/Tank Engineer/FreeCAD.')));
    child.once('spawn',()=>{child.unref();resolve();});
  });
  return dest;
}
async function handle(req,res) {
  let work,owned=false;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  const failure=(status,error)=>send(res,status,{ok:false,error});
  try {
    const headers=req.headers,route=req.url;
    // The default HTTP parser retains just the first Host and Content-Type.
    const keys=req.rawHeaders.filter((_,i)=>i%2===0).map(s=>s.toLowerCase());
    if (['host','content-type','origin','x-tank-engineer','sec-fetch-site'].some(k=>keys.indexOf(k)!==keys.lastIndexOf(k)))
      return failure(400,'Repeated HTTP request fields.');
    if (headers.host!==HOST || headers.origin!==BASE || headers['x-tank-engineer']!=='66' ||
        (headers['sec-fetch-site'] && headers['sec-fetch-site']!=='same-origin'))
      return failure(403,'Use Tank Engineer on this computer.');
    if (req.method!=='POST') return failure(405,'Use POST.');
    if (![PROBE,BUILD,OPEN].includes(route)) return failure(404,'Unknown CAD action.');
    const probe=route===PROBE;
    const {raw,data}=await payload(req,probe);
    if (res.destroyed) return;
    if (busy) return failure(409,'A FreeCAD job is already running. Wait for it to finish.');
    busy=owned=true;
    const {cmd,gui}=detect(route===OPEN);
    work=await files.mkdtemp(path.resolve(os.tmpdir(),'tank-engineer-'));
    if (!probe) await files.writeFile(path.join(work,'input.json'),raw,{flag:'wx',mode:0o600});
    const code=await execute(cmd,work,probe,res);
    const issue=await readResult(path.join(work,'error.json'));
    if (issue) throw new Problem(422,String(issue.error||'The CAD worker rejected this geometry.').slice(0,500));
    const report=await readResult(path.join(work,probe?'probe.json':'report.json'));
    if (code!==0 || !report || report.ok!==true || !report.version)
      throw new Problem(503,'FreeCAD could not complete its checks. Check the installation and the local worker files.');
    const version=String(report.version).replace(/[^\x20-\x7e]/g,'').slice(0,100);
    if (probe) return send(res,200,{ok:true,version,engine:path.basename(cmd)});
    if (!Number.isSafeInteger(report.parts) || report.parts<1) throw new Problem(422,'No verified CAD components were produced.');
    const zip=path.join(work,'Tank.zip');
    await checkedFile(path.join(work,'Tank.FCStd'));await checkedFile(path.join(work,'Tank.step'));
    const len=await checkedFile(zip);
    if (res.destroyed) return;
    if (route===OPEN) return send(res,200,{ok:true,version,parts:report.parts,path:await openDocument(gui,work,data.tag)});
    res.writeHead(200,{
      'Content-Type':'application/zip','Content-Length':len,
      'Content-Disposition':'attachment; filename="Tank-R051-FreeCAD.zip"',
      'X-FreeCAD-Version':version,'X-FreeCAD-Parts':String(report.parts),
      'X-FreeCAD-Solids':String(Number(report.solids)||0)
    });
    busy=owned=false;  // The worker has exited. File streams have independent private directories.
    await pipeline(fs.createReadStream(zip),res);
  } catch(err) {
    if (err instanceof Problem) failure(err.status,err.message);
    else failure(500,'The local FreeCAD transfer failed. Check available space and access to the destination folder.');
  } finally {
    if (!req.readableEnded && !req.destroyed) req.resume();
    if (owned) busy=false;
    if (work) try { await files.rm(work,{recursive:true,force:true,maxRetries:3}); } catch { console.warn('Close any files in the temporary CAD directory before removing it.'); }
  }
}
module.exports={handle};
