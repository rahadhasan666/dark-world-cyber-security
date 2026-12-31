import { useEffect, useState } from 'react'
import GravityCanvas from './components/GravityCanvas.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import Learning from './components/Learning.jsx'
import ToolPage from './components/ToolPage.jsx'
import { TOOLS as LEARN_TOOLS } from './data/learning.js'
import { toolFaq, toolNameBySlug, toolSeo } from './data/toolPages.js'
import Tools from './components/Tools.jsx'
import Blog, { BlogTeaser } from './components/Blog.jsx'
import AdSenseAd from './components/Ads.jsx'
import Utilities from './components/Utilities.jsx'
import Terminal from './components/Terminal.jsx'
import { Glossary, GlossaryTerm, Roadmap, VideoPage } from './components/Explore.jsx'
import { GLOSSARY } from './data/glossary.js'
import { VIDEOS } from './data/videos.js'
import { FacebookIcon, MessengerIcon } from './components/icons.jsx'
import { AllVideos, LatestVideos, PopularVideos } from './components/Videos.jsx'
import Achievements from './components/Achievements.jsx'
import { About, Footer } from './components/About.jsx'
import { CHANNEL, LATEST_VIDEOS, viewsUpdatedLabel, watchUrl } from './data/videos.js'
import { TOOLS } from './data/tools.js'
import { ARTICLES } from './data/blog.js'
import { BLOG_EN } from './data/en.js'
import { LangContext, langFromPath, stripLang, useLang } from './i18n.jsx'
import { BackToTop, GlobalSearch, MusicPlayer, ScrollProgress, useCardTilt } from './components/Polish.jsx'
import Cursor from './components/Cursor.jsx'
import Ctf from './components/Ctf.jsx'
import Typing from './components/Typing.jsx'
import LabSim from './components/LabSim.jsx'
import LabHub, { KaliLab } from './components/Lab.jsx'
import Mikrotik from './components/Mikrotik.jsx'
import { AboutPage, ContactPage, CookieConsent, DisclaimerPage, PrivacyPage, TermsPage } from './components/Legal.jsx'
import { InstallPrompt, SoundToggle, useClickSound, useMagneticSpotlight, useScrollParallax } from './components/Fx.jsx'

const SITE = 'https://www.darkworld.cv'

const MESSENGER_GROUP_URL =
  'https://m.me/cm/JgjfNIkmivh-lOHs/?send_source=cm%3Acopy_invite_link'

const FACEBOOK_PROFILE_URL = 'https://www.facebook.com/h4x007'

