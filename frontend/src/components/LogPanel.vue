<template>
  <div class="log-panel">
    <div class="log-header">
      <span class="panel-title">Live Logs</span>
      <div class="live-indicator">
        <div class="live-dot" :class="{ connected: isConnected }"></div>
        <span>{{ isConnected ? 'LIVE' : 'OFFLINE' }}</span>
      </div>
    </div>
    <div class="log-body" ref="logBodyRef">
      <div
        v-for="entry in store.logs"
        :key="entry.id"
        class="log-entry"
        :class="[`node-${entry.nodeClass || 'planning'}`, { error: entry.isError }]"
      >
        <span class="log-time">{{ entry.timestamp }}</span>
        <span
          class="log-node-tag"
          :style="entry.nodeTagStyle || ''"
        >{{ entry.nodeTag }}</span>
        <span class="log-message">{{ entry.message }}</span>
      </div>
      <div v-if="store.logs.length === 0" class="log-empty">
        等待开始生成...
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'

const props = defineProps<{ isConnected: boolean }>()
const store = useWorkflowStore()
const logBodyRef = ref<HTMLElement | null>(null)

// 自动滚动到底部
watch(() => store.logs.length, async () => {
  await nextTick()
  if (logBodyRef.value) {
    logBodyRef.value.scrollTop = logBodyRef.value.scrollHeight
  }
})

onMounted(() => {
  // 初始化空日志显示
})
</script>

<style scoped>
.log-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(10,13,20,0.88);
  backdrop-filter: blur(12px);
  border-left: 1px solid rgba(0,245,212,0.08);
}
.log-header {
  padding: 20px 16px 12px;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.panel-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px; font-weight: 500;
  letter-spacing: 0.2em; text-transform: uppercase;
  color: #00f5d4; opacity: 0.7;
}
.live-indicator {
  display: flex; align-items: center; gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px; color: #94a3b8;
}
.live-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: #475569;
  transition: background 0.3s;
}
.live-dot.connected {
  background: #00f5d4;
  animation: livePulse 1.5s ease-in-out infinite;
}
@keyframes livePulse {
  0%,100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.7); }
}
.log-body {
  flex: 1; overflow-y: auto;
  padding: 12px 0;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,245,212,0.15) transparent;
}
.log-body::-webkit-scrollbar { width: 3px; }
.log-body::-webkit-scrollbar-thumb { background: rgba(0,245,212,0.15); border-radius: 2px; }
.log-entry {
  padding: 6px 16px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px; line-height: 1.65;
  color: #94a3b8;
  border-left: 2px solid transparent;
  transition: all 0.2s;
  animation: logSlideIn 0.2s ease-out;
  display: flex;
  align-items: flex-start;
  gap: 0;
}
@keyframes logSlideIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.log-entry:hover { background: rgba(0,245,212,0.03); }
.log-entry.error { border-left-color: #ef4444; color: #fca5a5; }
.log-entry.node-planning { border-left-color: rgba(0,245,212,0.35); }
.log-entry.node-scripting { border-left-color: rgba(123,44,191,0.4); }
.log-entry.node-parallel_generation { border-left-color: rgba(247,37,133,0.4); }
.log-entry.node-synthesis { border-left-color: rgba(245,158,11,0.4); }
.log-entry.node-review { border-left-color: rgba(34,197,94,0.35); }
.log-time { color: #475569; margin-right: 8px; flex-shrink: 0; }
.log-node-tag {
  display: inline-block; padding: 1px 6px;
  border-radius: 3px; font-size: 9px; margin-right: 8px;
  background: rgba(0,245,212,0.1); color: #00f5d4; flex-shrink: 0;
}
.log-node-tag.syn { background: rgba(245,158,11,0.1); color: #f59e0b; }
.log-node-tag.rev { background: rgba(34,197,94,0.1); color: #22c55e; }
.log-message { color: inherit; }
.log-empty {
  padding: 24px 16px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px; color: #475569; text-align: center;
}
</style>
