import { useEffect, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { THEME } from '../theme.js'

// FX pack (2026-12-24): magnetic buttons, scroll parallax, card spotlight,
// confetti, WebAudio sound effects, PWA install prompt.
// Live visitor counter: skipped honestly — no truly keyless reliable
// presence API exists (CounterAPI v1 deprecated, v2 needs a workspace;
// public MQTT brokers did not respond in testing). No fake numbers.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

/* ---------------- Sound effects (WebAudio, no files) ---------------- */
let actx = null
export function sfxEnabled() {
  try { return localStorage.getItem('dw-sfx') !== 'off' } catch { return true }
}
function tone(freq, t0, dur, gain = 0.02, type = 'sine') {
  const o = actx.createOscillator()
  const g = actx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(actx.destination)
  o.start(t0); o.stop(t0 + dur + 0.05)
}
// kind: 'click' | 'success' | 'error' | 'key'
export function playSfx(kind = 'click') {
  if (!sfxEnabled()) return
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)()
    if (actx.state === 'suspended') actx.resume()
    const t = actx.currentTime
    if (kind === 'success') { [660, 880, 1320].forEach((f, i) => tone(f, t + i * 0.09, 0.22, 0.025, 'triangle')) }
    else if (kind === 'error') { tone(220, t, 0.18, 0.02, 'square'); tone(185, t + 0.1, 0.2, 0.018, 'square') }
    else if (kind === 'key') { tone(1200 + Math.random() * 600, t, 0.05, 0.008, 'triangle') }
    else { tone(880, t, 0.07, 0.014, 'triangle') }
  } catch { /* audio unavailable */ }
}

export function SoundToggle() {
  const { L } = useLang()
  const [on, setOn] = useState(sfxEnabled)
  const toggle = () => {
    const next = !on
    setOn(next)
    try { localStorage.setItem('dw-sfx', next ? 'on' : 'off') } catch { /* ignore */ }
    if (next) playSfx('success')
  }
  return (
    <button type="button" className="sfx-toggle" onClick={toggle}
      aria-label={on ? L('সাউন্ড অফ করো', 'Sound Off') : L('সাউন্ড চালু করো', 'Sound On')}
      title={on ? L('সাউন্ড অফ করো', 'Sound Off') : L('সাউন্ড চালু করো', 'Sound On')}>
      {on ? '🔊' : '🔇'}
    </button>
  )
}

/* ---------------- Confetti (canvas, theme colours) ---------------- */
export function confettiBurst(big = false) {
  if (reduced()) return
  const colors = [THEME.a, THEME.b, THEME.c, '#111111', '#ffffff']
  const c = document.createElement('canvas')
  c.className = 'confetti-canvas'
  c.width = window.innerWidth; c.height = window.innerHeight
  document.body.appendChild(c)
  const x = c.getContext('2d')
  const N = big ? 220 : 90
  const parts = Array.from({ length: N }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * window.innerWidth * (big ? 0.9 : 0.4),
    y: big ? -20 - Math.random() * 200 : window.innerHeight * 0.35,
    vx: (Math.random() - 0.5) * (big ? 4 : 9),
    vy: big ? 2 + Math.random() * 3 : -(5 + Math.random() * 7),
    w: 6 + Math.random() * 7, h: 8 + Math.random() * 8,
    rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
    circle: Math.random() < 0.3,
  }))
  const t0 = performance.now()
  const DUR = big ? 3200 : 2000
  const frame = (now) => {
    const dt = Math.min(32, now - (frame.last || now)) / 16.7
    frame.last = now
    x.clearRect(0, 0, c.width, c.height)
    for (const p of parts) {
      p.vy += (big ? 0.05 : 0.22) * dt
      p.vx *= 0.99
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt
      x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.color
      if (p.circle) { x.beginPath(); x.arc(0, 0, p.w / 2, 0, 7); x.fill() }
      else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      x.restore()
    }
    if (now - t0 < DUR) requestAnimationFrame(frame)
    else c.remove()
  }
  requestAnimationFrame(frame)
}