const ROUTE_SEO = {
  home: {
    title: 'DARK WORLD Cyber Security | Rahad Hasan — বাংলায় সাইবার সিকিউরিটি শেখো',
    description:
      'DARK WORLD Cyber Security — বাংলায় সাইবার সিকিউরিটি শেখো: Kali Linux, Ethical Hacking, Cyber Awareness টিউটোরিয়াল, আর ফ্রি টুলস (APK, ISO, ZIP) ডাউনলোড। LEARN | EXPLORE | SECURE — Mohammad Rahad Hasan (রাহাদ হাসান)।',
    canonical: `${SITE}/`,
  },
  tools: {
    title: 'Free Tools — APK, ISO, ZIP ফ্রি ডাউনলোড | DARK WORLD Cyber Security',
    description:
      'DARK WORLD-এর ফ্রি টুলস স্টোর — DARK TOOLS, SEO Analyzer, RSSS Blood সহ APK ও ZIP ফাইল এক ক্লিকে ডাউনলোড করো, সম্পূর্ণ ফ্রি। সব ফাইল সরাসরি GitHub থেকে।',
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
  terminal: {
    title: 'Kali Linux Terminal Simulator Online — বাংলায় প্র্যাকটিস | DARK WORLD',
    description: 'ব্রাউজারেই Kali Linux টার্মিনাল সিমুলেটর — nmap, sqlmap, ls, sudo কমান্ড টাইপ করে ডেমো আউটপুট দেখো, সঙ্গে Nmap ও SQLMap কমান্ড বিল্ডার। সম্পূর্ণ নিরাপদ ডেমো, বাংলায়।',
    canonical: `${SITE}/terminal`,
  },
  roadmap: {
    title: 'সাইবার সিকিউরিটি রোডম্যাপ — শূন্য থেকে হিরো (বাংলা) | DARK WORLD',
    description: 'সাইবার সিকিউরিটি শেখার ৭ ধাপের রোডম্যাপ: বেসিক, নেটওয়ার্কিং, Kali Linux, টুলস, ওয়েব সিকিউরিটি, ল্যাব প্র্যাকটিস ও ক্যারিয়ার — বাংলায় ধাপে ধাপে।',
    canonical: `${SITE}/roadmap`,
  },
  glossary: {
    title: 'সাইবার সিকিউরিটি গ্লোসারি — ফিশিং কী, ম্যালওয়্যার কী? | DARK WORLD',
    description: '৫০+ সাইবার সিকিউরিটি শব্দের সহজ বাংলা ব্যাখ্যা — ফিশিং কী, ম্যালওয়্যার কী, VPN কী, হ্যাশ কী, DDoS কী — সব এক পেজে, সার্চসহ।',
    canonical: `${SITE}/glossary`,
  },
  ctf: {
    title: 'CTF খেলো — ফ্ল্যাগ ধরো, কুইজ খেলো (বাংলা) | DARK WORLD',
    description: 'বাংলায় বিগিনার CTF চ্যালেঞ্জ — Base64, Caesar, Hex, ROT13, Binary, Morse ফ্ল্যাগ ধরো, পয়েন্ট জমাও, স্কোরের ছবি শেয়ার করো। সঙ্গে ১৫ প্রশ্নের সাইবার কুইজ।',
    canonical: `${SITE}/ctf`,
  },
  lab: {
    title: 'ল্যাব টেস্টিং — Kali, 2D সিমুলেশন ও MikroTik লার্নিং | DARK WORLD',
    description: 'সব হাতে-কলমে ল্যাব এক জায়গায়: Kali Linux ল্যাব টেস্টিং, 2D নেটওয়ার্ক সিমুলেশন, MikroTik ডেমো কনফিগার শেখা, টার্মিনাল, CTF ও টাইপিং — বাংলায়, নিরাপদ ডেমো।',
    canonical: `${SITE}/lab`,
  },
  'lab-sim': {
    title: '2D নেটওয়ার্ক সিমুলেশন — ফায়ারওয়াল ডিফেন্স লাইভ | DARK WORLD',
    description: 'সিরিয়াল সাজানো 2D নেটওয়ার্ক: হ্যাকার, ইন্টারনেট, রাউটার, ফায়ারওয়াল, ওয়েব/ডাটাবেস/মেইল সার্ভার। Nmap, Metasploit, DDoS ও পাসওয়ার্ড অনুমান ফায়ারওয়াল কীভাবে আটকায় — লাইভ সিমুলেশনে, বাংলায়।',
    canonical: `${SITE}/lab/simulation`,
  },
  'lab-mikrotik': {
    title: 'MikroTik লার্নিং — ডেমো রাউটারে কনফিগার শেখো | DARK WORLD',
    description: 'ডেমো MikroTik-এ লগইন করে WinBox স্টাইলে শেখো: Interfaces, DHCP, DNS, NAT Masquerade, Firewall, Queue, Hotspot, Wireless — গাইডেড লেসন A–Z, বাংলায়।',
    canonical: `${SITE}/lab/mikrotik`,
  },
  'lab-kali': {
    title: 'Kali Linux ল্যাব টেস্টিং — টার্মিনাল ও টুল প্র্যাকটিস | DARK WORLD',
    description: 'Kali Linux ল্যাব টেস্টিং: টার্মিনাল সিমুলেটর, ২১টি টুল গাইড, ডিফেন্স সিমুলেশন ও CTF — নিজের ল্যাবে নিরাপদ প্র্যাকটিস, বাংলায়।',
    canonical: `${SITE}/lab/kali`,
  },
  typing: {
    title: 'টাইপিং স্পিড টেস্ট — বাংলা ও English WPM | DARK WORLD',
    description: 'টার্মিনাল স্টাইলে টাইপিং স্পিড টেস্ট — ৬০ সেকেন্ডে বাংলা ও English টাইপ করে WPM আর নির্ভুলতা দেখো, স্কোরের ছবি শেয়ার করো।',
    canonical: `${SITE}/typing`,
  },
  learn: {
    title: 'Cyber Security Learning — Kali Linux বেসিক কমান্ড ও টুল গাইড (বাংলায়) | DARK WORLD',
    description:
      'একদম শুরু থেকে সাইবার সিকিউরিটি শেখো — Kali Linux বেসিক কমান্ড, Nmap, Metasploit, SQLMap সহ গুরুত্বপূর্ণ টুলের ব্যবহার, বাংলায়, কপি করার মতো কমান্ডসহ।',
    canonical: `${SITE}/learn`,
  },
  privacy: {
    title: 'গোপনীয়তা নীতি — Privacy Policy | DARK WORLD',
    description: 'DARK WORLD (darkworld.cv)-এর গোপনীয়তা নীতি — কুকিজ, Google AdSense বিজ্ঞাপন, localStorage ও তোমার তথ্য কীভাবে ব্যবহার হয়।',
    canonical: `${SITE}/privacy`,
  },
  about: {
    title: 'DARK WORLD সম্পর্কে — About | Rahad Hasan',
    description: 'DARK WORLD | CYBER SECURITY সম্পর্কে — বাংলাদেশ থেকে বাংলায় সাইবার সিকিউরিটি শেখার চ্যানেল ও ওয়েবসাইট, মোহাম্মদ রাহাদ হাসান। LEARN | EXPLORE | SECURE।',
    canonical: `${SITE}/about`,
  },
  contact: {
    title: 'যোগাযোগ — Contact | DARK WORLD',
    description: 'DARK WORLD-এর সঙ্গে যোগাযোগ করো — ইমেইল, YouTube, Messenger গ্রুপ, Facebook ও GitHub।',
    canonical: `${SITE}/contact`,
  },
  terms: {
    title: 'ব্যবহারের শর্তাবলি — Terms of Use | DARK WORLD',
    description: 'darkworld.cv ব্যবহারের শর্তাবলি — শিক্ষামূলক ব্যবহার, অনুমোদিত টেস্টিং, ডাউনলোড ও বিজ্ঞাপন সংক্রান্ত নিয়ম।',
    canonical: `${SITE}/terms`,
  },
  disclaimer: {
    title: 'দায়মুক্তি ঘোষণা — Disclaimer | DARK WORLD',
    description: 'DARK WORLD-এর দায়মুক্তি ঘোষণা — সব কন্টেন্ট শুধু শিক্ষা ও সচেতনতার জন্য, অনুমতি ছাড়া টেস্ট করা নিষেধ।',
    canonical: `${SITE}/disclaimer`,
  },
}

function getRoute() {
  const path = stripLang(window.location.pathname).replace(/\/$/, '') || '/'
  if (path === '/learn') return 'learn'
  if (path.startsWith('/learn/')) return 'learn-tool'
  if (path === '/tools') return 'tools'
  if (path === '/blog') return 'blog'
  if (path.startsWith('/blog/')) return 'blog-article'
  if (path === '/utilities') return 'utilities'
  if (path === '/ctf') return 'ctf'
  if (path === '/typing') return 'typing'
  if (path === '/lab') return 'lab'
  if (path === '/lab/simulation' || path === '/lab3d') return 'lab-sim'
  if (path === '/lab/mikrotik') return 'lab-mikrotik'
  if (path === '/lab/kali') return 'lab-kali'
  if (path === '/terminal') return 'terminal'
  if (path === '/roadmap') return 'roadmap'
  if (path === '/glossary') return 'glossary'
  if (path.startsWith('/glossary/')) return 'glossary-term'
  if (path.startsWith('/video/')) return 'video'
  if (path === '/privacy') return 'privacy'
  if (path === '/about') return 'about'
  if (path === '/contact') return 'contact'
  if (path === '/terms') return 'terms'
  if (path === '/disclaimer') return 'disclaimer'
  if (path === '/') return 'home'
  // Fun trap (2026-12-24): admin/config probing gets a playful
  // AI-agent warning instead of the friendly 404.
  const probe = `${window.location.pathname}${window.location.search}`.toLowerCase()
  if (/(admin|wp-login|login|phpmyadmin|\.env|\.git|config|cpanel|xmlrpc|wp-content|wp-includes|shell|backup|dashboard|panel|\.sql|\.bak|passwd|credentials|secret)/.test(probe)) return 'trap'
  return 'notfound'
}

function toolSlug() {
  const path = stripLang(window.location.pathname).replace(/\/$/, '')
  return path.startsWith('/learn/') ? decodeURIComponent(path.slice(7)) : null
}

function glossarySlug() {
  const path = stripLang(window.location.pathname).replace(/\/$/, '')
  return path.startsWith('/glossary/') ? decodeURIComponent(path.slice(10)) : null
}

function videoId() {
  const path = stripLang(window.location.pathname).replace(/\/$/, '')
  return path.startsWith('/video/') ? decodeURIComponent(path.slice(7)) : null
}

function blogSlug() {
  const path = stripLang(window.location.pathname).replace(/\/$/, '')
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

const ROUTE_SEO_EN = {
  home: { title: 'DARK WORLD Cyber Security | Rahad Hasan — Kali Linux & Ethical Hacking', description: 'DARK WORLD Cyber Security — learn cybersecurity: Kali Linux, ethical hacking and cyber awareness tutorials, plus free tools (APK, ISO, ZIP) to download. LEARN | EXPLORE | SECURE — Rahad Hasan.', path: '/en' },
  tools: { title: 'Free Tools — APK, ISO, ZIP Free Download | DARK WORLD Cyber Security', description: 'The DARK WORLD free tools store — DARK TOOLS, SEO Analyzer, RSSS Blood and more APK and ZIP files, one-click free download straight from GitHub.', path: '/en/tools' },
  blog: { title: 'Blog — Cybersecurity Guides | DARK WORLD', description: 'Written guides on Kali Linux, SQLMap, Scapy, Wi-Fi security, phishing awareness and password security — the DARK WORLD blog.', path: '/en/blog' },
  utilities: { title: 'Utility Tools — Password Checker, Hash, Base64, IP Checker | DARK WORLD', description: 'Free in-browser utilities: password strength checker, SHA hash generator, Base64 encode/decode, IP and DNS checker.', path: '/en/utilities' },
  terminal: { title: 'Kali Linux Terminal Simulator Online — Practice Commands | DARK WORLD', description: 'A Kali Linux terminal simulator in your browser — type nmap, sqlmap, ls, sudo and see demo output, plus Nmap and SQLMap command builders. Safe demo, no install.', path: '/en/terminal' },
  roadmap: { title: 'Cyber Security Roadmap — Zero to Hero | DARK WORLD', description: 'A 7-step cybersecurity learning roadmap: basics, networking, Kali Linux, tools, web security, lab practice and career — step by step.', path: '/en/roadmap' },
  glossary: { title: 'Cyber Security Glossary — What Is Phishing, Malware, VPN? | DARK WORLD', description: 'Simple explanations of 50+ cybersecurity terms — what is phishing, malware, VPN, hash, DDoS — all on one page with search.', path: '/en/glossary' },
  ctf: { title: 'Play CTF — Capture the Flag & Cyber Quiz | DARK WORLD', description: 'Beginner CTF challenges — Base64, Caesar, Hex, ROT13, Binary, Morse. Capture flags, earn points, download your score image. Plus a 15-question cyber quiz.', path: '/en/ctf' },
  lab: { title: 'Lab Testing — Kali, 2D Simulation & MikroTik Learning | DARK WORLD', description: 'All hands-on labs in one place: Kali Linux lab testing, 2D network simulation, MikroTik demo configuration, terminal, CTF and typing — safe demos.', path: '/en/lab' },
  'lab-sim': { title: '2D Network Simulation — Firewall Defense Live | DARK WORLD', description: 'Serial 2D network: hacker, internet, router, firewall, web/database/mail servers. Watch how the firewall stops Nmap, Metasploit, DDoS and password guessing live.', path: '/en/lab/simulation' },
  'lab-mikrotik': { title: 'MikroTik Learning — Configure a Demo Router | DARK WORLD', description: 'Log in to a demo MikroTik and learn WinBox-style: Interfaces, DHCP, DNS, NAT masquerade, Firewall, Queue, Hotspot, Wireless — guided lessons A-Z.', path: '/en/lab/mikrotik' },
  'lab-kali': { title: 'Kali Linux Lab Testing — Terminal & Tool Practice | DARK WORLD', description: 'Kali Linux lab testing: terminal simulator, 21 tool guides, defense simulation and CTF — safe practice in your own lab.', path: '/en/lab/kali' },
  typing: { title: 'Typing Speed Test — Bangla & English WPM | DARK WORLD', description: 'Terminal-style typing speed test — type Bangla and English for 60 seconds, see your WPM and accuracy, download your score image.', path: '/en/typing' },
  learn: { title: 'Cyber Security Learning — Kali Linux Commands & Tool Guides | DARK WORLD', description: 'Learn cybersecurity from zero — Kali Linux basic commands and guides to Nmap, Metasploit, SQLMap and more, with copyable commands.', path: '/en/learn' },
  privacy: { title: 'Privacy Policy | DARK WORLD Cyber Security', description: 'Privacy policy of DARK WORLD (darkworld.cv) — cookies, Google AdSense advertising, localStorage and how your information is handled.', path: '/en/privacy' },
  about: { title: 'About DARK WORLD | Rahad Hasan', description: 'About DARK WORLD | CYBER SECURITY — an educational cybersecurity channel and website from Bangladesh by Mohammad Rahad Hasan. LEARN | EXPLORE | SECURE.', path: '/en/about' },
  contact: { title: 'Contact Us | DARK WORLD Cyber Security', description: 'Contact DARK WORLD — email, YouTube, Messenger group, Facebook and GitHub.', path: '/en/contact' },
  terms: { title: 'Terms of Use | DARK WORLD Cyber Security', description: 'Terms of use for darkworld.cv — educational use, authorised testing, downloads and advertising.', path: '/en/terms' },
  disclaimer: { title: 'Disclaimer | DARK WORLD Cyber Security', description: 'DARK WORLD disclaimer — all content is for education and awareness only; no testing without permission.', path: '/en/disclaimer' },
}

const FAQ = {
  bn: [
    ['সাইবার সিকিউরিটি শেখা শুরু করব কীভাবে?', 'প্রথমে Kali Linux ইনস্টল করে বেসিক কমান্ড শেখো, তারপর Nmap-এর মতো একটি টুল দিয়ে শুরু করো। DARK WORLD-এর Learning পেজে ধাপে ধাপে গাইড ও কপি করার মতো কমান্ড সাজানো আছে — সব প্র্যাকটিস নিজের ল্যাবে।'],
    ['Kali Linux শিখতে কি প্রোগ্রামিং জানা লাগবে?', 'শুরুতে লাগবে না। বেসিক কমান্ড আর নেটওয়ার্কের ধারণা দিয়েই শুরু করা যায়। পরে Python শিখলে Scapy-র মতো টুলে আরও গভীরে যাওয়া যায়।'],
    ['Ethical hacking শেখা কি বৈধ?', 'নিজের সিস্টেমে বা লিখিত অনুমতি নিয়ে টেস্ট করা বৈধ এবং এটাই ethical hacking। অনুমতি ছাড়া অন্যের সাইট, অ্যাকাউন্ট বা নেটওয়ার্কে টেস্ট করা অপরাধ।'],
    ['DARK WORLD-এর টুলস কি ফ্রি?', 'হ্যাঁ, Free Tools স্টোরের সব APK, ISO ও ZIP ফাইল সম্পূর্ণ ফ্রি, সরাসরি GitHub থেকে এক ক্লিকে ডাউনলোড করা যায়।'],
  ],
  en: [
    ['How do I start learning cybersecurity?', 'Install Kali Linux, learn the basic commands, then start with one tool like Nmap. The DARK WORLD Learning page has step-by-step guides with copyable commands — always practise in your own lab.'],
    ['Do I need programming to learn Kali Linux?', 'Not at the start. Basic commands and networking concepts are enough to begin. Learning Python later unlocks deeper tools like Scapy.'],
    ['Is learning ethical hacking legal?', 'Testing your own systems, or systems with written permission, is legal — that is ethical hacking. Testing others’ sites, accounts or networks without permission is a crime.'],
    ['Are DARK WORLD tools free?', 'Yes — every APK, ISO and ZIP in the Free Tools store is completely free, one-click download straight from GitHub.'],
  ],
}

// Full ISO 8601 datetime with Bangladesh timezone (+06:00) for structured
// data — Google Search Console flags date-only uploadDate values.
// Parses '21 Dec 2026' by hand so locale/timezone never shifts the day.
const MONTHS = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }
function isoDateTimeBD(dateStr) {
  const m = String(dateStr || '').trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/)
  if (m && MONTHS[m[2]]) return `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, '0')}T00:00:00+06:00`
  const iso = String(dateStr || '').trim().match(/^(\d{4}-\d{2}-\d{2})$/)
  if (iso) return `${iso[1]}T00:00:00+06:00`
  return '2026-12-24T00:00:00+06:00'
}

