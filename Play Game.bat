@echo off
setlocal
title THE GRAND HEIST - Windows PC
cd /d "%~dp0" || goto fail
if exist "desktop-dist\The Grand Heist-win32-x64\The Grand Heist.exe" (
 start "" "desktop-dist\The Grand Heist-win32-x64\The Grand Heist.exe"
 exit /b 0
)
where node >nul 2>&1 || goto fail
where npm.cmd >nul 2>&1 || goto fail
if not exist "node_modules\.bin\electron.cmd" call npm.cmd ci || goto fail
call npm.cmd run start:desktop || goto fail
exit /b 0
:fail
echo Launch failed. Use a complete Windows package or install Node.js for development.
pause
exit /b 1
