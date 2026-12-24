import { useEffect, useRef, useState } from 'react'
import { GithubIcon, YoutubeIcon } from './icons.jsx'
import { CHANNEL, LATEST_VIDEOS, watchUrl } from '../data/videos.js'
import { useLang } from '../i18n.jsx'

const PHRASES = [
  'LEARN  |  EXPLORE  |  SECURE',
  'শেখো  |  ঘুরে দেখো  |  সুরক্ষিত থাকো',
  'KALI LINUX  •  ETHICAL HACKING  •  CYBER AWARENESS',
]

/* Premium colour themes — one is picked at random on every page load,
   so the DARK wordmark + hero glow/ring/badge/buttons change together
   in a matching ("matching matching") colour each visit. */
const HERO_THEMES = [
  { name: 'lime', a: '#e4fb7a', b: '#c6f135', c: '#7fb80a', glow: 'rgba(198,241,53,.55)', glowSoft: 'rgba(198,241,53,.28)', ring: 'rgba(156,203,29,.55)', soft: '#f2f9d8' },
  { name: 'cyan', a: '#a5f3fc', b: '#22d3ee', c: '#0369a1', glow: 'rgba(34,211,238,.5)', glowSoft: 'rgba(34,211,238,.26)', ring: 'rgba(8,145,178,.55)', soft: '#e0f7fd' },
  { name: 'violet', a: '#ddd6fe', b: '#a78bfa', c: '#6d28d9', glow: 'rgba(167,139,250,.55)', glowSoft: 'rgba(167,139,250,.28)', ring: 'rgba(124,58,237,.5)', soft: '#efe9fe' },
  { name: 'orange', a: '#fed7aa', b: '#fb923c', c: '#c2410c', glow: 'rgba(251,146,60,.5)', glowSoft: 'rgba(251,146,60,.26)', ring: 'rgba(234,88,12,.5)', soft: '#fff1e2' },
  { name: 'pink', a: '#fbcfe8', b: '#f472b6', c: '#be185d', glow: 'rgba(244,114,182,.5)', glowSoft: 'rgba(244,114,182,.26)', ring: 'rgba(219,39,119,.5)', soft: '#fde7f1' },
  { name: 'gold', a: '#fde68a', b: '#fbbf24', c: '#b45309', glow: 'rgba(251,191,36,.55)', glowSoft: 'rgba(251,191,36,.28)', ring: 'rgba(217,119,6,.55)', soft: '#fef3d8' },
]

function pickHeroTheme() {
  try {
    const last = Number(window.sessionStorage.getItem('dw-hero-theme'))
    let idx = Math.floor(Math.random() * HERO_THEMES.length)
    if (Number.isInteger(last) && HERO_THEMES.length > 1) {
      while (idx === last) idx = Math.floor(Math.random() * HERO_THEMES.length)
    }
    window.sessionStorage.setItem('dw-hero-theme', String(idx))
    return HERO_THEMES[idx]
  } catch {
    return HERO_THEMES[Math.floor(Math.random() * HERO_THEMES.length)]
  }
}

