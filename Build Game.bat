@echo off
setlocal
title THE GRAND HEIST - Stage 2 - Browser build
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto fail
where npm >nul 2>&1 || goto fail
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
echo Build failed. Check Node.js, npm, dependencies, port 5197 and the error above.
pause
exit /b 1