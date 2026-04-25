# VideoAgent — 多Agent自动化视频生成工作流

> AI驱动的短视频自动化生产流水线

---

## 1. Concept & Vision

**一句话定位：** 用LangGraph编排的多Agent流水线，把"主题输入"变成"成片输出"

**交互体验：** 前端是一个**粒子化科技感**的控制台——不是普通的聊天界面，而是一个实时展示Agent协作过程的"数字指挥中心"。用户像NASA地面控制台一样，看着5个Agent节点依次点亮、并行闪烁、汇合成最终视频。

**核心价值：** 把AI视频生成的"黑箱"变成"白箱"——每个节点在做什么、耗时多久、当前卡在哪，全部可见。

---

## 2. Design Language

### 2.1 Aesthetic Direction
**参考风格：深空控制台 × 粒子可视化**
- 深色背景（接近纯黑但带微光）——像太空控制台
- 粒子/网格动效作为背景层——科技感核心
- 节点状态用发光辉光表示——活跃=亮，结束=渐暗
- 极简字体，英文为主——太空/终端感

### 2.2 Color Palette
```css
:root {
  /* 背景层次 */
  --bg-void: #03040a;           /* 最深背景 */
  --bg-surface: #0a0d14;        /* 卡片/面板背景 */
  --bg-elevated: #111827;       /* 悬浮元素 */

  /* 粒子主色 */
  --particle-primary: #00f5d4;   /* 青色粒子 - 主流程 */
  --particle-secondary: #7b2cbf; /* 紫色粒子 - 并行阶段 */
  --particle-accent: #f72585;    /* 粉红粒子 - 警告/错误 */

  /* 状态色 */
  --state-pending: #1e293b;      /* 等待中 - 深灰 */
  --state-active: #00f5d4;       /* 进行中 - 青色发光 */
  --state-done: #22c55e;         /* 完成 - 绿色 */
  --state-error: #ef4444;        /* 错误 - 红色 */
  --state-revision: #f59e0b;     /* 打回 - 橙色 */

  /* 文字 */
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #475569;
}
```

### 2.3 Typography
```css
/* 标题/节点名：科技感等宽 */
font-family: 'JetBrains Mono', 'Fira Code', monospace;

/* 正文/日志：可读性优先 */
font-family: 'Geist', 'Inter', sans-serif;

/* 中文回退 */
font-family: 'Noto Sans SC', sans-serif;
```

### 2.4 Motion Philosophy
- **节点点亮：** 辉光从中心向外扩散，300ms ease-out
- **粒子背景：** Canvas粒子以0.5px/帧慢速漂浮，互相连接形成网状
- **日志刷新：** 新日志从下方滑入，opacity 0→1，200ms
- **整体节奏：** 沉稳、不花哨，像真正的控制台

---

## 3. Layout & Structure

### 3.1 页面布局（三栏）
```
┌────────────────────────────────────────────────────────────────┐
│  HEADER: Logo + 项目名 + 连接状态指示灯                          │
├──────────────────┬─────────────────────┬─────────────────────┤
│                  │                     │                     │
│   节点状态面板    │    主视觉区域        │    实时日志面板      │
│   (左侧栏)        │    (中央)            │    (右侧栏)          │
│   300px          │    flex: 1           │    360px             │
│                  │                     │                     │
│   5个节点垂直     │   粒子背景           │   时间戳+内容        │
│   排列           │   + 工作流拓扑图      │   无限滚动           │
│   带状态辉光     │   + 视频预览区        │                     │
│                  │                     │                     │
├──────────────────┴─────────────────────┴─────────────────────┤
│  底部: 主题输入框 + 开始按钮 + 进度百分比                         │
└────────────────────────────────────────────────────────────────┘
```

### 3.2 响应式策略
- **≥1440px：** 三栏完整展示
- **1024-1439px：** 左侧栏收窄，日志面板折叠为抽屉
- **<1024px：** 单栏，节点状态变为顶部横向滚动条，日志抽屉

---

## 4. Features & Interactions

### 4.1 核心功能

**F1: 主题输入**
- 底部输入框，输入视频主题（如"如何用AI自动化生成短视频"）
- 按Enter或点击"开始生成"按钮触发流水线
- 输入框在执行中禁用，显示进度

**F2: 节点状态时间线（左侧栏）**
- 5个节点垂直排列：Planning → Scripting → Parallel Gen → Synthesis → Review
- 每个节点显示：
  - 节点名称
  - 状态图标（⏳ 等待 / ⚡ 进行中 / ✅ 完成 / ❌ 错误 / 🔄 打回）
  - 耗时（执行完成后显示）
- 当前执行节点有脉冲辉光动画
- 并行阶段（Parallel Gen）三个子节点单独显示在同一层级

**F3: 主视觉区域（中央）**
- 粒子背景动效（Canvas，50-80个粒子，慢速漂浮）
- 工作流拓扑图：节点连线+流向箭头
- 视频预览区（生成完成后显示最终视频缩略图，点击放大）

