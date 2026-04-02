# GitHub + Vercel 部署指南

## 🚀 部署步骤

### 第1步：创建 GitHub 仓库

1. 访问 https://github.com/new
2. Repository name 输入：`fuel-tracker`
3. 选择 **Private**（私有）或 **Public**（公开）
4. 点击 **Create repository**

### 第2步：上传代码

在终端执行以下命令：

```bash
# 进入项目目录
cd /Users/didi/fuel-tracker

# 初始化 Git
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit"

# 添加远程仓库（替换 你的用户名）
git remote add origin https://github.com/你的用户名/fuel-tracker.git

# 推送代码
git branch -M main
git push -u origin main
```

### 第3步：创建数据库

1. 访问 https://neon.tech
2. 用 GitHub 账号登录
3. 创建新项目
4. 复制连接字符串（Dashboard → Connection String）

### 第4步：一键部署

点击下方按钮：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F你的用户名%2Ffuel-tracker)

⚠️ **注意**：部署前需要修改上面的链接，把 `你的用户名` 换成你的 GitHub 用户名。

或者手动部署：

1. 访问 https://vercel.com/new
2. 选择 "Import Git Repository"
3. 选择你的 `fuel-tracker` 仓库
4. 配置环境变量：
   - `DATABASE_URL` = 从 Neon 复制的字符串
   - `GEMINI_API_KEY` = 你的 API Key（可选）
   - `REMINDER_INTERVAL` = 5000
5. 点击 Deploy

### 第5步：初始化数据库

方法A：在 Vercel Console 执行（推荐）
1. 访问 https://vercel.com/dashboard
2. 找到你的项目
3. 点击 "Console" 标签
4. 运行：`node scripts/setup-db.js`

方法B：本地执行
```bash
export DATABASE_URL="你的连接字符串"
npm install
node scripts/setup-db.js
```

### 第6步：绑定域名

1. 在 Vercel Dashboard 找到项目
2. 点击 "Settings" → "Domains"
3. 添加你的域名 `wangxxu.xxx`
4. 按提示配置 DNS

---

## 📁 仓库结构

```
fuel-tracker/
├── api/              # 后端 API
├── public/           # 前端页面
├── scripts/          # 数据库脚本
├── package.json
├── vercel.json       # Vercel 配置
└── README.md
```

---

## 🔧 更新代码

如果后续修改了代码，重新部署：

```bash
cd /Users/didi/fuel-tracker

# 修改代码后
git add .
git commit -m "更新说明"
git push

# Vercel 会自动重新部署
```

---

## 💡 提示

- 代码推送到 GitHub 后，Vercel 会自动部署
- 每次推送更新，网站会自动更新
- 数据存储在 Neon，与代码分离