function applySeo(route, lang = 'bn', slug = null, tSlug = null, gSlug = null, vId = null) {
  const base = ROUTE_SEO[route] || ROUTE_SEO.home
  let seo = lang === 'en'
    ? { ...(ROUTE_SEO_EN[route] || ROUTE_SEO_EN.home), canonical: SITE + (ROUTE_SEO_EN[route] || ROUTE_SEO_EN.home).path }
    : base
  const article = route === 'blog-article' && slug ? ARTICLES.find((a) => a.slug === slug) : null
  const tool = route === 'learn-tool' && tSlug ? LEARN_TOOLS.find((t) => t.name === toolNameBySlug(tSlug)) : null
  if (route === 'learn-tool' && !tool) route = 'notfound'
  if (tool) {
    const ts = toolSeo(tool, lang)
    seo.title = ts.title
    seo.description = ts.description
    seo.canonical = SITE + (lang === 'en' ? `/en/learn/${tSlug}` : `/learn/${tSlug}`)
  }
  if (article) {
    const loc = lang === 'en' && BLOG_EN[article.slug] ? { ...article, ...BLOG_EN[article.slug] } : article
    seo.title = `${loc.title} | DARK WORLD`
    seo.description = loc.excerpt
    seo.canonical = SITE + (lang === 'en' ? `/en/blog/${article.slug}` : `/blog/${article.slug}`)
  }
  const gTerm = route === 'glossary-term' && gSlug ? GLOSSARY.find((g) => g.slug === gSlug) : null
  if (route === 'glossary-term' && !gTerm) route = 'notfound'
  if (gTerm) {
    seo.title = lang === 'en' ? `What Is ${gTerm.term}? — Cyber Security Glossary | DARK WORLD` : `${gTerm.term} কী? সহজ বাংলায় ব্যাখ্যা | DARK WORLD`
    seo.description = (lang === 'en' ? gTerm.en : gTerm.bn).slice(0, 160)
    seo.canonical = SITE + (lang === 'en' ? `/en/glossary/${gTerm.slug}` : `/glossary/${gTerm.slug}`)
  }
  const video = route === 'video' && vId ? VIDEOS.find((v) => v.id === vId) : null
  if (route === 'video' && !video) route = 'notfound'
  if (video) {
    seo.title = `${video.title} | DARK WORLD`
    seo.description = lang === 'en'
      ? `Watch: ${video.title} — a DARK WORLD | CYBER SECURITY tutorial (${video.duration}). Learn cybersecurity step by step.`
      : `দেখো: ${video.title} — DARK WORLD | CYBER SECURITY টিউটোরিয়াল (${video.duration})। বাংলায় সাইবার সিকিউরিটি শেখো ধাপে ধাপে।`
    seo.canonical = SITE + (lang === 'en' ? `/en/video/${video.id}` : `/video/${video.id}`)
  }
  document.documentElement.lang = lang
  setMeta('property', 'og:locale', lang === 'en' ? 'en_US' : 'bn_BD')
  // hreflang alternates for this route
  const bnPath = article ? `/blog/${article.slug}` : tool ? `/learn/${tSlug}` : gTerm ? `/glossary/${gTerm.slug}` : video ? `/video/${video.id}` : (ROUTE_SEO[route]?.canonical || base.canonical).replace(SITE, '') || '/'
  const enPath = bnPath === '/' ? '/en' : `/en${bnPath}`
  for (const [hl, href] of [['bn', SITE + bnPath], ['en', SITE + enPath], ['x-default', SITE + bnPath]]) {
    let l = document.querySelector(`link[rel="alternate"][hreflang="${hl}"]`)
    if (!l) { l = document.createElement('link'); l.rel = 'alternate'; l.hreflang = hl; document.head.appendChild(l) }
    l.href = href
  }
  document.title = seo.title
  setMeta('name', 'description', seo.description)
  setMeta('property', 'og:type', article || tool ? 'article' : 'website')
  setMeta('name', 'robots', (route === 'notfound' || route === 'trap') ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1')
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
  } else if (article) {
    const loc = lang === 'en' && BLOG_EN[article.slug] ? { ...article, ...BLOG_EN[article.slug] } : article
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: loc.title,
          description: loc.excerpt,
          inLanguage: lang,
          datePublished: '2026-12-24T00:00:00+06:00',
          dateModified: '2026-12-24T00:00:00+06:00',
          mainEntityOfPage: seo.canonical,
          image: article.image ? `${SITE}${article.image}` : `${SITE}/og-image.jpg`,
          author: { '@type': 'Person', name: 'Rahad Hasan', url: 'https://rahadhasan.iam.bd' },
          publisher: { '@id': `${SITE}/#org` },
        },
        ...(article.howto ? [{ '@type': 'HowTo', name: loc.title, description: loc.excerpt, inLanguage: lang,
          step: loc.body.map(([h, p], i) => ({ '@type': 'HowToStep', position: i + 1, name: h, text: p })) }] : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'DARK WORLD', item: SITE + (lang === 'en' ? '/en' : '/') },
            { '@type': 'ListItem', position: 2, name: lang === 'en' ? 'Blog' : 'ব্লগ', item: SITE + (lang === 'en' ? '/en/blog' : '/blog') },
            { '@type': 'ListItem', position: 3, name: loc.title, item: seo.canonical },
          ],
        },
      ],
    }
  } else if (tool) {
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          headline: seo.title,
          description: seo.description,
          inLanguage: lang,
          datePublished: '2026-12-24T00:00:00+06:00',
          dateModified: '2026-12-24T00:00:00+06:00',
          mainEntityOfPage: seo.canonical,
          image: SITE + (tool.img || '/og-image.jpg'),
          author: { '@type': 'Person', name: 'Rahad Hasan', url: 'https://rahadhasan.iam.bd' },
          publisher: { '@id': `${SITE}/#org` },
          about: { '@type': 'SoftwareApplication', name: tool.name, applicationCategory: 'SecurityApplication', operatingSystem: 'Kali Linux' },
        },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: toolFaq(tool, lang).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'DARK WORLD', item: SITE + (lang === 'en' ? '/en' : '/') },
            { '@type': 'ListItem', position: 2, name: 'Learning', item: SITE + (lang === 'en' ? '/en/learn' : '/learn') },
            { '@type': 'ListItem', position: 3, name: tool.name, item: seo.canonical },
          ],
        },
      ],
    }
  } else if (gTerm) {
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'DefinedTerm', name: gTerm.term, description: lang === 'en' ? gTerm.en : gTerm.bn, inLanguage: lang, url: seo.canonical, inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'DARK WORLD Cyber Security Glossary', url: SITE + (lang === 'en' ? '/en/glossary' : '/glossary') } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DARK WORLD', item: SITE + (lang === 'en' ? '/en' : '/') },
          { '@type': 'ListItem', position: 2, name: lang === 'en' ? 'Glossary' : 'গ্লোসারি', item: SITE + (lang === 'en' ? '/en/glossary' : '/glossary') },
          { '@type': 'ListItem', position: 3, name: gTerm.term, item: seo.canonical },
        ] },
      ],
    }
  } else if (route === 'glossary') {
    data = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'DARK WORLD Cyber Security Glossary', url: seo.canonical, inLanguage: lang,
      hasDefinedTerm: GLOSSARY.map((g) => ({ '@type': 'DefinedTerm', name: g.term, url: SITE + (lang === 'en' ? `/en/glossary/${g.slug}` : `/glossary/${g.slug}`) })) }
  } else if (video) {
    data = { '@context': 'https://schema.org', '@type': 'VideoObject', name: video.title, description: seo.description,
      thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`, contentUrl: watchUrl(video.id),
      embedUrl: `https://www.youtube.com/embed/${video.id}`, uploadDate: isoDateTimeBD(video.date),
      duration: 'PT' + video.duration.split(':').map((p, i, a) => p + (i === a.length - 1 ? 'S' : a.length - i === 3 ? 'H' : 'M')).join(''),
      publisher: { '@id': `${SITE}/#org` } }
  } else if (route === 'roadmap') {
    data = { '@context': 'https://schema.org', '@type': 'HowTo', name: seo.title, description: seo.description, inLanguage: lang,
      step: ['Basics', 'Networking', 'Linux & Kali', 'Kali Tools', 'Web Security', 'Practice Labs', 'Career'].map((n, i) => ({ '@type': 'HowToStep', position: i + 1, name: n })) }
  } else if (route === 'learn') {
    data = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: lang === 'en' ? 'Cyber Security Learning — Kali Linux Commands & Tool Guides' : 'সাইবার সিকিউরিটি শেখা — Kali Linux কমান্ড ও টুল গাইড',
      description: seo.description,
      inLanguage: lang,
      provider: { '@id': `${SITE}/#org` },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
    }
  } else if (route === 'home') {
    data = {
      '@context': 'https://schema.org',
      '@graph': [
      {
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: FAQ[lang].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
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
          uploadDate: isoDateTimeBD(v.date),
          description: v.title,
        },
      })),
      },
      ],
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
  const { L, lp } = useLang()
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • FREE TOOLS STORE</span>
          <h2>{L('ফ্রি টুলস — এক ক্লিকে ডাউনলোড', 'Free Tools — One-Click Download')}</h2>
          <p>
            {L('DARK WORLD-এর তৈরি অ্যাপ আর টুল — DARK TOOLS, SEO Analyzer, RSSS Blood সহ সবকিছু সম্পূর্ণ ফ্রি, সরাসরি GitHub থেকে।', 'Apps and tools by DARK WORLD — DARK TOOLS, SEO Analyzer, RSSS Blood and more, completely free, straight from GitHub.')}
          </p>
        </div>
        <a
          className="btn btn-primary"
          href={lp('/tools')}
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/tools')
          }}
        >
          {L('টুলস দেখো', 'See Tools')}
        </a>
      </div>
    </section>
  )
}

