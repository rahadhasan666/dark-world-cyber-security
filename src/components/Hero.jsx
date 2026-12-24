import { useEffect, useRef, useState } from 'react'
import { GithubIcon, YoutubeIcon } from './icons.jsx'
import { CHANNEL, LATEST_VIDEOS, watchUrl } from '../data/videos.js'
import { useLang } from '../i18n.jsx'

const PHRASES = [
  'LEARN  |  EXPLORE  |  SECURE',
  'শেখো  |  ঘুরে দেখো  |  সুরক্ষিত থাকো',
  'KALI LINUX  •  ETHICAL HACKING  •  CYBER AWARENESS',
]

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
  return (
    <header className="hero hero-premium" id="top">
      <div className="hero-bg" aria-hidden="true"><span className="hero-shape hs-1" /><span className="hero-shape hs-2" /><span className="hero-shape hs-3" /><span className="hero-ring" /></div>
      <div className="badge hero-anim ha-1">{L('🇧🇩 BANGLA CYBERSECURITY CHANNEL', '🇧🇩 CYBERSECURITY CHANNEL FROM BANGLADESH')}</div>
      <h1 className="wordmark hero-anim ha-2">
        DARK WORLD<span className="wordmark-dot">.</span>
      </h1>

      <div className="hero-stage">
        <div className="hero-side hero-side-left hero-anim ha-3">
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
          <ul className="hero-list">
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
    </header>
  )
}
