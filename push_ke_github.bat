@echo off
title Push Jadwal Joan ke GitHub
cls
echo ========================================================
echo   MENGIRIM JADWAL JOAN KE GITHUB (Jojoanna07)
echo ========================================================
echo.
echo Pastikan kamu sudah membuat repository kosong di GitHub:
echo https://github.com/new  (Nama repo: jadwal-joan)
echo.
pause

cd /d "%~dp0"
git remote remove origin 2>nul
git remote add origin https://github.com/Jojoanna07/jadwal-joan.git
git branch -M main
git push -u origin main

echo.
echo ========================================================
echo   SELESAI!
echo   Sekarang buka: https://vercel.com/new
echo   Klik "Import" pada repo "jadwal-joan", lalu klik "Deploy"!
echo ========================================================
pause
