import { useState } from 'react'
import { ARTICLES } from '../data/blog.js'
import { CHANNEL, watchUrl } from '../data/videos.js'
import { PlayIcon } from './icons.jsx'
import { useLang } from '../i18n.jsx'
import { BLOG_EN } from '../data/en.js'
import AdSenseAd from './Ads.jsx'

const ARTICLE_TOOLS = {
  'kali-basic-commands': [['nmap', 'Nmap'], ['netcat', 'Netcat']],
  'sqlmap-lab-guide': [['sqlmap', 'SQLMap'], ['burp-suite', 'Burp Suite']],
  'scapy-intro': [['scapy', 'Scapy'], ['wireshark', 'Wireshark']],
  'wifi-security-aircrack': [['aircrack-ng', 'Aircrack-ng'], ['wifite', 'Wifite']],
  'phishing-awareness': [['theharvester', 'theHarvester']],
  'password-security': [['john-the-ripper', 'John the Ripper'], ['hydra', 'Hydra']],
}

function local(a, lang) {
  if (lang !== 'en' || !BLOG_EN[a.slug]) return a
  return { ...a, ...BLOG_EN[a.slug] }
}

export function BlogTeaser({ onNavigate }) {
  const { L, lang, lp } = useLang()
  return (
    <section className="section">
      <div className="section-head reveal">
        <span className="kicker">{L('BLOG • লিখিত গাইড', 'BLOG • WRITTEN GUIDES')}</span>
        <h2>{L('ব্লগ — পড়ে শেখো', 'Blog — Learn by Reading')}</h2>
        <p>{L('ভিডিওর পাশাপাশি লিখিত গাইড — Kali, SQLMap, Scapy, Wi-Fi সিকিউরিটি আর সচেতনতা নিয়ে বাংলায় আর্টিকেল।', 'Written guides alongside the videos — articles on Kali, SQLMap, Scapy, Wi-Fi security and awareness.')}</p>
      </div>
      <div className="blog-grid">
        {ARTICLES.slice(0, 3).map((raw) => { const a = local(raw, lang); return (
          <article key={a.slug} className="blog-card reveal">
            {a.image && <img className="blog-card-img" src={a.image} alt={a.title} loading="lazy" width="1200" height="630" />}
            <div className="blog-card-body">
              <span className="tool-tag">{a.tag}</span>
              <h3>{a.title}</h3>
              <p>{a.excerpt}</p>
              <a href={lp(`/blog/${a.slug}`)} onClick={(e) => { e.preventDefault(); onNavigate(`/blog/${a.slug}`) }}>
                {L('পড়ো →', 'Read →')}
              </a>
            </div>
          </article>
        ) })}
      </div>
      <div className="center">
        <a className="btn btn-primary" href={lp('/blog')} onClick={(e) => { e.preventDefault(); onNavigate('/blog') }}>
          {L('সব আর্টিকেল দেখো', 'See All Articles')}
        </a>
      </div>
    </section>
  )
}

