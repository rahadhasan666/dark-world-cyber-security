import { useEffect, useState } from 'react'
import GravityCanvas from './components/GravityCanvas.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import Learning from './components/Learning.jsx'
import Tools from './components/Tools.jsx'
import { AllVideos, LatestVideos, PopularVideos } from './components/Videos.jsx'
import { About, Footer } from './components/About.jsx'

function getRoute() {
  if (window.location.hash === '#/learn') return 'learn'
  if (window.location.hash === '#/tools') return 'tools'
  return 'home'
}

function ToolsBanner() {
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • FREE TOOLS STORE</span>
          <h2>ফ্রি টুলস — এক ক্লিকে ডাউনলোড</h2>
          <p>
            DARK WORLD-এর তৈরি অ্যাপ আর টুল — DARK TOOLS, SEO Analyzer, Win10
            Lite ISO সহ সবকিছু সম্পূর্ণ ফ্রি, সরাসরি GitHub থেকে।
          </p>
        </div>
        <a className="btn btn-primary" href="#/tools">
          টুলস দেখো
        </a>
      </div>
    </section>
  )
}

function LearnBanner() {
  return (
    <section className="section">
      <div className="learn-banner reveal">
        <div className="learn-banner-text">
          <span className="kicker">NEW • CYBER SECURITY LEARNING</span>
          <h2>একদম শুরু থেকে শেখো — বেসিক গাইড</h2>
          <p>
            Kali Linux-এর বেসিক কমান্ড থেকে Nmap, Metasploit, SQLMap-এর মতো গুরুত্বপূর্ণ
            টুলগুলোর ব্যবহার — বাংলায়, ধাপে ধাপে, কপি করার মতো কমান্ডসহ।
          </p>
        </div>
        <a className="btn btn-primary" href="#/learn">
          শেখা শুরু করো
        </a>
      </div>
    </section>
  )
}

export default function App() {
  const [route, setRoute] = useState(getRoute)

  useEffect(() => {
    const onHash = () => {
      setRoute(getRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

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
    if (route !== 'home') window.location.hash = '#/'
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
  }

  return (
    <div className="app">
      <GravityCanvas />
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <Navbar onSection={goSection} />
      <main>
        {route === 'learn' ? (
          <Learning />
        ) : route === 'tools' ? (
          <Tools />
        ) : (
          <>
            <Hero />
            <Categories />
            <LearnBanner />
            <ToolsBanner />
            <LatestVideos />
            <PopularVideos />
            <AllVideos />
            <About />
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
