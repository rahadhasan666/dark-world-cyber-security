import { useRef } from 'react'
import { CATEGORIES } from '../data/videos.js'
import { ICONS } from './icons.jsx'
import { useLang } from '../i18n.jsx'
import { CATEGORY_EN } from '../data/en.js'

function tilt(e) {
  const card = e.currentTarget
  const r = card.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`
}

function resetTilt(e) {
  e.currentTarget.style.transform = ''
}

export default function Categories() {
  const { L, lang } = useLang()
  const wrapRef = useRef(null)
  return (
    <section className="section" id="learn">
      <div className="section-head reveal">
        <span className="kicker">LEARN</span>
        <h2>{L('এই চ্যানেলে কী কী শিখবে?', 'What Will You Learn Here?')}</h2>
        <p>{L('একটাই লক্ষ্য — বাংলায় সাইবার সিকিউরিটি শেখা, হাতে-কলমে, নিরাপদে।', 'One goal — learn cybersecurity hands-on, safely.')}</p>
      </div>
      <div className="grid" ref={wrapRef}>
        {CATEGORIES.map((cat, i) => {
          const Icon = ICONS[cat.icon]
          return (
            <article
              key={cat.title}
              className={`card reveal reveal-d${i % 3}`}
              onMouseMove={tilt}
              onMouseLeave={resetTilt}
            >
              <div className="icon-chip">
                <Icon />
              </div>
              <h3>{cat.title}</h3>
              <p>{lang === 'en' ? (CATEGORY_EN[cat.title]?.text || cat.text) : cat.text}</p>
              <span className="card-note">{lang === 'en' ? (CATEGORY_EN[cat.title]?.note || cat.note) : cat.note}</span>
            </article>
          )
        })}
      </div>
    </section>
  )
}
