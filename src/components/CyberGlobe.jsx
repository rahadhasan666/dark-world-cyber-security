import { useEffect, useRef } from 'react'
import { THEME } from '../theme.js'

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/* Cyber Globe (2026-12-24): rotating 3D wireframe globe on canvas,
   theme-coloured, with orbiting rings + glowing nodes, sitting
   behind the hero logo. Mouse-parallax tilts it; pauses off-screen;
   static frame for reduced-motion; light on mobile. */
export default function CyberGlobe() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const [r, g, b] = hexRgb(THEME.c)
    const [r2, g2, b2] = hexRgb(THEME.b)

    // Sphere points (fibonacci) + lat/long wireframe lines.
    const N = window.innerWidth < 640 ? 260 : 460
    const pts = []
    const ga = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < N; i += 1) {
      const y = 1 - (i / (N - 1)) * 2
      const rad = Math.sqrt(Math.max(0, 1 - y * y))
      const th = ga * i
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad])
    }
    const nodes = pts.filter((_, i) => i % 37 === 0)

    let W = 0
    let H = 0
    let dpr = 1
    const resize = () => {
      const box = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = box.width
      H = box.height
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    let mx = 0
    let my = 0
    let tx = 0
    let ty = 0
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    if (fine && !reduce) window.addEventListener('mousemove', onMove, { passive: true })

    let visible = true
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting }, { threshold: 0.02 })
    io.observe(canvas)

    const project = (p, rotY, tiltX, R, cx, cy) => {
      const [x, y, z] = p
      const cyv = Math.cos(rotY); const syv = Math.sin(rotY)
      const x1 = x * cyv + z * syv
      const z1 = -x * syv + z * cyv
      const cxv = Math.cos(tiltX); const sxv = Math.sin(tiltX)
      const y2 = y * cxv - z1 * sxv
      const z2 = y * sxv + z1 * cxv
      const s = 1 / (1 + (1 - z2) * 0.16)
      return [cx + x1 * R * s, cy + y2 * R * s, z2]
    }

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2
      const cy = H / 2
      const R = Math.min(W, H) * 0.36
      mx += (tx - mx) * 0.045
      my += (ty - my) * 0.045
      const rotY = t * 0.00016 + mx * 0.55
      const tiltX = 0.42 + my * 0.28

      // soft core glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5)
      glow.addColorStop(0, `rgba(${r2},${g2},${b2},.20)`)
      glow.addColorStop(1, `rgba(${r2},${g2},${b2},0)`)
      ctx.fillStyle = glow
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2); ctx.fill()

      // wireframe: latitudes + longitudes
      ctx.lineWidth = 1
      for (let lat = -60; lat <= 60; lat += 20) {
        const phi = (lat * Math.PI) / 180
        ctx.beginPath()
        for (let a = 0; a <= 64; a += 1) {
          const th = (a / 64) * Math.PI * 2
          const p = [Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th)]
          const [sx, sy, z] = project(p, rotY, tiltX, R, cx, cy)
          if (a === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy)
          void z
        }
        ctx.strokeStyle = `rgba(${r},${g},${b},.20)`
        ctx.stroke()
      }
      for (let lon = 0; lon < 12; lon += 1) {
        const th0 = (lon / 12) * Math.PI * 2
        ctx.beginPath()
        for (let a = 0; a <= 64; a += 1) {
          const phi = (a / 64) * Math.PI * 2
          const p = [Math.cos(phi) * Math.cos(th0), Math.sin(phi), Math.cos(phi) * Math.sin(th0)]
          const [sx, sy] = project(p, rotY, tiltX, R, cx, cy)
          if (a === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy)
        }
        ctx.strokeStyle = `rgba(${r},${g},${b},.16)`
        ctx.stroke()
      }

      // dots (front brighter)
      for (const p of pts) {
        const [sx, sy, z] = project(p, rotY, tiltX, R, cx, cy)
        const front = (z + 1) / 2
        ctx.fillStyle = `rgba(${r},${g},${b},${0.10 + front * 0.5})`
        ctx.beginPath()
        ctx.arc(sx, sy, 0.7 + front * 1.15, 0, Math.PI * 2)
        ctx.fill()
      }

      // glowing nodes + pulses
      nodes.forEach((p, i) => {
        const [sx, sy, z] = project(p, rotY, tiltX, R, cx, cy)
        if (z < 0.05) return
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.003 + i * 1.7)
        ctx.fillStyle = `rgba(${r2},${g2},${b2},${0.35 + pulse * 0.4})`
        ctx.beginPath(); ctx.arc(sx, sy, 5 + pulse * 5, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath(); ctx.arc(sx, sy, 1.9, 0, Math.PI * 2); ctx.fill()
      })

      // orbiting rings (tilted ellipses) with a travelling satellite dot
      const rings = [
        { rx: R * 1.34, ry: R * 0.42, tilt: -0.32, speed: 0.00045, alpha: 0.55 },
        { rx: R * 1.5, ry: R * 0.5, tilt: 0.24, speed: -0.0003, alpha: 0.34 },
      ]
      for (const ring of rings) {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(ring.tilt + mx * 0.05)
        ctx.beginPath()
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${r},${g},${b},${ring.alpha})`
        ctx.lineWidth = 1.4
        ctx.stroke()
        const a = t * ring.speed
        const sx = Math.cos(a) * ring.rx
        const sy = Math.sin(a) * ring.ry
        ctx.fillStyle = `rgba(${r2},${g2},${b2},.35)`
        ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
    }

    let raf = 0
    if (reduce) {
      draw(1200)
    } else {
      const loop = (t) => {
        if (visible) draw(t)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="cyber-globe" aria-hidden="true" />
}
