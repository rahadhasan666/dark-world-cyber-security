import { useEffect, useRef, useState } from 'react'

// Hologram Mode launcher (2026-12-24, Rahad's design): the site is
// projected from a glowing pad at the bottom centre. A cone of light
// rises from the pad and the main pages float inside it as panels on
// a rotating 3D ring — drag, scroll or use the arrows to spin it,
// click a panel and it swings to the front, then opens that page
// (hologram theme stays on). Closing the launcher keeps the theme;
// the pad stays at the bottom to reopen it.

const PANELS = [
  { path: '/', icon: '⌂', bn: 'হোম', en: 'Home', bnD: 'DARK WORLD মূল পেজ', enD: 'DARK WORLD main page' },
  { path: '/learn', icon: '🎓', bn: 'Learning', en: 'Learning', bnD: 'Kali টুল গাইড শেখো', enD: 'Kali tool guides' },
  { path: '/tools', icon: '🧰', bn: 'Free Tools', en: 'Free Tools', bnD: 'APK, ISO, ZIP ডাউনলোড', enD: 'APK, ISO, ZIP downloads' },
  { path: '/blog', icon: '✍️', bn: 'ব্লগ', en: 'Blog', bnD: 'বাংলায় সাইবার গাইড', enD: 'Cybersecurity guides' },
  { path: '/utilities', icon: '🛠️', bn: 'ইউটিলিটি', en: 'Utilities', bnD: 'পাসওয়ার্ড, Hash, IP টুল', enD: 'Password, hash, IP tools' },
  { path: '/terminal', icon: '💻', bn: 'টার্মিনাল', en: 'Terminal', bnD: 'Kali টার্মিনাল সিমুলেটর', enD: 'Kali terminal simulator' },
  { path: '/ctf', icon: '🏴', bn: 'CTF খেলো', en: 'Play CTF', bnD: 'ফ্ল্যাগ ধরো, কুইজ খেলো', enD: 'Capture flags, quiz' },
  { path: '/typing', icon: '⌨️', bn: 'টাইপিং টেস্ট', en: 'Typing Test', bnD: 'বাংলা ও English WPM', enD: 'Bangla & English WPM' },
  { path: '/roadmap', icon: '🗺️', bn: 'রোডম্যাপ', en: 'Roadmap', bnD: 'শূন্য থেকে হিরো', enD: 'Zero to hero' },
  { path: '/glossary', icon: '📖', bn: 'গ্লোসারি', en: 'Glossary', bnD: 'শব্দের সহজ মানে', enD: 'Terms explained simply' },
]

const STEP = 360 / PANELS.length

export function HologramPad({ lang, onOpen }) {
  return (
    <button
      type="button"
      className="holo-pad"
      onClick={onOpen}
      aria-label={lang === 'en' ? 'Open hologram projector menu' : 'হলোগ্রাম প্রজেক্টর মেনু খোলো'}
    >
      <span className="holo-pad-cone" aria-hidden="true" />
      <span className="holo-pad-ring r1" aria-hidden="true" />
      <span className="holo-pad-ring r2" aria-hidden="true" />
      <span className="holo-pad-core" aria-hidden="true" />
      <span className="holo-pad-label">◈ {lang === 'en' ? 'PROJECTOR' : 'প্রজেক্টর'}</span>
    </button>
  )
}

