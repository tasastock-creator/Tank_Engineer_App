"""Reproduce Build 159 source on a clean checkout using the previous release."""
from pathlib import Path
import os,shutil,subprocess,sys
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build158')
if not (base/'build158').exists():
    subprocess.run([sys.executable,base/'prepare.py'],check=True)
for src,dest in [('build158','build159'),('desktop158','desktop159')]:
    shutil.copytree(base/src,dest)
shutil.copyfile(base/'pack158.py','pack158.py')
for f in ['bump159.py','solver159.py','meshaxis159.py','trace159.py','api159.py','offline159.py','desknotes159.py']:
    subprocess.run([sys.executable,f],check=True)
for f in ['continuation159.test.cjs','mesh159.cjs']:
    shutil.copyfile(f,Path('build159/Tank_Engineer_App/tests')/f)
