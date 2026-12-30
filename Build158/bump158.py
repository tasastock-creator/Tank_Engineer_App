from pathlib import Path
b=Path('build158');w=b/'Tank_Engineer_App';c=Path('desktop158/common')
def rev(s):
 for x,y in [('Build 157','Build 158'),('BUILD 157','BUILD 158'),('Revision 070','Revision 071'),('REVISION 070','REVISION 071'),('REV 070','REV 071'),('REV070','REV071'),('rev=070','rev=071'),('157-rev070','158-rev071'),(r'Revision\s+070',r'Revision\s+071'),('REV_070','REV_071'),('R070','R071'),('release:157','release:158'),('TEP-157-branch-1','TEP-158-branch-1')]:s=s.replace(x,y)
 return s
for p in [*c.glob('desktop-server.*'),*c.glob('Start*'),c/'README_DESKTOP.txt',w/'index.html',w/'manifest.webmanifest',w/'sw.js',c/'freecad/geometry.py',*(w/'js').glob('*.js')]:
 s=p.read_bytes().decode();t=rev(s)
 if t!=s:p.write_bytes(t.encode())
for path,a,z in [('android/AndroidManifest.xml','"157"','"158"'),('android/AndroidManifest.xml','157.070','158.071'),('android/build-apk.sh','157_REV_070','158_REV_071'),('Tank_Engineer_App/tests/transfer66.test.cjs','desktop157','desktop158')]:
 p=b/path;p.write_text(p.read_text().replace(a,z))
Path('pack158.py').write_text(rev(Path('pack157.py').read_text()).replace('desktop157','desktop158').replace('build157','build158').replace('delivery157','delivery158'))
