// 节点状态
export type NodeStatus = 'pending' | 'active' | 'done' | 'error' | 'revision'

// 工作流节点定义
export interface WorkflowNode {
  id: string
  name: string
  label: string
  status: NodeStatus
  elapsedMs?: number
  description: string
  tag: string  // 日志里显示的标签
}

// 日志条目
export interface LogEntry {
  id: string
  timestamp: string
  nodeTag: string
  nodeTagStyle?: string  // inline style string for tag background/color
  nodeClass?: string     // CSS class for left border color
  message: string
  isError?: boolean
}

// SSE事件
export interface NodeStartEvent {
  type: 'node_start'
  node: string
  timestamp: number
  session_id: string
}

export interface NodeEndEvent {
  type: 'node_end'
  node: string
  elapsed_ms: number
  timestamp: number
  session_id: string
  output_preview?: string
}

export interface StreamTokenEvent {
  type: 'stream_token'
  token: string
  session_id: string
}

export type WorkflowEvent = NodeStartEvent | NodeEndEvent | StreamTokenEvent | { type: string; [key: string]: any }

// 工作流状态
export interface WorkflowState {
  sessionId: string | null
  status: 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'
  nodes: WorkflowNode[]
  logs: LogEntry[]
  currentNodeId: string | null
  progress: number
  progressLabel: string
  finalVideoPath: string | null
}
