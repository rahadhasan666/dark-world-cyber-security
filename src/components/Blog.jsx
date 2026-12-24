import { useState } from 'react'
import { ARTICLES } from '../data/blog.js'
import { CHANNEL, watchUrl } from '../data/videos.js'
import { PlayIcon } from './icons.jsx'

export function BlogTeaser({ onNavigate }) {
  return (
    <section className="section">
      <div className="section-head reveal">
        <span className="kicker">BLOG • লিখিত গাইড</span>
        <h2>ব্লগ — পড়ে শেখো</h2>
        <p>ভিডিওর পাশাপাশি লিখিত গাইড — Kali, SQLMap, Scapy, Wi-Fi সিকিউরিটি আর সচেতনতা নিয়ে বাংলায় আর্টিকেল।</p>
      </div>
      <div className="blog-grid">
        {ARTICLES.slice(0, 3).map((a) => (
          <article key={a.slug} className="blog-card reveal">
            <span className="tool-tag">{a.tag}</span>
            <h3>{a.title}</h3>
            <p>{a.excerpt}</p>
            <a href={`/blog/${a.slug}`} onClick={(e) => { e.preventDefault(); onNavigate(`/blog/${a.slug}`) }}>
              পড়ো →
            </a>
          </article>
        ))}
      </div>
      <div className="center">
        <a className="btn btn-primary" href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('/blog') }}>
          সব আর্টিকেল দেখো
        </a>
      </div>
    </section>
  )
}

export default function Blog({ slug, onNavigate }) {
  const [query, setQuery] = useState('')
  const article = slug ? ARTICLES.find((a) => a.slug === slug) : null

  if (slug && article) {
    return (
      <div className="learn-page">
        <header className="learn-hero">
          <span className="badge">{article.tag} • {article.date}</span>
          <h1 className="blog-title">{article.title}</h1>
          <p className="learn-sub">{article.excerpt}</p>
        </header>
        <section className="section learn-section blog-article">
          {article.body.map(([h, p]) => (
            <div key={h}>
              <h2>{h}</h2>
              <p>{p}</p>
            </div>
          ))}
          <div className="blog-cta">
            <a className="btn btn-primary" href={article.videoId ? watchUrl(article.videoId) : CHANNEL.url} target="_blank" rel="noopener noreferrer">
              <PlayIcon /> {article.videoId ? 'সম্পর্কিত ভিডিও দেখো' : 'চ্যানেলে ভিডিও দেখো'}
            </a>
            <a className="btn btn-ghost" href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('/blog') }}>
              ← সব আর্টিকেল
            </a>
          </div>
        </section>
      </div>
    )
  }

  const q = query.trim().toLowerCase()
  const list = q
    ? ARTICLES.filter((a) => `${a.title} ${a.tag} ${a.excerpt}`.toLowerCase().includes(q))
    : ARTICLES

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">BLOG • বাংলায় লিখিত গাইড</span>
        <h1>DARK WORLD ব্লগ</h1>
        <p className="learn-sub">সাইবার সিকিউরিটি শেখার লিখিত গাইড — প্রতিটা আর্টিকেলের সঙ্গে সম্পর্কিত ভিডিওর লিংক।</p>
        <input
          className="blog-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="আর্টিকেল খুঁজো… যেমন: sqlmap, wifi, ফিশিং"
          aria-label="আর্টিকেল খুঁজো"
        />
      </header>
      <section className="section learn-section">
        {list.length === 0 ? (
          <p className="center">কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখো।</p>
        ) : (
          <div className="blog-grid">
            {list.map((a) => (
              <article key={a.slug} className="blog-card">
                <span className="tool-tag">{a.tag}</span>
                <h3>{a.title}</h3>
                <p>{a.excerpt}</p>
                <span className="blog-date">{a.date}</span>
                <a href={`/blog/${a.slug}`} onClick={(e) => { e.preventDefault(); onNavigate(`/blog/${a.slug}`) }}>
                  পড়ো →
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
