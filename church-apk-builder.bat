@echo off
echo 📱 Church APK Generator - Simple Solution
echo =========================================

echo Step 1: Configure your church details
echo -------------------------------------
set /p CHURCH_ID="Enter Church ID from Firebase: "
set /p CHURCH_NAME="Enter Church Name: "
set /p APP_NAME="Enter App Name: "

echo.
echo Step 2: Updating configuration files...
echo ---------------------------------------

REM Update environment file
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

echo ✅ Configuration updated for %CHURCH_NAME%

echo.
echo Step 3: Building web application...
echo ----------------------------------
call ng build --configuration church --optimization=false --source-map=false --build-optimizer=false

if errorlevel 1 (
    echo ❌ Build failed. Trying alternative build...
    call ng build --configuration development
)

echo.
echo Step 4: Syncing to Android...
echo -----------------------------
call npx cap sync android

echo.
echo Step 5: Opening Android Studio...
echo ---------------------------------
start "" "C:\Program Files\Android\Android Studio\bin\studio64.exe" "%cd%\android"

echo.
echo 🎯 Next Steps:
echo ==============
echo 1. Android Studio will open with your project
echo 2. Wait for Gradle sync to complete (may take 5-10 minutes)
echo 3. If you see Java/Gradle errors, try: File → Invalidate Caches and Restart
echo 4. Once synced, go to: Build → Build Bundle(s) / APK(s) → Build APK(s)
echo 5. Your APK will be in: android\app\build\outputs\apk\debug\
echo.
echo 📱 Your church app will:
echo - Skip church selection page
echo - Go directly to %CHURCH_NAME% content
echo - Include all course categories and events
echo - Work offline once data is cached
echo.
echo ⚠️  If Gradle issues persist, you may need to:
echo - Update Android Studio
echo - Update Java to version 17 or 21
echo - Use the web-based GitHub Actions method instead
echo.
pause

REM Optional: Copy APK to OneDrive Apps folder automatically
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
