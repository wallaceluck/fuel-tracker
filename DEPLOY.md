# 最简单部署方式 - 使用 Vercel Deploy Button

## 1. 先把代码上传到 GitHub

```bash
# 在 fuel-tracker 目录执行
git init
git add .
git commit -m "Initial commit"

# 创建 GitHub 仓库后执行
git remote add origin https://github.com/你的用户名/fuel-tracker.git
git push -u origin main
```

## 2. 点击部署按钮

复制以下链接在浏览器打开，替换 `你的用户名`：

```
https://vercel.com/new/clone?repository-url=https://github.com/你的用户名/fuel-tracker
```

或者直接访问 https://vercel.com/new 选择 "Import Git Repository"

## 3. 配置环境变量

部署时会要求填写：
- `DATABASE_URL`：从 Neon 获取
- `GEMINI_API_KEY`：从 Google AI Studio 获取（可选）

## 4. 完成！

部署完成后会给你一个 `xxx.vercel.app` 链接，可以直接访问。

---

# 或者使用 Railway（更简单，不用 GitHub）

## Railway 部署（推荐新手）

1. 注册 https://railway.app（可用 GitHub 账号直接登录）
2. 新建项目 → Deploy from GitHub repo
3. 上传代码后自动部署
4. 在 Variables 中添加环境变量
5. 自动生成域名

Railway 优势：
- 无需命令行
- 自动配置 PostgreSQL
- 界面操作，适合新手

---

# 本地测试方式

如果你只是想先测试功能：

## 安装依赖
```bash
cd fuel-tracker
npm install
```

## 创建本地数据库文件版本
我为你准备了一个 SQLite 版本（无需 Neon）：
