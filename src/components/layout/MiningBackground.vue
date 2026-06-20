<template>
  <div class="mining-background" :class="{ 'reduced-motion': prefersReducedMotion }">
    <canvas ref="bgCanvas" class="bg-canvas"></canvas>
    <div class="bg-overlay"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const prefersReducedMotion = ref(false)
const bgCanvas = ref(null)
let animationId = null
let ctx = null
let canvasWidth = 0
let canvasHeight = 0
let time = 0
let isLowPerformance = false

// ============================================================
// Scene entities
// ============================================================
let mountains = []
let conveyors = []
let crushers = []
let trucks = []
let particles = []
let sparks = []
let drillRigs = []
let processingTanks = []

// ============================================================
// Mountain layer — parallax silhouette
// ============================================================
class Mountain {
  constructor(baseY, amplitude, frequency, color, speed) {
    this.baseY = baseY
    this.amplitude = amplitude
    this.frequency = frequency
    this.color = color
    this.speed = speed
    this.offset = Math.random() * 1000
  }

  draw(ctx, w, h, t) {
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x <= w; x += 4) {
      const y = this.baseY
        + Math.sin((x + this.offset) * this.frequency * 0.001 + t * this.speed) * this.amplitude
        + Math.sin((x + this.offset) * this.frequency * 0.0023 + t * this.speed * 0.7) * this.amplitude * 0.5
      ctx.lineTo(x, y)
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fillStyle = this.color
    ctx.fill()
  }
}

// ============================================================
// Conveyor belt — ore transport
// ============================================================
class Conveyor {
  constructor(x, y, length, angle) {
    this.x = x
    this.y = y
    this.length = length
    this.angle = angle
    this.beltOffset = Math.random() * 100
    this.oreChunks = []
    for (let i = 0; i < 6; i++) {
      this.oreChunks.push({
        pos: Math.random(),
        size: 2 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#C68B39' : '#8B6914',
      })
    }
  }

  draw(ctx, t) {
    const rad = this.angle * Math.PI / 180
    const ex = this.x + Math.cos(rad) * this.length
    const ey = this.y + Math.sin(rad) * this.length

    // Belt frame
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.06)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(this.x, this.y)
    ctx.lineTo(ex, ey)
    ctx.stroke()

    // Rollers
    const rollerCount = Math.floor(this.length / 30)
    for (let i = 0; i <= rollerCount; i++) {
      const p = i / rollerCount
      const rx = this.x + Math.cos(rad) * this.length * p
      const ry = this.y + Math.sin(rad) * this.length * p
      ctx.beginPath()
      ctx.arc(rx, ry, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(26, 24, 20, 0.08)'
      ctx.fill()
    }

    // Moving belt lines
    const beltSpeed = t * 40
    ctx.strokeStyle = 'rgba(198, 93, 59, 0.07)'
    ctx.lineWidth = 1
    const step = 12
    const offset = (beltSpeed + this.beltOffset) % step
    for (let d = offset; d < this.length; d += step) {
      const p = d / this.length
      const lx = this.x + Math.cos(rad) * this.length * p
      const ly = this.y + Math.sin(rad) * this.length * p
      const nx = -Math.sin(rad) * 3
      const ny = Math.cos(rad) * 3
      ctx.beginPath()
      ctx.moveTo(lx - nx, ly - ny)
      ctx.lineTo(lx + nx, ly + ny)
      ctx.stroke()
    }

    // Ore chunks on belt
    this.oreChunks.forEach(chunk => {
      chunk.pos = (chunk.pos + 0.001) % 1
      const p = chunk.pos
      const cx = this.x + Math.cos(rad) * this.length * p
      const cy = this.y + Math.sin(rad) * this.length * p
      ctx.beginPath()
      ctx.arc(cx, cy - 4, chunk.size, 0, Math.PI * 2)
      ctx.fillStyle = chunk.color + '18'
      ctx.fill()
    })
  }
}

