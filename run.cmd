@echo off
setlocal
set "CMD=%~1"
if "%CMD%"=="" goto :help
if /I "%CMD%"=="install" goto :install
if /I "%CMD%"=="ci" goto :ci
if /I "%CMD%"=="test" goto :test
call npm.cmd run %*
exit /b %ERRORLEVEL%

:install
call npm.cmd install
exit /b %ERRORLEVEL%

:ci
call npm.cmd ci
exit /b %ERRORLEVEL%

:test
call npm.cmd test
exit /b %ERRORLEVEL%

:help
echo.
echo Mini Tax Guide 2027 - Windows PowerShell Safe Launcher
echo.
echo Usage:
echo   .\run.cmd install   Install dependencies (npm.cmd install)
echo   .\run.cmd dev       Start Vite dev server (npm.cmd run dev)
echo   .\run.cmd test      Run Vitest test suite (npm.cmd test)
echo   .\run.cmd lint      Run ESLint check (npm.cmd run lint)
echo   .\run.cmd build     Run tsc + vite build (npm.cmd run build)
echo   .\run.cmd preview   Preview production build (npm.cmd run preview)
echo.
exit /b 0
