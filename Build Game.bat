@echo off
setlocal
title THE GRAND HEIST - Windows Steam candidate
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto fail
where npm.cmd >nul 2>&1 || goto fail
call npm.cmd ci || goto fail
call npm.cmd run package:steam || goto fail
echo Standalone Windows candidate: desktop-dist\The Grand Heist-win32-x64
echo Keep the entire folder together. Steam launch executable: The Grand Heist.exe
exit /b 0
:fail
echo Windows build failed. Check the reported error above.
pause
exit /b 1
