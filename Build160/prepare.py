"""Reproduce Build 160 source from this checkout."""
from pathlib import Path
import os,shutil,subprocess,sys
os.chdir(Path(__file__).resolve().parent)
base=Path('../Build159')
if not (base/'build159').exists():
    subprocess.run([sys.executable,base/'prepare.py'],check=True)
for src,dest in [('build159','build160'),('desktop159','desktop160')]:
    shutil.copytree(base/src,dest)
shutil.copyfile(base/'pack159.py','pack159.py')
for f in ['bump160.py','panel160.py','sphere160.py','limit160.py','controls160.py','fixture160.py','api160.py','saved160.py']:
    subprocess.run([sys.executable,f],check=True)
for f in ['numerics160.test.cjs','standard160.test.cjs','mesh160.cjs','elastic160.cjs']:
    shutil.copyfile(f,Path('build160/Tank_Engineer_App/tests')/f)
