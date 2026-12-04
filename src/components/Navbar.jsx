import { useState } from 'react'
import { CloseIcon, MenuIcon, ShieldIcon } from './icons.jsx'

const LINKS = [
  { href: '#learn', label: 'কী শিখবে' },
  { href: '#latest', label: 'লেটেস্ট ভিডিও' },
  { href: '#popular', label: 'জনপ্রিয়' },
  { href: '#all', label: 'সব ভিডিও' },
  { href: '#about', label: 'সম্পর্কে' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a className="logo" href="#top">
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
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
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