/* Floating sparkles — fixed layout so they never jump between renders */
const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 47 + 13) % 97}%`,
  top: `${(i * 31 + 7) % 88}%`,
  size: 3 + ((i * 7) % 5),
  delay: `${(i % 9) * 0.7}s`,
  dur: `${5 + (i % 6)}s`,
  spark: i % 4 === 0,
}))

function useTypewriter(lang = 'bn') {
  const [text, setText] = useState('')
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(PHRASES[0])
      return undefined
    }
    let pi = lang === 'en' ? 0 : 0
    let ci = 0
    let deleting = false
    let timer = 0
    function step() {
      const list = lang === 'en' ? [PHRASES[0], PHRASES[2]] : PHRASES
    const full = list[pi % list.length]
      if (!deleting) {
        ci += 1
        setText(full.slice(0, ci))
        if (ci === full.length) {
          deleting = true
          timer = window.setTimeout(step, 2200)
          return
        }
        timer = window.setTimeout(step, 55)
      } else {
        ci -= 1
        setText(full.slice(0, ci))
        if (ci === 0) {
          deleting = false
          pi = (pi + 1) % list.length
          timer = window.setTimeout(step, 350)
          return
        }
        timer = window.setTimeout(step, 22)
      }
    }
    timer = window.setTimeout(step, 400)
    return () => window.clearTimeout(timer)
  }, [lang])
  return text
}

function Counter({ target, suffix = '' }) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return undefined
    }
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const dur = 1400
        const tick = (ts) => {
          const prog = Math.min((ts - start) / dur, 1)
          const eased = 1 - Math.pow(1 - prog, 3)
          setValue(Math.round(target * eased))
          if (prog < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [target])
  return (
    <span ref={ref}>
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

export default function Hero({ onNavigate }) {
  const { L, lang, lp } = useLang()
  const typed = useTypewriter(lang)
  const latest = LATEST_VIDEOS[0]
  const [theme] = useState(pickHeroTheme)
  const headerRef = useRef(null)
  const rafRef = useRef(0)

  /* Subtle layered parallax (desktop mouse only) */
  const onMouseMove = (e) => {
    const el = headerRef.current
    if (!el || rafRef.current) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { clientX, clientY } = e
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      const r = el.getBoundingClientRect()
      const px = ((clientX - r.left) / r.width - 0.5) * 2
      const py = ((clientY - r.top) / r.height - 0.5) * 2
      el.style.setProperty('--px', px.toFixed(3))
      el.style.setProperty('--py', py.toFixed(3))
    })
  }
  const onMouseLeave = () => {
    const el = headerRef.current
    if (!el) return
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
  }
  const scrollDown = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollBy({ top: window.innerHeight * 0.85, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <header
      className="hero hero-premium"
      id="top"
      ref={headerRef}
      data-hero-theme={theme.name}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        '--hero-a': theme.a,
        '--hero-b': theme.b,
        '--hero-c': theme.c,
        '--hero-glow': theme.glow,
        '--hero-glow-soft': theme.glowSoft,
        '--hero-ring': theme.ring,
        '--hero-soft': theme.soft,
      }}
    >
      <div className="hero-bg" aria-hidden="true"><span className="hero-shape hs-1" /><span className="hero-shape hs-2" /><span className="hero-shape hs-3" /><span className="hero-ring" /></div>
      <div className="hero-orbs" aria-hidden="true"><span className="hero-orb orb-1" /><span className="hero-orb orb-2" /><span className="hero-orb orb-3" /></div>
      <div className="hero-particles" aria-hidden="true">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className={p.spark ? 'hero-particle spark' : 'hero-particle'}
            style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.dur }}
          />
        ))}
      </div>
      <div className="badge hero-anim ha-1">{L('🇧🇩 BANGLA CYBERSECURITY CHANNEL', '🇧🇩 CYBERSECURITY CHANNEL FROM BANGLADESH')}</div>
      <h1 className="wordmark hero-anim ha-2" aria-label="DARK WORLD.">
        <span className="wm-dark" aria-hidden="true">
          {'DARK'.split('').map((ch, i) => (
            <span key={i} className="wm-letter" style={{ animationDelay: `${0.18 + i * 0.09}s, ${i * 0.35}s` }}>{ch}</span>
          ))}
        </span>
        <span className="wm-space" aria-hidden="true"> </span>
        <span className="wm-world" aria-hidden="true">
          {'WORLD'.split('').map((ch, i) => (
            <span key={i} className="wm-letter wm-letter-ink" style={{ animationDelay: `${0.55 + i * 0.09}s` }}>{ch}</span>
          ))}
        </span>
        <span className="wordmark-dot" aria-hidden="true">.</span>
      </h1>

      <div className="hero-stage">
        <div className="hero-side hero-side-left hero-anim ha-3">
          <div className="hero-glass">
            <div className="hero-users">
              <span className="avatar-stack" aria-hidden="true">
                <span>R</span>
                <span>DW</span>
                <span>K</span>
              </span>
              <b>{CHANNEL.subscribers}+</b>
              <small>Subscribers on YouTube</small>
            </div>
            <p className="hero-intro">
              {L('The cybersecurity channel that keeps your learning in flow — Kali Linux, ethical hacking and cyber awareness, in Bangla.', 'The cybersecurity channel that keeps your learning in flow — Kali Linux, ethical hacking and cyber awareness, explained simply.')}
            </p>
            <div className="hero-chips-row" aria-hidden="true">
              <span className="hero-chip"><i />Kali Linux</span>
              <span className="hero-chip"><i />Ethical Hacking</span>
              <span className="hero-chip"><i />{L('বাংলা টিউটোরিয়াল', 'Bangla Tutorials')}</span>
            </div>
          </div>
        </div>

        <div className="hero-photo-wrap hero-anim ha-4">
          <div className="hero-photo-glow" aria-hidden="true" />
          <img
            className="hero-photo"
            src="/logo.jpg"
            alt="DARK WORLD channel logo"
            loading="eager" width="800" height="800" fetchPriority="high"
          />
        </div>

        <div className="hero-side hero-side-right hero-anim ha-5">
          <ul className="hero-list hero-glass hero-glass-list">
            <li>
              Kali Linux <span>/01</span>
            </li>
            <li>
              Free Tools <span>/02</span>
            </li>
            <li>
              {L('Bangla Tutorials', 'Step-by-Step Tutorials')} <span>/03</span>
            </li>
          </ul>
          <a
            className="how-btn"
            href={watchUrl(latest.id)}
            target="_blank"
            rel="noopener noreferrer"
          >
            ▶ How it works?
          </a>
        </div>
      </div>

      <div className="tagline hero-anim ha-6" aria-live="polite">
        <span>{typed}</span>
        <span className="caret" />
      </div>
      <p className="hero-sub hero-anim ha-7">
        {L('বাংলায় সাইবার সিকিউরিটি শেখো — Kali Linux, Ethical Hacking, Cyber Awareness — একদম শুরু থেকে, সহজ ভাষায়, নিজের ল্যাবে নিরাপদে প্র্যাকটিস করে।', 'Learn cybersecurity — Kali Linux, Ethical Hacking, Cyber Awareness — from zero, in simple language, practising safely in your own lab.')}
      </p>
      <div className="btn-row hero-anim ha-8">
        <a
          className="btn btn-primary"
          href={CHANNEL.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <YoutubeIcon /> {L('YouTube-এ Subscribe করো', 'Subscribe on YouTube')}
        </a>
        <a
          className="btn btn-terminal"
          href={lp('/terminal')}
          onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('/terminal') } }}
        >
          💻 {L('Terminal Simulator — ব্রাউজারেই Kali টার্মিনাল চালাও', 'Terminal Simulator — run a Kali terminal in your browser')}
        </a>
        <a
          className="btn btn-ghost"
          href={CHANNEL.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GithubIcon /> {L('GitHub প্রোফাইল', 'GitHub Profile')}
        </a>
      </div>

      <div className="stats">
        <div className="stat reveal">
          <b>
            <Counter target={CHANNEL.subscribers} suffix="+" />
          </b>
          <span>Subscribers</span>
        </div>
        <div className="stat reveal reveal-d1">
          <b>
            <Counter target={CHANNEL.totalVideos} />
          </b>
          <span>{L('ভিডিও', 'Videos')}</span>
        </div>
        <div className="stat reveal reveal-d2">
          <b>
            <Counter target={CHANNEL.totalViews} suffix="+" />
          </b>
          <span>{L('মোট Views', 'Total Views')}</span>
        </div>
        <div className="stat reveal reveal-d3">
          <b>2025</b>
          <span>{L('থেকে শুরু', 'Since')}</span>
        </div>
      </div>

      <button type="button" className="hero-scroll" onClick={scrollDown} aria-label={L('নিচে স্ক্রল করো', 'Scroll down')}>
        <span className="hero-scroll-mouse" aria-hidden="true"><span className="hero-scroll-wheel" /></span>
        <span>{L('নিচে স্ক্রল করো', 'Scroll down')}</span>
      </button>
    </header>
  )
}
