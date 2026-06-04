@echo off
chcp 65001 >nul
echo ========================================
echo   정품인증 웹앱 - 서버 실행
echo ========================================
echo.

:: 백엔드 실행
echo [1/2] 백엔드 서버 시작 중...
start "Backend" cmd /c "cd /d %~dp0backend && node dist/index.js"
timeout /t 3 /nobreak >nul

:: 프론트엔드 실행
echo [2/2] 프론트엔드 서버 시작 중...
start "Frontend" cmd /c "cd /d %~dp0frontend && npx vite --host 0.0.0.0 --port 3000"

echo.
echo ========================================
echo   서버 실행 완료!
echo   프론트: http://localhost:3000
echo   백엔드: http://localhost:5000
echo ========================================
echo.
echo 브라우저 창을 닫으려면 이 창을 닫으세요.
pause
