@echo off
setlocal
title THE GRAND HEIST - Stage 2 - Stop preview
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto fail
where npm >nul 2>&1 || goto fail
node tools\serve.js stop || goto fail

exit /b 0
:fail
echo Stop failed. Check Node.js, npm, dependencies, port 5197 and the error above.
pause
exit /b 1