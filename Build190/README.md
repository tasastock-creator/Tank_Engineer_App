# Tank Engineer Pro • Build 190 • Revision 075

Consolidated component studio for the Build 180 layout. This source branch
excludes the owner's signed installers, standards, scans, projects and signing keys.
The two new modules add mechanical geometry, clipping and animation, proposals
and a local component library. The job stores validated component snapshots.
See READ_FIRST190.txt for operations and TESTS190.txt for scope and limits.

## Local reproduction

In a clean checkout, from Build190, run the following with Python 3.

    python3 prepare.py
    python3 restore_assets190.py /path/to/Tank_Engineer_Pro_190.apk
    python3 pack190.py

The first step reconstructs reviewed code on top of Build180. The second
uses the owner's signed distribution to restore private assets with a digest check.
Keep generated files private. A new APK requires Android SDK 35, ECJ and
the release signing environment listed in build190/android/build-apk.sh.
Keep the private APK under delivery190/Tank_Engineer_Pro_REV_075_ANDROID.apk.
Update the pinned digest in restore_assets190.py if distributing another build.

## Tests and distribution

    cd build190/Tank_Engineer_App
    node --test tests/*.test.cjs
    cd ../..
    python3 -B build190/native-tests/test_worker.py
    python3 studio190.py apk
    python3 CADcheck190.py
    python3 ui190.py signed
    python3 android190.py
    bash winsrc190/build.sh delivery190/*.apk
    python3 winsrc190/test_install.py delivery190/*.apk
    python3 mac190/test/mac160.py

Set CHROMIUM_PATH for the Node browser test and install Playwright.
The Python browser scripts expect a local chrome-headless-shell under
build27/toolchain/chrome/*/ in this directory. Adjust the path as needed.
The studio test writes a local exported macro. Run CADcheck190.py on that
generated test output only, with freecadcmd installed. Migration tests in
mac190/test/legacy_paths.py need local private builds 159, 160, 180 and 190.
For the consolidated private archive, copy the prior Build 180 Engineering
folder's study files into this directory and run python3 package190.py.
The desktop launchers use the same verified APK payload as Android.