// ============================================================
// Crusher / equipment — pulsing machinery
// ============================================================
class Crusher {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.phase = Math.random() * Math.PI * 2
  }

  draw(ctx, t) {
    const pulse = Math.sin(t * 2 + this.phase) * 0.15 + 1
    const jawOpen = (Math.sin(t * 3 + this.phase) + 1) * 0.5

    // Body
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.scale(pulse, pulse)

    // Main body
    ctx.fillStyle = 'rgba(26, 24, 20, 0.05)'
    ctx.beginPath()
    ctx.roundRect(-18, -22, 36, 44, 4)
    ctx.fill()

    // Jaw
    ctx.strokeStyle = 'rgba(198, 93, 59, 0.12)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-14, -12 - jawOpen * 6)
    ctx.lineTo(0, 4)
    ctx.lineTo(14, -12 + jawOpen * 6)
    ctx.stroke()

    // Engine vibration lines
    const vAmp = Math.sin(t * 8 + this.phase) * 2
    ctx.strokeStyle = 'rgba(198, 93, 59, 0.06)'
    ctx.lineWidth = 1
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath()
      ctx.moveTo(i * 22, -10 + vAmp)
      ctx.lineTo(i * 28, -10 - vAmp)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(i * 22, 0 + vAmp)
      ctx.lineTo(i * 28, 0 - vAmp)
      ctx.stroke()
    }

    ctx.restore()
  }
}

// ============================================================
// Mining truck — moving along path
// ============================================================
class Truck {
  constructor(direction) {
    this.direction = direction // 1 = left-to-right, -1 = right-to-left
    this.x = direction === 1 ? -60 : canvasWidth + 60
    this.baseY = 0
    this.speed = 0.3 + Math.random() * 0.3
    this.bouncePhase = Math.random() * Math.PI * 2
    this.size = 0.7 + Math.random() * 0.4
  }

  draw(ctx, t) {
    const bounce = Math.sin(t * 4 + this.bouncePhase) * 1.5
    const y = this.baseY + bounce

    ctx.save()
    ctx.translate(this.x, y)
    ctx.scale(this.direction * this.size, this.size)

    // Truck body
    ctx.fillStyle = 'rgba(198, 93, 59, 0.10)'
    ctx.beginPath()
    ctx.roundRect(-24, -18, 48, 18, 3)
    ctx.fill()

    // Cab
    ctx.fillStyle = 'rgba(139, 105, 20, 0.08)'
    ctx.beginPath()
    ctx.roundRect(16, -28, 16, 12, 2)
    ctx.fill()

    // Bed (ore container)
    ctx.fillStyle = 'rgba(212, 165, 116, 0.12)'
    ctx.beginPath()
    ctx.roundRect(-24, -26, 36, 10, 2)
    ctx.fill()

    // Wheels
    const wheelAngle = t * 3
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.10)'
    ctx.lineWidth = 1.5
    for (const wx of [-14, 14]) {
      ctx.beginPath()
      ctx.arc(wx, 2, 5, 0, Math.PI * 2)
      ctx.stroke()
      // Spoke
      ctx.beginPath()
      ctx.moveTo(wx + Math.cos(wheelAngle) * 4, 2 + Math.sin(wheelAngle) * 4)
      ctx.lineTo(wx - Math.cos(wheelAngle) * 4, 2 - Math.sin(wheelAngle) * 4)
      ctx.stroke()
    }

    // Exhaust puffs
    if (Math.random() < 0.3) {
      ctx.beginPath()
      const ex = -28 + Math.random() * 6
      const ey = -20 - Math.random() * 8
      ctx.arc(ex, ey, 2 + Math.random() * 2, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(154, 146, 138, 0.08)'
      ctx.fill()
    }

    ctx.restore()

    this.x += this.speed * this.direction
    if (this.direction === 1 && this.x > canvasWidth + 80) {
      this.x = -60
    } else if (this.direction === -1 && this.x < -80) {
      this.x = canvasWidth + 60
    }
  }
}

