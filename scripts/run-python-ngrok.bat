@echo off
echo Starting Python HTTP Server on port 8000...
start cmd /k "python -m http.server 8000"

timeout /t 2 /nobreak >nul

echo Starting ngrok tunnel for Python Server...
ngrok http 8000
pause