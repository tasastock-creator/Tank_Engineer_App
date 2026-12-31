"""Restore private assets locally. Run in Build192 with the original Build 192 APK path."""
import sys,zipfile,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
if hashlib.sha256(apk.read_bytes()).hexdigest()!='89f08030090fe7b2de7713eadd236cb64f3ff3d51329906eca8ead5dda905671':
    raise SystemExit('Expected the original Build 192 signed APK from the private release.')
web=Path('build192/Tank_Engineer_App')
with zipfile.ZipFile(apk) as src:
    for entry in src.namelist():
        if entry.startswith(('assets/web/js/refs111/','assets/web/js/ocr/','assets/web/icon-')):
            path=web/entry[len('assets/web/'):]
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(src.read(entry))
icon=Path('build192/android/res/drawable/app_icon.png')
icon.parent.mkdir(parents=True,exist_ok=True)
icon.write_bytes((web/'icon-192.png').read_bytes())
