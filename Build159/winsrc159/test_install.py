"""Linux packaging check. Does not claim to execute the Windows wizard or native fallback."""
import hashlib, http.client, pathlib, tempfile, re, sys, zipfile, socket, subprocess, time
sys.path.insert(0,'.')
import pack159
from pathlib import Path
src=Path("winsrc159/WindowsSetup.cs").read_text()
def validate(target):
    assert "@SHA@" not in target
    assert "127.0.0.1:8751" in target and "IPAddress.Loopback" in target and "TcpListener(IPAddress.Any" not in target
    assert "Ready()" in target and "StopChild()" in target and "cmd.exe" not in target
    assert "CreateNoWindow=true" in target and "MessageBoxButtons.YesNo" in target
    assert "GetProcessesByName" not in target and "Start-Process" not in target
    assert len(re.findall(r'[a-f0-9]{64}',target))==4
def port():
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        return s.getsockname()[1]
def run_server(app,cmd,script):
    p=port()
    assert p!=8751
    f=app/script
    f.write_bytes(f.read_bytes().replace(b'8751',str(p).encode()))
    child=subprocess.Popen([*cmd,script,'--no-browser'],cwd=app,stdout=subprocess.DEVNULL)
    def read(path, method="GET",headers={}):
        c=http.client.HTTPConnection('127.0.0.1',p,timeout=1)
        c.request(method,path,headers=headers)
        r=c.getresponse()
        result=(r.status,r.read(),r.getheader('Content-Length'))
        c.close()
        return result
    try:
        for _ in range(100):
            assert child.poll() is None
            try: marker=read("/__tank_engineer_desktop");break
            except ConnectionRefusedError: time.sleep(.05)
        assert marker[0]==200 and marker[1].decode() in src and len(marker[1])==int(marker[2])
        assert b"Build 159" in read("/index.html?rev=072")[1]
        assert read("/index.html",headers={"Host":"evil.invalid"})[0]==403
        assert read("/js/")[0]==404 and read("/../study110.py")[0]==404
        assert read("/js/assembly114.js","HEAD")[0]==200
        print(cmd[0],"marker, homepage, forbidden host, hidden files, no listing and HEAD passed")
    finally:
        child.terminate()
        child.wait(timeout=3)
with tempfile.TemporaryDirectory(prefix='Tank setup with spaces ') as d:
    root=Path(d)
    web=pack159.web_snapshot(pack159.WEB)
    if len(sys.argv)==2: apk=Path(sys.argv[1])
    else:
        apk=root/"Test payload.zip"
        with zipfile.ZipFile(apk,"w") as z:
            for name,data in web.items(): z.writestr("assets/"+name,data)
    h=hashlib.sha256(apk.read_bytes()).hexdigest()
    target=src.replace('@SHA@',h)
    validate(target)
    if len(sys.argv)==2: assert Path('win159/WindowsSetup.cs').read_text()==target
    app=root/"Per user"/"App"
    files=pack159.make_files('WINDOWS_PC',pack159.COMMON,{})
    for file in re.findall(r'"([^"]+)"',src.split('foreach(string file in new string[]{')[1].split('}')[0]):
        p=app/file
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(files[file])
    with zipfile.ZipFile(apk) as z:
        paths=set()
        for entry in z.namelist():
            if not entry.startswith('assets/web/') or entry.endswith('/'):continue
            name=entry[len('assets/'):]
            assert '..' not in name and ':' not in name and '\\' not in name
            assert name.casefold() not in paths and len(name)<145
            paths.add(name.casefold())
            assert z.read(entry)==web[name]
            assert '"'+Path(name).suffix+'"' in src
            p=app/name
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_bytes(z.read(entry))
        assert len(paths)==len(web)
    print("Checked",len(paths),"asset paths, matching web payload, runtime file list, SHA pinning and launcher settings.")
    run_server(app,['node'],"desktop-server.cjs")
    run_server(app,[sys.executable,'-B'],"desktop-server.py")
