import { useMemo, useState } from 'react'
import { TOOLS, TOOL_TYPES } from '../data/tools.js'
import { DownloadIcon, WrenchIcon } from './icons.jsx'

function ToolCard({ tool }) {
  return (
    <article className="tool-card reveal visible">
      <div className="tool-top">
        <span className="icon-chip tool-chip">
          <WrenchIcon />
        </span>
        <span className={`tool-badge tool-badge-${tool.type.toLowerCase()}`}>{tool.type}</span>
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.desc}</p>
      <div className="tool-meta">
        <span>সাইজ: {tool.size}</span>
        <span>GitHub: {tool.repo}</span>
      </div>
      <a
        className="btn btn-primary tool-download"
        href={tool.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <DownloadIcon /> Download
      </a>
    </article>
  )
}

export default function Tools() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('সবগুলো')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((t) => {
      if (type !== 'সবগুলো' && t.type !== type) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.repo.toLowerCase().includes(q)
      )
    })
  }, [query, type])

  return (
    <section className="section tools-page">
      <div className="section-head reveal visible">
        <span className="kicker">FREE TOOLS • ফ্রি ডাউনলোড</span>
        <h2>ফ্রি টুলস স্টোর</h2>
        <p>
          DARK WORLD-এর তৈরি অ্যাপ আর টুল — এক ক্লিকে ডাউনলোড করো, সম্পূর্ণ ফ্রি।
          সব ফাইল সরাসরি GitHub থেকে আসে।
        </p>
      </div>

      <div className="tool-filters reveal visible">
        <input
          className="tool-search"
          type="search"
          placeholder="টুল খুঁজো… যেমন: DARK TOOLS"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="টুল খুঁজো"
        />
        <div className="filter-pills">
          {TOOL_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`filter-pill${type === t ? ' active' : ''}`}
              onClick={() => setType(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="tools-empty reveal visible">
          {query.trim() ? (
            <p>এই নামে কোনো টুল পাওয়া যায়নি। অন্য কিছু লিখে খুঁজে দেখো।</p>
          ) : (
            <p>
              এখনো কোনো {type} ফাইল নেই। GitHub-এ নতুন {type} ফাইল আপলোড
              হলেই সেটা এখানে নিজে থেকে চলে আসবে।
            </p>
          )}
        </div>
      ) : (
        <div className="tool-grid">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}

      <p className="tools-note reveal visible">
        <b>নোট:</b> APK ইনস্টল করতে ফোনে “Unknown Sources” অনুমতি লাগতে পারে।
        ISO ফাইল Rufus বা Balena Etcher দিয়ে USB-তে লিখে ব্যবহার করো। শুধু
        নিজের ডিভাইসে, নিজের দায়িত্বে ব্যবহার করো।
      </p>
    </section>
  )
}
