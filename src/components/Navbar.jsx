import { useState } from 'react'
import { CloseIcon, MenuIcon, ShieldIcon } from './icons.jsx'

export default function Navbar({ onSection, onNavigate }) {
  const [open, setOpen] = useState(false)

  function section(id) {
    return (e) => {
      e.preventDefault()
      setOpen(false)
      onSection(id)
    }
  }

  function go(path) {
    return (e) => {
      e.preventDefault()
      setOpen(false)
      onNavigate(path)
    }
  }

  return (
    <nav className="nav">
      <div className="nav-inner">
        <a
          className="logo"
          href="/"
          onClick={(e) => {
            e.preventDefault()
            setOpen(false)
            onNavigate('/')
          }}
        >
          <span className="logo-mark">
            <ShieldIcon />
          </span>
          DARK WORLD <span className="logo-accent">| CYBER SECURITY</span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-label={open ? 'মেনু বন্ধ করো' : 'মেনু খোলো'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
        <div className={`nav-links${open ? ' open' : ''}`}>
          <a href="#learn" onClick={section('learn')}>
            কী শিখবে
          </a>
          <a href="/learn" onClick={go('/learn')} className="nav-learn">
            Learning
          </a>
          <a href="/tools" onClick={go('/tools')} className="nav-learn">
            Free Tools
          </a>
          <a href="/blog" onClick={go('/blog')} className="nav-learn">
            ব্লগ
          </a>
          <a href="/utilities" onClick={go('/utilities')} className="nav-learn">
            ইউটিলিটি
          </a>
          <a href="#latest" onClick={section('latest')}>
            লেটেস্ট ভিডিও
          </a>
          <a href="#popular" onClick={section('popular')}>
            জনপ্রিয়
          </a>
          <a href="#all" onClick={section('all')}>
            সব ভিডিও
          </a>
          <a href="#achievements" onClick={section('achievements')}>
            অর্জন
          </a>
          <a href="#about" onClick={section('about')}>
            সম্পর্কে
          </a>
          <a
            className="nav-cta"
            href="https://youtube.com/@darkworld45"
            target="_blank"
            rel="noopener noreferrer"
          >
            Subscribe
          </a>
        </div>
      </div>
    </nav>
  )
}
