@echo off
title HypeMerch Runner
cls
echo ===================================================
echo             HYPEMERCH WEB PROJECT RUNNER
echo ===================================================
echo.
echo [!] PENGINGAT: Pastikan XAMPP, Laragon, atau MySQL service 
echo     di komputer Anda sudah AKTIF dan berjalan.
echo.
set /p confirm="Apakah database MySQL Anda sudah aktif? (y/n): "
if /i "%confirm%" neq "y" (
    echo.
    echo [!] Silakan aktifkan MySQL terlebih dahulu di Control Panel XAMPP/Laragon.
    echo.
    pause
    exit /b
)

echo.
echo [1/3] Menjalankan Migrasi Database...
cd backend
call php artisan migrate
cd ..

echo.
echo [2/3] Memulai Laravel Backend Server...
start "HypeMerch Backend" cmd /k "cd backend && php artisan serve --port=8000"

echo.
echo [3/3] Memulai React Frontend Server...
:: Cek apakah node_modules di folder frontend sudah ada
if not exist "frontend\node_modules\" (
    echo [!] Node modules tidak ditemukan di folder frontend.
    echo     Menginstal dependencies frontend otomatis...
    cd frontend
    call npm install
    cd ..
)

start "HypeMerch Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo KEDUA SERVER SEDANG BERJALAN!
echo.
echo - Frontend: http://localhost:3000
echo - Backend:  http://localhost:8000
echo.
echo Anda dapat menutup window ini, server tetap berjalan
echo di window cmd masing-masing.
echo ===================================================
echo.
pause