// ============================================================
// Drill rig — rotating drill
// ============================================================
class DrillRig {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.drillPhase = Math.random() * Math.PI * 2
  }

  draw(ctx, t) {
    const drillMove = Math.sin(t * 6 + this.drillPhase) * 2

    ctx.save()
    ctx.translate(this.x, this.y)

    // Tower
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.06)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, -50)
    ctx.lineTo(-8, 0)
    ctx.moveTo(0, -50)
    ctx.lineTo(8, 0)
    ctx.moveTo(-8, 0)
    ctx.lineTo(8, 0)
    ctx.stroke()

    // Cross braces
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.04)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(-6, -15)
    ctx.lineTo(6, -35)
    ctx.moveTo(6, -15)
    ctx.lineTo(-6, -35)
    ctx.stroke()

    // Drill bit
    const drillAngle = t * 8
    ctx.save()
    ctx.translate(0, drillMove)
    ctx.rotate(drillAngle)
    ctx.fillStyle = 'rgba(198, 93, 59, 0.10)'
    ctx.beginPath()
    ctx.moveTo(-3, 0)
    ctx.lineTo(0, 8)
    ctx.lineTo(3, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    // Drill sparks
    if (Math.sin(t * 10 + this.drillPhase) > 0.7) {
      for (let i = 0; i < 3; i++) {
        const sx = (Math.random() - 0.5) * 12
        const sy = 6 + Math.random() * 6
        ctx.beginPath()
        ctx.arc(sx, sy + drillMove, 1, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(198, 93, 59, 0.20)'
        ctx.fill()
      }
    }

    ctx.restore()
  }
}

// ============================================================
// Processing tank — bubbling mineral processing
// ============================================================
class ProcessingTank {
  constructor(x, y, size) {
    this.x = x
    this.y = y
    this.size = size
    this.bubbles = []
    for (let i = 0; i < 8; i++) {
      this.bubbles.push({
        ox: (Math.random() - 0.5) * size * 0.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1,
        radius: 1 + Math.random() * 2,
      })
    }
  }

  draw(ctx, t) {
    ctx.save()
    ctx.translate(this.x, this.y)

    // Tank body
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.05)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(-this.size / 2, -this.size * 0.8, this.size, this.size, 4)
    ctx.stroke()

