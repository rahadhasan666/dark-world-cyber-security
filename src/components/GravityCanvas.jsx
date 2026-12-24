import { useEffect, useRef } from 'react'

// Lime + black particle field (matches the new black/white/lime design).
// Particles drift, fall gently under gravity, bounce off the floor,
// link with faint lines when close, and scatter away from the mouse.
const COLORS = ['198,241,53', '11,11,11', '150,150,150', '156,203,29']
// Hologram Mode: particles become cyan hologram dust.
const HOLO_COLORS = ['34,211,238', '165,243,252', '45,212,191', '103,232,249']
const LINK_DIST = 130
const GRAVITY = 0.012

export default function GravityCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0
    let H = 0
    let raf = 0
    const mouse = { x: -9999, y: -9999 }
    let particles = []

    function resize() {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }

    function spawn() {
      const n = Math.min(80, Math.floor((W * H) / 24000))
      particles = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.8 + 0.7,
        ci: Math.floor(Math.random() * COLORS.length),
        a: Math.random() * 0.35 + 0.2,
        drift: Math.random() * Math.PI * 2,
      }))
    }

    function tick() {
      const holo = document.documentElement.classList.contains('hologram')
      ctx.clearRect(0, 0, W, H)
      for (const p of particles) {
        p.drift += 0.004
        p.vx += Math.cos(p.drift) * 0.004
        p.vy += Math.sin(p.drift) * 0.004 + GRAVITY
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d < 120 && d > 0.01) {
          p.vx += (dx / d) * 0.35
          p.vy += (dy / d) * 0.35
        }
        p.vx *= 0.995
        p.vy *= 0.995
        p.x += p.vx
        p.y += p.vy
        if (p.y > H - p.r) {
          p.y = H - p.r
          p.vy *= -0.55
        }
        if (p.y < p.r) {
          p.y = p.r
          p.vy = Math.abs(p.vy) * 0.4
        }
        if (p.x < -10) p.x = W + 10
        if (p.x > W + 10) p.x = -10
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${(holo ? HOLO_COLORS : COLORS)[p.ci]},${holo ? Math.min(1, p.a + 0.25) : p.a})`
        ctx.fill()
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p = particles[i]
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK_DIST * LINK_DIST) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(${holo ? '34,211,238' : '156,203,29'},${(holo ? 0.22 : 0.1) * (1 - d2 / (LINK_DIST * LINK_DIST))})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }

    function onMove(e) {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    function onLeave() {
      mouse.x = -9999
      mouse.y = -9999
    }

    resize()
    spawn()
    window.addEventListener('resize', () => {
      resize()
      spawn()
    })
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseleave', onLeave)
    if (!reduceMotion) raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return <canvas id="gravity" ref={ref} aria-hidden="true" />
}
