"""Restore private assets locally. Run in Build157 with the original Build 157 APK path."""
import sys,zipfile,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
if hashlib.sha256(apk.read_bytes()).hexdigest()!='8775522436c09744ce4faab897cf8f4c021e606b81905e93289a945e06098735':
    raise SystemExit('Expected the original Build 157 signed APK from the private release.')
web=Path('build157/Tank_Engineer_App')
with zipfile.ZipFile(apk) as src:
    for entry in src.namelist():
        if entry.startswith(('assets/web/js/refs111/','assets/web/js/ocr/','assets/web/icon-')):
            path=web/entry[len('assets/web/'):]
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(src.read(entry))
icon=Path('build157/android/res/drawable/app_icon.png')
icon.parent.mkdir(parents=True,exist_ok=True)
icon.write_bytes((web/'icon-192.png').read_bytes())
