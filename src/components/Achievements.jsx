import { ACHIEVEMENTS } from '../data/achievements.js'
import { useLang } from '../i18n.jsx'
import { ACHIEVEMENT_EN } from '../data/en.js'

function AchievementCard({ a, delay = 0 }) {
  const { lang } = useLang()
  return (
    <article className={`achieve-card reveal reveal-d${delay}`}>
      <div className="achieve-img">
        <img src={a.image} alt={a.title} loading="lazy" width="640" height="400" />
      </div>
      <div className="achieve-body">
        <span className="achieve-date">{a.date}</span>
        <h3>{a.title}</h3>
        <p>{lang === 'en' ? (ACHIEVEMENT_EN[a.id] || a.caption) : a.caption}</p>
        <span className="achieve-source">{a.source}</span>
      </div>
    </article>
  )
}

export default function Achievements() {
  const { L } = useLang()
  return (
    <section className="section" id="achievements">
      <div className="section-head reveal">
        <span className="kicker">MILESTONES • ACHIEVEMENTS</span>
        <h2>
          {L('আমাদের অর্জন', 'Our Achievements')}<span className="wordmark-dot">.</span>
        </h2>
        <p>{L('চ্যানেলের মাইলস্টোন আর শেখার যাত্রার সার্টিফিকেট — যা যা অর্জন করেছি।', 'Channel milestones and certificates from the learning journey.')}</p>
      </div>
      <div className="achieve-grid">
        {ACHIEVEMENTS.map((a, i) => (
          <AchievementCard key={a.id} a={a} delay={i % 2} />
        ))}
      </div>
    </section>
  )
}
