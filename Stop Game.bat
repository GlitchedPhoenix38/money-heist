@echo off
setlocal
title THE GRAND HEIST - Stage 4 - Stop preview
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || (
 echo Node.js is missing. The local development tools require Node.js on PATH.
 goto fail
)
node tools\serve.js stop || goto fail

exit /b 0
:fail
echo Stop failed. Check Node.js, port 5197 and the error above.
pause
exit /b 1