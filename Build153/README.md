# Tank Engineer Pro · Build 153 · Revision 066

Engineering preview. This branch adds a source snapshot under Build153. Use that directory as the working directory. Older files outside it are inherited from the previous branch. No signed installer, signing key, licensed pages or API text library is distributed in this source update.

## Local setup

Run `python3 restore_assets153.py /path/to/Tank_Engineer_Pro_REV_066_ANDROID.apk` with the signed APK from the corresponding private ZIP. Run `python3 pack153.py` to create both desktop packages. For application tests use `cd build153/Tank_Engineer_App` and `node --test tests/*.test.cjs`. Browser tests use CHROMIUM_PATH. Android build tools and a separate keystore are required for APK generation.

## Validation

In the application directory use `node tests/arc.cjs b 0`. The supported reference configuration uses h. Bare configurations use b and c. Repeat with 250 instead of 0 for solar loading. To run the fixed radial comparison use `node tests/refine153.cjs b 0 9` and repeat with g, c and h. Arc_stations_153.csv and Mesh_review_153.csv record results.

The pseudo-arclength diagnostic follows proportional loading and the first thermal increment of an elastic cone model. Negative pivots indicate indefinite tangent stiffness. The algorithm does not prove stability, capture every bifurcation, simulate dynamic jumps or establish capacity. The scalar fold test is a regression check. The mesh comparison remains sensitive. Review geometry, boundary conditions, mesh and imperfections independently.

API 650 column bases, API 653 reconstructed tank survey tolerances and API 2000 remote impoundment are limited screens. Independent engineering verification and complete code coverage remain open.

## Numerical findings

Open Roof_review_153.html for an offline plot. Run node tests/sub153.cjs c 250 in the application directory for the additional reduced step case.

Nine of ten baseline paths reached or crossed the reference load. At zero solar input, bare roof minimum Z changed from -10.98 to -15.89 mm between 20 and 28 sectors. With 9 fixed roof divisions, 20 through 36 sectors gave -11.63 to -17.77 mm. These are different branches from the Build 152 energy solutions. The smaller displacements do not imply improved accuracy.
At 250 W/m² the bare 28-sector path with 0.05 maximum step peaked at λ = 0.99305 before stopping at 160 stations at λ = 0.86135. Using a 0.025 maximum step produced 160 stations with peak λ = 0.53461 and final λ = 0.34938. See Step_check_153.csv and the interactive Roof_review_153.html. Any crossing on one path alone cannot resolve the discrepancy.