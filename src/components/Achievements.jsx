import { ACHIEVEMENTS } from '../data/achievements.js'

function AchievementCard({ a, delay = 0 }) {
  return (
    <article className={`achieve-card reveal reveal-d${delay}`}>
      <div className="achieve-img">
        <img src={a.image} alt={a.title} loading="lazy" />
      </div>
      <div className="achieve-body">
        <span className="achieve-date">{a.date}</span>
        <h3>{a.title}</h3>
        <p>{a.caption}</p>
        <span className="achieve-source">{a.source}</span>
      </div>
    </article>
  )
}

export default function Achievements() {
  return (
    <section className="section" id="achievements">
      <div className="section-head reveal">
        <span className="kicker">MILESTONES • ACHIEVEMENTS</span>
        <h2>
          আমাদের অর্জন<span className="wordmark-dot">.</span>
        </h2>
        <p>চ্যানেলের মাইলস্টোন আর শেখার যাত্রার সার্টিফিকেট — যা যা অর্জন করেছি।</p>
      </div>
      <div className="achieve-grid">
        {ACHIEVEMENTS.map((a, i) => (
          <AchievementCard key={a.id} a={a} delay={i % 2} />
        ))}
      </div>
    </section>
  )
}
