from pathlib import Path
b=Path('build156');w=b/'Tank_Engineer_App';c=Path('desktop156/common')
def rev(s):
 for x,y in [('Build 155','Build 156'),('BUILD 155','BUILD 156'),('Revision 068','Revision 069'),('REVISION 068','REVISION 069'),('REV 068','REV 069'),('REV068','REV069'),('rev=068','rev=069'),('155-rev068','156-rev069'),(r'Revision\s+068',r'Revision\s+069'),('REV_068','REV_069'),('R068','R069'),('release:155','release:156'),('TEP-155-branch-1','TEP-156-branch-1')]:s=s.replace(x,y)
 return s
for p in [*c.glob('desktop-server.*'),*c.glob('Start*'),c/'README_DESKTOP.txt',w/'index.html',w/'manifest.webmanifest',w/'sw.js',c/'freecad/geometry.py',*(w/'js').glob('*.js')]:
 s=p.read_bytes().decode();t=rev(s)
 if t!=s:p.write_bytes(t.encode())
for path,a,z in [('android/AndroidManifest.xml','"155"','"156"'),('android/AndroidManifest.xml','155.068','156.069'),('android/build-apk.sh','155_REV_068','156_REV_069'),('Tank_Engineer_App/tests/transfer66.test.cjs','desktop155','desktop156')]:
 p=b/path;p.write_text(p.read_text().replace(a,z))
Path('pack156.py').write_text(rev(Path('pack155.py').read_text()).replace('desktop155','desktop156').replace('build155','build156').replace('delivery155','delivery156'))
