import { useEffect, useState } from 'react'
import { CloseIcon, MenuIcon, SearchIcon, ShieldIcon } from './icons.jsx'
import { useLang } from '../i18n.jsx'

export default function Navbar({ onSection, onNavigate, lang, onSwitchLang }) {
  const { L, lp } = useLang()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
    <nav className={`nav${scrolled ? ' nav-scrolled' : ''}`}>
      <div className="nav-inner">
        <a
          className="logo"
          href={lp('/')}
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
        <div className="nav-search-bar" role="search">
          <SearchIcon />
          <input
            type="search"
            aria-label={L('সার্চ করো', 'Search')}
            placeholder={L('সার্চ করো... ভিডিও, টুল, ব্লগ', 'Search... videos, tools, blog')}
            onFocus={() => { setOpen(false); window.dispatchEvent(new CustomEvent('dw-search-open')) }}
            onChange={(e) => window.dispatchEvent(new CustomEvent('dw-search-open', { detail: { q: e.target.value } }))}
          />
          <kbd>Ctrl K</kbd>
        </div>
        <button
          className="nav-search-btn"
          type="button"
          aria-label={L('সার্চ খোলো', 'Open search')}
          title={L('সার্চ (Ctrl+K)', 'Search (Ctrl+K)')}
          onClick={() => { setOpen(false); window.dispatchEvent(new Event('dw-search-open')) }}
        >
          <SearchIcon />
        </button>
        <button
          className="nav-toggle"
          type="button"
          aria-label={open ? L('মেনু বন্ধ করো', 'Close menu') : L('মেনু খোলো', 'Open menu')}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
        <div className={`nav-links${open ? ' open' : ''}`}>
          <a href="#learn" onClick={section('learn')}>
            {L('কী শিখবে', 'What to Learn')}
          </a>
          <a href={lp('/learn')} onClick={go('/learn')} className="nav-learn">
            Learning
          </a>
          <a href={lp('/tools')} onClick={go('/tools')} className="nav-learn">
            Free Tools
          </a>
          <a href={lp('/blog')} onClick={go('/blog')} className="nav-learn">
            {L('ব্লগ', 'Blog')}
          </a>
          <a href={lp('/utilities')} onClick={go('/utilities')} className="nav-learn">
            {L('ইউটিলিটি', 'Utilities')}
          </a>
          <a href={lp('/lab')} onClick={go('/lab')} className="nav-learn nav-lab">
            🧪 {L('ল্যাব টেস্টিং', 'Lab Testing')}
          </a>
          <a href="#latest" onClick={section('latest')}>
            {L('লেটেস্ট ভিডিও', 'Latest')}
          </a>
          <a href="#popular" onClick={section('popular')}>
            {L('জনপ্রিয়', 'Popular')}
          </a>
          <a href="#all" onClick={section('all')}>
            {L('সব ভিডিও', 'All Videos')}
          </a>
          <a href="#achievements" onClick={section('achievements')}>
            {L('অর্জন', 'Achievements')}
          </a>
          <a href="#about" onClick={section('about')}>
            {L('সম্পর্কে', 'About')}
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
          <span className="lang-toggle" role="group" aria-label="Language / ভাষা">
            <button type="button" className={lang === 'bn' ? 'active' : ''} onClick={() => { setOpen(false); onSwitchLang('bn') }}>বাংলা</button>
            <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => { setOpen(false); onSwitchLang('en') }}>EN</button>
          </span>
    </nav>
  )
}
