@echo off
REM ADT Customs Trans Services — local launcher
title ADT Customs Trans Services

cd /d "%~dp0"

echo.
echo  ============================================================
echo   ADT Customs Trans Services — starting local server
echo  ============================================================
echo.

REM Try Python first
where python >nul 2>&1
if %errorlevel%==0 (
    echo  ^> Using Python  http://localhost:8080
    start "" "http://localhost:8080"
    python -m http.server 8080
    goto :eof
)

REM Try py launcher (Windows Python launcher)
where py >nul 2>&1
if %errorlevel%==0 (
    echo  ^> Using py  http://localhost:8080
    start "" "http://localhost:8080"
    py -m http.server 8080
    goto :eof
)

REM Try Node (npx serve)
where npx >nul 2>&1
if %errorlevel%==0 (
    echo  ^> Using npx serve  http://localhost:3000
    start "" "http://localhost:3000"
    npx --yes serve -l 3000 .
    goto :eof
)

REM Fallback — open the file directly
echo  ^> Neither Python nor Node found. Opening file directly...
echo    Note: form submission requires running over http(s).
start "" "%~dp0index.html"
pause