**F4: 实时日志（右侧栏）**
- 每条日志格式：`[HH:MM:SS] [节点名] 日志内容`
- 按时间倒序，新日志在上
- 不同日志级别颜色区分：INFO=白 / WARN=橙 / ERROR=红
- 无限滚动，自动滚动到底部（可手动锁定）

**F5: 进度控制**
- 顶部进度条，显示当前阶段百分比
- 可以取消执行（发送停止信号）

### 4.2 交互细节

| 操作 | 响应 |
|------|------|
| 鼠标悬停节点 | 节点放大1.05x，显示tooltip（节点描述） |
| 点击节点 | 右侧日志面板高亮该节点相关日志 |
| 输入框获得焦点 | 边框变青色辉光 |
| 点击开始 | 按钮变为加载状态，输入框禁用 |
| 执行完成 | 中央区域弹出视频预览卡片 |
| 执行出错 | 错误节点变红，相关日志高亮 |

### 4.3 边界状态

| 状态 | UI表现 |
|------|--------|
| 空闲（未开始） | 粒子背景慢速漂浮，所有节点灰色 |
| 执行中 | 当前节点脉冲辉光，日志实时滚动 |
| 完成 | 所有节点变绿，粒子颜色变为绿色调 |
| 失败 | 错误节点红色闪烁，日志面板定位到错误位置 |
| 打回重试 | Revision节点橙色，显示重试计数 |

---

## 5. Component Inventory

### 5.1 ParticleCanvas
全屏Canvas粒子背景组件。
- 50-80个粒子，以0.3-0.8px/帧的速度漂浮
- 粒子间距<100px时画连接线，线条颜色=粒子主色，透明度=距离比例
- 鼠标移动时粒子产生轻微排斥反应
- 可配置粒子颜色（默认青色）

### 5.2 WorkflowTopology
工作流拓扑SVG/Canvas图。
- 5个节点横向排列（Planning在最左，Review在最右）
- 节点间用带箭头的连线连接
- 当前执行节点用脉冲光环标识
- 并行阶段（3个并行节点）用虚线框包裹

### 5.3 NodeStatusCard
单个节点状态卡片。
- States: pending / active / done / error / revision
- 包含：图标 + 节点名 + 耗时 + 状态文字
- Active状态有CSS动画脉冲辉光

### 5.4 LogEntry
单条日志组件。
- 格式：`[时间戳] [节点标签] 日志内容`
- 可选的节点标签（带背景色）
- ERROR级别有红色左边框

### 5.5 TopicInput
底部主题输入区。
- 大输入框（2行支持）
- "开始生成"按钮（执行中变为loading spinner）
- 进度百分比显示

### 5.6 VideoPreviewCard
视频预览卡片（生成完成后）。
- 缩略图 + 时长 + 文件大小
- 点击弹出Modal播放视频

---

## 6. Technical Architecture

### 6.1 系统架构图
```
┌─────────────────────────────────────────────────────────────────┐
│                         Vue 3 Frontend                          │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐  ┌───────────┐  │
│  │ Particle │  │ Workflow     │  │ LogPanel  │  │ Video     │  │
│  │ Canvas   │  │ Topology      │  │ (SSE Sub) │  │ Preview   │  │
│  └────┬─────┘  └──────┬───────┘  └─────┬─────┘  └─────┬─────┘  │
│       │                │                 │              │        │
│       └────────────────┴────────┬────────┴──────────────┘        │
│                                  │ Pinia Store                    │
└──────────────────────────────────┼────────────────────────────────┘
                                   │ SSE / HTTP
┌──────────────────────────────────┼────────────────────────────────┐
│                          FastAPI Backend                          │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  SSE Endpoint: GET /stream/{session_id}                    │   │
│  │  REST API: POST /workflow/start                            │   │
│  └──────────────────────────────────┬──────────────────────────┘   │
│                                     │                              │
│  ┌──────────────────────────────────┴──────────────────────────┐   │
│  │  ProgressCallback (BaseCallbackHandler)                     │   │
│  │  - on_chain_start → publish "node_start" to Redis          │   │
│  │  - on_chain_end   → publish "node_end" to Redis            │   │
│  │  - on_llm_new_token → publish "stream_token" to Redis      │   │
│  └──────────────────────────────────┬──────────────────────────┘   │
│                                     │                              │
│  ┌──────────────────────────────────┴──────────────────────────┐   │
│  │  Redis Pub/Sub                                             │   │
│  │  Channel: progress:{session_id}                             │   │
│  └──────────────────────────────────┬──────────────────────────┘   │
│                                     │                              │
│  ┌──────────────────────────────────┴──────────────────────────┐   │
│  │  LangGraph StateGraph                                      │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───┐ │   │
│  │  │Planning │→ │Scripting│→ │Parallel │→ │Synthesis│→ │Review│ │   │
│  │  └─────────┘  └─────────┘  └────┬────┘  └─────────┘  └───┘ │   │
│  │                                │                            │   │
│  │                    ┌───────────┼───────────┐                │   │
│  │                    ▼           ▼           ▼                │   │
│  │              ┌──────────┐ ┌──────────┐ ┌──────────┐        │   │
│  │              │ ImageGen │ │  TTS/    │ │  Music   │        │   │
│  │              │  Agent   │ │  Agent   │ │  Agent   │        │   │
│  │              └──────────┘ └──────────┘ └──────────┘        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                     │                              │
│  ┌──────────────────────────────────┴──────────────────────────┐   │
│  │  RedisSaver (checkpointer) — 断点续跑                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                     │
┌─────────────────────────────────────┴─────────────────────────────┐
│                       External Services                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │ vLLM / GPT-4o│  │ SDXL / DALL-E│  │ 即梦/Runway/Pika         │ │
│  │ (LLM)        │  │ (文生图)      │  │ (图生视频)               │ │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘ │
│  ┌──────────────┐  ┌──────────────┐                               │
│  │ CosyVoice/  │  │ FFmpeg       │                               │
│  │ ElevenLabs  │  │ (视频合成)    │                               │
│  └──────────────┘  └──────────────┘                               │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 API Design

#### POST /workflow/start
启动工作流
```json
// Request
{
  "topic": "如何用AI自动化生成短视频",
  "session_id": "uuid-v4"
}

