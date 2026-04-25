<template>
  <div v-if="videoPath" class="preview-card">
    <div class="preview-icon">🎬</div>
    <div class="preview-info">
      <div class="preview-name">video_output.mp4</div>
      <div class="preview-meta">生成完成 · 可供下载</div>
    </div>
    <div class="preview-actions">
      <button class="action-btn download" title="下载视频">↓</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ videoPath: string | null }>()
</script>

<style scoped>
.preview-card {
  display: flex; align-items: center; gap: 16px;
  padding: 16px 20px;
  background: rgba(34,197,94,0.06);
  border: 1px solid rgba(34,197,94,0.15);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}
.preview-icon { font-size: 24px; }
.preview-info { flex: 1; }
.preview-name {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px; color: #f8fafc; font-weight: 500;
}
.preview-meta { font-size: 10px; color: #94a3b8; margin-top: 2px; }
.action-btn {
  width: 32px; height: 32px; border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.05);
  color: #f8fafc; font-size: 14px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.action-btn:hover { background: rgba(255,255,255,0.1); }
.action-btn.download:hover { color: #00f5d4; border-color: rgba(0,245,212,0.3); }
</style>
