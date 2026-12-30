"""Run from Build158 in a fresh checkout to assemble the source."""
from pathlib import Path
import os,shutil,subprocess,sys
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build157')
if not (base/'build157').exists():
 subprocess.run([sys.executable,base/'prepare.py'],check=True)
for src,dest in [('build157','build158'),('desktop157','desktop158')]:
 shutil.copytree(base/src,dest)
shutil.copyfile(base/'pack157.py','pack157.py')
for f in ['bump158.py','solver158.py','path158.py','soil158.py','view158.py','status158.py','bind158.py','api158.py']:
 subprocess.run([sys.executable,f],check=True)
for f in ['standard158.test.cjs','director158.test.cjs','plastic158.cjs','soil158.cjs','lift158.cjs','mesh158.cjs']:
 shutil.copyfile(f,Path('build158/Tank_Engineer_App/tests')/f)
