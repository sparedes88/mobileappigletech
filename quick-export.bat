@echo off
echo 📱 Quick Church APK Export
echo ==========================

echo Current configuration uses:
echo Church ID: REPLACE_WITH_ACTUAL_CHURCH_ID
echo Church Name: REPLACE_WITH_CHURCH_NAME
echo.

echo Choose your export method:
echo 1. Android Studio (Recommended)
echo 2. Ionic Live Reload (Testing)
echo 3. Direct APK via Android Studio
echo.

set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" (
    echo Opening Android Studio for APK build...
    call npx cap open android
    echo.
    echo 📋 Next steps in Android Studio:
    echo 1. Wait for Gradle sync
    echo 2. Build → Build Bundle(s) / APK(s) → Build APK(s)
    echo 3. APK will be in: android\app\build\outputs\apk\debug\
)

if "%choice%"=="2" (
    echo Starting live reload server...
    echo Your app will open in browser for testing
    call ionic serve
)

if "%choice%"=="3" (
    echo Building APK directly...
    echo This may take 10-15 minutes...
    cd android
    call .\gradlew assembleDebug
    echo.
    echo ✅ APK built! Check: android\app\build\outputs\apk\debug\
    cd ..
)

echo.
echo 🎯 Your church-specific app features:
echo ✅ Skips church selection page  
echo ✅ Goes directly to church content
echo ✅ Shows only active churches
echo ✅ All Firebase functionality included
echo.
pause
