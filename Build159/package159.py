"""Private consolidated installer. Keep licensed artifacts outside version control."""
from pathlib import Path
import os,sys,zipfile as z,hashlib,subprocess,shutil
d=Path('delivery159')
out=Path(sys.argv[1] if len(sys.argv)>1 else 'release159')
out.mkdir(exist_ok=True,parents=True)
artifact=out/'Tank_Engineer_Pro_159.zip'
android=d/'Tank_Engineer_Pro_REV_072_ANDROID.apk'
digest=hashlib.sha256(android.read_bytes()).hexdigest()
subprocess.run(['bash','winsrc159/build.sh',str(android)],check=True)
files={}
with z.ZipFile(android) as apk:
 assert apk.testzip()==None
 web=[i for i in apk.namelist() if i.startswith('assets/web/')]
 assert len(web)==1814 and len([i for i in web if 'refs111/' in i])==1737
 for label in ['APPLE_MAC','WINDOWS_PC']:
  src=d/f'Tank_Engineer_Pro_REV_072_{label}.zip'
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
root='Tank_Engineer_Pro_159/'
with z.ZipFile(artifact,'w',compression=z.ZIP_DEFLATED,compresslevel=6) as dst:
 dst.write('READ_FIRST159.txt',root+'READ_FIRST.txt')
 dst.write('TESTS159.txt',root+'TESTS_AND_LIMITS.txt')
 mac=Path('mac159/INSTALL_MAC.command').read_text().replace('@SHA@',digest)
 assert digest in mac and '@SHA@' not in mac
 i=z.ZipInfo(root+'INSTALL_MAC.command',(2026,12,30,23,58,0));i.external_attr=0o100755<<16;i.create_system=3
 dst.writestr(i,mac)
 for f in ['INSTALL_WINDOWS.cmd','WindowsSetup.cs']:dst.write(Path('win159')/f,root+f)
 for name,data in sorted(files.items()):dst.writestr(root+'App/'+name,data)
 dst.write(android,root+android.name,compress_type=z.ZIP_STORED)
 for name in ['Study159.html','Runs159.csv','Stations159.csv','Compare159.csv','Sweep159.csv','Arc159.csv','Sources159.md']:
  dst.write(name,root+'Engineering/'+name)
 dst.writestr(root+'Engineering/Read_the_data.txt','Study159.html, Runs159.csv and Stations159.csv are the synthetic 45 MPa cases. Compare159.csv and Sweep159.csv are the three-step browser test using elastic material and 1% bias. Arc159.csv is the browser J2 test at the default liquid level. Do not combine cases with different inputs.\n')
with z.ZipFile(artifact) as f:
 assert f.testzip() is None and len(f.namelist())==len(set(f.namelist()))
 assert digest.encode() in f.read(root+'WindowsSetup.cs')
 assert f.getinfo(root+'INSTALL_MAC.command').external_attr>>16 & 0o111
 assert f.read(root+android.name)==android.read_bytes()
 print(artifact,artifact.stat().st_size,len(f.namelist()))
shutil.copyfile(android,out/'Tank_Engineer_Pro_159.apk')
