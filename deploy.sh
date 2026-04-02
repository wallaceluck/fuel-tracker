#!/bin/bash

echo "🚀 油耗记录系统 - 一键部署脚本"
echo "================================"
echo ""

# 检查是否安装了 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 请先安装 Node.js: https://nodejs.org"
    exit 1
fi

# 检查 Node 版本
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本需要 >= 18，当前版本: $(node -v)"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 安装 Vercel CLI（如果没有）
if ! command -v vercel &> /dev/null; then
    echo "📦 正在安装 Vercel CLI..."
    npm install -g vercel
fi

echo "✅ Vercel CLI 已就绪"
echo ""

# 登录 Vercel
echo "🔑 请登录 Vercel（如果没有账号会自动注册）..."
vercel login

if [ $? -ne 0 ]; then
    echo "❌ 登录失败"
    exit 1
fi

echo ""
echo "📝 请输入配置信息："
echo ""

# 询问数据库配置
echo "📊 数据库配置（推荐 Neon：https://neon.tech）"
echo "   1. 访问 https://neon.tech 注册/登录"
echo "   2. 创建新项目，复制连接字符串"
echo "   3. 格式如: postgresql://user:pass@host/db?sslmode=require"
echo ""
read -p "请输入 DATABASE_URL: " DATABASE_URL

echo ""
echo "🔍 OCR 配置（可选，用于小票识别）"
echo "   1. 访问 https://aistudio.google.com/app/apikey"
echo "   2. 创建 API Key"
echo "   3. 或直接回车跳过"
echo ""
read -p "请输入 GEMINI_API_KEY (可选): " GEMINI_API_KEY

# 创建临时目录
DEPLOY_DIR=$(mktemp -d)
echo ""
echo "📁 创建部署目录: $DEPLOY_DIR"

# 复制项目文件
cp -r "$(dirname "$0")/"* "$DEPLOY_DIR/"

# 创建 .env 文件
cat > "$DEPLOY_DIR/.env" << EOF
DATABASE_URL=$DATABASE_URL
GEMINI_API_KEY=$GEMINI_API_KEY
REMINDER_INTERVAL=5000
EOF

echo "✅ 配置文件已创建"
echo ""

# 进入部署目录
cd "$DEPLOY_DIR"

# 部署到 Vercel
echo "🚀 开始部署到 Vercel..."
echo ""

vercel --prod --yes \
    --env DATABASE_URL="$DATABASE_URL" \
    --env GEMINI_API_KEY="$GEMINI_API_KEY" \
    --env REMINDER_INTERVAL="5000"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 部署成功！"
    echo ""
    
    # 获取部署URL
    DEPLOY_URL=$(vercel --json 2>/dev/null | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4)
    if [ -n "$DEPLOY_URL" ]; then
        echo "🌐 访问地址: https://$DEPLOY_URL"
    fi
    
    echo ""
    echo "⚠️  重要：首次使用需要初始化数据库"
    echo "   请在 Vercel 控制台执行:"
    echo "   1. 访问 https://vercel.com/dashboard"
    echo "   2. 找到你的项目"
    echo "   3. 进入 Console 标签"
    echo "   4. 运行: node scripts/setup-db.js"
    echo ""
    echo "📝 或者本地初始化后重新部署:"
    echo "   export DATABASE_URL='$DATABASE_URL'"
    echo "   npm install"
    echo "   node scripts/setup-db.js"
    
else
    echo ""
    echo "❌ 部署失败，请检查错误信息"
    exit 1
fi

# 清理临时目录
rm -rf "$DEPLOY_DIR"
