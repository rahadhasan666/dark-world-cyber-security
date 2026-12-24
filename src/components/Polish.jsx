import { useEffect, useMemo, useRef, useState } from 'react'
import { VIDEOS } from '../data/videos.js'
import { TOOLS as LEARN_TOOLS } from '../data/learning.js'
import { TOOL_PAGES } from '../data/toolPages.js'
import { ARTICLES } from '../data/blog.js'
import { BLOG_EN } from '../data/en.js'
import { GLOSSARY } from '../data/glossary.js'
import { useLang } from '../i18n.jsx'
import { CloseIcon, SearchIcon } from './icons.jsx'
import { THEME } from '../theme.js'

// Site polish (2026-12-24): scroll progress, back-to-top, global search,
// desktop card tilt. No Matrix rain (Rahad excluded it).

export function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0
        if (ref.current) ref.current.style.width = `${pct}%`
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])
  return <div className="scroll-progress" aria-hidden="true"><span ref={ref} /></div>
}

export function BackToTop() {
  const { L } = useLang()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button
      type="button"
      className={`back-to-top${show ? ' show' : ''}`}
      aria-label={L('উপরে যাও', 'Back to top')}
      title={L('উপরে যাও', 'Back to top')}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      ↑
    </button>
  )
}

// Desktop-only 3D tilt for cards; resets on leave. Pointer:fine only,
// reduced-motion respected. Delegated so route changes need no rebind.
export function useCardTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const SEL = '.video-card, .tool-card, .blog-card, .card'
    let current = null
    const reset = () => {
      if (current) { current.style.transform = ''; current.classList.remove('tilting'); current = null }
    }
    const onMove = (e) => {
      const card = e.target.closest?.(SEL)
      if (!card) { reset(); return }
      if (current && current !== card) reset()
      current = card
      // CTF/quiz panels: no corner tilt (Rahad, 2026-12-24) — zoom forward only.
      if (card.matches('.ctf-card, .quiz-card')) {
        card.classList.add('tilting')
        card.style.transform = 'scale(1.025) translateY(-3px)'
        return
      }
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      card.classList.add('tilting')
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-5px)`
    }
    document.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', reset)
    return () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseleave', reset); reset() }
  }, [])
}

const PAGES = [
  { path: '/', bn: 'হোম', en: 'Home', keys: 'home homepage হোম' },
  { path: '/learn', bn: 'Learning — টুল গাইড', en: 'Learning — Tool Guides', keys: 'learning kali commands শেখা' },
  { path: '/tools', bn: 'Free Tools — ডাউনলোড', en: 'Free Tools — Downloads', keys: 'free tools apk iso zip download' },
  { path: '/blog', bn: 'ব্লগ', en: 'Blog', keys: 'blog articles guide ব্লগ' },
  { path: '/utilities', bn: 'ইউটিলিটি টুলস', en: 'Utility Tools', keys: 'utilities password hash base64 ip dns' },
  { path: '/terminal', bn: 'টার্মিনাল সিমুলেটর', en: 'Terminal Simulator', keys: 'terminal simulator kali practice টার্মিনাল' },
  { path: '/roadmap', bn: 'রোডম্যাপ', en: 'Roadmap', keys: 'roadmap path রোডম্যাপ' },
  { path: '/ctf', bn: 'CTF খেলো', en: 'Play CTF', keys: 'ctf quiz flag challenge কুইজ' },
  { path: '/typing', bn: 'টাইপিং স্পিড টেস্ট', en: 'Typing Speed Test', keys: 'typing speed wpm test টাইপিং' },
  { path: '/glossary', bn: 'গ্লোসারি', en: 'Glossary', keys: 'glossary terms meaning গ্লোসারি' },
]

export function GlobalSearch({ onNavigate }) {
  const { L, lang } = useLang()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    const onOpen = (e) => { setOpen(true); setQ(e?.detail?.q || ''); setActive(0) }
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); onOpen() }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('dw-search-open', onOpen)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('dw-search-open', onOpen); window.removeEventListener('keydown', onKey) }
  }, [])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      window.setTimeout(() => inputRef.current?.focus(), 40)
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const index = useMemo(() => {
    const items = []
    for (const p of PAGES) items.push({ type: L('পেজ', 'Page'), title: lang === 'en' ? p.en : p.bn, sub: p.path, path: p.path, hay: `${p.bn} ${p.en} ${p.keys}`.toLowerCase() })
    for (const t of LEARN_TOOLS) {
      const slug = TOOL_PAGES[t.name]?.slug
      items.push({ type: L('টুল গাইড', 'Tool Guide'), title: t.name, sub: t.tag || 'Learning', path: slug ? `/learn/${slug}` : '/learn', hay: `${t.name} ${t.tag || ''} ${t.desc || ''}`.toLowerCase() })
    }
    for (const a of ARTICLES) {
      const title = lang === 'en' && BLOG_EN[a.slug] ? BLOG_EN[a.slug].title : a.title
      items.push({ type: L('ব্লগ', 'Blog'), title, sub: a.tag || 'Blog', path: `/blog/${a.slug}`, hay: `${a.title} ${BLOG_EN[a.slug]?.title || ''} ${a.tag || ''} ${a.excerpt || ''}`.toLowerCase() })
    }
    for (const v of VIDEOS) items.push({ type: L('ভিডিও', 'Video'), title: v.title, sub: v.duration, path: `/video/${v.id}`, hay: v.title.toLowerCase() })
    for (const g of GLOSSARY) items.push({ type: L('গ্লোসারি', 'Glossary'), title: g.term, sub: L('শব্দের মানে', 'Term meaning'), path: `/glossary/${g.slug}`, hay: `${g.term} ${g.bn} ${g.en}`.toLowerCase() })
    return items
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const query = q.trim().toLowerCase()
  const results = useMemo(() => {
    if (!query) return index.slice(0, 8)
    const words = query.split(/\s+/)
    return index
      .map((it) => {
        let score = 0
        for (const w of words) {
          if (it.title.toLowerCase().startsWith(w)) score += 4
          else if (it.title.toLowerCase().includes(w)) score += 3
          else if (it.hay.includes(w)) score += 1
          else return null
        }
        return { it, score }
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((r) => r.it)
  }, [index, query])

  useEffect(() => { setActive(0) }, [q])

  if (!open) return null

  const go = (item) => {
    if (!item) return
    setOpen(false)
    onNavigate(item.path)
  }

  return (
    <div className="gsearch-backdrop" role="dialog" aria-modal="true" aria-label={L('সার্চ', 'Search')} onClick={() => setOpen(false)}>
      <div className="gsearch-box" onClick={(e) => e.stopPropagation()}>
        <div className="gsearch-head">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); go(results[active] || results[0]) }
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
            }}
            placeholder={L('খুঁজো… ভিডিও, টুল, ব্লগ, শব্দ', 'Search… videos, tools, blog, terms')}
            aria-label={L('পুরো সাইটে খুঁজো', 'Search the whole site')}
          />
          <button type="button" className="gsearch-close" aria-label={L('বন্ধ করো', 'Close')} onClick={() => setOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <div className="gsearch-results">
          {results.length === 0 ? (
            <p className="gsearch-empty">{L('কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখো।', 'Nothing found — try another word.')}</p>
          ) : results.map((it, i) => (
            <button
              key={`${it.path}-${it.title}`}
              type="button"
              className={`gsearch-item${i === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(it)}
            >
              <span className="gsearch-type">{it.type}</span>
              <span className="gsearch-title">{it.title}</span>
              <span className="gsearch-sub">{it.sub}</span>
            </button>
          ))}
        </div>
        <p className="gsearch-hint">{L('↑↓ বেছে নাও • Enter খোলো • Esc বন্ধ', '↑↓ choose • Enter open • Esc close')}</p>
      </div>
    </div>
  )
}

