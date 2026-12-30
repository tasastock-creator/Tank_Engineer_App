@echo off
setlocal DisableDelayedExpansion
title Tank Engineer Pro - One-time setup
pushd "%~dp0" || exit /b 1
echo Tank Engineer Pro 160 - one-time setup for this Windows user
echo Preparing the installer with the Microsoft .NET Framework...
if not exist "WindowsSetup.cs" goto missing
if not exist "App\desktop-server.cjs" goto missing
if not exist "Tank_Engineer_Pro_REV_073_ANDROID.apk" goto missing
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" goto framework
if not defined LOCALAPPDATA goto failed
set "WORK=%LOCALAPPDATA%\Tank Engineer Pro\Setup-%RANDOM%-%RANDOM%"
mkdir "%WORK%" || goto failed
"%CSC%" /nologo /target:winexe /platform:anycpu /optimize+ /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.IO.Compression.dll /reference:Microsoft.CSharp.dll /out:"%WORK%\Wizard.exe" "WindowsSetup.cs"
if errorlevel 1 goto failed
start "" /wait "%WORK%\Wizard.exe" --install
set "RESULT=%errorlevel%"
del /q "%WORK%\Wizard.exe"
rmdir "%WORK%"
if not "%RESULT%"=="0" goto failed
popd
exit /b 0
:missing
echo Extract the entire ZIP first. Keep the APK and App in the installer folder.
goto failed
:framework
echo Windows 10 or 11 with Microsoft .NET Framework 4.6 or newer is required.
:failed
echo Setup did not complete. Keep your previous installation and browser data.
popd
pause
exit /b 1
