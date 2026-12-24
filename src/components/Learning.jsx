import { useMemo, useRef, useState } from 'react'
import { BookIcon, CheckIcon, PlayIcon, ShieldIcon, TerminalIcon } from './icons.jsx'
import { COMMAND_GROUPS, GUIDE_SECTIONS, KALI_CLASS_VIDEO, LEARNING_PATH, TOOLS } from '../data/learning.js'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button type="button" className={`copy-btn${copied ? ' copied' : ''}`} onClick={copy}>
      {copied ? (
        <>
          <CheckIcon /> কপি হয়েছে
        </>
      ) : (
        'কপি'
      )}
    </button>
  )
}

function CommandRow({ cmd, desc }) {
  return (
    <tr>
      <td>
        <code>{cmd}</code>
      </td>
      <td>{desc}</td>
      <td className="copy-cell">
        <CopyButton text={cmd} />
      </td>
    </tr>
  )
}

const norm = (s) => (s || '').toLowerCase()
function matches(q, ...fields) {
  if (!q) return true
  const hay = fields.map(norm).join(' ')
  return q
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => hay.includes(tok))
}

export default function Learning() {
  const [query, setQuery] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const inputRef = useRef(null)
  const q = norm(query.trim())
  const searching = q.length > 0

  const suggestions = useMemo(() => {
    if (!q) return []
    const out = []
    for (const t of TOOLS) {
      if (matches(q, t.name, t.tag)) out.push({ type: 'টুল', label: t.name, sub: t.tag, value: t.name })
    }
    for (const g of GUIDE_SECTIONS) {
      if (matches(q, g.title, g.kicker)) out.push({ type: 'গাইড', label: g.title, sub: g.kicker, value: g.title })
    }
    for (const g of COMMAND_GROUPS) {
      if (matches(q, g.title)) out.push({ type: 'কমান্ড গ্রুপ', label: g.title, sub: 'বেসিক কমান্ড', value: g.title })
      for (const c of g.commands) {
        if (matches(q, c.cmd)) out.push({ type: 'কমান্ড', label: c.cmd, sub: g.title, value: c.cmd })
      }
    }
    for (const t of TOOLS) {
      for (const c of t.commands) {
        if (matches(q, c.cmd)) out.push({ type: 'কমান্ড', label: c.cmd, sub: t.name, value: c.cmd })
      }
    }
    const seen = new Set()
    return out
      .filter((s) => {
        const k = s.type + s.label
        if (seen.has(k)) return false
        seen.add(k)
        return true
      })
      .slice(0, 8)
  }, [q])

  const filteredGroups = useMemo(
    () =>
      COMMAND_GROUPS.map((g) => {
        const groupMatch = matches(q, g.title)
        const commands = searching && !groupMatch ? g.commands.filter((c) => matches(q, c.cmd, c.desc)) : g.commands
        return { ...g, commands }
      }).filter((g) => g.commands.length > 0),
    [q, searching],
  )

  const filteredTools = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          matches(q, t.name, t.tag, t.desc, t.install) ||
          t.commands.some((c) => matches(q, c.cmd, c.desc)),
      ),
    [q],
  )

  const filteredGuides = useMemo(
    () =>
      GUIDE_SECTIONS.filter(
        (g) =>
          matches(q, g.title, g.kicker, g.intro) ||
          g.points.some((p) => matches(q, p.title, p.text)) ||
          g.commands.some((c) => matches(q, c.cmd, c.desc)),
      ),
    [q],
  )

  const cmdCount = filteredGroups.reduce((n, g) => n + g.commands.length, 0)
  const totalResults = cmdCount + filteredTools.length + filteredGuides.length
  const noResults = searching && totalResults === 0

  function applySuggestion(value) {
    setQuery(value)
    setShowSuggest(false)
    document.getElementById('learn-results')?.scrollIntoView({ behavior: 'smooth' })
  }

  function onSubmit(e) {
    e.preventDefault()
    setShowSuggest(false)
    document.getElementById('learn-results')?.scrollIntoView({ behavior: 'smooth' })
  }

  function clearSearch() {
    setQuery('')
    setShowSuggest(false)
    inputRef.current?.focus()
  }

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">BEGINNER FRIENDLY • বাংলায়</span>
        <h1>Cyber Security Learning</h1>
        <p className="learn-sub">
          একদম শুরু থেকে সাইবার সিকিউরিটি শেখো — Kali Linux-এর বেসিক কমান্ড থেকে গুরুত্বপূর্ণ
          টুলগুলোর ব্যবহার পর্যন্ত। প্রতিটা কমান্ড কপি করে নিজের ল্যাবে প্র্যাকটিস করতে পারবে।
        </p>
        <form className="learn-search" onSubmit={onSubmit} role="search">
          <div className="learn-search-box">
            <span className="learn-search-icon" aria-hidden="true">⌕</span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder="কমান্ড বা টুল খুঁজো — যেমন: nmap, sqlmap, wifi, ফিশিং…"
              aria-label="কমান্ড বা টুল খুঁজো"
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggest(true)
              }}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => window.setTimeout(() => setShowSuggest(false), 150)}
            />
            {query && (
              <button type="button" className="learn-search-clear" onClick={clearSearch} aria-label="সার্চ মুছো">
                ✕
              </button>
            )}
            <button type="submit" className="btn btn-primary learn-search-btn">
              খুঁজো
            </button>
          </div>
          {showSuggest && suggestions.length > 0 && (
            <ul className="learn-suggest">
              {suggestions.map((s) => (
                <li key={s.type + s.label}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applySuggestion(s.value)}>
                    <span className="learn-suggest-type">{s.type}</span>
                    <span className="learn-suggest-label">{s.label}</span>
                    <span className="learn-suggest-sub">{s.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>
        <div className="btn-row">
          <a className="btn btn-primary" href="#commands">
            <TerminalIcon /> কমান্ড শেখো
          </a>
          <a className="btn btn-ghost" href="#tools">
            <ShieldIcon /> টুলগুলো দেখো
          </a>
          <a className="btn btn-ghost" href="/dark-world-cheatsheet.txt" download>
            ⬇ চিটশিট ডাউনলোড
          </a>
        </div>
      </header>

      <div id="learn-results">
        {searching && (
          <section className="section learn-section learn-result-bar">
            <p>
              <strong>“{query.trim()}”</strong> — {totalResults}টি ফলাফল পাওয়া গেছে
              {filteredTools.length > 0 && ` • ${filteredTools.length}টি টুল`}
              {cmdCount > 0 && ` • ${cmdCount}টি কমান্ড`}
              {filteredGuides.length > 0 && ` • ${filteredGuides.length}টি গাইড`}
            </p>
            <button type="button" className="btn btn-ghost" onClick={clearSearch}>
              ✕ সার্চ মুছে সব দেখাও
            </button>
          </section>
        )}

        {noResults && (
          <section className="section learn-section">
            <div className="learn-empty">
              <h2>কিছু পাওয়া যায়নি 😔</h2>
              <p>
                “{query.trim()}” দিয়ে কোনো কমান্ড, টুল বা গাইড মেলেনি। বানান চেক করে আবার চেষ্টা
                করো — যেমন: nmap, sqlmap, wifi, password, ফিশিং।
              </p>
              <button type="button" className="btn btn-primary" onClick={clearSearch}>
                সবকিছু দেখাও
              </button>
            </div>
          </section>
        )}

        {!searching && (
          <section className="section learn-section">
            <div className="section-head">
              <span className="kicker">ROADMAP</span>
              <h2>শেখার ধাপ — কোথা থেকে শুরু করবে?</h2>
              <p>একটার পর একটা ধাপ পার করো, তাড়াহুড়ো কোরো না।</p>
            </div>
            <div className="path-grid">
              {LEARNING_PATH.map((s) => (
                <article key={s.step} className="path-card">
                  <span className="path-num">{s.step}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {filteredGroups.length > 0 && (
          <section className="section learn-section" id="commands">
            <div className="section-head">
              <span className="kicker">KALI LINUX BASICS</span>
              <h2>বেসিক কমান্ড গাইড</h2>
              <p>
                Kali Linux-এর সবচেয়ে দরকারি কমান্ডগুলো — কী করে, বাংলায় বুঝিয়ে দেওয়া। ভিডিওতে
                দেখতে চাইলে Class 01 দেখো।
              </p>
            </div>
            {!searching && (
              <div className="center" style={{ marginTop: 0, marginBottom: 36 }}>
                <a
                  className="btn btn-ghost"
                  href={`https://www.youtube.com/watch?v=${KALI_CLASS_VIDEO.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <PlayIcon /> {KALI_CLASS_VIDEO.title}
                </a>
              </div>
            )}
            {filteredGroups.map((g) => (
              <div key={g.id} className="cmd-group">
                <h3>
                  <span className="cmd-group-icon">
                    <TerminalIcon />
                  </span>
                  {g.title}
                </h3>
                <div className="table-wrap">
                  <table className="cmd-table">
                    <thead>
                      <tr>
                        <th>কমান্ড</th>
                        <th>কী করে</th>
                        <th aria-label="কপি" />
                      </tr>
                    </thead>
                    <tbody>
                      {g.commands.map((c) => (
                        <CommandRow key={c.cmd} cmd={c.cmd} desc={c.desc} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}

        {filteredTools.length > 0 && (
          <section className="section learn-section" id="tools">
            <div className="section-head">
              <span className="kicker">IMPORTANT TOOLS</span>
              <h2>গুরুত্বপূর্ণ টুল ও তাদের কমান্ড</h2>
              <p>বিগিনার হিসেবে এই টুলগুলো দিয়েই শুরু করো — প্রতিটার কাজ আর বেসিক কমান্ড দেওয়া আছে।</p>
            </div>
            <div className="tools-grid">
              {filteredTools.map((t) => (
                <article key={t.name} className="tool-card">
                  {t.img && <img className="tool-img" src={t.img} alt={`${t.name} logo`} loading="lazy" />}
                  <div className="tool-head">
                    <div>
                      <h3>{t.name}</h3>
                      <span className="tool-tag">{t.tag}</span>
                    </div>
                    <span className="icon-chip tool-icon">
                      <ShieldIcon />
                    </span>
                  </div>
                  <p>{t.desc}</p>
                  <div className="install-line">
                    <span>ইনস্টল:</span>
                    <code>{t.install}</code>
                    <CopyButton text={t.install} />
                  </div>
                  <ul className="tool-cmds">
                    {t.commands.map((c) => (
                      <li key={c.cmd}>
                        <div className="tool-cmd-row">
                          <code>{c.cmd}</code>
                          <CopyButton text={c.cmd} />
                        </div>
                        <span>{c.desc}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}

        {filteredGuides.map((g) => (
          <section key={g.id} className="section learn-section" id={`guide-${g.id}`}>
            <div className="section-head">
              <span className="kicker">{g.kicker}</span>
              <h2>{g.title}</h2>
              <p>{g.intro}</p>
            </div>
            <div className="path-grid">
              {g.points.map((p) => (
                <article key={p.title} className="path-card">
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
            {g.commands.length > 0 && (
              <div className="table-wrap" style={{ marginTop: 24 }}>
                <table className="cmd-table">
                  <thead>
                    <tr>
                      <th>কমান্ড</th>
                      <th>কী করে</th>
                      <th aria-label="কপি" />
                    </tr>
                  </thead>
                  <tbody>
                    {g.commands.map((c) => (
                      <CommandRow key={c.cmd} cmd={c.cmd} desc={c.desc} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      <section className="section learn-section">
        <div className="warning">
          <span className="warning-icon">
            <ShieldIcon />
          </span>
          <div>
            <strong>মনে রাখবে — শুধু নিজের ল্যাবে</strong>
            <p>
              এখানকার প্রতিটা কমান্ড আর টুল শেখার জন্য — নিজের কম্পিউটার, নিজের VM, নিজের টেস্ট
              সাইট (localhost) ছাড়া আর কোথাও ব্যবহার করবে না। অন্যের অনুমতি ছাড়া কারো সিস্টেম,
              অ্যাকাউন্ট বা নেটওয়ার্কে এগুলো চালানো আইনত দণ্ডনীয়। শেখো, নিজেকে সুরক্ষিত রাখো।
            </p>
          </div>
        </div>
        <div className="center" style={{ marginTop: 40 }}>
          <a className="btn btn-primary" href="/">
            <BookIcon /> হোমে ফিরে ভিডিও দেখো
          </a>
        </div>
      </section>
    </div>
  )
}
