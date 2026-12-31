# Tank Engineer Pro • Build 191 • Revision 076

[Android 191.076 installation and SHA-256](ANDROID_191.md)

Consolidated component studio for the Build 190 layout. This source branch
excludes the owner's signed installers, standards, scans, projects and signing keys.
The two new modules extend part studies to the full register and add an editable per-project ZAR budget. The job stores validated component snapshots.
See READ_FIRST191.txt for operations and TESTS191.txt for scope and limits.

## Local reproduction

In a clean checkout, from Build191, run the following with Python 3.

    python3 prepare.py
    python3 restore_assets191.py /path/to/Tank_Engineer_Pro_191.apk
    python3 pack191.py

The first step reconstructs reviewed code on top of Build190. The second
uses the owner's signed distribution to restore private assets with a digest check.
Keep generated files private. A new APK requires Android SDK 35, ECJ and
the release signing environment listed in build191/android/build-apk.sh.
Keep the private APK under delivery191/Tank_Engineer_Pro_REV_076_ANDROID.apk.
Update the pinned digest in restore_assets191.py if distributing another build.

## Tests and distribution

    cd build191/Tank_Engineer_App
    node --test tests/*.test.cjs
    cd ../..
    python3 -B build191/native-tests/test_worker.py
    python3 studio191.py apk
    python3 extra191.py apk
    python3 CADcheck191.py
    python3 ui191.py signed
    python3 android191.py
    bash winsrc191/build.sh delivery191/*.apk
    python3 winsrc191/test_install.py delivery191/*.apk
    python3 mac191/test/mac160.py

Set CHROMIUM_PATH for the Node browser test and install Playwright.
The Python browser scripts expect a local chrome-headless-shell under
build27/toolchain/chrome/*/ in this directory. Adjust the path as needed.
The studio test writes a local exported macro. Run CADcheck191.py on that
generated test output only, with freecadcmd installed. Migration tests in
mac191/test/legacy_paths.py need local private builds 159, 160, 180, 190 and 191.
For the consolidated private archive, copy the prior Build 180 Engineering
folder's study files into this directory and run python3 package191.py.
The desktop launchers use the same verified APK payload as Android.
