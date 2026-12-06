import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yddigital.aegishex',
  appName: 'Aegis Hex: Core Protocol',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#040814',
      showSpinner: false
    }
  }
};

export default config;
