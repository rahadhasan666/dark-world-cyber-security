import { Fragment, useState } from 'react'
import { CalendarIcon, ClockIcon, EyeIcon, PlayIcon } from './icons.jsx'
import {
  LATEST_VIDEOS,
  POPULAR_VIDEOS,
  VIDEOS,
  thumb,
  viewsUpdatedLabel,
  watchUrl,
} from '../data/videos.js'

function LiveDot() {
  return <span className="live-dot" title="লাইভ ভিউ" aria-label="লাইভ ভিউ" />
}

function ViewsUpdatedNote() {
  return (
    <p className="views-updated">
      <LiveDot /> লাইভ ভিউ • আপডেট: {viewsUpdatedLabel()}
    </p>
  )
}

// YouTube embed for a video id. The iframe is created only when the
// visitor clicks a card (lazy, on demand) — no iframes on page load.
function embedUrl(id) {
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`
}

function InlinePlayer({ id, title }) {
  return (
    <iframe
      className="inline-player"
      src={embedUrl(id)}
      title={title}
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  )
}

function VideoCard({ v, rank, delay = 0 }) {
  const [playing, setPlaying] = useState(false)
  return (
    <article className={`video-card reveal reveal-d${delay}`}>
      {playing ? (
        <div className="thumb thumb-playing">
          <InlinePlayer id={v.id} title={v.title} />
        </div>
      ) : (
        <button
          type="button"
          className="thumb"
          onClick={() => setPlaying(true)}
          aria-label={`ভিডিও চালাও: ${v.title}`}
        >
          <img src={thumb(v.id)} alt={v.title} loading="lazy" />
          <span className="dur">
            <ClockIcon /> {v.duration}
          </span>
          <span className="play">
            <PlayIcon />
          </span>
          {rank ? <span className="rank">#{rank}</span> : null}
        </button>
      )}
      <div className="video-body">
        <h3>
          <a href={watchUrl(v.id)} target="_blank" rel="noopener noreferrer">
            {v.title}
          </a>
        </h3>
        <div className="video-meta">
          <span>
            <CalendarIcon /> {v.date}
          </span>
          <span className="live-views">
            <LiveDot />
            <EyeIcon /> {v.views.toLocaleString('en-US')} views
          </span>
        </div>
      </div>
    </article>
  )
}

export function LatestVideos() {
  return (
    <section className="section" id="latest">
      <div className="section-head reveal">
        <span className="kicker">EXPLORE</span>
        <h2>লেটেস্ট ভিডিও</h2>
        <p>চ্যানেলের সবচেয়ে নতুন টিউটোরিয়ালগুলো — এখনই দেখো।</p>
        <ViewsUpdatedNote />
      </div>
      <div className="video-grid">
        {LATEST_VIDEOS.map((v, i) => (
          <VideoCard key={v.id} v={v} delay={i % 3} />
        ))}
      </div>
      <div className="center">
        <a
          className="btn btn-primary"
          href="https://youtube.com/@darkworld45/videos"
          target="_blank"
          rel="noopener noreferrer"
        >
          <PlayIcon /> সব ভিডিও দেখো
        </a>
      </div>
    </section>
  )
}

export function PopularVideos() {
  return (
    <section className="section" id="popular">
      <div className="section-head reveal">
        <span className="kicker">MOST WATCHED</span>
        <h2>সবচেয়ে জনপ্রিয়</h2>
        <p>দর্শকরা সবচেয়ে বেশি দেখেছে যে ভিডিওগুলো।</p>
        <ViewsUpdatedNote />
      </div>
      <div className="video-grid three">
        {POPULAR_VIDEOS.map((v, i) => (
          <VideoCard key={v.id} v={v} rank={i + 1} delay={i} />
        ))}
      </div>
    </section>
  )
}

const VIDEO_CATEGORIES = [
  { id: 'all', label: 'সব', test: () => true },
  { id: 'kali', label: 'Kali Linux', test: (t) => t.includes('kali') },
  { id: 'web', label: 'Web Security', test: (t) => /sql|burp|zap|nuclei|injection|svg|website/.test(t) },
  { id: 'wifi', label: 'Wi-Fi ও নেটওয়ার্ক', test: (t) => /wifi|wi-fi|bettercap|mitm|ngrok/.test(t) },
  { id: 'osint', label: 'OSINT', test: (t) => /spiderfoot|osint|recon|strombreaker/.test(t) },
  { id: 'awareness', label: 'সচেতনতা', test: (t) => /social engineering|cyber attack|remote access|রক্ষা/.test(t) },
]

export function AllVideos() {
  const [playingId, setPlayingId] = useState(null)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const q = query.trim().toLowerCase()
  const active = VIDEO_CATEGORIES.find((c) => c.id === cat) || VIDEO_CATEGORIES[0]
  const list = VIDEOS.filter((v) => active.test(v.title.toLowerCase()) && (!q || v.title.toLowerCase().includes(q)))
  return (
    <section className="section" id="all">
      <div className="section-head reveal">
        <span className="kicker">ARCHIVE</span>
        <h2>সব ভিডিও — আর্কাইভ</h2>
        <p>চ্যানেলের {VIDEOS.length}টি লং ভিডিওর পুরো তালিকা। নতুন ভিডিও আসলে এখানে যোগ হবে।</p>
        <ViewsUpdatedNote />
      </div>
      <div className="video-search">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ভিডিও খুঁজো… যেমন: kali, wifi, sql"
          aria-label="ভিডিও খুঁজো"
        />
        <div className="chip-row">
          {VIDEO_CATEGORIES.map((c) => (
            <button key={c.id} type="button" className={`chip${cat === c.id ? ' active' : ''}`} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        {(q || cat !== 'all') && (
          <p className="views-updated">{list.length}টি ভিডিও পাওয়া গেছে <button type="button" className="chip" onClick={() => { setQuery(''); setCat('all') }}>সার্চ মুছো</button></p>
        )}
      </div>
      {list.length === 0 ? (
        <p className="center">কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখো।</p>
      ) : (
      <div className="table-wrap reveal">
        <table className="archive-table">
          <thead>
            <tr>
              <th>#</th>
              <th>শিরোনাম</th>
              <th>তারিখ</th>
              <th>Views</th>
              <th>দৈর্ঘ্য</th>
            </tr>
          </thead>
          <tbody>
            {list.map((v, i) => (
              <Fragment key={v.id}>
                <tr>
                  <td>{i + 1}</td>
                  <td>
                    <button
                      type="button"
                      className="archive-play-btn"
                      onClick={() => setPlayingId(playingId === v.id ? null : v.id)}
                      aria-label={`ভিডিও চালাও: ${v.title}`}
                      aria-expanded={playingId === v.id}
                    >
                      <PlayIcon />
                    </button>
                    <a href={watchUrl(v.id)} target="_blank" rel="noopener noreferrer">
                      {v.title}
                    </a>
                  </td>
                  <td>{v.date}</td>
                  <td>
                    <span className="live-views">
                      <LiveDot />
                      {v.views.toLocaleString('en-US')}
                    </span>
                  </td>
                  <td>{v.duration}</td>
                </tr>
                {playingId === v.id ? (
                  <tr className="archive-player-row">
                    <td colSpan={5}>
                      <div className="archive-player">
                        <InlinePlayer id={v.id} title={v.title} />
                      </div>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </section>
  )
}
