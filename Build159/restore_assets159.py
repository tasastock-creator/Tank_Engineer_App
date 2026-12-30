"""Restore private assets locally. Run in Build159 with the original Build 159 APK path."""
import sys,zipfile,hashlib
from pathlib import Path
apk=Path(sys.argv[1])
if hashlib.sha256(apk.read_bytes()).hexdigest()!='338e146c976ef6c99fdcf854c63037e3078fbf41c88eb0e1fdafdcff66f6c643':
    raise SystemExit('Expected the original Build 159 signed APK from the private release.')
web=Path('build159/Tank_Engineer_App')
with zipfile.ZipFile(apk) as src:
    for entry in src.namelist():
        if entry.startswith(('assets/web/js/refs111/','assets/web/js/ocr/','assets/web/icon-')):
            path=web/entry[len('assets/web/'):]
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(src.read(entry))
icon=Path('build159/android/res/drawable/app_icon.png')
icon.parent.mkdir(parents=True,exist_ok=True)
icon.write_bytes((web/'icon-192.png').read_bytes())
