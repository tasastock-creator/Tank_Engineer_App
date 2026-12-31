from pathlib import Path
import tempfile,subprocess
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)/'probe.py'
 p.write_text(Path('check192.FCMacro').read_text()+"""
import os
assert len(doc.Objects)>15 and all(o.Mesh.CountFacets>0 for o in doc.Objects)
doc.saveAs('trial.FCStd')
App.closeDocument(doc.Name)
d=App.openDocument(os.path.abspath('trial.FCStd'))
assert all(o.Mesh.CountFacets>0 for o in d.Objects)
open('count','w').write(str(len(d.Objects)))
""")
 subprocess.run(['freecadcmd',str(p)],cwd=tmp,stdin=subprocess.DEVNULL,check=True,timeout=60)
 print('FreeCAD reopened',Path(tmp,'count').read_text(),'meshes')
