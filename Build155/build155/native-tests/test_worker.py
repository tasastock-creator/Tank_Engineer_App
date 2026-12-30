"""Run python3 -B build110/native-tests/test_worker.py. Requires Node.
Optional native checks require FreeCADCmd on PATH or FREECADCMD."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import tempfile
import unittest
import zipfile
import xml.etree.ElementTree as XML

HERE = Path(__file__).resolve()
APP = HERE.parents[1] / "Tank_Engineer_App"
ENGINE = HERE.parents[2] / "desktop151/common/freecad"
CMD = os.getenv("FREECADCMD") or shutil.which("FreeCADCmd") or shutil.which("freecadcmd")
WORKER = ENGINE / "worker.py"
worker = runpy.run_path(str(WORKER))


def payload(**changes):
    base = dict(tag="T-65", diameter=20, height=12, product="Diesel")
    base.update(changes)
    script = """
globalThis.TankProject59=require('./js/project59-core');
for(const file of ['site65','model61','sheets61','rev61-core'])require('./js/'+file);
const spec=Rev61.build(JSON.parse(require('fs').readFileSync(0,'utf8')),{sheets:false}).spec;
process.stdout.write(JSON.stringify(require('./js/cad61').data(spec)));
"""
    return json.loads(subprocess.check_output(["node", "-e", script], input=json.dumps(base).encode(), cwd=APP))


class Requests(unittest.TestCase):
    def test_app_schema(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.json"
            for p in (payload(), payload(illustrative=False), payload(accessType="wrap"), payload(diameter=9.2, height=4.3)):
                path.write_text(json.dumps(p))
                self.assertEqual(worker["load_spec"](path), p)

    def test_reject_unexpected_data_or_excessive_work(self):
        p = payload()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.json"
            for changes in (dict(code="placeholder"), dict(nozzles=[None]), dict(count=True),
                            dict(plates=101), dict(D=0), dict(H=1000), dict(filterCount=-1),
                            dict(material="\x00"), dict(thickness="NaN"), dict(floorWidth=.000001),
                            dict(study={**p["study"], "F":10000000}),
                            dict(study={**p["study"], "pipes":[-1]})):
                path.write_text(json.dumps({**p, **changes}))
                with self.assertRaises(worker["InputError"]):
                    worker["load_spec"](path)
            path.write_text('{"D":10,"D":20}')
            with self.assertRaises(worker["InputError"]):
                worker["load_spec"](path)


@unittest.skipUnless(CMD, "FreeCADCmd not found")
class RoundTrip(unittest.TestCase):
    def run_worker(self, geometry=None, bad=False):
        with tempfile.TemporaryDirectory(prefix="tank check ") as base:
            work = Path(base)
            if geometry is not None:
                (work / "input.json").write_text(json.dumps(geometry), encoding="utf-8")
            env = dict(os.environ, TEP_WORK=str(work), TEP_ENGINE=str(ENGINE),
                       PYTHONDONTWRITEBYTECODE="1", PYTHONNOUSERSITE="1")
            result = subprocess.run([CMD, str(WORKER)], env=env, cwd=work, stdin=subprocess.DEVNULL,
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=180)
            error = work / "error.json"
            bundle = work / "Tank.zip"
            self.assertEqual(error.exists(), bad, error.read_text() if error.exists() else result.stdout[-500:])
            if bad:
                self.assertFalse(bundle.exists())
                self.assertFalse((work / "Tank.FCStd").exists())
                return json.loads(error.read_text())
            self.assertEqual(result.returncode, 0, result.stdout[-500:])
            if geometry is None:
                self.assertFalse(bundle.exists())
                return json.loads((work / "probe.json").read_text())
            report = json.loads((work / "report.json").read_text())
            self.assertTrue(report["nativeReopened"] and report["stepReadBack"])
            self.assertEqual(report["solids"], report["stepSolids"])
            with zipfile.ZipFile(bundle) as archive:
                self.assertEqual(set(archive.namelist()), {"Tank.FCStd", "Tank.step", "report.json"})
                self.assertIsNone(archive.testzip())
                for name in archive.namelist():
                    self.assertEqual(archive.read(name), (work / name).read_bytes())
            with zipfile.ZipFile(work / "Tank.FCStd") as native:
                view = XML.fromstring(native.read("GuiDocument.xml"))
                colours = view.findall(".//Property[@name='ShapeColor']")
                self.assertEqual(len(colours), report["parts"])
                self.assertIn("OrthographicCamera",view.find("Camera").get("settings"))
            return report

    def test_probe(self):
        self.assertTrue(self.run_worker()["ok"])

    def test_error_is_bounded(self):
        error = self.run_worker({"tag":"private fixture"},bad=True)
        self.assertNotIn("private fixture",error["error"])

    def test_site(self):
        result = self.run_worker(payload())
        self.assertIn("Bridge",result["features"])
        self.assertIn("GroundSection",result["features"])
        self.assertGreater(result["solids"],68)

    def test_recorded_envelope(self):
        result = self.run_worker(payload(illustrative=False))
        self.assertEqual(result["solids"],0)
        self.assertEqual(result["faces"],2)

    def test_recorded_plate_solids(self):
        result = self.run_worker(payload(illustrative=False, count=4, plates=8, thickness="10,9,8,7",
                                         bottom=8, roofType="Flat roof", roof=6, level=5,
                                         nozzles="N1,1.2,90,350,8,Inlet"))
        self.assertIn("Neck01",result["features"])
        self.assertNotIn("Bridge",result["features"])
        self.assertEqual(result["solids"],4*8+1+1+1)


if __name__ == "__main__":
    unittest.main(verbosity=2)

