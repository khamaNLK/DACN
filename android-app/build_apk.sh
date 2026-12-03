#!/bin/bash
set -euo pipefail

# =========================================================================
# TECHSTORE ANDROID APK BUILDER (AAPT2 + JAVAC 17 + D8 + ZIPALIGN + APKSIGNER)
# =========================================================================

ROOT_DIR="/Users/MAC/Downloads/DACN"
ANDROID_DIR="$ROOT_DIR/android-app"
APP_MAIN="$ANDROID_DIR/app/src/main"
BUILD_DIR="$ANDROID_DIR/build_out"

SDK_DIR="$HOME/Library/Android/sdk"
BUILD_TOOLS="$SDK_DIR/build-tools/35.0.0"
ANDROID_JAR="$SDK_DIR/platforms/android-35/android.jar"
JAVA_HOME_17="/Users/MAC/Library/Java/JavaVirtualMachines/corretto-17.0.9/Contents/Home"
export JAVA_HOME="$JAVA_HOME_17"
export PATH="$JAVA_HOME/bin:$BUILD_TOOLS:$PATH"

echo "=== 1. Syncing latest TechStore WebApp into Android assets/www ==="
rm -rf "$APP_MAIN/assets/www"
mkdir -p "$APP_MAIN/assets/www"
cp -R "$ROOT_DIR/src/main/resources/static/"* "$APP_MAIN/assets/www/"
rm -f "$APP_MAIN/assets/www/css/"*.bak
rm -rf "$APP_MAIN/assets/www/downloads"

echo "=== 2. Generating Android Launcher Icons (all densities) ==="
/Users/MAC/anaconda3/bin/python - <<'PYEOF'
import os
from PIL import Image, ImageDraw

src_icon = Image.open("/Users/MAC/Downloads/DACN/src/main/resources/static/icons/icon-512.png").convert("RGBA")
res_dir = "/Users/MAC/Downloads/DACN/android-app/app/src/main/res"

densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

for folder, size in densities.items():
    out_dir = os.path.join(res_dir, folder)
    os.makedirs(out_dir, exist_ok=True)
    sq = src_icon.resize((size, size), Image.Resampling.LANCZOS)
    sq.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")

    # Circular round icon
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    rnd = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rnd.paste(sq, (0, 0), mask)
    rnd.save(os.path.join(out_dir, "ic_launcher_round.png"), "PNG")

print("Generated Android launcher icons for all 5 densities.")
PYEOF

echo "=== 3. Compiling Android resources with AAPT2 ==="
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/res_compiled" "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex"

aapt2 compile --dir "$APP_MAIN/res" -o "$BUILD_DIR/res_compiled/resources.zip"

aapt2 link \
  -o "$BUILD_DIR/app-unaligned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$APP_MAIN/AndroidManifest.xml" \
  --java "$BUILD_DIR/gen" \
  -A "$APP_MAIN/assets" \
  "$BUILD_DIR/res_compiled/resources.zip" \
  --auto-add-overlay

echo "=== 4. Compiling Java sources (JDK 17 -> Android 35) ==="
javac -source 17 -target 17 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/obj" \
  "$BUILD_DIR/gen/com/dacn/techstore/mobile/R.java" \
  "$APP_MAIN/java/com/dacn/techstore/mobile/MainActivity.java"

echo "=== 5. Converting class files to classes.dex with D8 ==="
CLASS_FILES=$(find "$BUILD_DIR/obj" -name "*.class")
d8 --lib "$ANDROID_JAR" --min-api 24 --output "$BUILD_DIR/dex" $CLASS_FILES

echo "=== 6. Packaging classes.dex into APK ==="
cp "$BUILD_DIR/app-unaligned.apk" "$BUILD_DIR/app-with-dex.apk"
(cd "$BUILD_DIR/dex" && zip -q -u "$BUILD_DIR/app-with-dex.apk" classes.dex)

echo "=== 7. Aligning APK with zipalign ==="
zipalign -f -p 4 "$BUILD_DIR/app-with-dex.apk" "$BUILD_DIR/app-aligned.apk"

echo "=== 8. Signing APK (v1 + v2 + v3) with apksigner ==="
KEYSTORE="$ANDROID_DIR/techstore-release.jks"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias techstore \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass TechStore2026! \
    -keypass TechStore2026! \
    -dname "CN=TechStore DACN, OU=CNTT, O=HCMUNRE, L=Ho Chi Minh, ST=HCM, C=VN"
fi

OUT_APK="$ANDROID_DIR/TechStore-Android.apk"
apksigner sign \
  --ks "$KEYSTORE" \
  --ks-key-alias techstore \
  --ks-pass pass:TechStore2026! \
  --key-pass pass:TechStore2026! \
  --out "$OUT_APK" \
  "$BUILD_DIR/app-aligned.apk"

echo "=== 9. Verifying APK signature ==="
apksigner verify --verbose "$OUT_APK"

# Copy APK to Downloads and WebApp downloads directory so users can download directly from the website!
mkdir -p "$ROOT_DIR/src/main/resources/static/downloads"
cp "$OUT_APK" "$ROOT_DIR/src/main/resources/static/downloads/TechStore-Android.apk"
cp "$OUT_APK" "/Users/MAC/Downloads/TechStore-Android.apk"

echo ""
echo "🎉 BUILD APK SUCCESSFUL!"
ls -lh "$OUT_APK" "/Users/MAC/Downloads/TechStore-Android.apk"
