import { useEffect } from 'react'
import GravityCanvas from './components/GravityCanvas.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import { AllVideos, LatestVideos, PopularVideos } from './components/Videos.jsx'
import { About, Footer } from './components/About.jsx'

export default function App() {
  useEffect(() => {
    const io = new IntersectionObserver(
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
    const els = document.querySelectorAll('.reveal')
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="app">
      <GravityCanvas />
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <Categories />
        <LatestVideos />
        <PopularVideos />
        <AllVideos />
        <About />
      </main>
      <Footer />
    </div>
  )
}
