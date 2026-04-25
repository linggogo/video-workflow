import { ref, onUnmounted } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import type { WorkflowEvent } from '@/types/workflow'

export function useWorkflowStream() {
  const store = useWorkflowStore()
  let eventSource: EventSource | null = null
  const isConnected = ref(false)
  let workflowAbortController: AbortController | null = null

  function connectSSE(sessionId: string) {
    if (eventSource) {
      eventSource.close()
    }

    isConnected.value = true
    eventSource = new EventSource(`/api/stream/${sessionId}`)

    eventSource.onmessage = (e) => {
      try {
        const event: WorkflowEvent = JSON.parse(e.data)
        store.updateFromEvent(event)
      } catch (err) {
        console.error('Failed to parse SSE event:', e.data)
      }
    }

    eventSource.onerror = () => {
      isConnected.value = false
      eventSource?.close()
    }
  }

  async function startWorkflow(topic: string): Promise<string> {
    const sessionId = crypto.randomUUID()
    store.sessionId = sessionId
    store.status = 'running'
    store.addLog(`🚀 开始生成视频，主题：「${topic}」`, 'PLN')

    // 连接SSE
    connectSSE(sessionId)

    // 启动工作流
    workflowAbortController = new AbortController()

    try {
      const response = await fetch('/api/workflow/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, session_id: sessionId }),
        signal: workflowAbortController.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      // 读取流式响应作为补充事件源
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                if (data.type === 'cancelled') {
                  store.status = 'cancelled'
                  store.addLog('⚠️ 用户取消执行', '', true)
                }
              } catch {}
            }
          }
        }
      }

    } catch (err: any) {
      if (err.name === 'AbortError') {
        store.status = 'cancelled'
      } else {
        console.error('Workflow error:', err)
        store.status = 'failed'
        store.addLog(`❌ 启动失败：${err.message}`, '', true)
      }
    }

    return sessionId
  }

  async function cancelWorkflow(sessionId: string) {
    try {
      await fetch('/api/workflow/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      })
      store.status = 'cancelled'
      store.addLog('⚠️ 正在取消执行...', '')
    } catch (err) {
      console.error('Cancel error:', err)
    }
  }

  function disconnect() {
    eventSource?.close()
    eventSource = null
    isConnected.value = false
    workflowAbortController?.abort()
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    isConnected,
    startWorkflow,
    cancelWorkflow,
    disconnect,
  }
}
