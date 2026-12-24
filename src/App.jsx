import { useEffect, useState } from 'react'
import GravityCanvas from './components/GravityCanvas.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import Learning from './components/Learning.jsx'
import Tools from './components/Tools.jsx'
import Blog, { BlogTeaser } from './components/Blog.jsx'
import Utilities from './components/Utilities.jsx'
import { FacebookIcon, MessengerIcon } from './components/icons.jsx'
import { AllVideos, LatestVideos, PopularVideos } from './components/Videos.jsx'
import Achievements from './components/Achievements.jsx'
import { LeaderboardAd, MidPageAds, NativeAd, SideAds } from './components/Ads.jsx'
import { About, Footer } from './components/About.jsx'
import { CHANNEL, LATEST_VIDEOS, viewsUpdatedLabel, watchUrl } from './data/videos.js'
import { TOOLS } from './data/tools.js'

const SITE = 'https://dark-world-cyber-security.vercel.app'

const MESSENGER_GROUP_URL =
  'https://m.me/cm/JgjfNIkmivh-lOHs/?send_source=cm%3Acopy_invite_link'

const FACEBOOK_PROFILE_URL = 'https://www.facebook.com/h4x007'

const ROUTE_SEO = {
  home: {
    title: 'DARK WORLD Cyber Security | বাংলায় সাইবার সিকিউরিটি, Kali Linux টিউটোরিয়াল ও ফ্রি টুলস',
    description:
      'DARK WORLD Cyber Security — বাংলায় সাইবার সিকিউরিটি শেখো: Kali Linux, Ethical Hacking, Cyber Awareness টিউটোরিয়াল, আর ফ্রি টুলস (APK, ISO, ZIP) ডাউনলোড। LEARN | EXPLORE | SECURE — রাহাদ হাসান।',
    canonical: `${SITE}/`,
  },
  tools: {
    title: 'Free Tools — APK, ISO, ZIP ফ্রি ডাউনলোড | DARK WORLD Cyber Security',
    description:
      'DARK WORLD-এর ফ্রি টুলস স্টোর — DARK TOOLS, SEO Analyzer, Win10 Lite ISO সহ APK, ISO, ZIP ফাইল এক ক্লিকে ডাউনলোড করো, সম্পূর্ণ ফ্রি। সব ফাইল সরাসরি GitHub থেকে।',
    canonical: `${SITE}/tools`,
  },
  blog: {
    title: 'ব্লগ — বাংলায় সাইবার সিকিউরিটি গাইড | DARK WORLD',
    description: 'Kali Linux, SQLMap, Scapy, Wi-Fi সিকিউরিটি, ফিশিং সচেতনতা আর পাসওয়ার্ড সিকিউরিটি নিয়ে বাংলায় লিখিত গাইড — DARK WORLD ব্লগ।',
    canonical: `${SITE}/blog`,
  },
  utilities: {
    title: 'ইউটিলিটি টুলস — পাসওয়ার্ড চেকার, Hash, Base64, IP চেকার | DARK WORLD',
    description: 'ব্রাউজারেই চলা ফ্রি ইউটিলিটি: পাসওয়ার্ড স্ট্রেংথ চেকার, SHA Hash জেনারেটর, Base64 এনকোড/ডিকোড, IP ও DNS চেকার।',
    canonical: `${SITE}/utilities`,
  },
  learn: {
    title: 'Cyber Security Learning — Kali Linux বেসিক কমান্ড ও টুল গাইড (বাংলায়) | DARK WORLD',
    description:
      'একদম শুরু থেকে সাইবার সিকিউরিটি শেখো — Kali Linux বেসিক কমান্ড, Nmap, Metasploit, SQLMap সহ গুরুত্বপূর্ণ টুলের ব্যবহার, বাংলায়, কপি করার মতো কমান্ডসহ।',
    canonical: `${SITE}/learn`,
  },
}

function getRoute() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  if (path === '/learn') return 'learn'
  if (path === '/tools') return 'tools'
  if (path === '/blog') return 'blog'
  if (path.startsWith('/blog/')) return 'blog-article'
  if (path === '/utilities') return 'utilities'
  return 'home'
}

