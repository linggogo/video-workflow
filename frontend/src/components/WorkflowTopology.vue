<template>
  <div class="topology-wrapper">
    <div class="topology-title">Agent Workflow Topology</div>
    <svg class="topo-svg" viewBox="0 0 700 220" xmlns="http://www.w3.org/2000/svg">
      <!-- Parallel group box -->
      <rect class="parallel-group" x="235" y="15" width="230" height="180" rx="8"/>

      <!-- Connection lines -->
      <path class="topo-line" :class="{ active: lineActive['pln-scr'] }" d="M80,110 L155,110"/>
      <path class="topo-line" :class="{ active: lineActive['pln-scr'] }" d="M195,110 L235,110"/>
      <path class="topo-line" :class="{ active: lineActive['scr-par'] }" d="M465,110 L515,110"/>
      <path class="topo-line" :class="{ active: lineActive['syn-rev'] }" d="M555,110 L610,110"/>
      <!-- Parallel branch lines -->
      <path class="topo-line" :class="{ active: lineActive['scr-par'] }" d="M350,110 L305,55"/>
      <path class="topo-line" :class="{ active: lineActive['scr-par'] }" d="M350,110 L350,110"/>
      <path class="topo-line" :class="{ active: lineActive['scr-par'] }" d="M350,110 L395,55"/>
      <path class="topo-line" d="M305,55 L395,55"/>

      <!-- PLN -->
      <g class="topo-node" transform="translate(50,110)" @click="emit('nodeClick', 'planning')">
        <circle r="30" fill="#0a0d14" :stroke="nodeStroke('planning')" stroke-width="1.5"/>
        <circle r="23" :fill="nodeFill('planning')"/>
        <text class="topo-label" y="4">PLN</text>
      </g>

      <!-- SCR -->
      <g class="topo-node" transform="translate(155,110)" @click="emit('nodeClick', 'scripting')">
        <circle r="30" fill="#0a0d14" :stroke="nodeStroke('scripting')" stroke-width="1.5"/>
        <circle r="23" :fill="nodeFill('scripting')"/>
        <text class="topo-label" y="4">SCR</text>
      </g>

      <!-- Parallel: IMG -->
      <g class="topo-node" transform="translate(305,55)" @click="emit('nodeClick', 'parallel_generation')">
        <circle r="24" fill="#0a0d14" :stroke="nodeStroke('parallel_generation')" stroke-width="1.5"/>
        <circle r="18" :fill="nodeFill('parallel_generation')"/>
        <text class="topo-label" y="4">IMG</text>
      </g>

      <!-- Parallel: TTS -->
      <g class="topo-node" transform="translate(350,110)" @click="emit('nodeClick', 'parallel_generation')">
        <circle r="24" fill="#0a0d14" :stroke="nodeStroke('parallel_generation')" stroke-width="1.5"/>
        <circle r="18" :fill="nodeFill('parallel_generation')"/>
        <text class="topo-label" y="4">TTS</text>
      </g>

      <!-- Parallel: MUS -->
      <g class="topo-node" transform="translate(395,55)" @click="emit('nodeClick', 'parallel_generation')">
        <circle r="24" fill="#0a0d14" :stroke="nodeStroke('parallel_generation')" stroke-width="1.5"/>
        <circle r="18" :fill="nodeFill('parallel_generation')"/>
        <text class="topo-label" y="4">MUS</text>
      </g>

      <!-- SYN -->
      <g class="topo-node" transform="translate(515,110)" @click="emit('nodeClick', 'synthesis')">
        <circle r="30" fill="#0a0d14" :stroke="nodeStroke('synthesis')" stroke-width="1.5"/>
        <circle r="23" :fill="nodeFill('synthesis')"/>
        <text class="topo-label" y="4">SYN</text>
      </g>

      <!-- REV -->
      <g class="topo-node" transform="translate(610,110)" @click="emit('nodeClick', 'review')">
        <circle r="30" fill="#0a0d14" :stroke="nodeStroke('review')" stroke-width="1.5"/>
        <circle r="23" :fill="nodeFill('review')"/>
        <text class="topo-label" y="4">REV</text>
      </g>

      <!-- Labels -->
      <text class="topo-label" x="50" y="160" fill="#475569" font-size="8">Planning</text>
      <text class="topo-label" x="155" y="160" fill="#475569" font-size="8">Scripting</text>
      <text class="topo-label" x="280" y="10" fill="#7b2cbf" font-size="8" fill-opacity="0.5">PARALLEL</text>
      <text class="topo-label" x="515" y="160" fill="#475569" font-size="8">Synthesis</text>
      <text class="topo-label" x="610" y="160" fill="#475569" font-size="8">Review</text>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'

const emit = defineEmits<{ (e: 'nodeClick', nodeId: string): void }>()
const store = useWorkflowStore()

function nodeStroke(nodeId: string): string {
  const node = store.nodes.find(n => n.id === nodeId)
  if (!node) return '#1e293b'
  const colors: Record<string, string> = {
    pending: '#1e293b',
    active: '#00f5d4',
    done: '#22c55e',
    error: '#ef4444',
    revision: '#f59e0b',
  }
  return colors[node.status] ?? '#1e293b'
}

function nodeFill(nodeId: string): string {
  const node = store.nodes.find(n => n.id === nodeId)
  if (!node) return 'rgba(30,41,59,0.4)'
  const fills: Record<string, string> = {
    pending: 'rgba(30,41,59,0.4)',
    active: 'rgba(0,245,212,0.08)',
    done: 'rgba(34,197,94,0.08)',
    error: 'rgba(239,68,68,0.08)',
    revision: 'rgba(245,158,11,0.08)',
  }
  return fills[node.status] ?? 'rgba(30,41,59,0.4)'
}

// 活跃连线（最近执行的节点之后的连线）
const lineActive = computed(() => {
  const activeNode = store.currentNodeId
  const nodeOrder = ['planning', 'scripting', 'parallel_generation', 'synthesis', 'review']
  const activeIdx = nodeOrder.indexOf(activeNode ?? '')
  return {
    'pln-scr': activeIdx >= 0,
    'scr-par': activeIdx >= 2,
    'syn-rev': activeIdx >= 3,
  }
})
</script>

<style scoped>
.topology-wrapper { width: 100%; max-width: 700px; }
.topology-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px; font-weight: 500;
  letter-spacing: 0.15em; text-transform: uppercase;
  color: #94a3b8; text-align: center; margin-bottom: 40px; opacity: 0.6;
}
.topo-svg { width: 100%; height: auto; overflow: visible; }
.topo-node { cursor: pointer; transition: all 0.3s; }
.topo-node:hover circle:first-child { filter: brightness(1.3); }
.topo-line { stroke: rgba(0,245,212,0.1); stroke-width: 1.2; fill: none; transition: stroke 0.3s; }
.topo-line.active {
  stroke: rgba(0,245,212,0.45);
  stroke-dasharray: 8 4;
  animation: flowLine 1.2s linear infinite;
}
@keyframes flowLine {
  from { stroke-dashoffset: 24; }
  to { stroke-dashoffset: 0; }
}
.topo-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px; fill: #94a3b8;
  text-anchor: middle; letter-spacing: 0.05em;
}
.parallel-group {
  stroke: rgba(123,44,191,0.18); stroke-width: 1;
  stroke-dasharray: 5 5;
  fill: rgba(123,44,191,0.02);
}
</style>
