import { useMemo, useState } from 'react'
import { TOOLS, TOOL_TYPES } from '../data/tools.js'
import { DownloadIcon, WrenchIcon } from './icons.jsx'
import { useLang } from '../i18n.jsx'
import { STORE_TOOL_EN } from '../data/en.js'

function ToolCard({ tool }) {
  const { L, lang } = useLang()
  return (
    <article className="tool-card reveal visible">
      <div className="tool-top">
        <span className="icon-chip tool-chip">
          <WrenchIcon />
        </span>
        <span className={`tool-badge tool-badge-${tool.type.toLowerCase()}`}>{tool.type}</span>
      </div>
      <h3>{tool.name}</h3>
      <p>{lang === 'en' ? (STORE_TOOL_EN[tool.id] || tool.desc) : tool.desc}</p>
      <div className="tool-meta">
        <span>{L('সাইজ:', 'Size:')} {tool.size}</span>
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
  const { L, lang } = useLang()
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
        <span className="kicker">{L('FREE TOOLS • ফ্রি ডাউনলোড', 'FREE TOOLS • FREE DOWNLOAD')}</span>
        <h2>{L('ফ্রি টুলস স্টোর', 'Free Tools Store')}</h2>
        <p>
          {L('DARK WORLD-এর তৈরি অ্যাপ আর টুল — এক ক্লিকে ডাউনলোড করো, সম্পূর্ণ ফ্রি। সব ফাইল সরাসরি GitHub থেকে আসে।', 'Apps and tools by DARK WORLD — one-click download, completely free. All files come straight from GitHub.')}
        </p>
      </div>

      <div className="tool-filters reveal visible">
        <input
          className="tool-search"
          type="search"
          placeholder={L('টুল খুঁজো… যেমন: DARK TOOLS', 'Search tools… e.g. DARK TOOLS')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={L('টুল খুঁজো', 'Search tools')}
        />
        <div className="filter-pills">
          {TOOL_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`filter-pill${type === t ? ' active' : ''}`}
              onClick={() => setType(t)}
            >
              {lang === 'en' && t === 'সবগুলো' ? 'All' : t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="tools-empty reveal visible">
          {query.trim() ? (
            <p>{L('এই নামে কোনো টুল পাওয়া যায়নি। অন্য কিছু লিখে খুঁজে দেখো।', 'No tool found with that name. Try searching something else.')}</p>
          ) : (
            <p>
              {L(`এখনো কোনো ${type} ফাইল নেই। GitHub-এ নতুন ${type} ফাইল আপলোড হলেই সেটা এখানে নিজে থেকে চলে আসবে।`, `No ${type} files yet. New ${type} files uploaded to GitHub will appear here automatically.`)}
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
        <b>{L('নোট:', 'Note:')}</b> {L('APK ইনস্টল করতে ফোনে “Unknown Sources” অনুমতি লাগতে পারে। ISO ফাইল Rufus বা Balena Etcher দিয়ে USB-তে লিখে ব্যবহার করো। শুধু নিজের ডিভাইসে, নিজের দায়িত্বে ব্যবহার করো।', 'Installing an APK may need “Unknown Sources” permission on your phone. Write ISO files to USB with Rufus or Balena Etcher. Use only on your own device, at your own responsibility.')}
      </p>
    </section>
  )
}