function MessengerBanner() {
  const { L } = useLang()
  return (
    <section className="section">
      <div className="messenger-banner reveal">
        <span className="messenger-icon-chip">
          <MessengerIcon />
        </span>
        <div className="messenger-banner-text">
          <span className="kicker">JOIN THE COMMUNITY • MESSENGER</span>
          <h2>{L('আমাদের Messenger গ্রুপে জয়েন করুন', 'Join Our Messenger Group')}</h2>
          <p>
            {L('সাইবার সিকিউরিটি শিখুন এবং আমাদের সঙ্গে সরাসরি কানেক্টেড থাকুন — নতুন ভিডিও, টিপস আর প্রশ্নোত্তর, সব এক জায়গায়।', 'Learn cybersecurity and stay directly connected with us — new videos, tips and Q&A, all in one place.')}
          </p>
        </div>
        <a
          className="btn btn-primary"
          href={MESSENGER_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessengerIcon /> {L('Messenger গ্রুপে জয়েন করুন', 'Join Messenger Group')}
        </a>
      </div>
      <div className="facebook-card reveal">
        <span className="facebook-avatar" aria-hidden="true">
          h
        </span>
        <div className="facebook-card-text">
          <strong>h4x007</strong>
          <span>{L('Facebook-এ ফলো করুন', 'Follow on Facebook')}</span>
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
  const { L, lp } = useLang()
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • CYBER SECURITY LEARNING</span>
          <h2>{L('একদম শুরু থেকে শেখো — বেসিক গাইড', 'Learn From Zero — Beginner Guide')}</h2>
          <p>
            {L('Kali Linux-এর বেসিক কমান্ড থেকে Nmap, Metasploit, SQLMap-এর মতো গুরুত্বপূর্ণ টুলগুলোর ব্যবহার — বাংলায়, ধাপে ধাপে, কপি করার মতো কমান্ডসহ।', 'From Kali Linux basic commands to important tools like Nmap, Metasploit and SQLMap — step by step, with copyable commands.')}
          </p>
        </div>
        <a
          className="btn btn-primary"
          href={lp('/learn')}
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/learn')
          }}
        >
          {L('শেখা শুরু করো', 'Start Learning')}
        </a>
      </div>
    </section>
  )
}

