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

function VideoCard({ v, rank, delay = 0 }) {
  return (
    <article className={`video-card reveal reveal-d${delay}`}>
      <a href={watchUrl(v.id)} target="_blank" rel="noopener noreferrer" className="thumb">
        <img src={thumb(v.id)} alt={v.title} loading="lazy" />
        <span className="dur">
          <ClockIcon /> {v.duration}
        </span>
        <span className="play">
          <PlayIcon />
        </span>
        {rank ? <span className="rank">#{rank}</span> : null}
      </a>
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

export function AllVideos() {
  return (
    <section className="section" id="all">
      <div className="section-head reveal">
        <span className="kicker">ARCHIVE</span>
        <h2>সব ভিডিও — আর্কাইভ</h2>
        <p>চ্যানেলের {VIDEOS.length}টি লং ভিডিওর পুরো তালিকা। নতুন ভিডিও আসলে এখানে যোগ হবে।</p>
        <ViewsUpdatedNote />
      </div>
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
            {VIDEOS.map((v, i) => (
              <tr key={v.id}>
                <td>{i + 1}</td>
                <td>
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
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
