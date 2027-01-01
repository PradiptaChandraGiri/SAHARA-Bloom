# Bloom Android companion

This is a small Android 8+ launcher for the hosted site. It is not a standalone offline client. It sends a single speech request through the phone's RecognizerIntent service only after tapping the voice button. The service may process audio online. The app maps supported English phrases to fixed HTTPS fragments and opens the browser. It never forwards the transcript in a URL. It requests no background, microphone, storage or location permissions itself.

## Build

Use a local JDK, Android build tools and platform android.jar. Keep signing material outside the repository. From a separate working directory with res/drawable/bloom.png copied from the source directory, run the following with SOURCE, PLATFORM and KEYSTORE pointing to your local paths. Use the Android build-tools directory on PATH.

```sh
aapt2 compile --dir res -o resources.zip
aapt2 link -I "$PLATFORM/android.jar" --manifest "$SOURCE/AndroidManifest.xml" -o base.apk resources.zip
javac --release 8 -cp "$PLATFORM/android.jar" -d classes "$SOURCE/MainActivity.java"
d8 --min-api 26 --lib "$PLATFORM/android.jar" --output . classes/app/bloom/student/companion/MainActivity.class
jar uf base.apk classes.dex
zipalign -f 4 base.apk unsigned.apk
apksigner sign --ks "$KEYSTORE" --out Bloom.apk unsigned.apk
apksigner verify --verbose Bloom.apk
```

The provided build used AAPT2, a Maven Android compile stub, D8 from Android Gradle Plugin 8.13 and the included Sign.java helper with apksig 8.13 and a private local key. Keep that key and its password safe for future updates. Android will reject updates signed with a different key. Verify on a physical device before wide distribution.
