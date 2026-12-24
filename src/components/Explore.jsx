import { useState } from 'react'
import { useLang } from '../i18n.jsx'
import { GLOSSARY } from '../data/glossary.js'
import { VIDEOS, thumb, watchUrl } from '../data/videos.js'
import { PlayIcon } from './icons.jsx'

function PageHead({ badge, title, sub }) {
  return (
    <header className="learn-hero">
      <span className="badge">{badge}</span>
      <h1 className="blog-title">{title}</h1>
      <p className="learn-sub">{sub}</p>
    </header>
  )
}

const ROADMAP = [
  {
    bn: ['ধাপ ১ — কম্পিউটার ও ইন্টারনেটের বেসিক', 'কম্পিউটার কীভাবে কাজ করে, ফাইল সিস্টেম, ব্রাউজার, ওয়েবসাইট কীভাবে লোড হয় — এই ভিত্তিটা আগে শক্ত করো। তাড়াহুড়া করে হ্যাকিং টুলে ঝাঁপ দিলে মাঝপথে আটকে যাবে।'],
    en: ['Step 1 — Computer & Internet Basics', 'How computers work, file systems, browsers, how websites load — build this foundation first. Jumping straight to hacking tools gets you stuck halfway.'],
    links: [['/glossary', 'গ্লোসারি পড়ো', 'Read the glossary']],
  },
  {
    bn: ['ধাপ ২ — নেটওয়ার্কিং', 'IP address, DNS, port, protocol (TCP/UDP, HTTP/HTTPS) — নেটওয়ার্ক না বুঝলে সাইবার সিকিউরিটি বোঝা যায় না। Wireshark দিয়ে নিজের ট্রাফিক দেখে শেখো।'],
    en: ['Step 2 — Networking', 'IP addresses, DNS, ports, protocols (TCP/UDP, HTTP/HTTPS) — no networking, no cybersecurity. Learn by watching your own traffic in Wireshark.'],
    links: [['/learn/wireshark', 'Wireshark গাইড', 'Wireshark guide'], ['/glossary', 'নেটওয়ার্ক শব্দগুলো', 'Network terms']],
  },
  {
    bn: ['ধাপ ৩ — Linux ও Kali Linux', 'VirtualBox-এ Kali Linux ইনস্টল করো, তারপর বেসিক কমান্ড (pwd, ls, cd, chmod, sudo) প্রতিদিন প্র্যাকটিস করো। টার্মিনালই তোমার প্রধান অস্ত্র।'],
    en: ['Step 3 — Linux & Kali Linux', 'Install Kali Linux in VirtualBox, then practice basic commands (pwd, ls, cd, chmod, sudo) daily. The terminal is your main weapon.'],
    links: [['/blog/kali-linux-install-virtualbox', 'Kali ইনস্টল গাইড', 'Kali install guide'], ['/terminal', 'টার্মিনাল সিমুলেটর', 'Terminal simulator'], ['/learn', 'সব কমান্ড', 'All commands']],
  },
  {
    bn: ['ধাপ ৪ — Kali টুলস একে একে', 'Nmap দিয়ে শুরু, তারপর Wireshark, Burp Suite, SQLMap, Hydra, Aircrack-ng — একবারে সব নয়, একটা করে টুল গভীরভাবে শেখো, নিজের ল্যাবে।'],
    en: ['Step 4 — Kali Tools One by One', 'Start with Nmap, then Wireshark, Burp Suite, SQLMap, Hydra, Aircrack-ng — one tool deeply at a time, in your own lab.'],
    links: [['/learn/nmap', 'Nmap কী?', 'What is Nmap?'], ['/learn/sqlmap', 'SQLMap কী?', 'What is SQLMap?'], ['/learn', '১৫টি টুল গাইড', '15 tool guides']],
  },
  {
    bn: ['ধাপ ৫ — ওয়েব সিকিউরিটি', 'SQL Injection, XSS, ফিশিং, পাসওয়ার্ড আক্রমণ — আক্রমণ কীভাবে হয় বুঝলে প্রতিরক্ষা সহজ। নিজের টেস্ট সাইটে (DVWA, localhost) প্র্যাকটিস করো।'],
    en: ['Step 5 — Web Security', 'SQL Injection, XSS, phishing, password attacks — understand the attack and defence gets easy. Practice on your own test site (DVWA, localhost).'],
    links: [['/blog/sqlmap-lab-guide', 'SQLMap ল্যাব গাইড', 'SQLMap lab guide'], ['/blog/phishing-awareness', 'ফিশিং সচেতনতা', 'Phishing awareness'], ['/glossary/sql-injection', 'SQL Injection কী?', 'What is SQL Injection?']],
  },
  {
    bn: ['ধাপ ৬ — প্র্যাকটিস ল্যাব ও CTF', 'TryHackMe, Hack The Box-এর ফ্রি রুম, নিজের VM ল্যাব — হাতে-কলমে প্র্যাকটিসই দক্ষতা বানায়। যা শিখলে তা নোট করে রাখো, ভিডিও/ব্লগে শেয়ার করো।'],
    en: ['Step 6 — Practice Labs & CTF', 'TryHackMe, Hack The Box free rooms, your own VM lab — hands-on practice builds skill. Note what you learn and share it.'],
    links: [['/blog/ethical-hacking-start-roadmap', 'শুরু করার গাইড', 'Getting-started guide'], ['/blog', 'সব গাইড', 'All guides']],
  },
  {
    bn: ['ধাপ ৭ — ক্যারিয়ার ও সার্টিফিকেশন', 'Security+, CEH-এর মতো সার্টিফিকেশন, বাগ বাউন্টি, SOC অ্যানালিস্টের চাকরি — ভিত্তি শক্ত হলে এই দরজাগুলো খুলবে। ইংরেজি শেখাটাও পাশাপাশি চালিয়ে যাও।'],
    en: ['Step 7 — Career & Certifications', 'Certifications like Security+ or CEH, bug bounty, SOC analyst roles — these doors open once the foundation is strong. Keep improving your English alongside.'],
    links: [['/utilities', 'ইউটিলিটি টুলস', 'Utility tools'], ['/tools', 'ফ্রি টুলস', 'Free tools']],
  },
]

