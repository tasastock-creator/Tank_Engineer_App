"""Exercise Mac setup control flow on Linux with Apple OS commands simulated. No actual app build/signing."""
from pathlib import Path
import hashlib, os, plistlib, shutil, socket, subprocess, tarfile, tempfile, time, zipfile
from urllib.request import urlopen
script = Path(__file__).resolve().parents[1] / 'INSTALL_MAC.command'
root = Path.cwd()
desktop = root / 'desktop160/common'
web = root / 'build160/Tank_Engineer_App'
full = next((root / 'delivery160').glob('*.apk'), None)
with tempfile.TemporaryDirectory() as td:
    td=Path(td)
    home=td/"QA's T & <development> home"
    (home/'Desktop').mkdir(parents=True)
    fake=td/'fake'
    fake.mkdir()
    env=dict(os.environ,PATH=str(fake)+':'+os.environ['PATH'],HOME=str(home),FAKE=str(fake))
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=s.getsockname()[1]
    path=f'http://127.0.0.1:{port}/__tank_engineer_desktop'
    dist=td/"build 160's test"
    dist.mkdir()
    shutil.copytree(desktop,dist/'App')
    for f in (dist/'App').glob('desktop-server.*'):
        f.write_text(f.read_text().replace('8751',str(port)))
    apk=dist/'Tank_Engineer_Pro_REV_073_ANDROID.apk'
    if full:
        shutil.copyfile(full,apk)
    else:
        with zipfile.ZipFile(apk,'w',zipfile.ZIP_DEFLATED) as z:
            for f in web.rglob('*'):
                if f.is_file() and 'tests' not in f.parts:
                    z.write(f,'assets/web/'+str(f.relative_to(web)))
    digest=hashlib.sha256(apk.read_bytes()).hexdigest()
    inst=dist/'INSTALL_MAC.command'
    inst.write_text(script.read_text().replace('@SHA@',digest).replace('export PATH="','export PATH="$FAKE:').replace('8751',str(port)))
    for cmd,code in {'uname':'if [ "$1" = -m ]; then echo x86_64; else echo Darwin; fi','sw_vers':'echo 13.6.0','open':'echo "$1" >> "$HOME/open.log"','plutil':'exit 0','nc':'exit 1',
               'osacompile':'mkdir -p "$2/Contents/Resources/Scripts";cat >"$2/Contents/Resources/Scripts/main.scpt"',
               'launchctl':'''case "$1" in
                print) test -f "$HOME/active";;
                bootstrap) test -f "$3" && touch "$HOME/active";;
                kickstart) echo start >>"$HOME/starts"; /bin/bash control.sh serve </dev/null >/dev/null 2>&1 & echo "$!" > "$HOME/pid";;
                bootout) kill "$(cat "$HOME/pid")"; rm "$HOME/active";;
                *) exit 1;; esac''',
          }.items():
        target=fake/cmd
        target.write_text('#!/bin/bash\n'+code+'\n')
        target.chmod(0o700)
    def run(*a,ok=True,answer=''):
        p=subprocess.run(['/bin/bash',*a],capture_output=True,text=True,env=env,input=answer,timeout=30)
        if (p.returncode==0)!=ok: raise RuntimeError((p.returncode,p.stdout,p.stderr,(base/'service.log').read_text() if (base/'service.log').is_file() else 'no log',(base/'python.path').read_text() if (base/'python.path').is_file() else 'no py'))
        return p
    base=home/'Library/Application Support/Tank Engineer Pro/Build160'
    ctl=base/'control.sh'
    try:
        run(inst)
        assert (home/'Desktop/Tank Engineer Pro.app').resolve()==home/'Applications/Tank Engineer Pro.app'
        with open(next(base.glob('*.plist')),'rb') as fp:
            config=plistlib.load(fp)
        assert config['ProgramArguments']==['/bin/bash',str(ctl),'serve']
        assert not config['RunAtLoad'] and not config['KeepAlive']
        run(ctl,'open')
        run(ctl,'open')
        assert (home/'starts').read_text().count('start')==1
        assert (home/'open.log').read_text().count('index.html?rev=073')==2
        assert urlopen(path).read()==b'Tank Engineer Pro Build 160 Revision 073 Desktop'
        print('PASS app path, XML, verified payload, background launch, reuse, Node or Python health')
        assert 'already running' in run(inst,ok=False).stdout
        run(ctl,'stop')
        time.sleep(.8)
        (base/'freecad-path.txt').write_text('Test path')
        run(inst)
        assert (base/'freecad-path.txt').read_text()=='Test path'
        (base/'node.path').write_text('')
        run(ctl,'open')
        assert urlopen(path).read()==b'Tank Engineer Pro Build 160 Revision 073 Desktop'
        run(ctl,'stop')
        time.sleep(.8)
        print('PASS same build conflict, stop, reinstall, settings preserved, Python server')
        # Simulate a genuine earlier installation, with its web marker and launchd job active.
        previous=base.with_name("Build159")
        base.rename(previous)
        oldplist=next(previous.glob('*.plist'));oldplist.rename(str(oldplist).replace('b160','b159'))
        (previous/'owner.txt').write_text('Tank Engineer Pro 159 • Revision 072')
        for f in [previous/'desktop-server.py',previous/'web/index.html',previous/'control.sh']:
            f.write_text(f.read_text().replace('Build 160','Build 159').replace('073','072').replace('b160','b159'))
        run(previous/'control.sh','open')
        assert urlopen(path).read()==b'Tank Engineer Pro Build 159 Revision 072 Desktop'
        run(inst,answer='n\n',ok=False)
        assert urlopen(path).read().startswith(b'Tank Engineer Pro Build 159')
        run(inst,answer='y\n')
        assert previous.exists() and (base/'freecad-path.txt').read_text()=='Test path'
        assert list(base.parent.glob('previous159.*/Tank Engineer Pro.app'))
        run(ctl,'open')
        assert urlopen(path).read()==b'Tank Engineer Pro Build 160 Revision 073 Desktop'
        run(ctl,'stop')
        time.sleep(.8)
        print('PASS running Build 159 migration, refusal, backup and restart')
        # Force the missing-runtime branch. Replace only the test download and checksum.
        fixture=fake/'fixture'
        member='node-v22.23.2-darwin-x64'
        with tarfile.open(fixture,'w:gz') as tar:
            stub=fake/'fake-node'
            stub.write_text('#!/bin/bash\nexit 0\n')
            stub.chmod(0o700)
            tar.add(stub,arcname=member+'/bin/node')
            tar.add(stub,arcname=member+'/LICENSE')
        curl=fake/'curl'
        curl.write_text("""#!/bin/bash
case "$*" in
    *'https://nodejs.org/'*) while [ "$1" != -o ]; do shift; done; cp "$FAKE/fixture" "$2";;
    *) exec /usr/bin/curl "$@";;
esac
""")
        curl.chmod(0o700)
        assert Path('/usr/bin/curl').is_file()
        forced=inst.read_text().replace('if check_node "$p";','if false;').replace('if check_python "$p";','if false;')
        inst.write_text(forced)
        assert 'hash mismatch' in run(inst,ok=False,answer='y\n').stderr
        forced=forced.replace('58e99022c2ff89395576cc7fd4d98cea24bb68081475d5f88b801ee8729fb026',hashlib.sha256(fixture.read_bytes()).hexdigest())
        inst.write_text(forced)
        run(inst,answer='y\n')
        assert Path((base/'node.path').read_text().strip()).is_file()
        print('PASS simulated runtime provisioning, checksum rejection + fresh hash installation')
        with apk.open('ab') as f:f.write(b'damaged')
        assert 'did not match' in run(inst,ok=False).stderr
        assert (base/'freecad-path.txt').read_text()=='Test path'
        print('PASS damaged APK rejected, original install retained')
        print('Full signed APK used' if full else 'Fixture ZIP from app tree used')
    finally:
        if (home/'active').exists():run(ctl,'stop')
