"""Run once from a fresh checkout. Source and synthetic tests only."""
from pathlib import Path
import os,shutil,subprocess,sys
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build156')
if not (base/'build156').exists():
 subprocess.run([sys.executable,base/'prepare.py'],check=True)
for src,dest in [('build156','build157'),('desktop156','desktop157')]:
 shutil.copytree(base/src,dest)
shutil.copyfile(base/'pack156.py','pack156.py')
for f in ['bump157.py','guard157.py','ui157.py','j157.py','tangent157.py','pre157.py','api157.py']:
 subprocess.run([sys.executable,f],check=True)
for f in ['field157.cjs','plastic157.cjs','study157.test.cjs']:
 shutil.copyfile(f,Path('build157/Tank_Engineer_App/tests')/f)
