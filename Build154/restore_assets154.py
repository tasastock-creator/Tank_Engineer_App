"""Restore private assets locally. Run in Build154 with the original Build 154 APK path."""
import sys,zipfile,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
if hashlib.sha256(apk.read_bytes()).hexdigest()!='22f6a11141c1621980ba1011268f034a9335b71539ab3386aaf25b162338d91c':
    raise SystemExit('Expected the original Build 154 signed APK from the private release.')
web=Path('build154/Tank_Engineer_App')
with zipfile.ZipFile(apk) as src:
    for entry in src.namelist():
        if entry.startswith(('assets/web/js/refs111/','assets/web/js/ocr/','assets/web/icon-')):
            path=web/entry[len('assets/web/'):]
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(src.read(entry))
icon=Path('build154/android/res/drawable/app_icon.png')
icon.parent.mkdir(parents=True,exist_ok=True)
icon.write_bytes((web/'icon-192.png').read_bytes())
