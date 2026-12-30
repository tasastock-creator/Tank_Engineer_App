# Tank Engineer Pro · Build 152 · Revision 065

Engineering preview. Keep generated studies out of fabrication and operational approval workflows.

The Build152 directory is a separate source snapshot. Older files outside this folder belong to the previous repository history. The signed installer and licensed material stay in the private delivery. No signing keys are included.

## Run locally

From this directory run `python3 restore_assets.py /path/to/Tank_Engineer_Pro_REV_065_ANDROID.apk` with the signed APK from the matching ZIP. This restores offline OCR, private reference material and icons. Run `python3 pack152.py` for desktop packages. For tests use `cd build152/Tank_Engineer_App` then `node --test tests/*.test.cjs`. Chromium tests use CHROMIUM_PATH. Android packaging uses the SDK and externally supplied signing variables in build152/android/build-apk.sh.

## Engineering studies

In Calculation Centre choose Shell panels, Green strain, Elastic, a fixed cone roof and a rigid floor. Choose the energy path under cone roof continuation. Use Assembly study to solve and export. Ordinary Newton remains the default.

The optional energy path samples eight initial stations and ten thermal endpoints. It seeks local stable equilibria under prescribed loads. It can skip unstable branches and is sensitive to mesh, imperfections and loading path. The six previous stops now produce numerical results in that mode. The unheated unsupported 20 and 28 sector meshes differ sharply in displacement. Do not assume convergence or determine collapse loads from these studies.

Cone_paths_152.csv and Cone_history_152.csv record the six cases. Reproduce from the application directory with `node tests/path.cjs b 0`. Use b or c for unsupported 20 or 28 sectors and h for supported 36 sectors. The second argument is absorbed solar load of 0 or 250 W/m².

API 650 radial bay and restraint screens, API 653 shell pit limits and API 2000 bare-tank sensitivity are limited checks. Comprehensive compliance and independent validation remain open.