function ExploreBanner({ onNavigate }) {
  const { L, lp } = useLang()
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">INTERACTIVE • LAB TESTING • TERMINAL • MIKROTIK</span>
          <h2>{L('হাতে-কলমে প্র্যাকটিস করো', 'Practice Hands-On')}</h2>
          <p>{L('Kali টার্মিনাল সিমুলেটরে কমান্ড চালাও, রোডম্যাপ ধরে ধাপে ধাপে শেখো, আর গ্লোসারিতে যেকোনো শব্দের মানে খুঁজে নাও।', 'Run commands in the Kali terminal simulator, follow the step-by-step roadmap, and look up any term in the glossary.')}</p>
        </div>
        <div className="btn-row">
          <a className="btn btn-primary" href={lp('/terminal')} onClick={go('/terminal')}>{L('টার্মিনাল খোলো', 'Open Terminal')}</a>
          <a className="btn btn-ghost" href={lp('/roadmap')} onClick={go('/roadmap')}>{L('রোডম্যাপ', 'Roadmap')}</a>
          <a className="btn btn-ghost" href={lp('/glossary')} onClick={go('/glossary')}>{L('গ্লোসারি', 'Glossary')}</a>
          <a className="btn btn-ghost" href={lp('/lab')} onClick={go('/lab')}>🧪 {L('ল্যাব টেস্টিং', 'Lab Testing')}</a>
        </div>
      </div>
    </section>
  )
}

