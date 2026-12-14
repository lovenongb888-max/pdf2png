# Android release verification checklist

- [ ] Generate Android project with Capacitor CLI and commit the generated Gradle project.
- [ ] Merge PDF VIEW/SEND intent filters into generated AndroidManifest.xml.
- [ ] Implement ContentResolver bridge to copy incoming content:// PDFs into app-private cache.
- [ ] Dispatch imported file to PDF.js reader and remove temporary cache files on close/timeout.
- [ ] Test PDF opened from Android Files, Downloads, Gmail and LINE on at least two Android versions.
- [ ] Confirm chooser shows PDF2PNG and Android user can select Always/default manually.
- [ ] Build debug APK with JDK 17 and Android SDK; install on physical device.
- [ ] Test airplane mode after first install: bundled app shell and PDF.js worker load without network.
- [ ] Test password-protected PDFs (correct and incorrect passwords).
- [ ] Test 50 MB PDF, long documents, high-resolution pages and memory-pressure recovery.
- [ ] Confirm page canvases are released on navigation/document close and no PDF bytes/passwords leave device.
- [ ] Build signed release APK/AAB only after all tests pass.

Do not mark any checklist item complete based only on a successful Vite build or Cloudflare Pages deployment.
