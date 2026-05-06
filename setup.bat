@echo off
echo ===================================
echo  Dosis Personal - Setup Script
echo ===================================
echo.

echo [1/4] Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo Error installing backend dependencies
    pause
    exit /b 1
)
cd ..

echo [2/4] Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo Error installing frontend dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo ===================================
echo  Setup completed successfully!
echo ===================================
echo.
echo Next steps:
echo 1. Create MySQL database: dosis_personal
echo 2. Run backend migrations: cd backend ^&^& npm run migrate
echo 3. Seed database with test data: cd backend ^&^& npm run seed
echo 4. Start backend: cd backend ^&^& npm run dev
echo 5. Start frontend (new terminal): cd frontend ^&^& npm start
echo.
pause
