# Tank Engineer Pro • Build 180 • Revision 074

This is a single consolidated update to Build 160. The application and
the standards library are private installations. This branch contains
the code increment and synthetic tests. It excludes the licensed page
files, OCR assets, private keys, installers containing those assets and
real project data.

## Main changes

- Job objectives for design, verification and in-service review. Nominal,
  selected, required and measured thicknesses remain distinct.
- Course-specific schedules, mass and level calculations, drawings, CAD,
  plate detail, cut lists and assembly mesh boundaries. Separate material
  evidence and explicit holds where common properties are required.
- Design review, input checks, costed size comparisons, batch review,
  linked model navigation, chapter selection, transfer and revision history.
- Additional structural, vacuum, nozzle, hot-service, frame and venting
  studies. Dated surveys, corrosion and flaw records, path diagnostics
  and imperfection sweeps. Read TESTS180.txt before using the software.

## Mac installer correction

The replacement package supports direct upgrades from Builds 159 and 160.
Setup verifies the installed owner and the compiled launcher before moving
any existing launcher to a backup. Unknown launchers keep their paths and
Desktop links. Setup creates a separate versioned launcher in that case.
The app payload, APK and Windows installer stay the same.

The optional migration suite runs with `python3 mac180/test/legacy_paths.py`
in a private workspace containing mac159, mac160 and mac180 setup sources,
desktop159/common, desktop160/common and desktop180/common, and the three
original signed APKs under delivery159, delivery160 and delivery180.
Apple commands are simulated on Linux. Use a non-root account.

## Reproduce locally

Use a clean checkout of this branch with Python 3. From Build180 run

    python3 prepare.py
    python3 restore_assets180.py /path/to/Tank_Engineer_Pro_180.apk
    python3 pack180.py

The first command reconstructs the app, installer sources and tests
using the earlier Build160 release directory and the checked source delta.
The second command needs the owner's original signed APK. It verifies the
release digest and restores only the private web resources and icons.
Do not commit generated directories or the APK. To build a new APK, supply
the Android SDK 35, ECJ, and the private signing environment to
build180/android/build-apk.sh. Update the restore digest for a new release.

## Run the checks

    cd build180/Tank_Engineer_App
    node --test tests/*.test.cjs
    cd ../..
    python3 -B build180/native-tests/test_worker.py
    python3 ui180.py
    bash winsrc180/build.sh delivery180/*.apk
    python3 winsrc180/test_install.py delivery180/*.apk
    python3 mac180/test/mac160.py

The UI scripts expect Python Playwright and a local Chromium executable.
Adjust the test runner's Chromium path for a different machine. Place
the signed APK in delivery180/Tank_Engineer_Pro_REV_074_ANDROID.apk.
FreeCAD and optional CalculiX are separate desktop programs. Driver
filenames with older build numbers are preserved for continuity.

## Recreate the engineering study and consolidated archive

    node build180/Tank_Engineer_App/tests/elastic160.cjs projected a b c h > projected180.jsonl
    node build180/Tank_Engineer_App/tests/elastic160.cjs full a b c h > full180.jsonl
    bash runfinal180.sh 'a 3 .1 4 0 orig new' 'a 3 .05 4 0 orig new' 'a 3 .025 4 0 orig new'
    bash runfinal180.sh 'a 3 .1 4 1 orig new' 'a 3 .05 4 1 orig new' 'a 3 .025 4 1 orig new'
    python3 report180.py
    python3 arc180.py
    python3 trio180.py
    python3 package180.py

The J2 driver retains the original benchmark filename prefix so results
can be compared across releases. Use separate directories when comparing
runs. The release is for engineering review. It does not establish code
compliance, a safe collapse load or approval for construction.
