# Tank Engineer Pro · Build 160 · Revision 073

This source increment builds on build-159-rev-072. The distributed APK, standards library, signing credentials and project data stay private.

## Changes

- Saved Work supports multi-selection and an in-app confirmation listing each session. The UI waits for the storage transaction or Android vault response. The deletion barrier protects against stale tabs. Existing Dashboard assets and file downloads stay intact.
- Consistent wall pressure forces, fixed floor resolution for split studies, selectable membrane shear projection and a finite-rotation spherical arc constraint. Compare paths at matched travel in addition to first crossings.
- Added pressure, settlement and inert supply calculations with direct links into the private, installed reader. See TESTS160.txt for scope and limitations. Mesh effects, path divergence, code coverage and independent validation remain open.
- A Mac upgrade can stop a recognised Build 159 service with user consent. Both desktop installers check the APK digest before extracting the shared assets.

## Restore the private build

Use a clean checkout with Python 3. Run once from the Build160 folder. Copy the original private signed APK to delivery160/Tank_Engineer_Pro_REV_073_ANDROID.apk. The restore helper checks the expected digest.

    python3 prepare.py
    python3 restore_assets160.py delivery160/Tank_Engineer_Pro_REV_073_ANDROID.apk
    python3 pack160.py
    bash winsrc160/build.sh delivery160/*.apk
    python3 winsrc160/test_install.py delivery160/*.apk
    python3 mac160/test/mac160.py

For a new Android release use the generated build160/android/build-apk.sh with the private SDK 35 toolchain, ECJ and owner-supplied signing environment. A new release requires updating the restoration digest. Keep the keystore outside this repository.

## Test

Use modern Node.js and Chromium. For Python Playwright scripts adjust the local Chromium executable path to your test host. The web suite uses CHROMIUM_PATH. Use the generated node-tests and native-tests to check the CAD bridge. For the migration test also place the original Build 159 APK in delivery159. The Linux setup simulations do not replace platform tests.

    node --test build160/Tank_Engineer_App/tests/*.test.cjs
    python3 savedcheck160.py
    python3 migrate160.py
    python3 apiui160.py
    python3 android160.py
    python3 eigencheck160.py

The eigenvalue cross-check uses NumPy and SciPy. Reproduce the 14 numerical cases below. The six plastic studies can also be run separately by passing one quoted argument at a time. They deliberately use a synthetic yield stress of 45 MPa. Inspect the failed correctors in the output before interpreting any endpoint.

    node build160/Tank_Engineer_App/tests/elastic160.cjs projected a b c h > projected160.jsonl
    node build160/Tank_Engineer_App/tests/elastic160.cjs full a b c h > full160.jsonl
    bash runfinal160.sh 'a 3 .1 4 0 orig new' 'a 3 .05 4 0 orig new' 'a 3 .025 4 0 orig new'
    bash runfinal160.sh 'a 3 .1 4 1 orig new' 'a 3 .05 4 1 orig new' 'a 3 .025 4 1 orig new'
    python3 report160.py
    python3 arc160.py
    python3 trio160.py
    python3 package160.py

The browser scripts export the remaining comparison files. Packaging verifies shared assets and writes the private ZIP and separate signed copy into release160. Do not commit the generated reports, application tree, private installers or restored assets.