function blogSlug() {
  const path = window.location.pathname.replace(/\/$/, '')
  return path.startsWith('/blog/') ? decodeURIComponent(path.slice(6)) : null
}

function setMeta(attr, key, value) {
  const selector = `meta[${attr}="${key}"]`
  let el = document.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

function applySeo(route) {
  const seo = ROUTE_SEO[route] || ROUTE_SEO.home
  document.title = seo.title
  setMeta('name', 'description', seo.description)
  setMeta('property', 'og:title', seo.title)
  setMeta('property', 'og:description', seo.description)
  setMeta('property', 'og:url', seo.canonical)
  setMeta('name', 'twitter:title', seo.title)
  setMeta('name', 'twitter:description', seo.description)
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', seo.canonical)

  // Route-specific structured data (replaces the previous route's block).
  const old = document.getElementById('seo-ldjson')
  if (old) old.remove()
  let data = null
  if (route === 'tools') {
    data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'DARK WORLD Free Tools',
      itemListElement: TOOLS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'SoftwareApplication',
          name: t.name,
          applicationCategory: t.type === 'ISO' ? 'OperatingSystem' : 'MobileApplication',
          operatingSystem: t.type === 'ISO' ? 'Windows' : 'Android',
          downloadUrl: t.url,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
        },
      })),
    }
  } else if (route === 'home') {
    data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'DARK WORLD Latest Videos',
      itemListElement: LATEST_VIDEOS.map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'VideoObject',
          name: v.title,
          thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
          contentUrl: watchUrl(v.id),
          embedUrl: `https://www.youtube.com/embed/${v.id}`,
        },
      })),
    }
  }
  if (data) {
    const script = document.createElement('script')
    script.id = 'seo-ldjson'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(data)
    document.head.appendChild(script)
  }
}

function ToolsBanner({ onNavigate }) {
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • FREE TOOLS STORE</span>
          <h2>ফ্রি টুলস — এক ক্লিকে ডাউনলোড</h2>
          <p>
            DARK WORLD-এর তৈরি অ্যাপ আর টুল — DARK TOOLS, SEO Analyzer, Win10 Lite ISO সহ সবকিছু
            সম্পূর্ণ ফ্রি, সরাসরি GitHub থেকে।
          </p>
        </div>
        <a
          className="btn btn-primary"
          href="/tools"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/tools')
          }}
        >
          টুলস দেখো
        </a>
      </div>
    </section>
  )
}

function MessengerBanner() {
  return (
    <section className="section">
      <div className="messenger-banner reveal">
        <span className="messenger-icon-chip">
          <MessengerIcon />
        </span>
        <div className="messenger-banner-text">
          <span className="kicker">JOIN THE COMMUNITY • MESSENGER</span>
          <h2>আমাদের Messenger গ্রুপে জয়েন করুন</h2>
          <p>
            সাইবার সিকিউরিটি শিখুন এবং আমাদের সঙ্গে সরাসরি কানেক্টেড থাকুন — নতুন ভিডিও,
            টিপস আর প্রশ্নোত্তর, সব এক জায়গায়।
          </p>
        </div>
        <a
          className="btn btn-primary"
          href={MESSENGER_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessengerIcon /> Messenger গ্রুপে জয়েন করুন
        </a>
      </div>
      <div className="facebook-card reveal">
        <span className="facebook-avatar" aria-hidden="true">
          h
        </span>
        <div className="facebook-card-text">
          <strong>h4x007</strong>
          <span>Facebook-এ ফলো করুন</span>
        </div>
        <a
          className="btn btn-primary"
          href={FACEBOOK_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FacebookIcon /> Follow
        </a>
      </div>
    </section>
  )
}

function LearnBanner({ onNavigate }) {
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • CYBER SECURITY LEARNING</span>
          <h2>একদম শুরু থেকে শেখো — বেসিক গাইড</h2>
          <p>
            Kali Linux-এর বেসিক কমান্ড থেকে Nmap, Metasploit, SQLMap-এর মতো গুরুত্বপূর্ণ টুলগুলোর
            ব্যবহার — বাংলায়, ধাপে ধাপে, কপি করার মতো কমান্ডসহ।
          </p>
        </div>
        <a
          className="btn btn-primary"
          href="/learn"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/learn')
          }}
        >
          শেখা শুরু করো
        </a>
      </div>
    </section>
  )
}

