"""Rebuild from the previous source in this checkout in a clean directory."""
from pathlib import Path
import os,shutil,subprocess,sys
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build155')
for src,dest in [('build155','build156'),('desktop155','desktop156')]:
 shutil.copytree(base/src,dest)
shutil.copyfile(base/'pack155.py','pack155.py')
for f in ['bump156.py','change156.py','api156.py']:
 subprocess.run([sys.executable,f],check=True)
for f in ['field156.cjs','study156.test.cjs']:
 shutil.copyfile(f,Path('build156/Tank_Engineer_App/tests')/f)
