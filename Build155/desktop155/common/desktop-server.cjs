'use strict';
/* Tank Engineer Pro Build 155 Revision 068 local-only desktop launcher. No package dependencies. */
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const HOST='127.0.0.1',PORT=8751,BASE='http://'+HOST+':'+PORT,MARKER='Tank Engineer Pro Build 155 Revision 068 Desktop',ROOT=path.join(__dirname,'web');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.wasm':'application/wasm','.gz':'application/gzip','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'};
const files=new Map();
function scan(dir,relative=''){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const key=relative+'/'+item.name,full=path.join(dir,item.name);if(item.isDirectory())scan(full,key);else if(item.isFile()&&types[path.extname(item.name)])files.set(key,{full,type:types[path.extname(item.name)]})}}
scan(ROOT);if(!files.has('/index.html'))throw Error('App files missing; extract the complete ZIP before starting.');
const startPage=fs.readFileSync(files.get('/index.html').full,'utf8');
if(!files.has('/rev002.css') || !/Revision\s+068/i.test(startPage))
  throw Error('Build 155 Revision 068 web files are missing or outdated. Extract the complete ZIP to a new folder.');
const openBrowser=()=>{if(process.argv.includes('--no-browser'))return;const argv=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',BASE+'/index.html?rev=068']:process.platform==='darwin'?['open',BASE+'/index.html?rev=068']:['xdg-open',BASE+'/index.html?rev=068'];try{const child=spawn(argv[0],argv.slice(1),{stdio:'ignore',detached:true,windowsHide:true});child.on('error',()=>console.log('Open manually: '+BASE+'/index.html?rev=068'));child.unref()}catch{console.log('Open manually: '+BASE+'/index.html?rev=068')}};
function headers(res,status,type,length){res.writeHead(status,{'Content-Type':type,'Content-Length':length,'Cache-Control':'no-store, no-cache, must-revalidate','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})}
function reply(req,res,status,value,type='text/plain; charset=utf-8'){let b=Buffer.from(value);headers(res,status,type,b.length);res.end(req.method==='HEAD'?undefined:b)}
let busy110=false;
function solve(req,res){
 const h=req.headers,size=Number(h['content-length']);
 if(req.method!=='POST'||h.origin!==BASE||h['x-tank-engineer']!=='110'||h['content-type']!=='application/json'||h['transfer-encoding'])return reply(req,res,403,'Forbidden');
 if(!(size>0&&size<16000))return reply(req,res,400,'Invalid length');
 let data='';req.setEncoding('utf8');req.on('data',v=>data+=v);
 req.on('end',()=>{
  if(busy110)return reply(req,res,409,'Solver busy');
  busy110=true;
  const win=process.platform==='win32',exe=process.env.TANK_PYTHON||(win?'py':'python3');
  const args=[...(win&&!process.env.TANK_PYTHON?['-3']:[]),'-B',path.join(__dirname,'study110.py'),'--pipe'];
  const cp=require('child_process').execFile(exe,args,{maxBuffer:5000000,timeout:1250000,windowsHide:true},(err,out)=>{
   busy110=false;
   if(err)return reply(req,res,422,'Check Python, ccx, inputs and mesh. Export request for individual logs.');
   reply(req,res,200,out,'application/json')
  });
  cp.stdin?.on('error',()=>{});cp.stdin?.end(data);
 })
}
const server=http.createServer({requestTimeout:10000,headersTimeout:5000},(req,res)=>{
 if(req.headers.host!==HOST+':'+PORT)return reply(req,res,403,'Forbidden host');
 if(req.url==='/__study110')return solve(req,res);
 if(req.url.startsWith('/__freecad66/'))return require('./freecad/bridge.cjs').handle(req,res);
 if(!['GET','HEAD'].includes(req.method))return reply(req,res,405,'Read-only local server');
 const pathname=(req.url||'').split('?')[0];
 if(pathname==='/__tank_engineer_desktop')return reply(req,res,200,MARKER);
 const item=files.get(pathname==='/'?'/index.html':pathname);if(!item)return reply(req,res,404,'Not found');
 let stat;try{stat=fs.statSync(item.full)}catch{return reply(req,res,404,'Not found')}
 headers(res,200,item.type,stat.size);if(req.method==='HEAD')return res.end();
 const stream=fs.createReadStream(item.full);stream.on('error',()=>res.destroy());stream.pipe(res)
});
server.on('error',err=>{if(err.code!=='EADDRINUSE'){console.error(err.message);process.exitCode=1;return}const req=http.get(BASE+'/__tank_engineer_desktop',{timeout:2000},res=>{let body='';res.on('data',chunk=>{if(body.length<256)body+=chunk});res.on('end',()=>{if(res.statusCode===200&&body===MARKER){console.log('Tank Engineer is already running: '+BASE+'/index.html?rev=068');openBrowser()}else{console.error('Revision 068 NOT started: port 8751 is occupied. Stop the previous Tank Engineer Terminal or command window (Ctrl+C), then run this launcher again. Do not clear browser data.');process.exitCode=1}})});req.on('timeout',()=>req.destroy());req.on('error',()=>{console.error('Port 8751 is in use and could not be verified.');process.exitCode=1})});
server.listen(PORT,HOST,()=>{console.log(MARKER+'\nOpen: '+BASE+'/index.html?rev=068\nKeep this window open while using Tank Engineer. Press Ctrl+C to stop.');openBrowser()});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),1000).unref()});
