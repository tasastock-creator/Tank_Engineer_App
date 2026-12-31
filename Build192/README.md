# Tank Engineer Pro • Build 192 • Revision 077

[Android 192.077 installation and SHA-256](ANDROID_192.md)

Consolidated component studio for the Build 191 layout. This source branch
excludes the owner's signed installers, standards, scans, projects and signing keys.
Production192 links component changes to replacement schedules, local calculations, drawings and the per-job Cost Center. Export current estimates and drawings via Single HTML or Print / PDF. Confirm holds, assumptions and supplier rates before use.
See READ_FIRST192.txt for operations and TESTS192.txt for scope and limits.

## Local reproduction

In a clean checkout, from Build192, run the following with Python 3.

    python3 prepare.py
    python3 restore_assets192.py /path/to/Tank_Engineer_Pro_192.apk
    python3 pack192.py

The first step reconstructs reviewed code on top of Build191. The second
uses the owner's signed distribution to restore private assets with a digest check.
Keep generated files private. A new APK requires Android SDK 35, ECJ and
the release signing environment listed in build192/android/build-apk.sh.
Keep the private APK under delivery192/Tank_Engineer_Pro_REV_077_ANDROID.apk.
Update the pinned digest in restore_assets192.py if distributing another build.

## Tests and distribution

    cd build192/Tank_Engineer_App
    node --test tests/*.test.cjs
    cd ../..
    python3 -B build192/native-tests/test_worker.py
    python3 studio192.py apk
    python3 extra192.py apk
    python3 CADcheck192.py
    python3 ui192.py signed
    python3 android192.py
    bash winsrc192/build.sh delivery192/*.apk
    python3 winsrc192/test_install.py delivery192/*.apk
    python3 mac192/test/mac160.py

Set CHROMIUM_PATH for the Node browser test and install Playwright.
The Python browser scripts expect a local chrome-headless-shell under
build27/toolchain/chrome/*/ in this directory. Adjust the path as needed.
The studio test writes a local exported macro. Run CADcheck192.py on that
generated test output only, with freecadcmd installed. Migration tests in
mac192/test/legacy_paths.py need local private builds 159, 160, 180, 190, 191 and 192.
For the consolidated private archive, copy the prior Build 180 Engineering
folder's study files into this directory and run python3 package192.py.
The desktop launchers use the same verified APK payload as Android.
