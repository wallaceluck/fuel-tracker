# 油耗记录系统 - 最简单部署指南

## 🚀 方法一：一键脚本部署（推荐）

### 准备工作（1分钟）

1. **注册 Neon 数据库**（免费）
   - 访问 https://neon.tech
   - 用 GitHub/Google 账号登录
   - 创建项目，复制连接字符串

2. **（可选）获取 Gemini API Key**
   - 访问 https://aistudio.google.com/app/apikey
   - 创建 Key（用于小票识别）

### 执行部署

```bash
cd /Users/didi/fuel-tracker
./deploy.sh
```

按提示输入 DATABASE_URL 和 API Key，等待自动完成。

---

## 🚀 方法二：手动分步部署

如果你不想用脚本，可以手动操作：

### 第1步：安装 Vercel CLI
```bash
npm install -g vercel
vercel login
```

### 第2步：进入项目目录
```bash
cd /Users/didi/fuel-tracker
```

### 第3步：部署
```bash
vercel --prod
```

### 第4步：配置环境变量
部署完成后，访问 https://vercel.com/dashboard
找到你的项目，进入 Settings → Environment Variables，添加：

- `DATABASE_URL` = 你的 Neon 连接字符串
- `GEMINI_API_KEY` = 你的 API Key（可选）
- `REMINDER_INTERVAL` = 5000

### 第5步：初始化数据库
在 Vercel Console 中运行：
```bash
node scripts/setup-db.js
```

---

## 🚀 方法三：Vercel Deploy Button（需要 GitHub）

如果你改变主意想用 GitHub：

1. 访问 https://github.com/new 创建仓库
2. 上传代码：
```bash
cd /Users/didi/fuel-tracker
git init
git add .
git commit -m "Initial"
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

3. 访问 https://vercel.com/new 导入项目

---

## ✅ 部署后验证

1. 访问部署的域名（如 `xxx.vercel.app`）
2. 打开浏览器开发者工具（F12）
3. 检查 Console 是否有错误
4. 尝试添加一条记录测试

---

## 🔧 故障排除

### 数据库连接失败
- 检查 DATABASE_URL 是否正确
- 确认 Neon 项目允许外部连接

### OCR 不工作
- 检查 GEMINI_API_KEY 是否设置
- API Key 需要启用 Gemini API 权限

### 部署失败
- 检查 Node.js 版本 >= 18
- 查看 Vercel 部署日志

---

## 📱 绑定自定义域名

1. 在 Vercel 项目设置中选择 "Domains"
2. 添加你的域名
3. 按提示配置 DNS

---

## 💡 提示

**最快路径**：使用方法一的脚本，5分钟完成部署！
