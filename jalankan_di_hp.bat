@echo off
title Server Aplikasi Jadwal Pribadi Joan (Akses HP)
cls
echo ========================================================
echo   MENYIAPKAN APLIKASI JADWAL JOAN UNTUK AKSES HP...
echo ========================================================
echo.
cd /d "%~dp0"
node scripts\local-server.cjs
pause
