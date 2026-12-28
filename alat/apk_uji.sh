#!/bin/bash
# Membuat APK uji tanpa Gradle (Ubuntu: aapt dalvik-exchange zipalign apksigner libandroid-23-java).
# Nama paketnya berakhiran .uji dan kuncinya tidak rahasia, jadi terpasang berdampingan dan tidak bisa menimpa versi rilis.
set -euo pipefail
cd "$(dirname "$0")/.."
J=${ANDROID_JAR:-/usr/share/java/com.android.android-23.jar}; M=app/src/main; B=build/apk
KODE=$(sed -n 's/^VERSI_KODE=//p' gradle.properties); NAMA=$(sed -n 's/^VERSI_NAMA=//p' gradle.properties)
python3 alat/rakit.py
rm -rf $B; mkdir -p $B/kelas
sed "s|<manifest |<manifest package=\"id.dempo.kids.uji\" android:versionCode=\"$KODE\" android:versionName=\"$NAMA-uji\" |" $M/AndroidManifest.xml > $B/AndroidManifest.xml
javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath "$J" -d $B/kelas $(find $M/java -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output=$B/classes.dex $B/kelas
aapt package -f --min-sdk-version 21 --target-sdk-version 34 -M $B/AndroidManifest.xml -S $M/res -A $M/assets -I "$J" -F $B/u.apk
(cd $B && aapt add u.apk classes.dex > /dev/null && zipalign -f 4 u.apk a.apk)
apksigner sign --ks alat/kunci-uji.jks --ks-pass pass:kebunuji --out "build/meTube-Kids-$NAMA-uji.apk" $B/a.apk
apksigner verify --min-sdk-version 21 "build/meTube-Kids-$NAMA-uji.apk" && echo "build/meTube-Kids-$NAMA-uji.apk siap"