function SubscriberBand() {
  return (
    <section className="section">
      <div className="subscriber-band reveal">
        <div>
          <span className="kicker">CHANNEL STATS</span>
          <h2>{CHANNEL.subscribers}+ সাবস্ক্রাইবার • {CHANNEL.totalVideos} ভিডিও • {CHANNEL.totalViews.toLocaleString()}+ ভিউ</h2>
          <p>সর্বশেষ আপডেট: {viewsUpdatedLabel()} (প্রতি ঘণ্টায় সিঙ্ক হয়)</p>
        </div>
        <a className="btn btn-primary" href={`${CHANNEL.url}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer">
          Subscribe করো
        </a>
      </div>
    </section>
  )
}

function NotifyBanner() {
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">নতুন ভিডিওর খবর পাও</span>
          <h2>নতুন ভিডিও এলে সবার আগে জানো</h2>
          <p>YouTube-এ Subscribe করে বেল আইকন চালু করো, আর Messenger গ্রুপে জয়েন করো — নতুন ভিডিও ও টিপস সরাসরি পেয়ে যাবে।</p>
        </div>
        <div className="btn-row">
          <a className="btn btn-primary" href={`${CHANNEL.url}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer">
            YouTube Subscribe
          </a>
          <a className="btn btn-ghost" href={MESSENGER_GROUP_URL} target="_blank" rel="noopener noreferrer">
            <MessengerIcon /> Messenger গ্রুপ
          </a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [route, setRoute] = useState(getRoute)

  // Legacy hash URLs (#/tools, #/learn) -> real paths, no reload.
  useEffect(() => {
    const hash = window.location.hash
    if (hash === '#/tools' || hash === '#/learn' || hash === '#/') {
      const path = hash === '#/' ? '/' : hash.slice(1)
      window.history.replaceState(null, '', path)
      setRoute(getRoute())
    }
  }, [])

  function navigate(path) {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path)
    }
    setRoute(getRoute())
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const onPop = () => setRoute(getRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    applySeo(route === 'blog-article' ? 'blog' : route)
  }, [route])

  useEffect(() => {
    let io
    const t = window.setTimeout(() => {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible')
              io.unobserve(entry.target)
            }
          }
        },
        { threshold: 0.12 },
      )
      document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    }, 60)
    return () => {
      window.clearTimeout(t)
      if (io) io.disconnect()
    }
  }, [route])

  function goSection(id) {
    if (route !== 'home') navigate('/')
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
  }

  return (
    <div className="app">
      <GravityCanvas />
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <Navbar onSection={goSection} onNavigate={navigate} />
      <main>
        {route === 'learn' ? (
          <Learning />
        ) : route === 'tools' ? (
          <Tools />
        ) : route === 'blog' || route === 'blog-article' ? (
          <Blog slug={blogSlug()} onNavigate={navigate} />
        ) : route === 'utilities' ? (
          <Utilities />
        ) : (
          <>
            <Hero />
            <SubscriberBand />
            <LeaderboardAd />
            <div className="dark-band">
              <Categories />
            </div>
            <LearnBanner onNavigate={navigate} />
            <NativeAd />
            <ToolsBanner onNavigate={navigate} />
            <LatestVideos />
            <MidPageAds />
            <PopularVideos />
            <AllVideos />
            <Achievements />
            <BlogTeaser onNavigate={navigate} />
            <NotifyBanner />
            <MessengerBanner />
            <SideAds />
            <About />
          </>
        )}
        {route !== 'home' && (
          <>
            <LeaderboardAd />
            <NativeAd />
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
