@echo off
cd /d "%~dp0"
echo Starting CalcEquator Universal Video Downloader Server...
echo Open in Chrome: http://127.0.0.1:8000/video-downloader.html
python server.py
pause
