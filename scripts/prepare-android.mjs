import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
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
  manifest = manifest.replace('</activity>', filters + '\\n        </activity>');
  await writeFile(manifestPath, manifest);
}
await mkdir(dirname(activityPath), { recursive: true });
await copyFile(templatePath, activityPath);

// Android APK launcher resources (separate from the website/PWA icons).
// Provide a vector fallback for Android 5-7 and adaptive icons for Android 8+.
const resDir = 'android/app/src/main/res';
 // Capacitor sync generates density-specific default PNGs. Remove those files so
 // Android resolves our custom anydpi vector/adaptive launcher resources instead.
 const resourceDirs = await readdir(resDir, { withFileTypes: true });
 for (const entry of resourceDirs) {
   if (entry.isDirectory() && /^mipmap-(ldpi|mdpi|hdpi|xhdpi|xxhdpi|xxxhdpi)(-v\\d+)?$/.test(entry.name)) {
     await rm(`${resDir}/${entry.name}`, { recursive: true, force: true });
   }
 }

await mkdir(`${resDir}/drawable`, { recursive: true });
await mkdir(`${resDir}/mipmap-anydpi`, { recursive: true });
await mkdir(`${resDir}/mipmap-anydpi-v26`, { recursive: true });
await mkdir(`${resDir}/values`, { recursive: true });

const background = '#173A9B';
const foreground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#FFFFFF"
        android:pathData="M27,12 L57,12 L80,35 L80,91 Q80,96 75,96 L27,96 Q22,96 22,91 L22,17 Q22,12 27,12 Z"/>
    <path android:fillColor="#C8DBFF" android:pathData="M57,12 L57,35 L80,35 Z"/>
    <path android:strokeColor="#9CB8EA" android:strokeWidth="3.5"
        android:strokeLineCap="round" android:pathData="M34,48 L67,48 M34,58 L55,58"/>
    <path android:fillColor="#D9E8FF" android:pathData="M31,66 L69,66 Q73,66 73,70 L73,84 L31,84 Z"/>
    <path android:fillColor="#246BFA"
        android:pathData="M34,80 L44,70 L51,77 L58,71 L70,84 L34,84 Z"/>
    <path android:fillColor="#32D69A"
        android:pathData="M72,79 A16,16 0,1 0,104 79 A16,16 0,1 0,72 79 Z"/>
    <path android:strokeColor="#FFFFFF" android:strokeWidth="3.5"
        android:strokeLineCap="round" android:strokeLineJoin="round"
        android:pathData="M80,79 L96,79 M90,73 L97,79 L90,85"/>
</vector>`;
await writeFile(`${resDir}/drawable/ic_launcher_foreground.xml`, foreground);
 // Capacitor also emits a density-qualified v24 foreground resource. Android
 // prefers it over drawable/ on API 24+, so overwrite it with our custom artwork.
 await mkdir(`${resDir}/drawable-anydpi-v24`, { recursive: true });
 await writeFile(`${resDir}/drawable-anydpi-v24/ic_launcher_foreground.xml`, foreground);
await writeFile(`${resDir}/values/ic_launcher_background.xml`,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">${background}</color></resources>`);

const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>`;
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher.xml`, adaptive);
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptive);

// Vector launcher fallback for API 21-25 (adaptive icons require API 26+).
const legacy = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp" android:height="48dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="${background}" android:pathData="M0,0 L108,0 L108,108 L0,108 Z"/>
    <group android:translateX="0" android:translateY="0">
        <path android:fillColor="#FFFFFF" android:pathData="M27,12 L57,12 L80,35 L80,91 Q80,96 75,96 L27,96 Q22,96 22,91 L22,17 Q22,12 27,12 Z"/>
        <path android:fillColor="#C8DBFF" android:pathData="M57,12 L57,35 L80,35 Z"/>
        <path android:strokeColor="#9CB8EA" android:strokeWidth="3.5" android:strokeLineCap="round" android:pathData="M34,48 L67,48 M34,58 L55,58"/>
        <path android:fillColor="#D9E8FF" android:pathData="M31,66 L69,66 Q73,66 73,70 L73,84 L31,84 Z"/>
        <path android:fillColor="#246BFA" android:pathData="M34,80 L44,70 L51,77 L58,71 L70,84 L34,84 Z"/>
        <path android:fillColor="#32D69A" android:pathData="M72,79 A16,16 0,1 0,104 79 A16,16 0,1 0,72 79 Z"/>
        <path android:strokeColor="#FFFFFF" android:strokeWidth="3.5" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M80,79 L96,79 M90,73 L97,79 L90,85"/>
    </group>
</vector>`;
await writeFile(`${resDir}/mipmap-anydpi/ic_launcher.xml`, legacy);
await writeFile(`${resDir}/mipmap-anydpi/ic_launcher_round.xml`, legacy);

console.log('Prepared PDF2PNG Android PDF intents and launcher icons (legacy vector + Android adaptive).');
