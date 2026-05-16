# 龙猫 AI 智能聊天机器人 (Flask + Qwen)

这是一个基于 Flask 2.0 开发的现代化网页智能机器人，调用阿里通义千问 API (Qwen-Turbo) 作为后端大模型，具备对话持久化和多轮对话能力。

## 🛠 技术栈
- **Frontend**: HTML5, JavaScript (Fetch API), Tailwind CSS (Glassmorphism UI)
- **Backend**: Flask 2.0, SQLAlchemy (SQLite), DashScope SDK
- **DevOps**: Docker, Docker Compose

## 🚀 快速启动

### 1. 准备工作
确保已安装 [Docker](https://www.docker.com/) 和 [Docker Compose](https://docs.docker.com/compose/)。

### 2. 配置环境变量
项目根目录下的 `.env` 文件已配置好如下内容（若需更换 API Key，请在此处修改）：
```env
DASHSCOPE_API_KEY=sk-IdMtusB1laSIKy6RGqtzh8QRmW7EMlbXFif19rqpTTBjzWPF
DASHSCOPE_BASE_URL=https://api.ywzxkj.com
PORT=8207
```

### 3. 一键启动
在根目录执行以下命令：
```bash
docker compose up --build
```

### 4. 访问服务
打开浏览器访问：[http://localhost:8207](http://localhost:8207)

## 🔗 部署说明

### 云平台部署 (阿里云/轻量服务器)
1. **安装环境**：在服务器上安装 Docker 与 Docker Compose。
2. **克隆代码**：将项目代码上传至服务器。
3. **安全组配置**：在云平台控制台开放 `8207` 端口。
4. **启动容器**：运行 `docker compose up -d` 后台启动。

### Vercel / Netlify (仅前端)
由于涉及 Python 后端，建议使用 **Render** 或 **Railway** 等支持容器化部署的平台：
1. 连接 Github 仓库。
2. 选择 Docker 部署方式。
3. 配置环境变量 `DASHSCOPE_API_KEY`。

## 🧪 功能亮点
- **磨砂玻璃 UI**：采用现代 Glassmorphism 设计风格。
- **对话持久化**：使用 SQLite 保存历史记录，页面刷新不丢失。
- **多轮对话**：后端自动携带历史上下文调用 Qwen。
- **自定义交互**：清空历史时提供现代化的 UI 确认弹窗。
- **错误处理**：完善的 API 调用失败提示系统（Toast）。
