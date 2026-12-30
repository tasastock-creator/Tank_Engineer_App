from pathlib import Path
b=Path('build159');w=b/'Tank_Engineer_App';c=Path('desktop159/common')
def rev(s):
 for x,y in [('Build 158','Build 159'),('BUILD 158','BUILD 159'),('Revision 071','Revision 072'),('REVISION 071','REVISION 072'),('REV 071','REV 072'),('REV071','REV072'),('rev=071','rev=072'),('158-rev071','159-rev072'),(r'Revision\s+071',r'Revision\s+072'),('REV_071','REV_072'),('R071','R072'),('release:158','release:159'),('TEP-158-branch-1','TEP-159-branch-1')]:s=s.replace(x,y)
 return s
for p in [*c.glob('desktop-server.*'),*c.glob('Start*'),c/'README_DESKTOP.txt',w/'index.html',w/'manifest.webmanifest',w/'sw.js',c/'freecad/geometry.py',*(w/'js').glob('*.js')]:
 s=p.read_bytes().decode();t=rev(s)
 if t!=s:p.write_bytes(t.encode())
for path,a,z in [('android/AndroidManifest.xml','"158"','"159"'),('android/AndroidManifest.xml','158.071','159.072'),('android/build-apk.sh','158_REV_071','159_REV_072'),('Tank_Engineer_App/tests/transfer66.test.cjs','desktop158','desktop159')]:
 p=b/path;p.write_text(p.read_text().replace(a,z))
Path('pack159.py').write_text(rev(Path('pack158.py').read_text()).replace('desktop158','desktop159').replace('build158','build159').replace('delivery158','delivery159'))