export function HologramLauncher({ lang, onClose, onExit, onOpenPage }) {
  const [angle, setAngle] = useState(0)
  const [snapping, setSnapping] = useState(false)
  const [leaving, setLeaving] = useState(null)
  const drag = useRef(null)
  const moved = useRef(0)
  const hover = useRef(false)
  const overlayRef = useRef(null)
  const timers = useRef([])

  const L = (bn, en) => (lang === 'en' ? en : bn)
  const front = ((Math.round(-angle / STEP) % PANELS.length) + PANELS.length) % PANELS.length

  // Slow idle rotation (paused on hover/drag, off for reduced motion).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf = 0
    const tick = () => {
      if (!drag.current && !hover.current && leaving === null) {
        setSnapping(false)
        setAngle((a) => a + 0.045)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [leaving])

  // Scroll wheel spins the ring instead of scrolling the page behind.
  useEffect(() => {
    const el = overlayRef.current
    if (!el) return undefined
    const onWheel = (e) => {
      e.preventDefault()
      setSnapping(false)
      setAngle((a) => a - Math.sign(e.deltaY) * 4.5)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Escape closes the launcher (theme stays on).
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const rotate = (dir) => {
    setSnapping(true)
    setAngle((a) => Math.round(a / STEP) * STEP + dir * STEP)
  }

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, angle }
    moved.current = 0
    setSnapping(false)
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    moved.current = Math.max(moved.current, Math.abs(dx))
    setAngle(drag.current.angle + dx * 0.32)
  }
  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    setSnapping(true)
    setAngle((a) => Math.round(a / STEP) * STEP)
  }

  const openPanel = (panel, i) => {
    if (moved.current > 8 || leaving !== null) return
    // Swing the clicked panel to the front-centre first, then open it.
    setSnapping(true)
    setLeaving(i)
    setAngle((a) => {
      const target = -i * STEP
      const turns = Math.round((a - target) / 360)
      return target + turns * 360
    })
    timers.current.push(window.setTimeout(() => onOpenPage(panel.path), 520))
  }

  return (
    <div
      className="holo-overlay"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={L('হলোগ্রাম প্রজেক্টর মেনু', 'Hologram projector menu')}
      onMouseEnter={() => { hover.current = true }}
      onMouseLeave={() => { hover.current = false }}
    >
      <div className="holo-overlay-head">
        <span className="holo-overlay-title">◈ {L('হলোগ্রাম প্রজেক্টর', 'HOLOGRAM PROJECTOR')}</span>
        <span className="holo-overlay-hint">
          {L('ড্র্যাগ / স্ক্রল করে ঘোরাও, প্যানেলে ক্লিক করলেই পেজ খুলবে', 'Drag or scroll to rotate — click a panel to open the page')}
        </span>
      </div>
      <button type="button" className="holo-overlay-close" onClick={onClose} aria-label={L('বন্ধ করো', 'Close')}>✕</button>
      <button type="button" className="holo-exit" onClick={onExit}>
        {L('হলোগ্রাম মোড বন্ধ করো', 'Exit hologram mode')}
      </button>

      <div
        className="holo-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        <div className="holo-cone" aria-hidden="true" />
        <div
          className={`holo-ring${snapping ? ' snapping' : ''}${leaving !== null ? ' leaving' : ''}`}
          style={{ transform: `translateZ(calc(var(--holo-r) * -1)) rotateY(${angle}deg)` }}
        >
          {PANELS.map((panel, i) => {
            const facing = Math.cos(((angle + i * STEP) * Math.PI) / 180)
            return (
              <button
                key={panel.path}
                type="button"
                className={`holo-panel${i === front ? ' front' : ''}`}
                style={{
                  transform: `rotateY(${i * STEP}deg) translateZ(var(--holo-r))`,
                  opacity: 0.32 + 0.68 * Math.max(0, facing),
                  zIndex: Math.round(50 + facing * 50),
                }}
                onClick={() => openPanel(panel, i)}
                aria-label={L(panel.bn, panel.en)}
              >
                <span className="holo-panel-icon" aria-hidden="true">{panel.icon}</span>
                <span className="holo-panel-title">{L(panel.bn, panel.en)}</span>
                <span className="holo-panel-desc">{L(panel.bnD, panel.enD)}</span>
                <span className="holo-panel-open">{L('খোলো →', 'Open →')}</span>
              </button>
            )
          })}
        </div>
        <div className="holo-floor" aria-hidden="true" />
      </div>

      <button type="button" className="holo-arrow holo-arrow-left" onClick={() => rotate(1)} aria-label={L('বামে ঘোরাও', 'Rotate left')}>◀</button>
      <button type="button" className="holo-arrow holo-arrow-right" onClick={() => rotate(-1)} aria-label={L('ডানে ঘোরাও', 'Rotate right')}>▶</button>

      <div className="holo-projector" aria-hidden="true">
        <span className="holo-projector-beam" />
        <span className="holo-pad-ring r1" />
        <span className="holo-pad-ring r2" />
        <span className="holo-pad-core" />
      </div>
    </div>
  )
}
