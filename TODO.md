# TODO — VideoAgent 工作流项目

> 分阶段交付计划，按优先级排序

---

## Phase 0: 环境准备（Day 0）

- [ ] **0.1** 创建项目根目录 `video-workflow/`
- [ ] **0.2** 创建 `backend/` 和 `frontend/` 目录结构
- [ ] **0.3** 配置 Python venv + 安装后端依赖
  ```bash
  python -m venv venv
  source venv/bin/activate
  pip install -U langgraph "langchain[openai]" "fastapi[standard]" redis
  ```
- [ ] **0.4** 创建 `.env.example`（模型API Key配置）
- [ ] **0.5** 配置前端 Node.js 环境 + 创建 Vue 项目
  ```bash
  npm create vue@latest frontend -- --typescript --router --pinia
  cd frontend
  npm install tailwindcss @tailwindcss/vite
  ```

---

## Phase 1: 后端核心 — LangGraph 状态机（Day 1-2）

- [ ] **1.1** 实现 `ContentWorkflowState` TypedDict
- [ ] **1.2** 实现 `planning_node()` — 主题分析 + 标题生成
- [ ] **1.3** 实现 `scripting_node()` — 脚本 + 分镜生成
- [ ] **1.4** 实现 `parallel_gen_node()` — 三个子Agent并行
  - [ ] `image_gen_subagent()` — 文生图
  - [ ] `tts_subagent()` — 配音
  - [ ] `music_subagent()` — 背景音乐
- [ ] **1.5** 实现 `synthesis_node()` — FFmpeg视频合成
- [ ] **1.6** 实现 `review_node()` — 质量评分 + 条件分支
- [ ] **1.7** 定义 StateGraph 边 + 条件边
- [ ] **1.8** 编译并测试 `app.compile()`

---

## Phase 2: 可观测性层 — Callback + Redis + SSE（Day 2-3）

- [ ] **2.1** 实现 `ProgressCallback(BaseCallbackHandler)`
  - `on_chain_start` → Redis publish node_start
  - `on_chain_end` → Redis publish node_end
  - `on_llm_new_token` → Redis publish stream_token
- [ ] **2.2** 配置 RedisSaver checkpointer（断点续跑）
- [ ] **2.3** 实现 FastAPI SSE endpoint `GET /stream/{session_id}`
- [ ] **2.4** 实现 `POST /workflow/start` 接口
- [ ] **2.5** Redis Pub/Sub 订阅消费逻辑接入SSE
- [ ] **2.6** 本地测试 Callback → Redis → SSE 全链路

---

## Phase 3: 前端核心 — 组件实现（Day 3-5）

- [ ] **3.1** 配置 Tailwind CSS v4 + 字体 + CSS变量
- [ ] **3.2** 实现 `ParticleCanvas.vue` — Canvas粒子背景
- [ ] **3.3** 实现 `useWorkflowStream.ts` — SSE订阅composable
- [ ] **3.4** 实现 `workflow.ts` — Pinia store
- [ ] **3.5** 实现 `NodeStatusCard.vue` — 单节点状态卡
- [ ] **3.6** 实现 `WorkflowTopology.vue` — 拓扑图
- [ ] **3.7** 实现 `LogEntry.vue` + `LogPanel.vue` — 日志面板
- [ ] **3.8** 实现 `TopicInput.vue` — 底部输入区
- [ ] **3.9** 实现 `VideoPreviewCard.vue` — 视频预览卡
- [ ] **3.10** 整合 `App.vue` 三栏布局

---

## Phase 4: 前后端联调（Day 5-6）

- [ ] **4.1** 配置 CORS（FastAPI + Vite dev server）
- [ ] **4.2** 联调 `/workflow/start` — 发送主题，接收SSE流
- [ ] **4.3** 验证节点状态辉光动画与后端节点执行同步
- [ ] **4.4** 验证日志面板实时滚动
- [ ] **4.5** 验证执行完成后的视频预览
- [ ] **4.6** 验证取消执行功能

---

## Phase 5: 工具层接入（Day 6-8）

> 视频生成质量的关键阶段

- [ ] **5.1** 接入 vLLM 本地模型（或OpenAI API）
- [ ] **5.2** 接入文生图 API（SD / DALL-E / 即梦）
- [ ] **5.3** 接入图生视频 API（即梦 / Runway / Pika）
- [ ] **5.4** 接入配音 API（CosyVoice / ElevenLabs）
- [ ] **5.5** 实现 FFmpeg 视频合成工具
- [ ] **5.6** 全流程端到端测试（主题 → 视频文件）

---

## Phase 6: 完善与工程化（Day 8-10）

- [ ] **6.1** 接入 LangSmith 链路追踪（环境变量配置即可）
- [ ] **6.2** 编写 `docker-compose.yml`（Redis + Backend +Frontend）
- [ ] **6.3** 编写 `README.md`（项目说明 + 快速启动）
- [ ] **6.4** 完善错误处理（网络超时、API失败、降级方案）
- [ ] **6.5** 粒子背景性能优化（Canvas离屏渲染）
- [ ] **6.6** 响应式布局适配（移动端）

---

## Phase 7: 交付与展示（Day 10+）

- [ ] **7.1** 录制 Demo 视频（展示完整流程）
- [ ] **7.2** 打包为可演示版本（本地跑通）
- [ ] **7.3** 撰写技术文档（架构设计 + API文档）
- [ ] **7.4** GitHub 仓库初始化 + 代码上传

---

## 里程碑检查点

| 阶段 | 完成标志 | 预计Day |
|------|---------|---------|
| Phase 1 | LangGraph图可运行，节点顺序执行 | Day 2 |
| Phase 2 | SSE流能实时推到前端 | Day 3 |
| Phase 3 | 前端粒子背景+节点状态可见 | Day 5 |
| Phase 4 | 前后端联调完成，进度可见 | Day 6 |
| Phase 5 | 真实生成视频文件 | Day 8 |
| Phase 6 | Docker一键启动，可交付 | Day 10 |

---

## 当前优先级

> 如果时间有限，按此顺序缩减范围：

**最低保障版（Day 3 可跑通）：**
1. Phase 1（纯Python，无工具调用）
2. Phase 2（SSE通了就行）
3. Phase 3（先不做粒子，做简化版）
4. Phase 4（最核心的联调）

**完整版（Day 10）：**
+ Phase 5 + 6 + 7

---
