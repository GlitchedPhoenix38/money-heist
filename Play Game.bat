@echo off
setlocal
title THE GRAND HEIST - Stage 4 - Local preview
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || (
 echo Node.js is missing. The local development tools require Node.js on PATH.
 goto fail
)
if not exist "package.json" (
 echo Project files missing beside this launcher.
 goto fail
)
where npm.cmd >nul 2>&1 || (
 echo npm is missing. Check the local Node.js installation.
 goto fail
)
call npm.cmd ls --all --logs-max=0 >nul 2>&1
if errorlevel 1 (
 echo Installing project dependencies...
 call npm.cmd install --no-fund --no-audit || goto fail
)
echo Checking the local Meridian preview on port 5197...
node tools\serve.js play || goto fail

exit /b 0
:fail
echo Play failed. Check Node.js, npm, dependencies, port 5197 and the error above.
pause
exit /b 1