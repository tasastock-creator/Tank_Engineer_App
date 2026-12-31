"""Private consolidated installer. Keep licensed artifacts outside version control."""
from pathlib import Path
import os,sys,zipfile as z,hashlib,subprocess,shutil
d=Path('delivery191')
out=Path(sys.argv[1] if len(sys.argv)>1 else 'release191')
out.mkdir(exist_ok=True,parents=True)
artifact=out/'Tank_Engineer_Pro_191.zip'
android=d/'Tank_Engineer_Pro_REV_076_ANDROID.apk'
digest=hashlib.sha256(android.read_bytes()).hexdigest()
subprocess.run(['bash','winsrc191/build.sh',str(android)],check=True)
files={}
with z.ZipFile(android) as apk:
 assert apk.testzip()==None
 web=[i for i in apk.namelist() if i.startswith('assets/web/')]
 assert len(web)>=1823 and len([i for i in web if 'refs111/' in i])==1737
 for label in ['APPLE_MAC','WINDOWS_PC']:
  src=d/f'Tank_Engineer_Pro_REV_076_{label}.zip'
  with z.ZipFile(src) as orig:
   shared=0
   for f in orig.infolist():
    data=orig.read(f);name=f.filename.split('/',1)[1]
    if name.startswith('web/'):
     assert data==apk.read('assets/'+name),name
     shared+=1
    elif name.startswith('freecad/') or name in {'desktop-server.cjs','desktop-server.py','study110.py','SOLVER_GUIDE.txt','FREECAD_SETUP.txt','SCOPE_051.md'}:
     assert name not in files or files[name]==data,name
     files[name]=data
   assert shared==len(web)
   print(src.name,shared)
root=artifact.stem+'/'
with z.ZipFile(artifact,'w',compression=z.ZIP_DEFLATED,compresslevel=6) as dst:
 dst.write('Export_selected_part.FCMacro',root+'CAD/Export_selected_part.FCMacro')
 dst.write('READ_FIRST191.txt',root+'READ_FIRST.txt')
 dst.write('TESTS191.txt',root+'TESTS_AND_LIMITS.txt')
 mac=Path('mac191/INSTALL_MAC.command').read_text().replace('@SHA@',digest)
 assert digest in mac and '@SHA@' not in mac
 i=z.ZipInfo(root+'INSTALL_MAC.command',(2026,12,31,0,35,0));i.external_attr=0o100765<<16;i.create_system=3
 dst.writestr(i,mac)
 for f in ['INSTALL_WINDOWS.cmd','WindowsSetup.cs']:dst.write(Path('win191')/f,root+f)
 for name,data in sorted(files.items()):dst.writestr(root+'App/'+name,data)
 dst.write(android,root+android.name,compress_type=z.ZIP_STORED)
 for name in ['Study191.html','Runs191.csv','Stations191.csv','Compare191.csv','Sweep191.csv','Arc191.csv','Ordered191.csv','Elastic191.csv','Sources191.md']:
  dst.write(name.replace('191','180'),root+'Engineering/'+name.replace('191','180'))
 dst.writestr(root+'Engineering/Read_the_data.txt','''Open Study180.html in a recent browser offline. The synthetic 8 m liquid-depth studies use Elastic180.csv (first crossings), Runs180.csv (plastic stops) and Stations180.csv (full plastic history).
Compare180.csv, Sweep180.csv and Ordered180.csv come from a separate browser test with a three-step elastic sweep and 1% bias. Compare180 uses the first load crossings. Ordered180 uses matched travel with 49 vertical probes. Arc180.csv is the browser J2 test at the default fill.
Keep the model, loading and mesh associated with each run. Avoid combining these separate cases. The engineering report uses a synthetic material for numerical testing only.
''')
with z.ZipFile(artifact) as f:
 assert f.testzip() is None and len(f.namelist())==len(set(f.namelist()))
 assert digest.encode() in f.read(root+'WindowsSetup.cs')
 assert f.getinfo(root+'INSTALL_MAC.command').external_attr>>16 & 0o111
 assert f.read(root+android.name)==android.read_bytes()
 print(artifact,artifact.stat().st_size,len(f.namelist()))
shutil.copyfile(android,out/'Tank_Engineer_Pro_191.apk')
