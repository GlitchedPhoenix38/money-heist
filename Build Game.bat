@echo off
setlocal
title THE GRAND HEIST - Stage 4 - Browser build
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
call npm.cmd run build || goto fail
echo Browser files are in dist.
where python >nul 2>&1
if not errorlevel 1 (
 python tools\package.py || goto fail
) else (
 echo Python unavailable. The dist build is ready but the ZIP was not refreshed.
)
exit /b 0
:fail
echo Build failed. Check Node.js, npm, dependencies, Python and the error above.
pause
exit /b 1