@echo off
title Unova Tactical Dex — DSi Wi-Fi Sync Bridge
cd /d "%~dp0"
echo Dang khoi dong Unova Tactical Dex + DSi Wi-Fi Sync Bridge...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\dsi-sync-bridge.ps1" -AllowLan -OpenBrowser
pause
