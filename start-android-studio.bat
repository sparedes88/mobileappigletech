@echo off
echo 🚀 Android Studio APK Builder
echo =============================

echo Step 1: Checking Android Studio...
tasklist | findstr "studio" >nul
if errorlevel 1 (
    echo Android Studio not running. Opening...
    call npx cap open android
    timeout /t 10
) else (
    echo ✅ Android Studio is running!
)

echo.
echo Step 2: Instructions for Android Studio
echo =======================================
echo.
echo 1. Wait for "Gradle sync" to finish (bottom status bar)
echo 2. Click "Build" in the top menu
echo 3. Click "Build Bundle(s) / APK(s)" 
echo 4. Click "Build APK(s)"
echo 5. Wait 5-10 minutes for build
echo 6. Click "locate" when popup appears
echo.
echo Your APK will be at:
echo android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo 📱 This APK goes directly to your church content!
echo.
pause