// Response (SSE stream)
event: node_start
data: {"node": "planning", "timestamp": 1745564400000}

event: node_end
data: {"node": "planning", "elapsed_ms": 1234, "output_preview": "主题分析完成..."}

event: node_start
data: {"node": "scripting", "timestamp": 1745564401500}

event: stream_token
data: {"token": "第一步"}

event: node_end
data: {"node": "scripting", "elapsed_ms": 2345, ...}

...

event: workflow_complete
data: {"final_video_path": "/outputs/video_xxx.mp4", "total_time_ms": 45678}
```

#### GET /stream/{session_id}
SSE实时进度流
```typescript
// 保持连接，Redis Pub/Sub消费进度事件
// 前端 EventSource 接收
```

#### POST /workflow/cancel
取消执行
```json
// Request
{"session_id": "uuid-v4"}
// Response
{"status": "cancelled"}
```

### 6.3 Data Model

```python
# State (LangGraph)
class ContentWorkflowState(TypedDict):
    stage: str
    topic: str
    topic_analysis: dict
    title_options: List[str]
    content_outline: dict
    script: str
    shot_list: List[dict]
    narration_text: str
    generated_images: List[str]
    narration_audio: str
    background_music: str
    final_video_path: str
    review_scores: dict
    revision_needed: bool
    revision_loop_count: int
    status: str  # "running" | "completed" | "failed" | "cancelled"
    error_message: str | None
```

### 6.4 依赖版本

```
前端:
  vue: ^3.5.0
  vite: ^6.0.0
  tailwindcss: ^4.0.0
  @tailwindcss/vite: latest
  pinia: ^3.0.0
  vue-router: ^5.0.0

后端:
  python: ^3.11
  fastapi: ^0.115.0
  langgraph: ^0.3.0
  langchain: ^0.3.0
  redis: ^5.0.0
  uvicorn: ^0.34.0

可观测性:
  langsmith: (通过环境变量接入)
```

---

## 7. 目录结构

```
video-workflow/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app + SSE + CORS
│   │   ├── config.py            # 环境变量加载
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes.py        # /workflow/start, /stream, /cancel
│   │   ├── workflow/
│   │   │   ├── __init__.py
│   │   │   ├── state.py         # TypedDict State
│   │   │   ├── graph.py         # StateGraph 定义 + 编译
│   │   │   ├── nodes/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── planning.py
│   │   │   │   ├── scripting.py
│   │   │   │   ├── parallel_gen.py  # 包含三个并行子Agent
│   │   │   │   ├── synthesis.py
│   │   │   │   └── review.py
│   │   │   └── callbacks.py     # ProgressCallback
│   │   ├── tools/
│   │   │   ├── __init__.py
│   │   │   ├── image_gen.py     # 文生图工具
│   │   │   ├── tts.py           # 配音工具
│   │   │   ├── video_gen.py     # 图生视频工具
│   │   │   ├── music.py         # 背景音乐工具
│   │   │   └── video_compile.py # FFmpeg合成
│   │   └── models/
│   │       ├── __init__.py
│   │       └── schemas.py       # Pydantic Request/Response
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   └── fonts/
│   │   ├── components/
│   │   │   ├── ParticleCanvas.vue
│   │   │   ├── WorkflowTopology.vue
│   │   │   ├── NodeStatusCard.vue
│   │   │   ├── LogPanel.vue
│   │   │   ├── LogEntry.vue
│   │   │   ├── TopicInput.vue
│   │   │   └── VideoPreviewCard.vue
│   │   ├── composables/
│   │   │   └── useWorkflowStream.ts
│   │   ├── stores/
│   │   │   └── workflow.ts
│   │   ├── types/
│   │   │   └── workflow.ts
│   │   ├── views/
│   │   │   └── WorkflowView.vue
│   │   ├── App.vue
│   │   ├── main.ts
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```
