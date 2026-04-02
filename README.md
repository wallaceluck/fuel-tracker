# 油耗记录系统 v1.3

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwallaceluck%2Ffuel-tracker&env=DATABASE_URL,GEMINI_API_KEY,REMINDER_INTERVAL&envDescription=数据库连接和API配置&envLink=https%3A%2F%2Fgithub.com%2Fwallaceluck%2Ffuel-tracker%23-environment-variables&project-name=fuel-tracker&repository-name=fuel-tracker)

> 点击上方按钮，一键部署到 Vercel！

## 简介

从 Google Apps Script 迁移的油耗记录应用，使用技术栈：
- **前端**: HTML/CSS/JS 单页应用
- **后端**: Node.js + Express
- **数据库**: PostgreSQL (Neon)
- **部署**: Vercel
- **OCR**: Google Gemini API

## 🚀 快速部署（5分钟）

### 第1步：创建 GitHub 仓库

1. 访问 https://github.com/new
2. Repository name: `fuel-tracker`
3. 点击 **Create repository**

### 第2步：上传代码

```bash
cd /Users/didi/fuel-tracker
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/wallaceluck/fuel-tracker.git
git branch -M main
git push -u origin main
```

### 第3步：创建数据库

1. 访问 [Neon](https://neon.tech)
2. 用 GitHub 账号登录
3. 创建新项目 → 复制连接字符串

### 第4步：一键部署

**点击上方 "Deploy with Vercel" 按钮**

或访问：https://vercel.com/new/clone?repository-url=https://github.com/wallaceluck/fuel-tracker

填写环境变量：
- `DATABASE_URL`: Neon 连接字符串（必需）
- `GEMINI_API_KEY`: [Google AI Studio](https://aistudio.google.com/app/apikey) API Key（可选）
- `REMINDER_INTERVAL`: `5000`

### 第5步：初始化数据库

在 Vercel Console 运行：
```bash
node scripts/setup-db.js
```

完成！访问你的 Vercel 域名即可使用。

## 📋 环境变量

| 变量名 | 必需 | 说明 |
|--------|------|------|
| `DATABASE_URL` | ✅ | PostgreSQL 连接字符串 |
| `GEMINI_API_KEY` | ❌ | Gemini API Key，用于 OCR |
| `REMINDER_INTERVAL` | ❌ | 保养提醒间隔，默认 5000km |

## 🌐 绑定自定义域名

1. Vercel Dashboard → 项目 → Settings → Domains
2. 添加 `wangxxu.xxx`
3. 按提示配置 DNS

## ✅ 功能特性

- 📊 油耗计算（满油对齐法）
- 🚗 多车辆管理
- 📈 数据分析（月度统计、油价趋势）
- 🔧 维护提醒
- 📷 OCR 小票识别（需配置 API Key）

## 📁 文件结构

```
fuel-tracker/
├── api/              # 后端 API
├── public/           # 前端页面
├── scripts/          # 数据库初始化
├── package.json
└── vercel.json       # Vercel 配置
```

## License

MIT

## 更新日志

### v1.3.0
- 从 Google Apps Script 迁移
- 支持 Vercel 部署
- PostgreSQL 数据库
