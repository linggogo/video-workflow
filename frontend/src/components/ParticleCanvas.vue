<template>
  <canvas ref="canvasRef" class="particle-canvas" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let animFrame = 0
let mouseX = -9999
let mouseY = -9999

class Particle {
  x = 0; y = 0
  vx = 0; vy = 0
  radius = Math.random() * 1.5 + 0.5
  alpha = Math.random() * 0.4 + 0.15
  color = Math.random() > 0.88 ? '#7b2cbf' : '#00f5d4'

  constructor(public canvasW: number, public canvasH: number) {
    this.reset()
  }

  reset() {
    this.x = Math.random() * this.canvasW
    this.y = Math.random() * this.canvasH
    this.vx = (Math.random() - 0.5) * 0.4
    this.vy = (Math.random() - 0.5) * 0.4
    this.alpha = Math.random() * 0.4 + 0.15
    this.color = Math.random() > 0.88 ? '#7b2cbf' : '#00f5d4'
  }

  update() {
    this.x += this.vx
    this.y += this.vy
    if (this.x < 0 || this.x > this.canvasW || this.y < 0 || this.y > this.canvasH) {
      this.reset()
    }
    const dx = this.x - mouseX, dy = this.y - mouseY
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < 100) {
      const f = (100 - dist) / 100 * 0.02
      this.vx += dx * f
      this.vy += dy * f
    }
    this.vx *= 0.995
    this.vy *= 0.995
  }

  draw() {
    if (!ctx) return
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.globalAlpha = this.alpha
    ctx.fill()
    ctx.globalAlpha = 1
  }
}

function drawLines() {
  if (!ctx) return
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 100) {
        const a = (1 - dist / 100) * 0.12
        ctx.beginPath()
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.strokeStyle = particles[i].color
        ctx.globalAlpha = a
        ctx.lineWidth = 0.5
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    }
  }
}

function animate() {
  if (!ctx || !canvasRef.value) return
  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  drawLines()
  particles.forEach(p => { p.update(); p.draw() })
  animFrame = requestAnimationFrame(animate)
}

function resize() {
  if (!canvasRef.value) return
  canvasRef.value.width = window.innerWidth
  canvasRef.value.height = window.innerHeight
  const w = canvasRef.value.width
  const h = canvasRef.value.height
  particles = Array.from({ length: 70 }, () => new Particle(w, h))
}

function onMouseMove(e: MouseEvent) {
  mouseX = e.clientX
  mouseY = e.clientY
}

onMounted(() => {
  if (!canvasRef.value) return
  ctx = canvasRef.value.getContext('2d')
  resize()
  animate()
  window.addEventListener('resize', resize)
  window.addEventListener('mousemove', onMouseMove)
})

onUnmounted(() => {
  cancelAnimationFrame(animFrame)
  window.removeEventListener('resize', resize)
  window.removeEventListener('mousemove', onMouseMove)
})
</script>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  z-index: 0;
  pointer-events: none;
}
</style>
