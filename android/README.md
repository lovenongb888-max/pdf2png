# Android build

The native Android project is generated from the Capacitor configuration during CI. The source template for PDF intents is kept in `native-android/MainActivity.java`.

## Build locally

Requirements: Node.js 22, JDK 17, Android SDK and Android Studio.

```bash
npm install
npm run build
rm -rf android
npx cap add android
node scripts/prepare-android.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Open PDF from Android apps

The generated manifest registers PDF `ACTION_VIEW`, `ACTION_SEND` and `ACTION_SEND_MULTIPLE` handlers. The native activity reads the granted `content://` URI through Android's ContentResolver, copies the document into the app-private cache (maximum 50 MB), and hands its local path to the bundled PDF.js reader.

Android can show PDF2PNG in the Open with chooser. The user chooses **Always** when Android offers it, or changes the default in Android Settings. The app cannot silently make itself the default PDF app.

## CI build

GitHub Actions builds the web app and a debug APK for pushes, pull requests and manual runs. Download the `PDF2PNG-debug-APK` artifact from the successful workflow run. A debug APK is for testing; release signing and physical-device tests are still required before publication.

## Testing status

The workflow compiles the Android project. It does not by itself prove compatibility with every LINE version, file manager, Android vendor, offline state or large PDF. Test those on real devices before describing the app as release-ready.
