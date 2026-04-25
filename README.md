# VideoAgent — 多Agent自动化视频生成工作流

AI驱动的短视频自动化生产流水线。基于 LangGraph + LangChain 构建多Agent协作系统，Vue 3 前端实时展示工作流进度。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite 6 + Tailwind CSS v4 + Pinia |
| 后端 | FastAPI + LangGraph + LangChain |
| 状态/消息 | Redis (持久化 + Pub/Sub) |
| 可观测性 | LangSmith + 自定义 Callback |
| 视频生成 | Stable Diffusion / 即梦 / FFmpeg |

## 快速启动

### 前置依赖
- Node.js ≥ 20.19
- Python ≥ 3.11
- Redis（本地或 Docker）

### 1. 启动 Redis
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

### 2. 安装后端
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # 编辑填入 API Key
uvicorn app.main:app --reload --port 8000
```

### 3. 安装前端
```bash
cd frontend
npm install
npm run dev
```

### 4. 打开浏览器
```
http://localhost:5173
```

## 项目结构

```
video-workflow/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI 入口 + CORS
│   │   ├── config.py          # 环境变量
│   │   ├── api/routes.py      # REST API + SSE
│   │   ├── workflow/
│   │   │   ├── graph.py      # LangGraph StateGraph
│   │   │   ├── state.py      # TypedDict State
│   │   │   ├── nodes/        # 5个节点实现
│   │   │   └── callbacks.py   # 进度回调
│   │   └── models/schemas.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.vue            # 主布局
│   │   ├── components/        # 5个 Vue 组件
│   │   ├── composables/       # SSE 订阅逻辑
│   │   └── stores/            # Pinia 状态管理
│   └── package.json
└── docker-compose.yml
```

## 工作流拓扑

```
Planning → Scripting → [IMG + TTS + MUS] → Synthesis → Review
                    (并行)                      ↑
                                                   │ (打回重试)
```

## License

MIT
