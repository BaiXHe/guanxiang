#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${V1_APK:?path to the published v1.0 APK}"
: "${FILTERED_DATA:?directory of extracted ziwei-v4-selected.zip}"
: "${APKTOOL_JAR:?path to apktool 2.11.1 jar}"
python3 - "$V1_APK" <<'PY'
import hashlib,sys
with open(sys.argv[1],'rb') as f:
    if hashlib.file_digest(f,'sha256').hexdigest()!='63bc52dc10cd702f9e8ad4b3825ef4402a9f838219d4c50fd826226dafaea8ab':
        raise SystemExit('Unexpected base APK')
PY
mkdir -p build
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
python3 tools/pdf_positions.py "$V1_APK" assets/ziwei/pdf-positions
java -jar "$APKTOOL_JAR" d -r "$V1_APK" -o "$work/base"
cp 'native/MainActivity$1.smali' "$work/base/smali/app/guanxiang/offline/"
java -jar "$APKTOOL_JAR" b "$work/base" -o "$work/base.apk"
node tools/months.cjs "$FILTERED_DATA" assets/ziwei/readings
python3 tools/package.py "$V1_APK" "$work/base/build/apk/classes.dex" assets build/Guanxiang-1.1-unsigned.apk
if [[ -n "${SIGNING_KEYSTORE:-}" ]]; then
  : "${SIGNING_PASSWORD_FILE:?local password file}"
  : "${ANDROID_BUILD_TOOLS:?Android build tools directory}"
  "$ANDROID_BUILD_TOOLS/zipalign" -f 4 build/Guanxiang-1.1-unsigned.apk "$work/aligned.apk"
  "$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$SIGNING_KEYSTORE" --ks-pass "file:$SIGNING_PASSWORD_FILE" --out build/Guanxiang-1.1.apk "$work/aligned.apk"
  "$ANDROID_BUILD_TOOLS/apksigner" verify --verbose --print-certs build/Guanxiang-1.1.apk
fi
