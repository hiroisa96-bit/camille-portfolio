@echo off
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 goto usepython
where py >nul 2>nul
if %errorlevel%==0 goto usepy
start "" "%~dp0index.html"
goto end
:usepython
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000/index.html"
python -m http.server 8000
goto end
:usepy
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000/index.html"
py -m http.server 8000
:end