    // Liquid fill
    const fillHeight = this.size * 0.7 + Math.sin(t + this.x) * 2
    const grad = ctx.createLinearGradient(0, -fillHeight, 0, this.size * 0.2)
    grad.addColorStop(0, 'rgba(107, 142, 125, 0.06)')
    grad.addColorStop(1, 'rgba(90, 138, 107, 0.03)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.roundRect(-this.size / 2 + 2, -fillHeight, this.size - 4, fillHeight + this.size * 0.2, [0, 0, 2, 2])
    ctx.fill()

    // Bubbles
    this.bubbles.forEach(b => {
      const by = Math.sin(t * b.speed + b.phase) * this.size * 0.25
      const bx = b.ox + Math.sin(t * b.speed * 0.7 + b.phase) * 3
      ctx.beginPath()
      ctx.arc(bx, by - this.size * 0.2, b.radius, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(107, 142, 125, 0.12)'
      ctx.fill()
    })

    // Pipe
    ctx.strokeStyle = 'rgba(26, 24, 20, 0.04)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(this.size / 2, -this.size * 0.4)
    ctx.lineTo(this.size / 2 + 20, -this.size * 0.4)
    ctx.lineTo(this.size / 2 + 20, -this.size * 0.7)
    ctx.stroke()

    // Flowing drops
    const dropT = (t * 2) % 1
    ctx.beginPath()
    ctx.arc(this.size / 2 + 20, -this.size * 0.4 - dropT * this.size * 0.3, 1.5, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(107, 142, 125, 0.15)'
    ctx.fill()

    ctx.restore()
  }
}

// ============================================================
// Ambient particle — dust / ore / spark
// ============================================================
class Particle {
  constructor() {
    this.reset(true)
  }

  reset(initial = false) {
    this.x = Math.random() * canvasWidth
    this.y = initial ? Math.random() * canvasHeight : canvasHeight + Math.random() * 50
    this.size = Math.random() * 3 + 0.5
    this.speedY = Math.random() * 0.4 + 0.1
    this.speedX = (Math.random() - 0.5) * 0.2
    this.opacity = Math.random() * 0.25 + 0.05
    this.type = Math.random() > 0.75 ? 'spark' : Math.random() > 0.5 ? 'ore' : 'dust'
    this.rotation = Math.random() * Math.PI * 2
    this.rotSpeed = (Math.random() - 0.5) * 0.02
    this.life = 1
    this.fadeSpeed = Math.random() * 0.002 + 0.001
  }

  update() {
    this.y -= this.speedY
    this.x += this.speedX
    this.rotation += this.rotSpeed
    this.life -= this.fadeSpeed
    if (this.y < -20 || this.life <= 0) this.reset()
  }

  draw(ctx) {
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    ctx.globalAlpha = this.opacity * this.life

    if (this.type === 'spark') {
      ctx.fillStyle = '#C65D3B'
      ctx.beginPath()
      ctx.arc(0, 0, this.size * 0.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowColor = '#C65D3B'
      ctx.shadowBlur = 6
      ctx.fill()
    } else if (this.type === 'ore') {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size)
      g.addColorStop(0, '#D4A574')
      g.addColorStop(1, '#8B6914')
      ctx.fillStyle = g
      // Irregular shape
      ctx.beginPath()
      ctx.moveTo(-this.size, -this.size * 0.5)
      ctx.lineTo(this.size * 0.3, -this.size)
      ctx.lineTo(this.size, 0)
      ctx.lineTo(this.size * 0.5, this.size)
      ctx.lineTo(-this.size * 0.3, this.size * 0.7)
      ctx.closePath()
      ctx.fill()
    } else {
      ctx.fillStyle = 'rgba(237, 234, 228, 0.6)'
      ctx.beginPath()
      ctx.arc(0, 0, this.size, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}

// ============================================================
// Spark burst — from crusher / drill events
// ============================================================
class Spark {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.vx = (Math.random() - 0.5) * 3
    this.vy = -Math.random() * 3 - 1
    this.life = 1
    this.decay = 0.02 + Math.random() * 0.03
    this.size = Math.random() * 2 + 0.5
  }

  update() {
    this.x += this.vx
    this.y += this.vy
    this.vy += 0.05 // gravity
    this.life -= this.decay
  }

  draw(ctx) {
    if (this.life <= 0) return
    ctx.save()
    ctx.globalAlpha = this.life * 0.6
    ctx.fillStyle = '#C65D3B'
    ctx.shadowColor = '#C65D3B'
    ctx.shadowBlur = 4
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

// ============================================================
// Grid overlay
// ============================================================
function drawGrid() {
  ctx.strokeStyle = 'rgba(198, 93, 59, 0.018)'
  ctx.lineWidth = 1
  const gridSize = 60
  for (let x = 0; x < canvasWidth; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvasHeight)
    ctx.stroke()
  }
  for (let y = 0; y < canvasHeight; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvasWidth, y)
    ctx.stroke()
  }
}

// ============================================================
// Scene initialisation
// ============================================================
function initScene() {
  if (!bgCanvas.value) return

  const canvas = bgCanvas.value
  const container = canvas.parentElement
  canvasWidth = container.clientWidth
  canvasHeight = container.clientHeight
  canvas.width = canvasWidth
  canvas.height = canvasHeight
  ctx = canvas.getContext('2d')

  // Determine particle counts by performance tier
  isLowPerformance = ('connection' in navigator && (navigator.connection.effectiveType === '2g' || navigator.connection.effectiveType === '3g'))
    || ('deviceMemory' in navigator && navigator.deviceMemory < 4)

  const truckCount = isLowPerformance ? 1 : 3
  const particleCount = isLowPerformance ? 12 : 28

  // Mountains — 3 layers for depth
  mountains = [
    new Mountain(canvasHeight * 0.55, canvasHeight * 0.08, 1.2, 'rgba(26, 24, 20, 0.025)', 0.008),
    new Mountain(canvasHeight * 0.62, canvasHeight * 0.06, 0.9, 'rgba(26, 24, 20, 0.035)', 0.012),
    new Mountain(canvasHeight * 0.70, canvasHeight * 0.04, 0.7, 'rgba(26, 24, 20, 0.045)', 0.016),
  ]

  // Conveyors
  conveyors = [
    new Conveyor(canvasWidth * 0.05, canvasHeight * 0.78, canvasWidth * 0.22, -8),
    new Conveyor(canvasWidth * 0.72, canvasHeight * 0.72, canvasWidth * 0.20, 5),
  ]

  // Crushers
  crushers = [
    new Crusher(canvasWidth * 0.30, canvasHeight * 0.76),
    new Crusher(canvasWidth * 0.68, canvasHeight * 0.74),
  ]

  // Trucks
  trucks = []
  for (let i = 0; i < truckCount; i++) {
    const dir = i % 2 === 0 ? 1 : -1
    const truck = new Truck(dir)
    truck.x = Math.random() * canvasWidth
    truck.baseY = canvasHeight * (0.82 + i * 0.03)
    trucks.push(truck)
  }

  // Drill rigs
  drillRigs = [
    new DrillRig(canvasWidth * 0.15, canvasHeight * 0.75),
    new DrillRig(canvasWidth * 0.85, canvasHeight * 0.72),
  ]

  // Processing tanks
  processingTanks = [
    new ProcessingTank(canvasWidth * 0.50, canvasHeight * 0.78, 28),
    new ProcessingTank(canvasWidth * 0.58, canvasHeight * 0.80, 22),
  ]

  // Particles
  particles = []
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle())
  }

  sparks = []
}

// ============================================================
// Main animation loop
// ============================================================
let sparkTimer = 0

function animate() {
  if (!ctx) return
  time += 0.016 // ~60fps step

  // Clear
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight)
  bgGrad.addColorStop(0, 'rgba(198, 93, 59, 0.015)')
  bgGrad.addColorStop(0.4, 'rgba(139, 105, 20, 0.01)')
  bgGrad.addColorStop(0.7, 'rgba(107, 142, 125, 0.012)')
  bgGrad.addColorStop(1, 'rgba(139, 105, 20, 0.02)')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // Grid
  drawGrid()

  // Mountains (back to front)
  mountains.forEach(m => m.draw(ctx, canvasWidth, canvasHeight, time))

  // Processing tanks
  processingTanks.forEach(t => t.draw(ctx, time))

  // Conveyors
  conveyors.forEach(c => c.draw(ctx, time))

  // Crushers
  crushers.forEach(c => c.draw(ctx, time))

  // Drill rigs
  drillRigs.forEach(d => d.draw(ctx, time))

  // Trucks
  trucks.forEach(t => t.draw(ctx, time))

  // Ambient particles
  particles.forEach(p => {
    p.update()
    p.draw(ctx)
  })

  // Spark bursts — emit from crushers periodically
  sparkTimer += 0.016
  if (sparkTimer > 0.8) {
    sparkTimer = 0
    crushers.forEach(c => {
      for (let i = 0; i < 4; i++) {
        sparks.push(new Spark(c.x + (Math.random() - 0.5) * 20, c.y - 10))
      }
    })
  }

  // Update & draw sparks, remove dead ones
  sparks = sparks.filter(s => s.life > 0)
  sparks.forEach(s => {
    s.update()
    s.draw(ctx)
  })

  animationId = requestAnimationFrame(animate)
}

// ============================================================
// Motion preference
// ============================================================
let motionCleanup = null

function checkMotionPreference() {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = mq.matches

  const handler = (e) => {
    prefersReducedMotion.value = e.matches
    if (e.matches) stopAnimation()
    else startAnimation()
  }
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}

function startAnimation() {
  if (!prefersReducedMotion.value && !animationId) {
    animate()
  }
}

function stopAnimation() {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
}

// ============================================================
// Resize
// ============================================================
let resizeTimer = null
function handleResize() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    initScene()
  }, 200)
}

