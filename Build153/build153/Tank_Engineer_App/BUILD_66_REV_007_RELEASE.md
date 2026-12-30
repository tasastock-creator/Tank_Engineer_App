# Tank Engineer Pro · Build 66 · Revision 007

24 December 2026

## Using FreeCAD

The desktop app now builds native models from the current saved design. Select FreeCAD at the top of a Home project, or use the FreeCAD Engineering Centre, 3D Workspace, 3D Assembly Studio or Professional CAD Exchange.

- Test connection runs the installed geometry engine and checks that Part operations work.
- Open in FreeCAD generates a fresh local document. It preserves previous exports by choosing a unique name in Documents/Tank Engineer/FreeCAD.
- Download FCStd + STEP creates a ZIP with the coloured, grouped native document, STEP model and geometry report.
- Export CAD transfer moves design inputs between devices. Open CAD transfer on desktop previews a separate model. The transfer contains dimensions, tag, nozzle and material fields. Keep it private.
- Android can create a transfer JSON and FreeCAD macro. The native engine runs on a computer with FreeCAD installed.

The command-line bridge uses the FreeCAD installation's own Python and Part modules. It prefers FreeCADCmd and can fall back to the desktop executable in console mode. No paid AI service, web API key or C++ build is required. Read FREECAD_SETUP.txt in the desktop package for optional paths and the launch procedure. Use a compatible version of FreeCAD and Node.js or Python 3. Windows PowerShell-only serving provides the basic browser app.

## Scope and checks

The app remains the source of design dimensions. Approve input or layout changes, then open or export again. Native documents are independent snapshots. Edits in FreeCAD do not synchronise back into the app. Missing plate thickness remains a surface. Assumptions stay illustrative. The direct workflow does not perform finite element analysis or verify standards, nozzles, openings, fabrication tolerances, clearances or fitness for service.

Only the packaged local worker and geometry scripts are run. The web request carries a bounded geometry object. The local endpoint checks the host, origin, method, content type and custom header. Engine files are outside the served web directory. The server serialises engine jobs and uses a fresh temporary directory. The worker checks features, writes and reopens the native document, then reads STEP and compares the geometry. The open action creates a persistent local copy, and other transfers are downloads. Check the geometry report before using exported files.

The release was exercised with FreeCAD 1.0.0 on Linux, including the Node and Python launchers in their respective extracted archives. Chromium exercised project transfer, design selection, CAD generation and manual form changes. Tests included saved data migration from Revision 006 and native Android bridge simulation. Actual macOS, Windows and Android hardware and other FreeCAD versions require local verification.

## Developer build

Extract the source archive. The code keeps the earlier module names to preserve project compatibility. Use the following commands at the extracted root.

```sh
python3 -B pack66.py
node --test build66/Tank_Engineer_App/tests/*.test.cjs build66/ai-gateway/*.test.mjs
TEP_TEST_NATIVE=1 node --test build66/node-tests/bridge.test.cjs
python3 -B build66/native-tests/test_worker.py
python3 -B build66/Tank_Engineer_App/tests/portable66.py APPLE_MAC
python3 -B build66/Tank_Engineer_App/tests/portable66.py WINDOWS_PC
```

Use a recent Node.js, Python 3, FreeCAD and the optional development dependencies Playwright and @napi-rs/canvas. Set CHROMIUM_PATH to the test browser. The portable tests use Linux, unzip and a free loopback port 8751. Upgrade tests require a separate historical revision. Android packaging is in build66/android/build-apk.sh and requires SDK tools, ECJ and an authorised signing environment. Credentials and signing material are excluded.

When changing Cad61, regenerate the trusted geometry template from the same source before repackaging. The consistency test checks this pairing.

```sh
node -e "require('fs').writeFileSync('desktop66/common/freecad/geometry.py',require('./build66/Tank_Engineer_App/js/cad61.js').geometryScript())"
```