export function Roadmap({ onNavigate }) {
  const { L, lp, lang } = useLang()
  const [open, setOpen] = useState(0)
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  return (
    <div className="learn-page">
      <PageHead
        badge={L('ROADMAP • ধাপে ধাপে', 'ROADMAP • STEP BY STEP')}
        title={L('সাইবার সিকিউরিটি রোডম্যাপ — শূন্য থেকে হিরো', 'Cyber Security Roadmap — Zero to Hero')}
        sub={L('কোথা থেকে শুরু করবে, কোনটার পর কোনটা শিখবে — ৭ ধাপের সম্পূর্ণ পথ, প্রতিটা ধাপে গাইডের লিংকসহ। সব প্র্যাকটিস নিজের ল্যাবে।', 'Where to start and what to learn next — a complete 7-step path with guide links at every step. All practice in your own lab.')}
      />
      <section className="section learn-section">
        <div className="roadmap-list">
          {ROADMAP.map((step, i) => {
            const [title, body] = step[lang]
            const isOpen = open === i
            return (
              <div key={title} className={`roadmap-step${isOpen ? ' open' : ''}`}>
                <button type="button" className="roadmap-head" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                  <span className="roadmap-num">{i + 1}</span>
                  <span>{title}</span>
                  <span className="roadmap-arrow">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="roadmap-body">
                    <p>{body}</p>
                    <div className="chip-row">
                      {step.links.map(([path, bn, en]) => (
                        <a key={path + bn} className="chip" href={lp(path)} onClick={go(path)}>{L(bn, en)}</a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function Glossary({ onNavigate }) {
  const { L, lp, lang } = useLang()
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const list = GLOSSARY.filter((g) => !query || g.term.toLowerCase().includes(query) || g.bn.includes(q.trim()) || g.en.toLowerCase().includes(query))
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  return (
    <div className="learn-page">
      <PageHead
        badge={L('GLOSSARY • শব্দকোষ', 'GLOSSARY')}
        title={L('সাইবার সিকিউরিটি গ্লোসারি — কোন শব্দের মানে কী?', 'Cyber Security Glossary — What Does Each Term Mean?')}
        sub={L(`${GLOSSARY.length}টি গুরুত্বপূর্ণ শব্দের সহজ বাংলা ব্যাখ্যা — ফিশিং কী, ম্যালওয়্যার কী, VPN কী, সব এক জায়গায়।`, `Simple explanations of ${GLOSSARY.length} important terms — what is phishing, malware, VPN and more, all in one place.`)}
      />
      <section className="section learn-section">
        <div className="center">
          <input
            type="search"
            className="blog-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L('শব্দ খুঁজো… যেমন: phishing, ফিশিং, vpn', 'Search a term… e.g. phishing, vpn, hash')}
            aria-label={L('শব্দ খুঁজো', 'Search terms')}
          />
        </div>
        {list.length === 0 ? (
          <p className="center">{L('কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখো।', 'Nothing found — try another word.')}</p>
        ) : (
          <div className="blog-grid glossary-grid">
            {list.map((g) => (
              <article key={g.slug} className="blog-card" id={g.slug}>
                <h3><a href={lp(`/glossary/${g.slug}`)} onClick={go(`/glossary/${g.slug}`)}>{g.term} {L('কী?', '')}</a></h3>
                <p>{lang === 'en' ? g.en : g.bn}</p>
                <a href={lp(`/glossary/${g.slug}`)} onClick={go(`/glossary/${g.slug}`)}>{L('বিস্তারিত পড়ো →', 'Read more →')}</a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function GlossaryTerm({ slug, onNavigate }) {
  const { L, lp, lang } = useLang()
  const term = GLOSSARY.find((g) => g.slug === slug)
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  if (!term) return null
  const idx = GLOSSARY.indexOf(term)
  const related = [1, 2, 3].map((n) => GLOSSARY[(idx + n) % GLOSSARY.length])
  return (
    <div className="learn-page">
      <PageHead
        badge={L('GLOSSARY • শব্দকোষ', 'GLOSSARY')}
        title={lang === 'en' ? `What Is ${term.term}?` : `${term.term} কী? সহজ বাংলায় ব্যাখ্যা`}
        sub={lang === 'en' ? term.en : term.bn}
      />
      <section className="section learn-section blog-article">
        <h2>{L(`${term.term} সম্পর্কে বিস্তারিত`, `More about ${term.term}`)}</h2>
        <p>{lang === 'en' ? term.en : term.bn}</p>
        <p>{L('সাইবার সিকিউরিটির আরও শব্দ শিখতে গ্লোসারি পেজে যাও, আর হাতে-কলমে শিখতে Learning পেজের টুল গাইডগুলো দেখো — সব প্র্যাকটিস নিজের ল্যাবে।', 'Visit the glossary to learn more cybersecurity terms, and the Learning page tool guides to learn hands-on — always practice in your own lab.')}</p>
        <h2>{L('সম্পর্কিত শব্দ', 'Related Terms')}</h2>
        <div className="chip-row">
          {related.map((r) => (
            <a key={r.slug} className="chip" href={lp(`/glossary/${r.slug}`)} onClick={go(`/glossary/${r.slug}`)}>{r.term}</a>
          ))}
        </div>
        <div className="blog-cta">
          <a className="btn btn-primary" href={lp('/glossary')} onClick={go('/glossary')}>{L('← সব শব্দ', '← All terms')}</a>
          <a className="btn btn-ghost" href={lp('/learn')} onClick={go('/learn')}>Learning</a>
          <a className="btn btn-ghost" href={lp('/roadmap')} onClick={go('/roadmap')}>{L('রোডম্যাপ', 'Roadmap')}</a>
        </div>
      </section>
    </div>
  )
}

export function VideoPage({ id, onNavigate }) {
  const { L, lp } = useLang()
  const [playing, setPlaying] = useState(false)
  const video = VIDEOS.find((v) => v.id === id)
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  if (!video) return null
  const related = VIDEOS.filter((v) => v.id !== id).slice(0, 3)
  return (
    <div className="learn-page">
      <PageHead
        badge={L('ভিডিও টিউটোরিয়াল', 'VIDEO TUTORIAL')}
        title={video.title}
        sub={L(`DARK WORLD | CYBER SECURITY চ্যানেলের ভিডিও — ${video.date} • ${video.duration} • ${video.views.toLocaleString('en-US')} views। বাংলায় সাইবার সিকিউরিটি শেখো, সব প্র্যাকটিস নিজের ল্যাবে।`, `A video from DARK WORLD | CYBER SECURITY — ${video.date} • ${video.duration} • ${video.views.toLocaleString('en-US')} views. Learn cybersecurity step by step; practice only in your own lab.`)}
      />
      <section className="section learn-section">
        <div className="video-page-player">
          {playing ? (
            <iframe
              className="inline-player"
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button type="button" className="thumb" onClick={() => setPlaying(true)} aria-label={`${L('ভিডিও চালাও', 'Play video')}: ${video.title}`}>
              <img src={thumb(video.id)} alt={video.title} width="1280" height="720" />
              <span className="play"><PlayIcon /></span>
            </button>
          )}
        </div>
        <div className="blog-cta center">
          <a className="btn btn-primary" href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer">
            <PlayIcon /> {L('YouTube-এ দেখো', 'Watch on YouTube')}
          </a>
          <a className="btn btn-ghost" href={lp('/learn')} onClick={go('/learn')}>{L('লিখিত গাইড পড়ো', 'Read written guides')}</a>
        </div>
        <h2 className="center">{L('আরও ভিডিও', 'More Videos')}</h2>
        <div className="blog-grid">
          {related.map((v) => (
            <article key={v.id} className="blog-card">
              <img src={thumb(v.id)} alt={v.title} loading="lazy" width="480" height="270" className="video-card-img" />
              <h3><a href={lp(`/video/${v.id}`)} onClick={go(`/video/${v.id}`)}>{v.title}</a></h3>
              <span className="blog-date">{v.date} • {v.duration}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
