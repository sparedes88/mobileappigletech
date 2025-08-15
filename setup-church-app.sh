#!/bin/bash

# Church-Specific APK Builder
# This script helps you create a customized APK for a specific church

echo "🏛️ Church-Specific APK Builder"
echo "=================================="

# Prompt for church information
read -p "Enter the Church ID (from Firebase): " CHURCH_ID
read -p "Enter the Church Name: " CHURCH_NAME
read -p "Enter the App Name for this church: " APP_NAME

# Create custom environment file
cat > src/environments/environment.church.ts << EOF
export const environment = {
  production: true,
  base_url: 'https://iglesia-tech-api.e2api.com',
  api_url: '',
  stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu',
  redirect_url: 'https://redirect.iglesiatech.app',
  site_url: 'https://events.iglesiatech.app',
  // Church-specific configuration
  singleChurchMode: true,
  churchId: '$CHURCH_ID',
  churchName: '$CHURCH_NAME',
  firebase: {
    apiKey: 'AIzaSyCY_XOuio1JgIW6EmUhmP7SCbUj8fXQJw0',
    authDomain: 'igletechv1.firebaseapp.com',
    projectId: 'igletechv1',
    storageBucket: 'igletechv1.firebasestorage.app',
    messagingSenderId: '656473490321',
    appId: '1:656473490321:web:0ed1496532e9c6be8ad030',
    measurementId: 'G-F6BKQ4VWQJ'
  }
};

environment.api_url = \`\${environment.base_url}/api/iglesiaTechApp\`;
EOF

echo "✅ Environment file created for $CHURCH_NAME"

# Update capacitor config with church-specific info
cat > capacitor.config.ts << EOF
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.iglesiatech.events.${CHURCH_ID,,}', // lowercase church ID
  appName: '$APP_NAME',
  webDir: 'www',
  bundledWebRuntime: false,
  plugins: {
    Camera: {
      permissions: ['camera', 'photos']
    }
  }
};

export default config;
EOF

echo "✅ Capacitor config updated"
echo ""
echo "🚀 Ready to build! Run the following commands:"
echo ""
echo "For Android APK:"
echo "npm run build:church-android"
echo ""
echo "For iOS (on Mac):"
echo "npm run build:church && npx cap sync ios && npx cap open ios"
echo ""
echo "📱 Your church-specific app will start directly at the church page!"
