from pathlib import Path
b=Path('build160');w=b/'Tank_Engineer_App';c=Path('desktop160/common')
def rev(s):
 for x,y in [('Build 159','Build 160'),('BUILD 159','BUILD 160'),('Revision 072','Revision 073'),('REVISION 072','REVISION 073'),('REV 072','REV 073'),('REV072','REV073'),('rev=072','rev=073'),('159-rev072','160-rev073'),(r'Revision\s+072',r'Revision\s+073'),('REV_072','REV_073'),('R072','R073'),('release:159','release:160'),('TEP-159-branch-1','TEP-160-branch-1')]:s=s.replace(x,y)
 return s
for p in [*c.glob('desktop-server.*'),*c.glob('Start*'),c/'README_DESKTOP.txt',c/'FREECAD_SETUP.txt',w/'index.html',w/'manifest.webmanifest',w/'sw.js',c/'freecad/geometry.py',*(w/'js').glob('*.js')]:
 s=p.read_bytes().decode();t=rev(s)
 if t!=s:p.write_bytes(t.encode())
for path,a,z in [('android/AndroidManifest.xml','"159"','"160"'),('android/AndroidManifest.xml','159.072','160.073'),('android/build-apk.sh','159_REV_072','160_REV_073'),('Tank_Engineer_App/tests/transfer66.test.cjs','desktop159','desktop160')]:
 p=b/path;p.write_text(p.read_text().replace(a,z))
Path('pack160.py').write_text(rev(Path('pack159.py').read_text()).replace('desktop159','desktop160').replace('build159','build160').replace('delivery159','delivery160'))
