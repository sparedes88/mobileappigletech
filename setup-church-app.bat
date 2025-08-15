@echo off
REM Church-Specific APK Builder for Windows
REM This script helps you create a customized APK for a specific church

echo 🏛️ Church-Specific APK Builder
echo ==================================

set /p CHURCH_ID="Enter the Church ID (from Firebase): "
set /p CHURCH_NAME="Enter the Church Name: "
set /p APP_NAME="Enter the App Name for this church: "

REM Create custom environment file
echo export const environment = { > src\environments\environment.church.ts
echo   production: true, >> src\environments\environment.church.ts
echo   base_url: 'https://iglesia-tech-api.e2api.com', >> src\environments\environment.church.ts
echo   api_url: '', >> src\environments\environment.church.ts
echo   stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu', >> src\environments\environment.church.ts
echo   redirect_url: 'https://redirect.iglesiatech.app', >> src\environments\environment.church.ts
echo   site_url: 'https://events.iglesiatech.app', >> src\environments\environment.church.ts
echo   // Church-specific configuration >> src\environments\environment.church.ts
echo   singleChurchMode: true, >> src\environments\environment.church.ts
echo   churchId: '%CHURCH_ID%', >> src\environments\environment.church.ts
echo   churchName: '%CHURCH_NAME%', >> src\environments\environment.church.ts
echo   firebase: { >> src\environments\environment.church.ts
echo     apiKey: 'AIzaSyCY_XOuio1JgIW6EmUhmP7SCbUj8fXQJw0', >> src\environments\environment.church.ts
echo     authDomain: 'igletechv1.firebaseapp.com', >> src\environments\environment.church.ts
echo     projectId: 'igletechv1', >> src\environments\environment.church.ts
echo     storageBucket: 'igletechv1.firebasestorage.app', >> src\environments\environment.church.ts
echo     messagingSenderId: '656473490321', >> src\environments\environment.church.ts
echo     appId: '1:656473490321:web:0ed1496532e9c6be8ad030', >> src\environments\environment.church.ts
echo     measurementId: 'G-F6BKQ4VWQJ' >> src\environments\environment.church.ts
echo   } >> src\environments\environment.church.ts
echo }; >> src\environments\environment.church.ts
echo. >> src\environments\environment.church.ts
echo environment.api_url = `${environment.base_url}/api/iglesiaTechApp`; >> src\environments\environment.church.ts

echo ✅ Environment file created for %CHURCH_NAME%

echo.
echo 🚀 Ready to build! Run the following commands:
echo.
echo For Android APK:
echo npm run build:church-android
echo.
echo For iOS (on Mac):
echo npm run build:church && npx cap sync ios && npx cap open ios
echo.
echo 📱 Your church-specific app will start directly at the church page!

pause
