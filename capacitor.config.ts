import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.estore.app',
  appName: 'e-store',
  webDir: 'dist/e-store/browser',
  server: {
    cleartext: true
  }
};

export default config;