function SubscriberBand() {
  const { L } = useLang()
  return (
    <section className="section">
      <div className="subscriber-band reveal">
        <div>
          <span className="kicker">CHANNEL STATS</span>
          <h2>{CHANNEL.subscribers}+ {L('সাবস্ক্রাইবার', 'subscribers')} • {CHANNEL.totalVideos} {L('ভিডিও', 'videos')} • {CHANNEL.totalViews.toLocaleString()}+ {L('ভিউ', 'views')}</h2>
          <p>{L('সর্বশেষ আপডেট:', 'Last updated:')} {viewsUpdatedLabel()} {L('(প্রতি ঘণ্টায় সিঙ্ক হয়)', '(syncs hourly)')}</p>
        </div>
        <a className="btn btn-primary" href={`${CHANNEL.url}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer">
          {L('Subscribe করো', 'Subscribe')}
        </a>
      </div>
    </section>
  )
}

function NotifyBanner() {
  const { L } = useLang()
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">{L('নতুন ভিডিওর খবর পাও', 'NEW VIDEO ALERTS')}</span>
          <h2>{L('নতুন ভিডিও এলে সবার আগে জানো', 'Be First to Know About New Videos')}</h2>
          <p>{L('YouTube-এ Subscribe করে বেল আইকন চালু করো, আর Messenger গ্রুপে জয়েন করো — নতুন ভিডিও ও টিপস সরাসরি পেয়ে যাবে।', 'Subscribe on YouTube, turn on the bell, and join the Messenger group — new videos and tips straight to you.')}</p>
        </div>
        <div className="btn-row">
          <a className="btn btn-primary" href={`${CHANNEL.url}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer">
            YouTube Subscribe
          </a>
          <a className="btn btn-ghost" href={MESSENGER_GROUP_URL} target="_blank" rel="noopener noreferrer">
            <MessengerIcon /> {L('Messenger গ্রুপ', 'Messenger Group')}
          </a>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const { L, lang } = useLang()
  return (
    <section className="section" id="faq">
      <div className="section-head reveal">
        <span className="kicker">FAQ</span>
        <h2>{L('সাধারণ প্রশ্ন — সাইবার সিকিউরিটি শেখা নিয়ে', 'FAQ — Learning Cyber Security')}</h2>
      </div>
      <div className="faq-list">
        {FAQ[lang].map(([q, a]) => (
          <details key={q} className="faq-item reveal">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function TrapPage({ onNavigate }) {
  const { L, lp } = useLang()
  return (
    <section className="section trap-page">
      <div className="trap-term" role="alert">
        <div className="trap-term-bar"><span /><span /><span /><em>ai-agent@darkworld: ~/trap</em></div>
        <p className="trap-line">$ probe detected → access denied</p>
        <h1>{L('এই ওয়েবসাইট AI এজেন্ট দ্বারা নিয়ন্ত্রিত, কোনো হিউম্যান দ্বারা না 🤖', 'This website is controlled by an AI agent, not a human 🤖')}</h1>
        <p className="trap-big">{L('তোর রাস্তা মাপ, এখান থেকে চলে যা!', 'Get lost, go away from here!')}</p>
        <p className="trap-sub">{L('এখানে কোনো অ্যাডমিন প্যানেল নেই — শেখার জিনিস আছে। সাইবার সিকিউরিটি শিখতে চাইলে হোমপেজ থেকে শুরু করো।', 'There is no admin panel here — only things to learn. Want cybersecurity? Start from the homepage.')}</p>
        <a className="btn btn-primary trap-btn" href={lp('/')} onClick={(e) => { e.preventDefault(); onNavigate('/') }}>{L('🏠 হোমপেজে ফিরে যাও', '🏠 Back to Home')}</a>
      </div>
    </section>
  )
}

function NotFound({ onNavigate }) {
  const { L, lp } = useLang()
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  return (
    <section className="section notfound">
      <span className="badge">404</span>
      <h1>{L('পেজটা পাওয়া যায়নি', 'Page Not Found')}</h1>
      <p>{L('লিংকটা ভুল হতে পারে, অথবা পেজটা সরানো হয়েছে। নিচের লিংক থেকে শুরু করো।', 'The link may be wrong, or the page has moved. Start from the links below.')}</p>
      <div className="btn-row">
        <a className="btn btn-primary" href={lp('/')} onClick={go('/')}>{L('হোমপেজ', 'Home')}</a>
        <a className="btn btn-ghost" href={lp('/learn')} onClick={go('/learn')}>Learning</a>
        <a className="btn btn-ghost" href={lp('/blog')} onClick={go('/blog')}>{L('ব্লগ', 'Blog')}</a>
        <a className="btn btn-ghost" href={lp('/tools')} onClick={go('/tools')}>Free Tools</a>
      </div>
    </section>
  )
}

export default function App() {
  const [route, setRoute] = useState(getRoute)
  // NOTE: lang MUST be declared before the hooks below that read it
  // (useScrollParallax) — using it earlier throws a TDZ ReferenceError
  // and blanks the whole app after the splash (2026-12-24 bug).
  const [lang, setLang] = useState(() => langFromPath(window.location.pathname))
  useCardTilt()
  useMagneticSpotlight()
  useScrollParallax(`${route}-${lang}`)
  useClickSound()

  // Loading screen: fade the inline splash out once the app is up.
  useEffect(() => {
    const el = document.getElementById('dw-loader')
    if (!el) return undefined
    const t = window.setTimeout(() => {
      el.classList.add('dw-loader-hide')
      window.setTimeout(() => el.remove(), 550)
    }, 650)
    return () => window.clearTimeout(t)
  }, [])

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
    // Keep the active language: internal paths get /en prefix in English.
    let target = path
    if (lang === 'en' && !path.startsWith('/en')) target = path === '/' ? '/en' : `/en${path}`
    if (lang === 'bn' && path.startsWith('/en')) target = stripLang(path)
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target)
    }
    setRoute(getRoute())
    window.scrollTo(0, 0)
  }


  function switchLang(next) {
    try { window.localStorage.setItem('dw-lang', next) } catch { /* ignore */ }
    const bare = stripLang(window.location.pathname)
    const target = next === 'en' ? (bare === '/' ? '/en' : `/en${bare}`) : bare
    window.history.pushState(null, '', target)
    setLang(next)
    setRoute(getRoute())
  }

  useEffect(() => {
    const onPop = () => { setRoute(getRoute()); setLang(langFromPath(window.location.pathname)) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    applySeo(route, lang, route === 'blog-article' ? blogSlug() : null, route === 'learn-tool' ? toolSlug() : null, route === 'glossary-term' ? glossarySlug() : null, route === 'video' ? videoId() : null)
  }, [route, lang])

  // Persisted language: if the visitor chose English before and lands on a
  // Bangla URL, take them to the English version of the same page.
  useEffect(() => {
    try {
      if (langFromPath(window.location.pathname) === 'bn' && window.localStorage.getItem('dw-lang') === 'en') {
        const bare = stripLang(window.location.pathname)
        window.history.replaceState(null, '', bare === '/' ? '/en' : `/en${bare}`)
        setLang('en')
        setRoute(getRoute())
      }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Scroll-reveal: MUST re-run on language switch too — the page-transition
  // key includes lang, so switching remounts every .reveal element fresh
  // (opacity:0) while route stays the same. Without lang here the new
  // elements were never observed and stayed invisible (2026-12-24 bug).
  // A MutationObserver also catches .reveal nodes added later in the same
  // page (search filters, quiz/CTF re-renders).
  useEffect(() => {
    let io
    let mo
    let safety
    const t = window.setTimeout(() => {
      // Fail-safe: no IntersectionObserver -> show everything.
      if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'))
        return
      }
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible')
              io.unobserve(entry.target)
            }
          }
        },
        // threshold 0: tall sections (taller than viewport) must still reveal.
        { threshold: 0, rootMargin: '0px 0px -4% 0px' },
      )
      // Fail-safe: anything already on screen must never stay invisible,
      // even if the observer somehow misses it.
      safety = window.setTimeout(() => {
        document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible')
        })
      }, 1600)
      let queued = false
      const observeAll = () => {
        queued = false
        document.querySelectorAll('.reveal:not(.visible)').forEach((el) => io.observe(el))
      }
      observeAll()
      mo = new MutationObserver(() => {
        if (!queued) { queued = true; window.requestAnimationFrame(observeAll) }
      })
      mo.observe(document.body, { childList: true, subtree: true })
    }, 60)
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(safety)
      if (mo) mo.disconnect()
      if (io) io.disconnect()
    }
  }, [route, lang])

  // Click water-ripple effect (2026-12-24): rings spread from the click
  // point, pointer-events none, removed after the animation.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const onClick = (e) => {
      for (let i = 0; i < 3; i += 1) {
        const ring = document.createElement('span')
        ring.className = 'click-ripple'
        ring.style.left = `${e.clientX}px`
        ring.style.top = `${e.clientY}px`
        ring.style.animationDelay = `${i * 0.14}s`
        document.body.appendChild(ring)
        window.setTimeout(() => ring.remove(), 1100 + i * 140)
      }
      const drop = document.createElement('span')
      drop.className = 'click-drop'
      drop.style.left = `${e.clientX}px`
      drop.style.top = `${e.clientY}px`
      document.body.appendChild(drop)
      window.setTimeout(() => drop.remove(), 500)
    }
    window.addEventListener('click', onClick, { passive: true })
    return () => window.removeEventListener('click', onClick)
  }, [])


  // Page title animation (2026-12-24): every page/section title rises
  // word-by-word with a 3D tilt, like the hero DARK WORLD letters.
  // Titles below the fold animate when scrolled into view.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const titles = document.querySelectorAll(
      'main .learn-hero h1, main .section-head h2, main .trap-term h1, main .notfound h1, main .term-hero h2',
    )
    const split = (el) => {
      if (el.dataset.split) return
      el.dataset.split = '1'
      let i = 0
      for (const node of [...el.childNodes]) {
        if (node.nodeType === 3 && node.textContent.trim()) {
          const frag = document.createDocumentFragment()
          for (const part of node.textContent.split(/(\s+)/)) {
            if (!part) continue
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); continue }
            const w = document.createElement('span')
            w.className = 'title-word'
            w.style.setProperty('--i', i); i += 1
            w.textContent = part
            frag.appendChild(w)
          }
          node.replaceWith(frag)
        } else if (node.nodeType === 1) {
          node.classList.add('title-word')
          node.style.setProperty('--i', i); i += 1
        }
      }
      el.classList.add('title-anim')
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { split(e.target); e.target.classList.add('title-in'); io.unobserve(e.target) }
      }
    }, { threshold: 0.35 })
    titles.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [route, lang])

  // Text hover highlight (2026-12-24): a theme-colour spotlight follows
  // the cursor over readable text. Desktop only; selection/copy untouched.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const SEL = 'main p, main h1, main h2, main h3, main h4, main li, main summary, main td, footer p, footer li'
    let current = null; let raf = 0; let last = null
    const apply = () => {
      raf = 0
      if (!last) return
      const el = last.target.closest?.(SEL)
      if (el !== current) {
        current?.classList.remove('text-spot')
        current = el || null
        current?.classList.add('text-spot')
      }
      if (current) {
        const r = current.getBoundingClientRect()
        current.style.setProperty('--tx', `${last.clientX - r.left}px`)
        current.style.setProperty('--ty', `${last.clientY - r.top}px`)
      }
    }
    const onMove = (e) => { last = e; if (!raf) raf = requestAnimationFrame(apply) }
    const onLeave = () => { current?.classList.remove('text-spot'); current = null }
    window.addEventListener('mousemove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      onLeave()
    }
  }, [])

  function goSection(id) {
    if (route !== 'home') navigate('/')
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
  }

  return (
    <LangContext.Provider value={lang}>
    <div className="app">
      <ScrollProgress />
      <Cursor />
      <GravityCanvas />
      <div className="aurora" aria-hidden="true"><span className="aurora-blob ab-1" /><span className="aurora-blob ab-2" /><span className="aurora-blob ab-3" /></div>
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <Navbar onSection={goSection} onNavigate={navigate} lang={lang} onSwitchLang={switchLang} />
      <main>
        <div className="page-transition" key={`${route}-${blogSlug() || toolSlug() || glossarySlug() || videoId() || ''}-${lang}`}>
        {route === 'trap' ? (
          <TrapPage onNavigate={navigate} />
        ) : route === 'notfound' || (route === 'learn-tool' && !toolNameBySlug(toolSlug())) || (route === 'glossary-term' && !GLOSSARY.some((g) => g.slug === glossarySlug())) || (route === 'video' && !VIDEOS.some((v) => v.id === videoId())) ? (
          <NotFound onNavigate={navigate} />
        ) : route === 'learn-tool' && toolNameBySlug(toolSlug()) ? (
          <ToolPage slug={toolSlug()} onNavigate={navigate} />
        ) : route === 'learn' ? (
          <Learning onNavigate={navigate} />
        ) : route === 'tools' ? (
          <Tools />
        ) : route === 'blog' || route === 'blog-article' ? (
          <Blog slug={blogSlug()} onNavigate={navigate} />
        ) : route === 'utilities' ? (
          <Utilities />
        ) : route === 'ctf' ? (
          <Ctf />
        ) : route === 'typing' ? (
          <Typing />
        ) : route === 'lab' ? (
          <LabHub onNavigate={navigate} />
        ) : route === 'lab-sim' ? (
          <LabSim />
        ) : route === 'lab-mikrotik' ? (
          <Mikrotik />
        ) : route === 'lab-kali' ? (
          <KaliLab onNavigate={navigate} />
        ) : route === 'terminal' ? (
          <Terminal onNavigate={navigate} />
        ) : route === 'roadmap' ? (
          <Roadmap onNavigate={navigate} />
        ) : route === 'glossary' ? (
          <Glossary onNavigate={navigate} />
        ) : route === 'glossary-term' && GLOSSARY.some((g) => g.slug === glossarySlug()) ? (
          <GlossaryTerm slug={glossarySlug()} onNavigate={navigate} />
        ) : route === 'video' && VIDEOS.some((v) => v.id === videoId()) ? (
          <VideoPage id={videoId()} onNavigate={navigate} />
        ) : route === 'privacy' ? (
          <PrivacyPage />
        ) : route === 'about' ? (
          <AboutPage />
        ) : route === 'contact' ? (
          <ContactPage />
        ) : route === 'terms' ? (
          <TermsPage />
        ) : route === 'disclaimer' ? (
          <DisclaimerPage />
        ) : (
          <>
            <Hero onNavigate={navigate} />
            <SubscriberBand />
            <div className="dark-band">
              <Categories />
            </div>
            <LatestVideos onNavigate={navigate} />
            <AdSenseAd placement="home-after-latest" />
            <LearnBanner onNavigate={navigate} />
            <ExploreBanner onNavigate={navigate} />
            <ToolsBanner onNavigate={navigate} />
            <PopularVideos onNavigate={navigate} />
            <AllVideos onNavigate={navigate} />
            <BlogTeaser onNavigate={navigate} />
            <AdSenseAd placement="home-after-blog" />
            <Achievements />
            <FaqSection />
            <NotifyBanner />
            <MessengerBanner />
            <AdSenseAd placement="home-multiplex" format="autorelaxed" slot="5729733466" />
            <About />
          </>
        )}
        {route !== 'home' && (
          <>
          </>
        )}
        </div>
      </main>
      <Footer onNavigate={navigate} />
      <CookieConsent onNavigate={navigate} />
      {route !== 'ctf' && (
        <a className="ctf-float" href={lang === 'en' ? '/en/ctf' : '/ctf'}
          onClick={(e) => { e.preventDefault(); navigate('/ctf') }}>
          🏴 {lang === 'en' ? 'Play CTF' : 'CTF খেলো'}
        </a>
      )}
      <BackToTop />
      <SoundToggle />
      <InstallPrompt />
      <MusicPlayer />
      <GlobalSearch onNavigate={navigate} />
    </div>
    </LangContext.Provider>
  )
}
