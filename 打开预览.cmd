@echo off
chcp 65001 >nul
setlocal
set "HERE=%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [x] 未找到 Node.js 20+，无法启动实时预览服务。
  pause
  exit /b 1
)
echo 正在启动 dsh-startup-screen Miku Edition 实时预览...
node "%HERE%preview\server.cjs" --open
if errorlevel 1 pause
