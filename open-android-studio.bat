@echo off
echo 🚀 Opening Church App in Android Studio
echo ======================================

echo Starting Android Studio...
start "" "C:\Program Files\Android\Android Studio\bin\studio64.exe" "%cd%\android"

echo.
echo 📋 Next Steps in Android Studio:
echo ================================
echo 1. Wait for project to load and Gradle sync to finish
echo 2. Look for "BUILD SUCCESSFUL" in bottom panel
echo 3. Go to: Build → Build Bundle(s) / APK(s) → Build APK(s)
echo 4. Wait 5-10 minutes for build to complete
echo 5. Click "locate" when build finishes
echo 6. Your APK will be in: android\app\build\outputs\apk\debug\
echo.
echo 📱 This APK will start directly at your church page!
echo.
pause
