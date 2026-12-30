@echo off
echo TANK ENGINEER PRO - BUILD 154 / REVISION 067 / WINDOWS PC
echo Stop the old Tank Engineer server first. Use Ctrl+C in its command window.
echo Keep this window open while working. Stop with Ctrl+C after saving.
setlocal
cd /d "%~dp0" || exit /b 1
where node.exe >nul 2>&1
if not errorlevel 1 (
  node.exe desktop-server.cjs
  goto done
)
where py.exe >nul 2>&1
if not errorlevel 1 (
  py.exe -3 -c "import http.server" >nul 2>&1
  if not errorlevel 1 (
    py.exe -3 desktop-server.py
    goto done
  )
)
for /d %%F in ("%ProgramFiles%\FreeCAD*") do (
  if exist "%%~fF\bin\python.exe" (
    "%%~fF\bin\python.exe" -c "import http.server, json, pathlib" >nul 2>&1
    if not errorlevel 1 (
      "%%~fF\bin\python.exe" -B desktop-server.py
      goto done
    )
  )
)
echo Basic desktop mode. For native FreeCAD export, use Node.js or Python 3.
where powershell.exe >nul 2>&1
if not errorlevel 1 (
  powershell.exe -NoLogo -NoProfile -File "%~dp0desktop-server.ps1"
  goto done
)
echo Node.js, Python 3 or Windows PowerShell is required.
:done
pause
endlocal