// Background music (2026-12-24): low-volume loop, starts on first user
// interaction (browser autoplay rule), floating toggle bottom-left.
const MUSIC_URL = 'https://github.com/rahadhasan666/dark-world-cyber-security/releases/download/v/BAILA.LENTO.Slowed.mp3'
const MUSIC_VOL = 0.15

// Music-reactive particles (2026-12-24): while the background music
// plays, soft theme-coloured particles drift across the whole site and
// pulse with the beat. NOTE: the GitHub release audio sends no CORS
// headers, so routing it through a WebAudio AnalyserNode would silence
// playback (tainted media). Instead the beat is simulated from
// audio.currentTime (~76 BPM, slowed track), so pulses stay in sync
// with playback position, pause/resume included.
function MusicParticles({ playing, audioRef }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ alpha: 0, raf: 0, parts: [] })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const st = stateRef.current
    const COLORS = [THEME.b, THEME.a, THEME.c, '#ffffff']
    const HOLO_COLORS = ['#22d3ee', '#a5f3fc', '#2dd4bf', '#e0fbff']
    let W = 0; let H = 0

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      W = window.innerWidth; H = window.innerHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.max(28, Math.min(90, Math.round((W * H) / 22000)))
      while (st.parts.length < target) {
        st.parts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 1 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 0.22, vy: -(0.08 + Math.random() * 0.3),
          ph: Math.random() * Math.PI * 2, sw: 0.4 + Math.random() * 0.9,
          ci: Math.floor(Math.random() * COLORS.length),
          tw: 0.5 + Math.random(),
        })
      }
      st.parts.length = target
    }
    resize()
    window.addEventListener('resize', resize)

    const BPM = 76
    const frame = (now) => {
      const target = playing ? 1 : 0
      st.alpha += (target - st.alpha) * 0.035
      if (!playing && st.alpha < 0.01) { st.alpha = 0; ctx.clearRect(0, 0, W, H); st.raf = 0; return }
      const t = audioRef.current ? audioRef.current.currentTime : now / 1000
      const beat = (t * BPM) / 60
      const kick = Math.pow(1 - (beat % 1), 2.2)
      const half = Math.pow(1 - ((beat * 2) % 1), 3) * 0.45
      const pulse = Math.min(1, kick + half)
      ctx.clearRect(0, 0, W, H)
      for (const p of st.parts) {
        p.x += p.vx + Math.sin(now / 1600 * p.sw + p.ph) * 0.18
        p.y += p.vy * (1 + pulse * 0.9)
        if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W }
        if (p.x < -8) p.x = W + 8
        if (p.x > W + 8) p.x = -8
        const tw = 0.55 + 0.45 * Math.sin(now / 900 * p.tw + p.ph)
        const a = st.alpha * tw * (0.16 + pulse * 0.5)
        const r = p.r * (1 + pulse * 0.85)
        ctx.globalAlpha = a
        const col = (document.documentElement.classList.contains('hologram') ? HOLO_COLORS : COLORS)[p.ci]
        ctx.fillStyle = col
        ctx.shadowColor = col
        ctx.shadowBlur = 6 + pulse * 14
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0
      st.raf = requestAnimationFrame(frame)
    }
    if (!document.hidden) st.raf = requestAnimationFrame(frame)
    const onVis = () => {
      if (document.hidden) { cancelAnimationFrame(st.raf); st.raf = 0 }
      else if (!st.raf && (playing || st.alpha > 0)) st.raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(st.raf); st.raf = 0
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [playing, audioRef])

  return <canvas ref={canvasRef} className="music-particles" aria-hidden="true" />
}

