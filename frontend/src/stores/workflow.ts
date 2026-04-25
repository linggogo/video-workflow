import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WorkflowState, WorkflowNode, LogEntry, WorkflowEvent } from '@/types/workflow'

const NODE_DEFINITIONS: WorkflowNode[] = [
  { id: 'planning', name: 'Planning', label: 'PLN', status: 'pending', description: '主题分析与受众定位', tag: 'PLN' },
  { id: 'scripting', name: 'Scripting', label: 'SCR', status: 'pending', description: '分镜脚本与旁白生成', tag: 'SCR' },
  { id: 'parallel_generation', name: 'Parallel Gen', label: 'PAR', status: 'pending', description: '并行生成：图像 + 配音 + 音乐', tag: 'IMG/TTS/MUS' },
  { id: 'synthesis', name: 'Synthesis', label: 'SYN', status: 'pending', description: '视频合成与转场特效', tag: 'SYN' },
  { id: 'review', name: 'Review', label: 'REV', status: 'pending', description: '质量审核与评分', tag: 'REV' },
]

const TAG_COLORS: Record<string, string> = {
  PLN: '',
  SCR: '',
  IMG: 'style="background:rgba(247,37,133,0.12);color:#f72585"',
  TTS: 'style="background:rgba(247,37,133,0.12);color:#f72585"',
  MUS: 'style="background:rgba(247,37,133,0.12);color:#f72585"',
  ALL: 'style="background:rgba(247,37,133,0.12);color:#f72585"',
  SYN: 'class="syn"',
  REV: 'class="rev"',
}

export const useWorkflowStore = defineStore('workflow', () => {
  const sessionId = ref<string | null>(null)
  const status = ref<WorkflowState['status']>('idle')
  const nodes = ref<WorkflowNode[]>(structuredClone(NODE_DEFINITIONS))
  const logs = ref<LogEntry[]>([])
  const currentNodeId = ref<string | null>(null)
  const progress = ref(0)
  const progressLabel = ref('IDLE — 0%')
  const finalVideoPath = ref<string | null>(null)

  let logIdCounter = 0

  function addLog(message: string, nodeTag: string = '', isError = false) {
    const now = new Date()
    const timestamp = now.toTimeString().slice(0, 8)
    // Map nodeTag to CSS class for left border color
    const nodeClassMap: Record<string, string> = {
      PLN: 'planning',
      SCR: 'scripting',
      IMG: 'parallel', TTS: 'parallel', MUS: 'parallel', ALL: 'parallel',
      SYN: 'synthesis',
      REV: 'review',
    }
    const entry: LogEntry = {
      id: `log-${++logIdCounter}`,
      timestamp,
      nodeTag,
      nodeTagStyle: TAG_COLORS[nodeTag] || '',
      nodeClass: nodeClassMap[nodeTag] || 'planning',
      message,
      isError,
    }
    logs.value.push(entry)
  }

  function setNodeStatus(nodeId: string, newStatus: WorkflowNode['status'], elapsedMs?: number) {
    const node = nodes.value.find(n => n.id === nodeId)
    if (node) {
      node.status = newStatus
      if (elapsedMs !== undefined) {
        node.elapsedMs = elapsedMs
      }
    }
  }

  function resetAll() {
    sessionId.value = null
    status.value = 'idle'
    nodes.value = structuredClone(NODE_DEFINITIONS)
    logs.value = []
    currentNodeId.value = null
    progress.value = 0
    progressLabel.value = 'IDLE — 0%'
    finalVideoPath.value = null
    logIdCounter = 0
  }

  function updateFromEvent(event: WorkflowEvent) {
    switch (event.type) {
      case 'node_start': {
        const e = event as { node: string; timestamp: number }
        const nodeId = e.node
        currentNodeId.value = nodeId
        setNodeStatus(nodeId, 'active')
        
        const node = nodes.value.find(n => n.id === nodeId)
        if (node) {
          addLog(`开始执行：${node.description}`, node.tag)
        }
        
        // 更新进度
        const nodeIndex = nodes.value.findIndex(n => n.id === nodeId)
        const progressMap: Record<string, number> = {
          planning: 5,
          scripting: 20,
          parallel_generation: 40,
          synthesis: 65,
          review: 80,
        }
        progress.value = progressMap[nodeId] ?? progress.value
        progressLabel.value = `${nodes.value[nodeIndex]?.name.toUpperCase()} — ${progress.value}%`
        break
      }

      case 'node_end': {
        const e = event as { node: string; elapsed_ms: number; output_preview?: string }
        setNodeStatus(e.node, 'done', e.elapsed_ms)
        
        const node = nodes.value.find(n => n.id === e.node)
        if (node) {
          addLog(`✅ ${node.description} 完成，耗时 ${(e.elapsed_ms / 1000).toFixed(1)}s`, node.tag)
        }
        
        // 更新进度到下一阶段
        const doneCount = nodes.value.filter(n => n.status === 'done').length
        const progressMap = [5, 20, 40, 65, 80]
        if (doneCount > 0 && doneCount <= 5) {
          progress.value = doneCount === 5 ? 100 : (progressMap[doneCount] ?? progress.value)
          progressLabel.value = doneCount === 5 ? 'COMPLETED — 100%' : `${nodes.value[doneCount]?.name.toUpperCase()} — ${progress.value}%`
        }
        break
      }

      case 'stream_token': {
        // 流式token，可用于打字机效果
        break
      }

      case 'workflow_complete': {
        const e = event as { final_video_path?: string }
        status.value = 'completed'
        finalVideoPath.value = e.final_video_path ?? null
        progress.value = 100
        progressLabel.value = 'COMPLETED — 100%'
        addLog('🎉 视频生成完成！', 'REV')
        break
      }

      case 'workflow_error': {
        const e = event as { error: string }
        status.value = 'failed'
        addLog(`❌ 执行失败：${e.error}`, '', true)
        break
      }
    }
  }

  return {
    sessionId, status, nodes, logs, currentNodeId, progress, progressLabel, finalVideoPath,
    addLog, setNodeStatus, resetAll, updateFromEvent,
  }
})
