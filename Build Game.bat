@echo off
setlocal
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto fail
where npm >nul 2>&1 || goto fail
call npm.cmd ls --depth=0 --logs-max=0 >nul 2>&1
if errorlevel 1 (
 echo Installing project dependencies...
 call npm.cmd install --no-fund --no-audit || goto fail
)
call npm.cmd run build || goto fail
echo Browser files are in dist.
exit /b 0
:fail
echo Build failed. Check Node.js, npm, dependencies, port 5197 and the error above.
pause
exit /b 1