/* ---------------- Magnetic buttons + card spotlight ---------------- */
export function useMagneticSpotlight() {
  useEffect(() => {
    if (!finePointer() || reduced()) return undefined
    const BTN = '.btn, .chip, .ctf-float, .music-toggle, .nav-cta, .quiz-opt'
    const CARD = '.video-card, .tool-card, .blog-card, .card'
    let btn = null; let card = null; let raf = 0; let last = null
    const resetBtn = () => { if (btn) { btn.style.transform = ''; btn = null } }
    const resetCard = () => { if (card) { card.classList.remove('spot-on'); card = null } }
    const apply = () => {
      raf = 0
      if (!last) return
      const b = last.target.closest?.(BTN)
      if (b !== btn) { resetBtn(); btn = b || null }
      if (btn) {
        const r = btn.getBoundingClientRect()
        const dx = (last.clientX - (r.left + r.width / 2)) * 0.22
        const dy = (last.clientY - (r.top + r.height / 2)) * 0.3
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
      }
      const cd = last.target.closest?.(CARD)
      if (cd !== card) { resetCard(); card = cd || null; card?.classList.add('spot-on') }
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${last.clientX - r.left}px`)
        card.style.setProperty('--my', `${last.clientY - r.top}px`)
      }
    }
    const onMove = (e) => { last = e; if (!raf) raf = requestAnimationFrame(apply) }
    const onLeave = () => { resetBtn(); resetCard() }
    document.addEventListener('mousemove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      onLeave()
    }
  }, [])
}

/* ---------------- Scroll-linked parallax (images + orbs) ---------------- */
export function useScrollParallax(route) {
  useEffect(() => {
    if (reduced()) return undefined
    let raf = 0
    const apply = () => {
      raf = 0
      const vh = window.innerHeight
      document.querySelectorAll('main .thumb img, main .tool-img, main .blog-card img, main .video-card-img').forEach((img) => {
        const r = img.getBoundingClientRect()
        if (r.bottom < -80 || r.top > vh + 80) return
        const prog = (r.top + r.height / 2 - vh / 2) / vh // -0.5..0.5 ish
        img.style.transform = `translateY(${(-prog * 26).toFixed(1)}px) scale(1.14)`
      })
      document.querySelectorAll('.orb').forEach((orb, i) => {
        orb.style.translate = `0 ${(window.scrollY * (i ? -0.06 : 0.08)).toFixed(1)}px`
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply) }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [route])
}

/* ---------------- Global click sound ---------------- */
export function useClickSound() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.target.closest?.('.sfx-toggle')) return
      if (e.target.closest?.('button, a.btn, .chip, summary, .quiz-opt, .ctf-float')) playSfx('click')
    }
    document.addEventListener('click', onClick, { passive: true })
    return () => document.removeEventListener('click', onClick)
  }, [])
}

/* ---------------- PWA install prompt ---------------- */
export function InstallPrompt() {
  const { L } = useLang()
  const [deferred, setDeferred] = useState(null)
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem('dw-install-dismissed') === '1' } catch { return false }
  })
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setDeferred(e) }
    const onInstalled = () => setDeferred(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])
  if (!deferred || hidden) return null
  if (window.matchMedia('(display-mode: standalone)').matches) return null
  const install = async () => {
    deferred.prompt()
    const choice = await deferred.userChoice.catch(() => null)
    if (choice?.outcome !== 'accepted') {
      try { localStorage.setItem('dw-install-dismissed', '1') } catch { /* ignore */ }
      setHidden(true)
    }
    setDeferred(null)
  }
  return (
    <button type="button" className="install-btn" onClick={install}>
      📲 {L('অ্যাপ ইনস্টল করো', 'Install App')}
    </button>
  )
}
