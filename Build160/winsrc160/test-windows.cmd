@echo off
rem Run from the extracted package root while port 8751 is free.
setlocal
if not exist WindowsSetup.cs exit /b 1
if not exist Tank_Engineer_Pro_REV_073_ANDROID.apk exit /b 1
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
set "WORK=%TEMP%\TankChecks-%RANDOM%-%RANDOM%"
mkdir "%WORK%" || exit /b 1
"%CSC%" /nologo /target:exe /main:Probe /platform:anycpu /optimize+ /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.IO.Compression.dll /reference:Microsoft.CSharp.dll /out:"%WORK%\Probe.exe" WindowsSetup.cs "%~dp0WindowsProbe.cs"
if errorlevel 1 exit /b 1
"%WORK%\Probe.exe"
set "RESULT=%errorlevel%"
del /q "%WORK%\Probe.exe"
rmdir "%WORK%"
exit /b %RESULT%
