<template>
  <div class="app">
    <!-- Particle Background -->
    <ParticleCanvas />

    <!-- Grid Overlay -->
    <div class="grid-overlay" />

    <!-- Header -->
    <div class="app-header">
      <div class="logo">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="6" stroke="#00f5d4" stroke-width="1.5" fill="none"/>
          <circle cx="10" cy="16" r="3" fill="#00f5d4" opacity="0.8"/>
          <circle cx="22" cy="16" r="3" fill="#7b2cbf" opacity="0.8"/>
          <circle cx="16" cy="10" r="2.5" fill="#f72585" opacity="0.8"/>
          <circle cx="16" cy="22" r="2.5" fill="#00f5d4" opacity="0.6"/>
          <line x1="10" y1="16" x2="22" y2="16" stroke="#00f5d4" stroke-width="1" opacity="0.25"/>
          <line x1="16" y1="10" x2="16" y2="22" stroke="#00f5d4" stroke-width="1" opacity="0.25"/>
        </svg>
        <div>
          <div class="logo-text">VIDEOAGENT</div>
          <div class="logo-sub">Multi-Agent Workflow</div>
        </div>
      </div>
      <div class="header-right">
        <div class="progress-badge">{{ store.progressLabel }}</div>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="progress-bar-track">
      <div class="progress-bar-fill" :style="{ width: store.progress + '%' }" />
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <!-- LEFT: Node Status -->
      <div class="left-panel">
        <div class="panel-title">Workflow Nodes</div>
        <NodeStatusCard
          v-for="node in store.nodes"
          :key="node.id"
          :node="node"
        />
      </div>

      <!-- CENTER: Topology + Preview -->
      <div class="center-panel">
        <div class="topology-area">
          <WorkflowTopology @node-click="onNodeClick" />
        </div>
        <div class="preview-area">
          <VideoPreviewCard :video-path="store.finalVideoPath" />
        </div>
      </div>

      <!-- RIGHT: Log Panel -->
      <LogPanel :is-connected="isConnected" />
    </div>

    <!-- Bottom Input -->
    <div class="bottom-bar">
      <TopicInput
        :loading="isRunning"
        :done="store.status === 'completed'"
        :disabled="false"
        @start="onStart"
        @cancel="onCancel"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import { useWorkflowStream } from '@/composables/useWorkflowStream'
import ParticleCanvas from '@/components/ParticleCanvas.vue'
import NodeStatusCard from '@/components/NodeStatusCard.vue'
import WorkflowTopology from '@/components/WorkflowTopology.vue'
import LogPanel from '@/components/LogPanel.vue'
import TopicInput from '@/components/TopicInput.vue'
import VideoPreviewCard from '@/components/VideoPreviewCard.vue'

const store = useWorkflowStore()
const { isConnected, startWorkflow, cancelWorkflow } = useWorkflowStream()

const isRunning = computed(() => store.status === 'running')

async function onStart(topic: string) {
  store.resetAll()
  await startWorkflow(topic)
}

function onCancel() {
  if (store.sessionId) {
    cancelWorkflow(store.sessionId)
  }
}

function onNodeClick(nodeId: string) {
  // 可以高亮相关日志
  console.log('Node clicked:', nodeId)
}
</script>

<style scoped>
.app { height: 100vh; display: flex; flex-direction: column; overflow: hidden; }

.grid-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background-image:
    linear-gradient(rgba(0,245,212,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,245,212,0.02) 1px, transparent 1px);
  background-size: 60px 60px;
  z-index: 1; pointer-events: none;
}

/* Header */
.app-header {
  position: relative; z-index: 20;
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 32px;
}
.logo { display: flex; align-items: center; gap: 10px; }
.logo-text { font-family: 'JetBrains Mono', monospace; font-size: 14px; font-weight: 600; letter-spacing: 0.1em; }
.logo-sub { font-size: 9px; letter-spacing: 0.15em; color: #94a3b8; text-transform: uppercase; margin-top: 2px; }
.header-right { display: flex; align-items: center; gap: 12px; }

/* Progress */
.progress-bar-track {
  position: fixed; top: 0; left: 0; right: 0; height: 2px;
  background: rgba(0,245,212,0.06); z-index: 30;
}
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #00f5d4, #7b2cbf);
  transition: width 0.5s ease;
  box-shadow: 0 0 8px rgba(0,245,212,0.5);
}
.progress-badge {
  font-family: 'JetBrains Mono', monospace; font-size: 11px;
  color: #00f5d4;
  background: rgba(0,245,212,0.07);
  border: 1px solid rgba(0,245,212,0.18);
  padding: 8px 14px; border-radius: 20px;
  backdrop-filter: blur(8px); letter-spacing: 0.05em;
}

/* Main Layout */
.main-content {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr 340px;
  overflow: hidden;
  position: relative;
  z-index: 10;
}

/* Left Panel */
.left-panel {
  background: rgba(10,13,20,0.88);
  backdrop-filter: blur(12px);
  border-right: 1px solid rgba(0,245,212,0.08);
  padding: 24px 16px;
  display: flex; flex-direction: column; gap: 8px;
  overflow-y: auto;
}
.panel-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px; font-weight: 500;
  letter-spacing: 0.2em; text-transform: uppercase;
  color: #00f5d4; opacity: 0.7; margin-bottom: 8px;
}

/* Center Panel */
.center-panel {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  position: relative; padding: 40px; gap: 40px;
}
.topology-area { width: 100%; max-width: 700px; }
.preview-area { width: 100%; max-width: 500px; }

/* Bottom */
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 20;
  padding: 20px 32px;
  background: linear-gradient(to top, rgba(3,4,10,0.95) 0%, rgba(3,4,10,0.6) 60%, transparent 100%);
}
</style>