// ============================================================
// Lifecycle
// ============================================================
onMounted(() => {
  motionCleanup = checkMotionPreference()
  initScene()
  startAnimation()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  stopAnimation()
  if (motionCleanup) motionCleanup()
  window.removeEventListener('resize', handleResize)
  clearTimeout(resizeTimer)
  if (bgCanvas.value) {
    bgCanvas.value.width = 0
    bgCanvas.value.height = 0
  }
  mountains = []
  conveyors = []
  crushers = []
  trucks = []
  particles = []
  sparks = []
  drillRigs = []
  processingTanks = []
})
</script>

<style scoped>
.mining-background {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: -1;
}

.bg-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* Overlay ensures content readability */
.bg-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(250, 248, 245, 0.15) 0%,
    rgba(250, 248, 245, 0.08) 20%,
    rgba(250, 248, 245, 0.05) 40%,
    rgba(250, 248, 245, 0.08) 60%,
    rgba(250, 248, 245, 0.15) 80%,
    rgba(250, 248, 245, 0.2) 100%
  );
}

.reduced-motion .bg-canvas {
  display: none;
}

/* Responsive */
@media (max-width: 768px) {
  .bg-overlay {
    background: linear-gradient(
      180deg,
      rgba(250, 248, 245, 0.2) 0%,
      rgba(250, 248, 245, 0.1) 25%,
      rgba(250, 248, 245, 0.08) 50%,
      rgba(250, 248, 245, 0.1) 75%,
      rgba(250, 248, 245, 0.25) 100%
    );
  }
}
</style>
