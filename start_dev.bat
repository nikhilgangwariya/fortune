@echo off
title SARA999 MERN Dev Mode (Server + Client)
echo Starting Backend Server on http://localhost:8000 ...
start cmd /k "cd /d %~dp0\server && npm run dev"
echo Starting React Client on http://localhost:3000 ...
start cmd /k "cd /d %~dp0\client && npm run dev"
echo Both services launched!
