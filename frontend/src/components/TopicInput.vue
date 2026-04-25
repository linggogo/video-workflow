<template>
  <div class="input-area">
    <div class="input-wrapper">
      <textarea
        v-model="topic"
        class="topic-input"
        placeholder="输入视频主题，按 Enter 开始生成...  e.g. 如何用AI自动化生成短视频"
        rows="1"
        :disabled="disabled"
        @keydown.enter.exact.prevent="handleStart"
      />
    </div>
    <button
      class="start-btn"
      :class="{ loading: loading, cancel: loading }"
      :disabled="disabled && !loading"
      @click="handleClick"
    >
      <span v-if="loading" class="spinner"></span>
      <span>{{ loading ? '取消生成' : (done ? '再次生成' : '开始生成') }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  loading: boolean
  done: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  (e: 'start', topic: string): void
  (e: 'cancel'): void
}>()

const topic = ref('')

function handleStart() {
  const t = topic.value.trim()
  if (!t || props.loading) return
  emit('start', t)
}

function handleClick() {
  if (props.loading) {
    emit('cancel')
  } else {
    handleStart()
  }
}
</script>

<style scoped>
.input-area {
  display: flex; align-items: center; gap: 16px;
  width: 100%;
}
.input-wrapper { flex: 1; }
.topic-input {
  width: 100%;
  background: rgba(30,41,59,0.5);
  border: 1px solid rgba(0,245,212,0.12);
  border-radius: 12px; padding: 16px 20px;
  font-family: 'Inter', 'Noto Sans SC', sans-serif;
  font-size: 14px; color: #f8fafc;
  outline: none; transition: all 0.3s; resize: none;
  min-height: 56px;
}
.topic-input:focus {
  border-color: rgba(0,245,212,0.35);
  box-shadow: 0 0 20px rgba(0,245,212,0.08);
  background: rgba(30,41,59,0.7);
}
.topic-input::placeholder { color: #94a3b8; opacity: 0.5; }
.topic-input:disabled { opacity: 0.5; cursor: not-allowed; }

.start-btn {
  padding: 16px 32px;
  background: linear-gradient(135deg, #00f5d4 0%, #00c4a7 100%);
  border: none; border-radius: 12px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px; font-weight: 600; color: #03040a;
  cursor: pointer; letter-spacing: 0.05em;
  transition: all 0.3s; white-space: nowrap;
  display: flex; align-items: center; gap: 8px;
}
.start-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(0,245,212,0.3);
}
.start-btn.loading {
  background: rgba(0,245,212,0.15);
  color: #00f5d4;
  cursor: pointer;
  border: 1px solid rgba(0,245,212,0.3);
}
.start-btn.cancel:hover {
  background: rgba(239,68,68,0.15);
  color: #ef4444;
  border-color: rgba(239,68,68,0.3);
}
.start-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(0,245,212,0.3);
  border-top-color: #00f5d4;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
