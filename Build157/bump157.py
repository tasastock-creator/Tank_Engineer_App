from pathlib import Path
b=Path('build157');w=b/'Tank_Engineer_App';c=Path('desktop157/common')
def rev(s):
 for x,y in [('Build 156','Build 157'),('BUILD 156','BUILD 157'),('Revision 069','Revision 070'),('REVISION 069','REVISION 070'),('REV 069','REV 070'),('REV069','REV070'),('rev=069','rev=070'),('156-rev069','157-rev070'),(r'Revision\s+069',r'Revision\s+070'),('REV_069','REV_070'),('R069','R070'),('release:156','release:157'),('TEP-156-branch-1','TEP-157-branch-1')]:s=s.replace(x,y)
 return s
for p in [*c.glob('desktop-server.*'),*c.glob('Start*'),c/'README_DESKTOP.txt',w/'index.html',w/'manifest.webmanifest',w/'sw.js',c/'freecad/geometry.py',*(w/'js').glob('*.js')]:
 s=p.read_bytes().decode();t=rev(s)
 if t!=s:p.write_bytes(t.encode())
for path,a,z in [('android/AndroidManifest.xml','"156"','"157"'),('android/AndroidManifest.xml','156.069','157.070'),('android/build-apk.sh','156_REV_069','157_REV_070'),('Tank_Engineer_App/tests/transfer66.test.cjs','desktop156','desktop157')]:
 p=b/path;p.write_text(p.read_text().replace(a,z))
Path('pack157.py').write_text(rev(Path('pack156.py').read_text()).replace('desktop156','desktop157').replace('build156','build157').replace('delivery156','delivery157'))
