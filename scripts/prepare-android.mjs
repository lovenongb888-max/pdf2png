import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
const activityPath = 'android/app/src/main/java/com/pdf2png/reader/MainActivity.java';
const templatePath = 'native-android/MainActivity.java';

let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('android.intent.action.SEND_MULTIPLE')) {
  const filters = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:mimeType="application/pdf" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/pdf" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND_MULTIPLE" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/pdf" />
            </intent-filter>`;
  if (!manifest.includes('</activity>')) throw new Error('ไม่พบ activity ใน AndroidManifest.xml');
  manifest = manifest.replace('</activity>', filters + '\n        </activity>');
  await writeFile(manifestPath, manifest);
}
await mkdir(dirname(activityPath), { recursive: true });
await copyFile(templatePath, activityPath);

// Replace the generated Capacitor launcher with the PDF2PNG adaptive icon.
const resDir = 'android/app/src/main/res';
await mkdir(`${resDir}/drawable`, { recursive: true });
await mkdir(`${resDir}/mipmap-anydpi-v26`, { recursive: true });
await mkdir(`${resDir}/values`, { recursive: true });
await writeFile(`${resDir}/drawable/ic_launcher_foreground.xml`, `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#FFFFFF" android:pathData="M31,18 L62,18 L82,38 L82,89 Q82,94 77,94 L31,94 Q26,94 26,89 L26,23 Q26,18 31,18 Z"/>
    <path android:fillColor="#B9D4FF" android:pathData="M62,18 L62,38 L82,38 Z"/>
    <path android:fillColor="#E8F1FF" android:pathData="M36,47 L72,47 Q76,47 76,51 L76,73 Q76,77 72,77 L36,77 Q32,77 32,73 L32,51 Q32,47 36,47 Z"/>
    <path android:fillColor="#2878FF" android:pathData="M41,69 L50,59 L57,65 L63,60 L72,69 L72,72 L41,72 Z"/>
    <path android:fillColor="#16A36A" android:pathData="M77,73 A14,14 0,1 0,105 73 A14,14 0,1 0,77 73"/>
    <path android:fillColor="#FFFFFF" android:pathData="M85,71 L97,71 L93,67 L96,64 L104,73 L96,82 L93,79 L97,75 L85,75 Z"/>
</vector>`);
await writeFile(`${resDir}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#155EEF</color></resources>`);
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>`;
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher.xml`, adaptive);
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptive);
console.log('Installed PDF2PNG Android PDF intents and custom adaptive launcher icon.');
