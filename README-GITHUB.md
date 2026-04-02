# 油耗记录系统 v1.3

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwallaceluck%2Ffuel-tracker&env=DATABASE_URL,GEMINI_API_KEY,REMINDER_INTERVAL&envDescription=数据库连接和API配置&envLink=https%3A%2F%2Fgithub.com%2Fwallaceluck%2Ffuel-tracker%23-environment-variables&project-name=fuel-tracker&repository-name=fuel-tracker)

> 点击上方按钮，一键部署到 Vercel！

## 简介

从 Google Apps Script 迁移的油耗记录应用，支持：
- 📊 油耗计算（满油对齐法）
- 🚗 多车辆管理
- 📈 数据分析（月度统计、油价趋势）
- 🔧 维护提醒
- 📷 OCR 小票识别（可选）

## 技术栈

- **前端**: HTML/CSS/JS 单页应用
- **后端**: Node.js + Express
- **数据库**: PostgreSQL (Neon)
- **部署**: Vercel

## 快速开始

### 1. Fork 本仓库

点击右上角的 "Fork" 按钮，将项目复制到你的 GitHub 账号。

### 2. 创建数据库

1. 访问 [Neon](https://neon.tech) 注册/登录
2. 创建新项目
3. 复制连接字符串（格式：`postgresql://user:pass@host/db?sslmode=require`）

### 3. 一键部署

点击上方的 **"Deploy with Vercel"** 按钮，按提示操作：

1. 选择你的 GitHub 账号
2. 输入环境变量：
   - `DATABASE_URL`: 从 Neon 复制的连接字符串
   - `GEMINI_API_KEY`: （可选）从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取
   - `REMINDER_INTERVAL`: `5000`（保养提醒间隔，单位公里）
3. 等待部署完成

### 4. 初始化数据库

部署完成后，在 Vercel Console 中运行：
```bash
node scripts/setup-db.js
```

或使用本地环境：
```bash
git clone https://github.com/wallaceluck/fuel-tracker.git
cd fuel-tracker
npm install
export DATABASE_URL="你的连接字符串"
node scripts/setup-db.js
```

## 环境变量

| 变量名 | 必需 | 说明 |
|--------|------|------|
| `DATABASE_URL` | ✅ | PostgreSQL 连接字符串 |
| `GEMINI_API_KEY` | ❌ | Google Gemini API Key，用于 OCR |
| `REMINDER_INTERVAL` | ❌ | 保养提醒间隔，默认 5000km |

## 绑定自定义域名

1. 在 Vercel 项目设置中选择 "Domains"
2. 添加你的域名 `wangxxu.xxx`
3. 按提示配置 DNS

## 功能截图

（待补充）

## 更新日志

### v1.3.0
- 从 Google Apps Script 迁移
- 支持 PostgreSQL 数据库
- 支持 Vercel 部署
- 完整的油耗计算和数据分析

## License

MIT
