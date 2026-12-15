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
    <path android:fillColor="#FFFFFF" android:pathData="M30,14 L59,14 L80,35 L80,88 Q80,94 74,94 L30,94 Q24,94 24,88 L24,20 Q24,14 30,14 Z"/>
    <path android:fillColor="#C8DBFF" android:pathData="M59,14 L59,35 L80,35 Z"/>
    <path android:fillColor="#B7CCF5" android:pathData="M36,48 L68,48" android:strokeWidth="4" android:strokeLineCap="round"/>
    <path android:fillColor="#B7CCF5" android:pathData="M36,58 L57,58" android:strokeWidth="4" android:strokeLineCap="round"/>
    <path android:fillColor="#D9E8FF" android:pathData="M35,65 L67,65 Q71,65 71,69 L71,82 L31,82 L31,69 Q31,65 35,65 Z"/>
    <path android:fillColor="#246BFA" android:pathData="M34,79 L44,69 L51,76 L57,71 L68,82 L34,82 Z"/>
    <path android:fillColor="#32D69A" android:pathData="M73,77 A15,15 0,1 0,103 77 A15,15 0,1 0,73 77"/>
    <path android:fillColor="#FFFFFF" android:pathData="M80,75 L96,75 L91,70 L94,67 L104,77 L94,87 L91,84 L96,79 L80,79 Z"/>
</vector>`);
await writeFile(`${resDir}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#173A9B</color></resources>`);
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>`;
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher.xml`, adaptive);
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptive);
console.log('Installed PDF2PNG Android PDF intents and custom adaptive launcher icon.');
