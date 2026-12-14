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
  manifest = manifest.replace('</activity>', filters + '\\n        </activity>');
  await writeFile(manifestPath, manifest);
}
await mkdir(dirname(activityPath), { recursive: true });
await copyFile(templatePath, activityPath);
console.log('Installed PDF2PNG Android PDF intent integration.');
