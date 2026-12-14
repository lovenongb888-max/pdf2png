# Android app setup

The Android host uses Capacitor and the shared Vite app in `dist/`.

## Generate the native Android project
Run from the repository root in Node.js 20+ with Android Studio installed:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

After the native project has been generated, commit the `android/` directory. For later web changes:

```bash
npm run build
npm run android:sync
```

Build an APK in Android Studio using **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Required native PDF integration before public release
- Add Android intent filters for `ACTION_VIEW` and `ACTION_SEND` with MIME type `application/pdf`.
- Handle incoming `content://` URIs using ContentResolver; do not assume filesystem paths.
- Pass the selected document to the shared reader through a Capacitor plugin or a safe local bridge.
- Request only the minimum URI permissions and persist URI access only when the user explicitly chooses to keep a document.
- Test Android's "Open with" chooser and "Always" default-app selection on multiple Android versions.

The Capacitor shell alone does not register as the default PDF reader. The intent filters and URI bridge must be implemented and tested in the generated Android project.
