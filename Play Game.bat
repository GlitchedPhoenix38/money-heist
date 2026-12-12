@echo off
setlocal
title THE GRAND HEIST - Stage 3 - Local preview
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto fail
where npm >nul 2>&1 || goto fail
call npm.cmd ls --all --logs-max=0 >nul 2>&1
if errorlevel 1 (
 echo Installing project dependencies...
 call npm.cmd install --no-fund --no-audit || goto fail
)
node tools\serve.js play || goto fail

exit /b 0
:fail
echo Play failed. Check Node.js, npm, dependencies, port 5197 and the error above.
pause
exit /b 1