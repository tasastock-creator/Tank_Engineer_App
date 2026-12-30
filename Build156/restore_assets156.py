"""Restore private assets locally. Run in Build156 with the original Build 156 APK path."""
import sys,zipfile,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
if hashlib.sha256(apk.read_bytes()).hexdigest()!='81de145c00e73fb2f27c0a3fe0692c018a6de97a0829f468863042e02fc467fa':
    raise SystemExit('Expected the original Build 156 signed APK from the private release.')
web=Path('build156/Tank_Engineer_App')
with zipfile.ZipFile(apk) as src:
    for entry in src.namelist():
        if entry.startswith(('assets/web/js/refs111/','assets/web/js/ocr/','assets/web/icon-')):
            path=web/entry[len('assets/web/'):]
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(src.read(entry))
icon=Path('build156/android/res/drawable/app_icon.png')
icon.parent.mkdir(parents=True,exist_ok=True)
icon.write_bytes((web/'icon-192.png').read_bytes())
