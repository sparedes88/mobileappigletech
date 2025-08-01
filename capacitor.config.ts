import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.e2outlook.iglesiatechevents',
  appName: 'Iglesia Tech Events',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    LiveUpdates: {
      appId: 'bbad44ab',
      channel: 'Production',
      autoUpdateMethod: 'background',
      maxVersions: 2,
    }
  }
};

export default config;
