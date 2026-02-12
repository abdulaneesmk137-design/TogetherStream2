@echo off
title TogetherStream Server (Node.js)
echo Starting TogetherStream...
echo Installing dependencies (if needed)...
call npm install
echo.
echo Starting Server...
echo Open http://localhost:8000 in your browser.
start http://localhost:8000
node server.js
pause