export default function Blog({ slug, onNavigate }) {
  const { L, lang, lp } = useLang()
  const [query, setQuery] = useState('')
  const found = slug ? ARTICLES.find((a) => a.slug === slug) : null
  const article = found ? local(found, lang) : null

  if (slug && article) {
    return (
      <div className="learn-page">
        <header className="learn-hero">
          <span className="badge">{article.tag} • {article.date}</span>
          <h1 className="blog-title">{article.title}</h1>
          <p className="learn-sub">{article.excerpt}</p>
          <p className="learn-sub">{L('লেখক: মোহাম্মদ রাহাদ হাসান', 'By Mohammad Rahad Hasan')} • {article.date}</p>
        </header>
        {article.image && (
          <div className="section learn-section blog-hero-img-wrap">
            <img className="blog-hero-img" src={article.image} alt={article.title} width="1200" height="630" />
          </div>
        )}
        <section className="section learn-section blog-article">
          {article.body.map(([h, p]) => (
            <div key={h}>
              <h2>{h}</h2>
              <p>{p}</p>
            </div>
          ))}
          <AdSenseAd placement="blog-article" />
          <div className="blog-cta">
            <a className="btn btn-primary" href={article.videoId ? watchUrl(article.videoId) : CHANNEL.url} target="_blank" rel="noopener noreferrer">
              <PlayIcon /> {article.videoId ? L('সম্পর্কিত ভিডিও দেখো', 'Watch Related Video') : L('চ্যানেলে ভিডিও দেখো', 'Watch on the Channel')}
            </a>
            <a className="btn btn-ghost" href={lp('/blog')} onClick={(e) => { e.preventDefault(); onNavigate('/blog') }}>
              {L('← সব আর্টিকেল', '← All Articles')}
            </a>
            <a className="btn btn-ghost" href={lp('/learn')} onClick={(e) => { e.preventDefault(); onNavigate('/learn') }}>
              {L('Learning পেজে কমান্ড শেখো', 'Learn Commands on the Learning Page')}
            </a>
            {(ARTICLE_TOOLS[article.slug] || []).map(([ts, tn]) => (
              <a key={ts} className="btn btn-ghost" href={lp(`/learn/${ts}`)} onClick={(e) => { e.preventDefault(); onNavigate(`/learn/${ts}`) }}>
                {L(`${tn} কী? — টুল গাইড`, `What is ${tn}? — Tool Guide`)}
              </a>
            ))}
            <a className="btn btn-ghost" href={lp('/tools')} onClick={(e) => { e.preventDefault(); onNavigate('/tools') }}>
              {L('ফ্রি টুলস ডাউনলোড', 'Download Free Tools')}
            </a>
          </div>
          <h2>{L('আরও পড়ো — সম্পর্কিত আর্টিকেল', 'Keep Reading — Related Articles')}</h2>
          <div className="blog-grid">
            {ARTICLES.filter((x) => x.slug !== article.slug).slice(0, 3).map((raw) => { const a = local(raw, lang); return (
              <article key={a.slug} className="blog-card">
                {a.image && <img className="blog-card-img" src={a.image} alt={a.title} loading="lazy" width="1200" height="630" />}
                <div className="blog-card-body">
                  <span className="tool-tag">{a.tag}</span>
                  <h3>{a.title}</h3>
                  <p>{a.excerpt}</p>
                  <a href={lp(`/blog/${a.slug}`)} onClick={(e) => { e.preventDefault(); onNavigate(`/blog/${a.slug}`) }}>
                    {L('পড়ো →', 'Read →')}
                  </a>
                </div>
              </article>
            ) })}
          </div>
          <AdSenseAd placement="blog-multiplex" format="autorelaxed" slot="5729733466" />
        </section>
      </div>
    )
  }

  const q = query.trim().toLowerCase()
  const list = q
    ? ARTICLES.filter((a) => `${a.title} ${a.tag} ${a.excerpt} ${BLOG_EN[a.slug]?.title || ''} ${BLOG_EN[a.slug]?.excerpt || ''}`.toLowerCase().includes(q))
    : ARTICLES

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">{L('BLOG • বাংলায় লিখিত গাইড', 'BLOG • WRITTEN GUIDES')}</span>
        <h1>{L('DARK WORLD ব্লগ', 'DARK WORLD Blog')}</h1>
        <p className="learn-sub">{L('সাইবার সিকিউরিটি শেখার লিখিত গাইড — প্রতিটা আর্টিকেলের সঙ্গে সম্পর্কিত ভিডিওর লিংক।', 'Written cybersecurity guides — each article links to its related video.')}</p>
        <input
          className="blog-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={L('আর্টিকেল খুঁজো… যেমন: sqlmap, wifi, ফিশিং', 'Search articles… e.g. sqlmap, wifi, phishing')}
          aria-label={L('আর্টিকেল খুঁজো', 'Search articles')}
        />
      </header>
      <section className="section learn-section">
        {list.length === 0 ? (
          <p className="center">{L('কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখো।', 'Nothing found — try another word.')}</p>
        ) : (
          <div className="blog-grid">
            {list.map((raw) => { const a = local(raw, lang); return (
              <article key={a.slug} className="blog-card">
                {a.image && <img className="blog-card-img" src={a.image} alt={a.title} loading="lazy" width="1200" height="630" />}
                <div className="blog-card-body">
                  <span className="tool-tag">{a.tag}</span>
                  <h3>{a.title}</h3>
                  <p>{a.excerpt}</p>
                  <div className="blog-card-foot">
                    <span className="blog-date">{a.date}</span>
                    <a href={lp(`/blog/${a.slug}`)} onClick={(e) => { e.preventDefault(); onNavigate(`/blog/${a.slug}`) }}>
                      {L('পড়ো →', 'Read →')}
                    </a>
                  </div>
                </div>
              </article>
            ) })}
          </div>
        )}
      </section>
    </div>
  )
}
