# Tank Engineer Pro · 159 / 072

This source increment applies to build-158-rev-071. The private APK and documentation assets, signing key and project files stay out of GitHub.

## Rebuild

Run from this directory on a clean checkout with Python 3. Use `python3 prepare.py` once. It reconstructs the prior source and applies the current changes. For local personal use only, run `python3 restore_assets159.py /path/to/Tank_Engineer_Pro_159.apk` with the matching signed installer. Use `python3 pack159.py` to build desktop payloads.

The private release uses Android SDK 35, the ECJ Java compiler and the owner's signing credentials through environment variables. See the generated build159/android/build-apk.sh. To reconstruct a private desktop installer from the existing signed APK, keep a copy at delivery159/Tank_Engineer_Pro_REV_072_ANDROID.apk, run `bash winsrc159/build.sh delivery159/*.apk`, and substitute the lowercase SHA-256 of the APK for @SHA@ in mac159/INSTALL_MAC.command. The packaging script does both operations and requires the study exports listed below. Never publish the private outputs.

## Verify

Run `node --test build159/Tank_Engineer_App/tests/continuation159.test.cjs build159/Tank_Engineer_App/tests/standard159.test.cjs`. The full web suite also needs the headless browser environment. Use the generated node-tests and native-tests for local CAD checks. Run `python3 mac159/test/mac159.py` for simulated Apple-specific operations and `python3 winsrc159/test_install.py delivery159/*.apk` after generating the Windows files. Native device testing and independent engineering validation remain open.

The synthetic J2 cone bench arguments are yield in MPa, step, target, sector code, roof rows, roof bias percent and optional pair for split wall intervals. Run `node build159/Tank_Engineer_App/tests/mesh159.cjs 45 .1 4 a 3 0` and repeat for .05 and .025. The nominal path stops around 3.806. Bias, mesh and load changes can lead to different paths. Keep stopped runs and review the full history.

Use the following commands to reconstruct the numerical report. To reduce CPU usage, run one quoted case at a time.

    bash bench159.sh 'a 3 .1 4 0' 'a 3 .05 4 0' 'a 3 .025 4 0' 'a 3 .1 4 1' 'a 3 .05 4 1'
    bash bench159.sh 'a 3 .1 2 0' 'a 3 .05 2 0' 'a 3 .025 2 0' 'a 7 .1 2 1' 'b 7 .1 2 1' 'c 7 .1 2 1'
    bash bench159p.sh 'a 7 .1 2 1' 'b 7 .1 2 1' 'c 9 .1 2 1' 'h 7 .1 2 1'
    python3 report159.py

Browser scripts use Python Playwright and a local Chromium executable. Adjust its path for your test host. arc159.py generates Arc159.csv. trio159.py generates Compare159.csv and Sweep159.csv. android159.py routes browser requests directly to APK assets for an offline test. With these exports and both private desktop payloads, run `python3 package159.py` to write a local release159 directory. READ_FIRST159.txt and TESTS159.txt describe installation and numerical limits.

This build adds selected hydrotest, matched settlement and vent test calculations. It does not implement every API provision or establish a usable collapse load.
