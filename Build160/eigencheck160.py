"""Independently solve the symmetric generalized eigenvalue for the regression fixture."""
import json,subprocess
from pathlib import Path
import numpy as np
from scipy.linalg import eigh
web=Path("build160/Tank_Engineer_App")
for method in ['uniform','linear']:
 src=(web/'js/assembly114.js').read_text()
 if method=='uniform':src=src.replace('const effective=wall&&z<L?', 'const effective=false?')
 src=src.replace('const pair=eigen151(K,kg,nd,bracket);', 'console.log(JSON.stringify([nd,[...K.raw],[...kg.raw]])); const pair=eigen151(K,kg,nd,bracket);')
 fixture=(web/'tests/study151.test.cjs').read_text().split("test('first mode")[0]
 fixture=fixture.replace("require('../js/assembly114.js');",src)
 fixture+='console.log(shells(model,{...study,buck150:"yes"}).criticalFactor.mode.factor);'
 out=subprocess.run(['node'],input=fixture,text=True,capture_output=True,cwd=web/'tests',check=True).stdout.splitlines()
 n,k,g=json.loads(out[0])
 def dense(v):
  mat=np.zeros((n,n))
  for i,r in enumerate(np.reshape(v,(n,-1))):
   j=np.arange(min(len(r),i+1))
   mat[i,i-j]=mat[i-j,i]=r[j]
  return mat
 lam=eigh(-dense(g),dense(k),eigvals_only=True,subset_by_index=(n-1,n-1))[0]
 print(method,'dense eigenvalue',1/lam,'app',out[1])
 assert abs(1/lam-float(out[1]))<1e-6
