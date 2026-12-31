"""Build 190 / Revision 075. Run once with Python 3 in a clean source checkout."""
import hashlib, json, os, shutil, sys, subprocess, tempfile
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build180')
if not (base/'build180').exists():
    subprocess.run([sys.executable,base/'prepare.py'],check=True)
payload=json.loads(Path('delta190.json').read_text(encoding='utf-8'))
if payload.get('from')!='build-180-rev-074':raise SystemExit('Incorrect base version')
digest=lambda b:hashlib.sha256(b).hexdigest()
outputs=['build190','desktop190','mac190','winsrc190','pack190.py']
for path in outputs:
    if Path(path).exists():raise SystemExit('Use a clean directory. Already exists: '+path)
with tempfile.TemporaryDirectory(dir='.') as stage:
    root=Path(stage)
    ignore=shutil.ignore_patterns('__pycache__','.DS_Store','*.pyc','.git','out','*.apk','*.keystore','*.jks','*.pem','.env','*.p12')
    for name in ('build','desktop'):
        shutil.copytree(base/(name+'180'),root/(name+'190'),ignore=ignore)
    shutil.copyfile(base/'pack180.py',root/'pack190.py')
    for name,change in payload['files'].items():
        path=Path(name)
        if path.is_absolute() or '..' in path.parts or path.parts[0] not in outputs:
            raise SystemExit('Invalid patch path')
        target=root/path
        if 'before' in change:
            old=target.read_bytes().replace(b'\r\n',b'\n')
            if digest(old)!=change['before']:raise SystemExit('Build 180 source differs at '+name)
            lines=old.decode('utf-8').splitlines(True)
            for start,stop,added in reversed(change['edits']):
                lines[start:stop]=[added]
            text=''.join(lines)
            if change.get('crlf'):text=text.replace('\n','\r\n')
        else:
            if target.exists():raise SystemExit('Unexpected file in base: '+name)
            text=change['new']
        b=text.encode('utf-8')
        if digest(b)!=change['after']:raise SystemExit('Delta does not match release: '+name)
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(b)
        target.chmod(0o755 if change.get('exec') else 0o644)
    for name in outputs:(root/name).rename(name)
print('Reconstructed Build 190 source. Keep generated trees and licensed assets private.')
