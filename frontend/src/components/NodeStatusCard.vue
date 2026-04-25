<template>
  <div class="node-card" :class="`state-${node.status}`">
    <div class="node-header">
      <div class="node-icon">{{ statusIcon }}</div>
      <span class="node-name">{{ node.name }}</span>
      <span v-if="node.elapsedMs" class="node-time">{{ (node.elapsedMs / 1000).toFixed(1) }}s</span>
    </div>
    <div class="node-status-text">{{ node.description }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WorkflowNode } from '@/types/workflow'

const props = defineProps<{ node: WorkflowNode }>()

const statusIcon = computed(() => {
  switch (props.node.status) {
    case 'pending': return '○'
    case 'active': return '⚡'
    case 'done': return '✓'
    case 'error': return '✗'
    case 'revision': return '↺'
    default: return '○'
  }
})
</script>

<style scoped>
.node-card {
  position: relative;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.05);
  background: rgba(30,41,59,0.3);
  transition: all 0.3s ease;
  overflow: hidden;
}
.node-card::before {
  content: '';
  position: absolute;
  left: 0; top: 0; width: 3px; height: 100%;
  border-radius: 8px 0 0 8px;
  background: var(--state-color, #1e293b);
}
.node-card.state-pending { --state-color: #1e293b; }
.node-card.state-active {
  --state-color: #00f5d4;
  background: rgba(0,245,212,0.06);
  border-color: rgba(0,245,212,0.15);
}
.node-card.state-done {
  --state-color: #22c55e;
  background: rgba(34,197,94,0.04);
  border-color: rgba(34,197,94,0.1);
}
.node-card.state-error {
  --state-color: #ef4444;
  background: rgba(239,68,68,0.06);
  border-color: rgba(239,68,68,0.15);
}
.node-card.state-revision {
  --state-color: #f59e0b;
  background: rgba(245,158,11,0.06);
  border-color: rgba(245,158,11,0.15);
}

@keyframes nodePulse {
  0%,100% { box-shadow: 0 0 20px rgba(0,245,212,0.1); }
  50% { box-shadow: 0 0 35px rgba(0,245,212,0.28); }
}
.node-card.state-active { animation: nodePulse 2s ease-in-out infinite; }

.node-header {
  display: flex; align-items: center; gap: 10px;
}
.node-icon {
  width: 28px; height: 28px; border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; background: rgba(255,255,255,0.04); flex-shrink: 0;
}
.node-name {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px; font-weight: 500; color: var(--text-primary, #f8fafc);
}
.node-status-text {
  font-size: 10px; color: var(--text-secondary, #94a3b8);
  margin-top: 4px; margin-left: 38px;
}
.node-time {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px; color: #00f5d4;
  margin-left: auto; opacity: 0.7;
}
</style>
