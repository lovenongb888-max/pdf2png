import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pdf2png.reader',
  appName: 'PDF2PNG',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#f5f7fc',
    allowMixedContent: false,
  },
};

export default config;
