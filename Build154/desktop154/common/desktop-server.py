#!/usr/bin/env python3
"""Tank Engineer Pro Build 154 Revision 067 local-only launcher; Python standard library."""
import http.server, pathlib, re, sys, urllib.request, webbrowser, threading
HOST,PORT='127.0.0.1',8751
BASE='http://127.0.0.1:8751'
MARKER='Tank Engineer Pro Build 154 Revision 067 Desktop'
ROOT=pathlib.Path(__file__).resolve().parent/'web'
TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.wasm':'application/wasm','.gz':'application/gzip','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'}
FILES={'/'+f.relative_to(ROOT).as_posix():(f,TYPES[f.suffix]) for f in ROOT.rglob('*') if f.is_file() and not f.is_symlink() and f.suffix in TYPES}
if '/index.html' not in FILES: sys.exit('App files missing: extract the complete ZIP.')
if '/rev002.css' not in FILES or not re.search(r'Revision\s+067',FILES['/index.html'][0].read_text(encoding='utf-8'),re.I):
    sys.exit('Build 154 Revision 067 web files are missing or outdated. Extract the complete ZIP to a new folder.')
import threading,study110
solve_lock=threading.Lock()
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def setup(self):
        super().setup()
        self.connection.settimeout(5)
    def answer(self,status,ctype,body=None,file=None):
        length=len(body) if body is not None else file.stat().st_size
        self.send_response(status)
        for k,v in {'Content-Type':ctype,'Content-Length':str(length),'Cache-Control':'no-store, no-cache, must-revalidate','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}.items(): self.send_header(k,v)
        for key, value in getattr(self,'cad_headers',{}).items():self.send_header(key,value)
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.end_headers()
        if self.command=='HEAD': return
        if body is not None: self.wfile.write(body)
        else:
            with file.open('rb') as handle:
                while True:
                    chunk=handle.read(65536)
                    if not chunk: break
                    self.wfile.write(chunk)
    def do_GET(self):
        if self.headers.get('Host')!=f'{HOST}:{PORT}': return self.answer(403,'text/plain',b'Forbidden host')
        target=self.path.split('?',1)[0]
        if target=='/__tank_engineer_desktop': return self.answer(200,'text/plain',MARKER.encode())
        if target=='/': target='/index.html'
        if target not in FILES: return self.answer(404,'text/plain',b'Not found')
        file,ctype=FILES[target]
        self.answer(200,ctype,file=file)
    do_HEAD=do_GET
    def do_POST(self):
        if self.path=='/__study110':
            required={'Host':f'{HOST}:{PORT}','Origin':BASE,'X-Tank-Engineer':'110','Content-Type':'application/json'}
            if any(self.headers.get_all(k)!=[v] for k,v in required.items()) or 'Transfer-Encoding' in self.headers:
                return self.answer(403,'text/plain',b'Forbidden')
            n=self.headers.get('Content-Length','')
            if len(self.headers.get_all('Content-Length',[]))!=1 or not re.fullmatch('[0-9]{1,5}',n) or not 0<int(n)<16000:
                return self.answer(400,'text/plain',b'Invalid length')
            if not solve_lock.acquire(False):return self.answer(409,'text/plain',b'Solver busy')
            try:
                try: result=study110.online(self.rfile.read(int(n)))
                except Exception:return self.answer(422,'text/plain',b'Check ccx installation, inputs and mesh. Export request for individual logs.')
                return self.answer(200,'application/json',result)
            finally: solve_lock.release()

        if self.path.startswith('/__freecad66/'):
            from freecad import bridge
            return bridge.handle(self)
        self.answer(405,'text/plain',b'Use a supported local CAD action')
    def do_PUT(self): self.answer(405,'text/plain',b'Read-only local server')
    do_DELETE=do_PUT
class Server(http.server.ThreadingHTTPServer):
    daemon_threads=True
    allow_reuse_address = sys.platform != 'win32'
def browse():
    if '--no-browser' not in sys.argv: webbrowser.open(BASE+'/index.html?rev=067')
try: server=Server((HOST,PORT),Handler)
except OSError:
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(BASE+'/__tank_engineer_desktop',timeout=2) as response:
            verified=response.read(256).decode()==MARKER
    except Exception: verified=False
    if verified:
        print('Tank Engineer is already running: '+BASE+'/index.html?rev=067')
        browse(); sys.exit(0)
    sys.exit('Revision 067 NOT started: port 8751 is occupied. Stop the previous Tank Engineer Terminal or command window (Ctrl+C), then run this launcher again. Do not clear browser data.')
print(MARKER+'\nOpen: '+BASE+'/index.html?rev=067\nKeep this window open while using Tank Engineer. Press Ctrl+C to stop.',flush=True)
threading.Thread(target=browse,daemon=True).start()
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close()
