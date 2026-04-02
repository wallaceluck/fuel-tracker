@echo off
chcp 65001 >nul
echo 🚀 油耗记录系统 - Windows一键部署脚本
echo ===================================
echo.

:: 检查 Node.js
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ 请先安装 Node.js: https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js 版本:
node -v
echo.

:: 安装 Vercel CLI
where vercel >nul 2>&1
if errorlevel 1 (
    echo 📦 正在安装 Vercel CLI...
    npm install -g vercel
)

echo ✅ Vercel CLI 已就绪
echo.

:: 登录 Vercel
echo 🔑 请登录 Vercel（如果没有账号会自动注册）...
vercel login
if errorlevel 1 (
    echo ❌ 登录失败
    pause
    exit /b 1
)

echo.
echo 📝 请输入配置信息：
echo.

:: 数据库配置
echo 📊 数据库配置（推荐 Neon：https://neon.tech）
echo    1. 访问 https://neon.tech 注册/登录
echo    2. 创建新项目，复制连接字符串
echo    3. 格式如: postgresql://user:pass@host/db?sslmode=require
echo.
set /p DATABASE_URL="请输入 DATABASE_URL: "

echo.
echo 🔍 OCR 配置（可选，用于小票识别）
echo    1. 访问 https://aistudio.google.com/app/apikey
echo    2. 创建 API Key
echo    3. 或直接回车跳过
echo.
set /p GEMINI_API_KEY="请输入 GEMINI_API_KEY (可选): "

:: 创建 .env 文件
echo DATABASE_URL=%DATABASE_URL%> .env
echo GEMINI_API_KEY=%GEMINI_API_KEY%>> .env
echo REMINDER_INTERVAL=5000>> .env

echo ✅ 配置文件已创建
echo.

:: 部署到 Vercel
echo 🚀 开始部署到 Vercel...
echo.

vercel --prod --yes --env DATABASE_URL="%DATABASE_URL%" --env GEMINI_API_KEY="%GEMINI_API_KEY%" --env REMINDER_INTERVAL="5000"

if errorlevel 1 (
    echo.
    echo ❌ 部署失败，请检查错误信息
    pause
    exit /b 1
)

echo.
echo ✅ 部署成功！
echo.
echo ⚠️  重要：首次使用需要初始化数据库
echo    请在 Vercel 控制台执行：
echo    1. 访问 https://vercel.com/dashboard
echo    2. 找到你的项目
echo    3. 进入 Console 标签
echo    4. 运行: node scripts/setup-db.js
echo.
echo 📝 或者本地初始化后重新部署：
echo    set DATABASE_URL=%DATABASE_URL%
echo    npm install
echo    node scripts/setup-db.js
echo.

pause
