@echo off
setlocal
for /d %%D in ("%~dp0..\.tools\node-runtime\node-v*-win-x64") do set "PATH=%%~fD;%PATH%"
cd /d "%~dp0"
call npm.cmd run dev -- %*
