# Tank Engineer Pro · Build 154 · Revision 067

Engineering preview. The Build154 folder is a consolidated source snapshot. Earlier folders belong to repository history. The installer, private references and signing keys are excluded from this branch.

## Local setup

Run `python3 restore_assets154.py /path/to/Tank_Engineer_Pro_REV_067_ANDROID.apk` inside Build154 with the signed Android package from the private delivery. Run `python3 pack154.py` to build both desktop packages. Run `node --test tests/*.test.cjs` from build154/Tank_Engineer_App for the application suite. Browser tests use CHROMIUM_PATH. APK production uses external SDK components and signing credentials.

## Reproduction

From build154/Tank_Engineer_App run `node tests/transition154.cjs c 250 adaptive`, then repeat with fine. Use b for the bare 20-sector model and h for the 36-sector supported case. Open Roof_fields_154.html for the displacement maps. Roof_review_154.html presents load paths. The 28-sector case reaches reference load in both adaptive studies, but the final nodal displacement fields differ by 38.93%. The separate arc-length solver remains available. No mesh convergence, validated post-buckling capacity or fabrication release is implied.

The new API screens cover column protection, reconstructed tank geometry and vent installation. The model requires verified project inputs and independent review. The package does not implement every requirement of the standards.

Additional sensitivity tests can be replayed from Build154 with `node extra154.cjs 64` and `node extra154.cjs 128`. These change only the starting division count in a test harness. Compare results using Sensitivity154.csv.