export function MusicPlayer() {
  const { L } = useLang()
  const audioRef = useRef(null)
  const fadeRef = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [off, setOff] = useState(() => {
    try { return localStorage.getItem('dw-music') === 'off' } catch { return false }
  })

  const fadeTo = (target, done) => {
    const audio = audioRef.current
    if (!audio) return
    clearInterval(fadeRef.current)
    const step = target > audio.volume ? 0.01 : -0.03
    fadeRef.current = setInterval(() => {
      const next = audio.volume + step
      if ((step > 0 && next >= target) || (step < 0 && next <= target)) {
        audio.volume = target
        clearInterval(fadeRef.current)
        if (done) done()
      } else {
        audio.volume = Math.max(0, Math.min(1, next))
      }
    }, 120)
  }

  const start = () => {
    const audio = audioRef.current
    if (!audio || !audio.paused) return
    audio.volume = 0
    audio.play().then(() => { setPlaying(true); fadeTo(MUSIC_VOL) }).catch(() => {})
  }

  const stop = () => {
    const audio = audioRef.current
    if (!audio) return
    fadeTo(0, () => { audio.pause(); setPlaying(false) })
  }

  // Autoplay with sound is blocked until the visitor interacts —
  // start smoothly on the first click/tap/keypress anywhere.
  useEffect(() => {
    if (off) return undefined
    const onFirst = (e) => {
      if (e.target?.closest?.('.music-toggle')) return
      start()
      cleanup()
    }
    const cleanup = () => {
      window.removeEventListener('pointerdown', onFirst)
      window.removeEventListener('keydown', onFirst)
    }
    window.addEventListener('pointerdown', onFirst)
    window.addEventListener('keydown', onFirst)
    return cleanup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [off])

  const toggle = () => {
    if (playing) {
      stop()
      setOff(true)
      try { localStorage.setItem('dw-music', 'off') } catch { /* ignore */ }
    } else {
      setOff(false)
      try { localStorage.setItem('dw-music', 'on') } catch { /* ignore */ }
      start()
    }
  }

  return (
    <>
      <MusicParticles playing={playing} audioRef={audioRef} />
      <audio ref={audioRef} src={MUSIC_URL} loop preload="none" aria-hidden="true" />
      <button
        type="button"
        className={`music-toggle${playing ? ' playing' : ''}`}
        onClick={toggle}
        aria-label={playing ? L('মিউজিক অফ করো', 'Music Off') : L('মিউজিক চালু করো', 'Music On')}
        title={playing ? L('মিউজিক অফ করো', 'Music Off') : L('মিউজিক চালু করো', 'Music On')}
      >
        <span className="music-eq" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="music-note" aria-hidden="true">♪</span>
        <span className="music-label">{playing ? L('মিউজিক অফ করো', 'Music Off') : L('মিউজিক চালু করো', 'Music On')}</span>
      </button>
    </>
  )
}
