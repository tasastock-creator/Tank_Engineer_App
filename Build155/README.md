# Tank Engineer Pro · Build 155 · Revision 068

The Build155 directory contains this source snapshot. Older directories are inherited history. This engineering preview is unsuitable for design release. The private ZIP contains the matching signed APK, desktop launchers and the offline API references. No signing keys or private standards are shipped on this branch.

## Local setup

From Build155 run `python3 restore_assets155.py /path/to/Tank_Engineer_Pro_REV_068_ANDROID.apk`, then `python3 pack155.py` for desktop packages. From build155/Tank_Engineer_App run `node --test tests/*.test.cjs`. Browser tests use CHROMIUM_PATH. APK production requires a separate SDK and signing credentials.

## Numerical checks

From build155/Tank_Engineer_App run `node tests/predict155.cjs c 250 adaptive 0 4 0` and repeat with fine. For signed geometry sensitivity use `node tests/imperfection155.cjs c 250 adaptive -1 4 0` then repeat with fine and both signs of offset. From Build155 run `node extra155.cjs 64` and `node extra155.cjs 128` for additional predictor trials. Open Roof_branches_155.html in a browser to inspect the nodal comparison in original coordinates.

The original 38.93% discrepancy persists. Agreement on one assumed geometry is not validation of the tank or its collapse resistance. Numerical sensitivity and all project inputs require independent engineering verification. Additional API screens cover cone snow, repair plate thickness and vent valve bench leakage. Coverage remains partial.

For this 28-sector example choose Adaptive starting estimate > Secant predictor and compare 32 vs 64 then 64 vs 128 in the post-buckling panel. See Secant155.csv for the additional endpoint tests. Agreement across those three finer runs does not establish mesh convergence or rule out competing paths. The comparison for 16 vs 32 remains sensitive.
