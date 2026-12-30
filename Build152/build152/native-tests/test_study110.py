"""Numerical smoke tests only. Requires ccx on PATH. Gmsh optional."""
import sys,math,unittest,shutil,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'desktop151/common'))
import study110 as s
Q={"D":20,"H":12,"t":10,"level":10,"rho":840,"steel":7850,"E":200000,"nu":0.3,"k":45,"cp":480,"alpha":12,"ref":20,"inside":60,"outside":20,"hi":200,"ho":12,"time":3600,"n":24,"m":12,"solar":200,"azimuth":0,"pressure":0,"wind":0}
class Study(unittest.TestCase):
 def run_case(self,**params):
  with tempfile.TemporaryDirectory() as name:
   d=Path(name)
   a=s.run(dict(job='Synthetic',study={**Q,**params}),d)
   if shutil.which('gmsh'):
    r=subprocess.run(['gmsh',str(d/'shell.msh'),'-check','-v','2'],capture_output=True,text=True)
    self.assertEqual(r.returncode,0);self.assertNotIn('Error',r.stderr+r.stdout)
   return a
 def test_hydrostatic(self):
  for n in [24,48,72]:
   out=self.run_case(n=n,m=n//2,level=12,inside=20,solar=0)
   self.assertEqual(out['temperatureRangeByStep'][-1],[20,20])
   self.assertLess(out['verticalResidual'],.001)
   pressure=840*9.80665*(6-12/n)
   nominal=pressure*(10-.01)/.01/1e6
   stress=out['values'][n*n//4][0]
   print('Sectors',n,'mid-wall cell peak VM',round(stress,3),'membrane estimate',round(nominal,3))
   self.assertLess(abs(stress/nominal-1),.15)
 def test_thermal(self):
  out=self.run_case(n=48,m=24,level=12,solar=0)
  expected=(200*60+12*20)/212
  lo,hi=out['temperatureRangeByStep'][-1]
  self.assertLess(max(abs(lo-expected),abs(hi-expected)),.25)
  self.assertGreater(hi,lo)
 def test_partial(self):
  out=self.run_case(n=48,m=24,wind=.4)
  self.assertIn(10,out['z'])
  self.assertGreater(out['boundaryExcursionC'],0)
  self.assertLess(out['boundaryExcursionC'],.5)
 def test_reject(self):
  for bad in [dict(n=400),dict(level=13),dict(hi=-1),dict(cp=None),dict(extra=1),dict(k=float('nan')),dict(nu=.5)]:
   self.assertRaises(ValueError,s.validate,{**Q,**bad})
if __name__=='__main__':unittest.main(verbosity=2)
