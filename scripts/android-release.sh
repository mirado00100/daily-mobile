#!/bin/sh
# Builds the release app on this Mac, and installs it when a phone is connected by USB.
# Builds for the chips of recent phones (arm64). It is signed with a test key: Google Play needs a real one.
set -e
cd "$(dirname "$0")/.."

export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
adb="$ANDROID_HOME/platform-tools/adb"
apk=android/app/build/outputs/apk/release/app-release.apk

if [ ! -x "$JAVA_HOME/bin/java" ] || [ ! -x "$adb" ]; then
  echo "Java 17 or the Android SDK is missing: see README.md." >&2
  exit 1
fi

# The android folder is generated from app.json, and is not in Git.
CI=1 npx expo prebuild --platform android --no-install
(cd android && ./gradlew app:assembleRelease -PreactNativeArchitectures=arm64-v8a)
echo "Built $apk"

if "$adb" get-state >/dev/null 2>&1; then
  "$adb" install -r "$apk"
elif "$adb" devices | grep -q 'device$'; then
  echo "Several phones are connected. Choose one below, and run this with its ID:"
  echo "$adb -s ID install -r $apk"
  "$adb" devices -l
else
  echo "No phone is ready. Connect one with USB debugging on, then run:"
  echo "$adb install -r $apk"
fi
