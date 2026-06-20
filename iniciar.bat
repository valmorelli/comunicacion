@echo off
title Iniciando Proyecto COMUNICACION...

echo ===================================================
echo   Preparando entorno...
echo ===================================================

cd backend

if not exist "venv\Scripts\python.exe" (
    echo [!] Creando entorno virtual...

    python -m venv venv

    call venv\Scripts\activate.bat

    python -m pip install --upgrade pip setuptools wheel

    pip install -r requirements.txt
) else (
    echo [OK] Entorno virtual encontrado.
)

cd ..\frontend

echo [!] Verificando dependencias Node...
call npm install

echo ===================================================
echo   Iniciando aplicación...
echo ===================================================

call npm run start

pause