@echo off
echo 🏗️ Building Church APK Locally...
echo ================================

REM Step 1: Configure for specific church
echo Step 1: Configure your church details
set /p CHURCH_ID="Enter Church ID from Firebase: "
set /p CHURCH_NAME="Enter Church Name: "

REM Step 2: Update environment file
echo Step 2: Updating configuration...
echo export const environment = { > src\environments\environment.church.ts
echo   production: true, >> src\environments\environment.church.ts
echo   base_url: 'https://iglesia-tech-api.e2api.com', >> src\environments\environment.church.ts
echo   api_url: '', >> src\environments\environment.church.ts
echo   stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu', >> src\environments\environment.church.ts
echo   redirect_url: 'https://redirect.iglesiatech.app', >> src\environments\environment.church.ts
echo   site_url: 'https://events.iglesiatech.app', >> src\environments\environment.church.ts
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

REM Step 3: Build web assets
echo Step 3: Building web application...
call npm run build:church

REM Step 4: Sync to Android
echo Step 4: Syncing to Android...
call npx cap sync android

REM Step 5: Open Android Studio
echo Step 5: Opening Android Studio...
call npx cap open android

echo.
echo ✅ Setup Complete!
echo ==================
echo 1. Android Studio should now be open
echo 2. Wait for Gradle sync to finish
echo 3. Go to Build → Build Bundle(s) / APK(s) → Build APK(s)
echo 4. Your APK will be in: android\app\build\outputs\apk\debug\
echo 5. This APK will start directly at %CHURCH_NAME% page!
echo.
pause

REM Step 6: Copy APK to OneDrive Apps folder
echo.
echo Step 6: Copying APK to OneDrive Apps folder...
set "TARGET_DIR=C:\Users\spare\OneDrive - E2 Tech Support\Oficina - Administracion\Iglesia Tech\Apps"
set "APK_PATH=android\app\build\outputs\apk\debug\app-debug.apk"
if not exist "%TARGET_DIR%" (
	echo Creating target directory: "%TARGET_DIR%"
	mkdir "%TARGET_DIR%"
)
if exist "%APK_PATH%" (
	copy /Y "%APK_PATH%" "%TARGET_DIR%\app-debug.apk"
	echo ✅ APK copied to: %TARGET_DIR%\app-debug.apk
) else (
	echo ❌ APK not found at %APK_PATH%. Build it in Android Studio first.
)
