import { useMemo, useRef, useState } from 'react'
import { BookIcon, CheckIcon, PlayIcon, ShieldIcon, TerminalIcon } from './icons.jsx'
import { COMMAND_GROUPS, GUIDE_SECTIONS, KALI_CLASS_VIDEO, LEARNING_PATH, TOOLS } from '../data/learning.js'
import { useLang } from '../i18n.jsx'
import { CMD_DESC_EN, GROUP_TITLE_EN, GUIDE_EN, LEARNING_PATH_EN, TOOL_DESC_EN } from '../data/en.js'
import { slugOf } from '../data/toolPages.js'
import AdSenseAd from './Ads.jsx'

const descEn = (c) => CMD_DESC_EN[c.cmd] || c.desc

function CopyButton({ text }) {
  const { L } = useLang()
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
          <CheckIcon /> {L('কপি হয়েছে', 'Copied')}
        </>
      ) : (
        L('কপি', 'Copy')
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

export default function Learning({ onNavigate }) {
  const { L, lang, lp } = useLang()
  const [query, setQuery] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const inputRef = useRef(null)
  const q = norm(query.trim())
  const searching = q.length > 0

  const suggestions = useMemo(() => {
    if (!q) return []
    const out = []
    for (const t of TOOLS) {
      if (matches(q, t.name, t.tag)) out.push({ type: L('টুল', 'Tool'), label: t.name, sub: t.tag, value: t.name })
    }
    for (const g of GUIDE_SECTIONS) {
      const gt = lang === 'en' ? (GUIDE_EN[g.id]?.title || g.title) : g.title
      if (matches(q, g.title, g.kicker, gt)) out.push({ type: L('গাইড', 'Guide'), label: gt, sub: g.kicker, value: gt })
    }
    for (const g of COMMAND_GROUPS) {
      const gtitle = lang === 'en' ? (GROUP_TITLE_EN[g.id] || g.title) : g.title
      if (matches(q, g.title, gtitle)) out.push({ type: L('কমান্ড গ্রুপ', 'Command group'), label: gtitle, sub: L('বেসিক কমান্ড', 'Basic commands'), value: gtitle })
      for (const c of g.commands) {
        if (matches(q, c.cmd)) out.push({ type: L('কমান্ড', 'Command'), label: c.cmd, sub: gtitle, value: c.cmd })
      }
    }
    for (const t of TOOLS) {
      for (const c of t.commands) {
        if (matches(q, c.cmd)) out.push({ type: L('কমান্ড', 'Command'), label: c.cmd, sub: t.name, value: c.cmd })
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
  }, [q, lang])

  const filteredGroups = useMemo(
    () =>
      COMMAND_GROUPS.map((g) => {
        const groupMatch = matches(q, g.title, GROUP_TITLE_EN[g.id])
        const commands = searching && !groupMatch ? g.commands.filter((c) => matches(q, c.cmd, c.desc, CMD_DESC_EN[c.cmd])) : g.commands
        return { ...g, commands }
      }).filter((g) => g.commands.length > 0),
    [q, searching],
  )

  const filteredTools = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          matches(q, t.name, t.tag, t.desc, TOOL_DESC_EN[t.name], t.install) ||
          t.commands.some((c) => matches(q, c.cmd, c.desc, CMD_DESC_EN[c.cmd])),
      ),
    [q],
  )

  const filteredGuides = useMemo(
    () =>
      GUIDE_SECTIONS.filter(
        (g) =>
          matches(q, g.title, g.kicker, g.intro, GUIDE_EN[g.id]?.title, GUIDE_EN[g.id]?.intro) ||
          g.points.some((p) => matches(q, p.title, p.text)) ||
          (GUIDE_EN[g.id]?.points || []).some((p) => matches(q, p.title, p.text)) ||
          g.commands.some((c) => matches(q, c.cmd, c.desc, CMD_DESC_EN[c.cmd])),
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
        <span className="badge">{L('BEGINNER FRIENDLY • বাংলায়', 'BEGINNER FRIENDLY • STEP BY STEP')}</span>
        <h1>Cyber Security Learning</h1>
        <p className="learn-sub">
          {L('একদম শুরু থেকে সাইবার সিকিউরিটি শেখো — Kali Linux-এর বেসিক কমান্ড থেকে গুরুত্বপূর্ণ টুলগুলোর ব্যবহার পর্যন্ত। প্রতিটা কমান্ড কপি করে নিজের ল্যাবে প্র্যাকটিস করতে পারবে।', 'Learn cybersecurity from zero — from Kali Linux basic commands to the important tools. Copy any command and practice in your own lab.')}
        </p>
        <form className="learn-search" onSubmit={onSubmit} role="search">
          <div className="learn-search-box">
            <span className="learn-search-icon" aria-hidden="true">⌕</span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder={L('কমান্ড বা টুল খুঁজো — যেমন: nmap, sqlmap, wifi, ফিশিং…', 'Search commands or tools — e.g. nmap, sqlmap, wifi, phishing…')}
              aria-label={L('কমান্ড বা টুল খুঁজো', 'Search commands or tools')}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggest(true)
              }}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => window.setTimeout(() => setShowSuggest(false), 150)}
            />
            {query && (
              <button type="button" className="learn-search-clear" onClick={clearSearch} aria-label={L('সার্চ মুছো', 'Clear search')}>
                ✕
              </button>
            )}
            <button type="submit" className="btn btn-primary learn-search-btn">
              {L('খুঁজো', 'Search')}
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
            <TerminalIcon /> {L('কমান্ড শেখো', 'Learn Commands')}
          </a>
          <a className="btn btn-ghost" href="#tools">
            <ShieldIcon /> {L('টুলগুলো দেখো', 'See the Tools')}
          </a>
          <a className="btn btn-ghost" href={lang === 'en' ? '/dark-world-cheatsheet-en.txt' : '/dark-world-cheatsheet.txt'} download>
            {L('⬇ চিটশিট ডাউনলোড', '⬇ Download Cheatsheet')}
          </a>
          <a className="btn btn-ghost" href={lang === 'en' ? '/en/terminal' : '/terminal'} onClick={onNavigate ? (e) => { e.preventDefault(); onNavigate('/terminal') } : undefined}>
            {L('⌨ টার্মিনাল সিমুলেটর', '⌨ Terminal Simulator')}
          </a>
          <a className="btn btn-ghost" href={lang === 'en' ? '/en/roadmap' : '/roadmap'} onClick={onNavigate ? (e) => { e.preventDefault(); onNavigate('/roadmap') } : undefined}>
            {L('রোডম্যাপ', 'Roadmap')}
          </a>
          <a className="btn btn-ghost" href={lang === 'en' ? '/en/glossary' : '/glossary'} onClick={onNavigate ? (e) => { e.preventDefault(); onNavigate('/glossary') } : undefined}>
            {L('গ্লোসারি', 'Glossary')}
          </a>
        </div>
      </header>

      <AdSenseAd placement="learn-top" />

      <div id="learn-results">
        {searching && (
          <section className="section learn-section learn-result-bar">
            <p>
              <strong>“{query.trim()}”</strong> — {totalResults}{L('টি ফলাফল পাওয়া গেছে', ' results found')}
              {filteredTools.length > 0 && ` • ${filteredTools.length}${L('টি টুল', ' tools')}`}
              {cmdCount > 0 && ` • ${cmdCount}${L('টি কমান্ড', ' commands')}`}
              {filteredGuides.length > 0 && ` • ${filteredGuides.length}${L('টি গাইড', ' guides')}`}
            </p>
            <button type="button" className="btn btn-ghost" onClick={clearSearch}>
              {L('✕ সার্চ মুছে সব দেখাও', '✕ Clear search, show all')}
            </button>
          </section>
        )}

        {noResults && (
          <section className="section learn-section">
            <div className="learn-empty">
              <h2>{L('কিছু পাওয়া যায়নি 😔', 'Nothing found 😔')}</h2>
              <p>
                {L(`“${query.trim()}” দিয়ে কোনো কমান্ড, টুল বা গাইড মেলেনি। বানান চেক করে আবার চেষ্টা করো — যেমন: nmap, sqlmap, wifi, password, ফিশিং।`, `No command, tool or guide matched “${query.trim()}”. Check the spelling and try again — e.g. nmap, sqlmap, wifi, password, phishing.`)}
              </p>
              <button type="button" className="btn btn-primary" onClick={clearSearch}>
                {L('সবকিছু দেখাও', 'Show Everything')}
              </button>
            </div>
          </section>
        )}

        {!searching && (
          <section className="section learn-section">
            <div className="section-head">
              <span className="kicker">ROADMAP</span>
              <h2>{L('শেখার ধাপ — কোথা থেকে শুরু করবে?', 'Learning Roadmap — Where to Start?')}</h2>
              <p>{L('একটার পর একটা ধাপ পার করো, তাড়াহুড়ো কোরো না।', 'Go step by step, do not rush.')}</p>
            </div>
            <div className="path-grid">
              {LEARNING_PATH.map((s, i) => (
                <article key={s.step} className="path-card">
                  <span className="path-num">{s.step}</span>
                  <h3>{lang === 'en' ? LEARNING_PATH_EN[i].title : s.title}</h3>
                  <p>{lang === 'en' ? LEARNING_PATH_EN[i].text : s.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {filteredGroups.length > 0 && (
          <section className="section learn-section" id="commands">
            <div className="section-head">
              <span className="kicker">KALI LINUX BASICS</span>
              <h2>{L('বেসিক কমান্ড গাইড', 'Basic Command Guide')}</h2>
              <p>
                {L('Kali Linux-এর সবচেয়ে দরকারি কমান্ডগুলো — কী করে, বাংলায় বুঝিয়ে দেওয়া। ভিডিওতে দেখতে চাইলে Class 01 দেখো।', 'The most useful Kali Linux commands, explained. Watch Class 01 to see them in a video.')}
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
                  {lang === 'en' ? (GROUP_TITLE_EN[g.id] || g.title) : g.title}
                </h3>
                <div className="table-wrap">
                  <table className="cmd-table">
                    <thead>
                      <tr>
                        <th>{L('কমান্ড', 'Command')}</th>
                        <th>{L('কী করে', 'What it does')}</th>
                        <th aria-label={L('কপি', 'Copy')} />
                      </tr>
                    </thead>
                    <tbody>
                      {g.commands.map((c) => (
                        <CommandRow key={c.cmd} cmd={c.cmd} desc={lang === 'en' ? descEn(c) : c.desc} />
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
              <h2>{L('গুরুত্বপূর্ণ টুল ও তাদের কমান্ড', 'Important Tools & Their Commands')}</h2>
              <p>{L('বিগিনার হিসেবে এই টুলগুলো দিয়েই শুরু করো — প্রতিটার কাজ আর বেসিক কমান্ড দেওয়া আছে।', 'As a beginner, start with these tools — what each does, with basic commands.')}</p>
            </div>
            <div className="tools-grid">
              {filteredTools.map((t) => (
                <article key={t.name} className="tool-card">
                  {t.img && <img className="tool-img" src={t.img} alt={`${t.name} logo`} loading="lazy" width="300" height="150" />}
                  <div className="tool-head">
                    <div>
                      <h3>{t.name}</h3>
                      <span className="tool-tag">{t.tag}</span>
                    </div>
                    <span className="icon-chip tool-icon">
                      <ShieldIcon />
                    </span>
                  </div>
                  <p>{lang === 'en' ? (TOOL_DESC_EN[t.name] || t.desc) : t.desc}</p>
                  <div className="install-line">
                    <span>{L('ইনস্টল:', 'Install:')}</span>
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
                        <span>{lang === 'en' ? descEn(c) : c.desc}</span>
                      </li>
                    ))}
                  </ul>
                  <a className="tool-guide-link" href={lp(`/learn/${slugOf(t.name)}`)} onClick={(e) => { e.preventDefault(); onNavigate(`/learn/${slugOf(t.name)}`) }}>
                    {L(`বিস্তারিত পড়ো — ${t.name} কী? →`, `Read guide — What is ${t.name}? →`)}
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}

        {filteredGuides.map((g) => {
          const ge = lang === 'en' ? GUIDE_EN[g.id] : null
          return (
          <section key={g.id} className="section learn-section" id={`guide-${g.id}`}>
            <div className="section-head">
              <span className="kicker">{g.kicker}</span>
              <h2>{ge ? ge.title : g.title}</h2>
              <p>{ge ? ge.intro : g.intro}</p>
            </div>
            <div className="path-grid">
              {(ge ? ge.points : g.points).map((p) => (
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
                      <th>{L('কমান্ড', 'Command')}</th>
                      <th>{L('কী করে', 'What it does')}</th>
                      <th aria-label={L('কপি', 'Copy')} />
                    </tr>
                  </thead>
                  <tbody>
                    {g.commands.map((c) => (
                      <CommandRow key={c.cmd} cmd={c.cmd} desc={lang === 'en' ? (ge?.cmdDesc?.[g.commands.indexOf(c)] || descEn(c)) : c.desc} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          )
        })}
      </div>

      <section className="section learn-section">
        <div className="warning">
          <span className="warning-icon">
            <ShieldIcon />
          </span>
          <div>
            <strong>{L('মনে রাখবে — শুধু নিজের ল্যাবে', 'Remember — Your Own Lab Only')}</strong>
            <p>
              {L('এখানকার প্রতিটা কমান্ড আর টুল শেখার জন্য — নিজের কম্পিউটার, নিজের VM, নিজের টেস্ট সাইট (localhost) ছাড়া আর কোথাও ব্যবহার করবে না। অন্যের অনুমতি ছাড়া কারো সিস্টেম, অ্যাকাউন্ট বা নেটওয়ার্কে এগুলো চালানো আইনত দণ্ডনীয়। শেখো, নিজেকে সুরক্ষিত রাখো।', 'Every command and tool here is for learning — use them only on your own computer, VM or test site (localhost). Running them on someone else’s system, account or network without permission is punishable by law. Learn and protect yourself.')}
            </p>
          </div>
        </div>
        <div className="center" style={{ marginTop: 40 }}>
          <a className="btn btn-primary" href={lp('/')}>
            <BookIcon /> {L('হোমে ফিরে ভিডিও দেখো', 'Back Home to Watch Videos')}
          </a>
        </div>
      </section>

      <AdSenseAd placement="learn-multiplex" format="autorelaxed" slot="5729733466" />
    </div>
  )
}
