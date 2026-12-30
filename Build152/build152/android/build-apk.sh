#!/usr/bin/env bash
# Build without Gradle, with Android SDK 35 build-tools, android.jar and ECJ Java compiler.
set -euo pipefail
cd "$(dirname "$0")"
: "${BUILD_TOOLS:?Path to SDK build-tools 35 required}"
: "${ANDROID_JAR:?Path to android-35/android.jar required}"
: "${ECJ_JAR:?Path to ecj.jar required}"
: "${SIGNING_KEY:?Encrypted PKCS12 signing key path required}"
: "${KEYSTORE_PASSWORD:?Set keystore password in environment}"
export KEYSTORE_PASSWORD
rm -rf out; mkdir -p out/compiled out/classes out/dex out/assets/web
cp ../Tank_Engineer_App/freecad66.css ../Tank_Engineer_App/workflow65.css ../Tank_Engineer_App/sources64.css ../Tank_Engineer_App/review64.css ../Tank_Engineer_App/navigation63.css ../Tank_Engineer_App/materials63.css ../Tank_Engineer_App/jobs.css ../Tank_Engineer_App/rev002.css ../Tank_Engineer_App/index.html ../Tank_Engineer_App/studio.css ../Tank_Engineer_App/manifest.webmanifest ../Tank_Engineer_App/sw.js ../Tank_Engineer_App/icon-192.png ../Tank_Engineer_App/icon-512.png out/assets/web/
cp -a ../Tank_Engineer_App/js out/assets/web/
"$BUILD_TOOLS/aapt2" compile --dir res -o out/res.zip
"$BUILD_TOOLS/aapt2" link -o out/base.apk -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A out/assets --min-sdk-version 26 --target-sdk-version 35 out/res.zip
java -jar "$ECJ_JAR" -1.8 -proc:none -classpath "$ANDROID_JAR" -d out/classes $(find src -name '*.java')
"$BUILD_TOOLS/d8" --min-api 26 --lib "$ANDROID_JAR" --output out/dex $(find out/classes -name '*.class')
cp out/base.apk out/unaligned.apk
(cd out/dex && zip -q -0 ../unaligned.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f -p 4 out/unaligned.apk out/aligned.apk
"$BUILD_TOOLS/apksigner" sign --ks "$SIGNING_KEY" --ks-type PKCS12 --ks-key-alias tank-engineer-release --ks-pass env:KEYSTORE_PASSWORD --key-pass env:KEYSTORE_PASSWORD --out out/Tank_Engineer_Pro_Build_152_REV_065.apk out/aligned.apk
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs out/Tank_Engineer_Pro_Build_152_REV_065.apk
"$BUILD_TOOLS/zipalign" -c -v 4 out/Tank_Engineer_Pro_Build_152_REV_065.apk | tail -1
"$BUILD_TOOLS/aapt2" dump badging out/Tank_Engineer_Pro_Build_152_REV_065.apk | sed -n "1,12p"
