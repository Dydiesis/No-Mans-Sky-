#!/bin/bash
set -eu
cd "$(dirname "$0")"
: "${BT:=$ANDROID_HOME/build-tools/35.0.0}"
: "${PLATFORM:=$ANDROID_HOME/platforms/android-35/android.jar}"
mkdir -p out/classes
"$BT/aapt" package -f -M AndroidManifest.xml -I "$PLATFORM" -A assets -S res -F out/raw.apk
if [ -n "${ECJ:-}" ]; then
 java -jar "$ECJ" -proc:none -source 1.8 -target 1.8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -d out/classes Main.java
else
 javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -d out/classes Main.java
fi
"$BT/d8" --min-api 26 --lib "$PLATFORM" --output out out/classes/it/poss/shipyard/*.class
(cd out && "$BT/aapt" add raw.apk classes.dex)
"$BT/zipalign" -f -p 4 out/raw.apk out/aligned.apk
if [ -z "${KEYSTORE:-}" ];then
 export KEYPASS="$(openssl rand -hex 24)"
 KEYSTORE=out/ci.p12
 if [ -e "$KEYSTORE" ]; then KEYSTORE=out/ci-$$.p12;fi
 keytool -genkeypair -alias yard -keystore "$KEYSTORE" -storepass:env KEYPASS -keyalg RSA -keysize 3072 -dname "CN=PossShipyard CI" -validity 10000
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out out/PossShipyard_1.1.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/PossShipyard_1.1.apk
"$BT/aapt" dump badging out/PossShipyard_1.1.apk | head -15
