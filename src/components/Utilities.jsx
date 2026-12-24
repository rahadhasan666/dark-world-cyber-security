import { useEffect, useState } from 'react'
import { CheckIcon } from './icons.jsx'

function CopyBtn({ text }) {
  const [ok, setOk] = useState(false)
  if (!text) return null
  return (
    <button
      type="button"
      className={`copy-btn${ok ? ' copied' : ''}`}
      onClick={async () => {
        try { await navigator.clipboard.writeText(text) } catch { /* ignore */ }
        setOk(true)
        window.setTimeout(() => setOk(false), 1500)
      }}
    >
      {ok ? <><CheckIcon /> কপি হয়েছে</> : 'কপি'}
    </button>
  )
}

function strength(pw) {
  if (!pw) return null
  let pool = 0
  if (/[a-z]/.test(pw)) pool += 26
  if (/[A-Z]/.test(pw)) pool += 26
  if (/[0-9]/.test(pw)) pool += 10
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33
  if (/[^\x00-\x7F]/.test(pw)) pool += 50
  const bits = pw.length * Math.log2(pool || 1)
  const guesses = 2 ** bits / 2
  const seconds = guesses / 1e10 // fast offline attack, 10B guesses/sec
  let time
  if (seconds < 1) time = 'এক সেকেন্ডেরও কম'
  else if (seconds < 3600) time = `প্রায় ${Math.round(seconds / 60) || 1} মিনিট`
  else if (seconds < 86400 * 365) time = `প্রায় ${Math.round(seconds / 86400)} দিন`
  else if (seconds < 86400 * 365 * 1000) time = `প্রায় ${Math.round(seconds / (86400 * 365)).toLocaleString()} বছর`
  else time = 'হাজার হাজার বছর'
  const label = bits < 40 ? 'দুর্বল' : bits < 60 ? 'মাঝারি' : bits < 80 ? 'শক্তিশালী' : 'খুব শক্তিশালী'
  const pct = Math.min(100, Math.round((bits / 100) * 100))
  const tips = []
  if (pw.length < 12) tips.push('কমপক্ষে ১২ অক্ষর রাখো')
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push('বড় ও ছোট হাতের অক্ষর মেশাও')
  if (!/[0-9]/.test(pw)) tips.push('সংখ্যা যোগ করো')
  if (!/[^a-zA-Z0-9]/.test(pw)) tips.push('চিহ্ন (!@#) যোগ করো')
  return { bits: Math.round(bits), label, pct, time, tips }
}

function PasswordChecker() {
  const [pw, setPw] = useState('')
  const s = strength(pw)
  return (
    <article className="tool-card util-card">
      <h3>পাসওয়ার্ড স্ট্রেংথ চেকার</h3>
      <p>তোমার পাসওয়ার্ড ভাঙতে কত সময় লাগতে পারে দেখো। পাসওয়ার্ড কোথাও পাঠানো হয় না — হিসাব তোমার ব্রাউজারেই হয়।</p>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="পাসওয়ার্ড লিখো…" aria-label="পাসওয়ার্ড" autoComplete="off" />
      {s && (
        <div className="util-result">
          <div className="strength-bar"><span style={{ width: `${s.pct}%` }} /></div>
          <p><strong>{s.label}</strong> • {s.bits} bits • ভাঙতে আনুমানিক: <strong>{s.time}</strong></p>
          {s.tips.length > 0 && <p>পরামর্শ: {s.tips.join(' • ')}</p>}
        </div>
      )}
    </article>
  )
}

async function sha(algo, text) {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function HashTool() {
  const [text, setText] = useState('')
  const [out, setOut] = useState({})
  useEffect(() => {
    let live = true
    if (!text) { setOut({}); return undefined }
    Promise.all([sha('SHA-1', text), sha('SHA-256', text), sha('SHA-512', text)])
      .then(([a, b, c]) => { if (live) setOut({ 'SHA-1': a, 'SHA-256': b, 'SHA-512': c }) })
      .catch(() => {})
    return () => { live = false }
  }, [text])
  return (
    <article className="tool-card util-card">
      <h3>Hash জেনারেটর (SHA-1 / SHA-256 / SHA-512)</h3>
      <p>লেখা থেকে হ্যাশ বানাও — ফাইল যাচাই আর পাসওয়ার্ড সংরক্ষণের ধারণা বুঝতে কাজের।</p>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="লেখা লিখো…" aria-label="হ্যাশের লেখা" />
      {Object.entries(out).map(([k, v]) => (
        <div key={k} className="util-line"><code>{k}: {v}</code><CopyBtn text={v} /></div>
      ))}
    </article>
  )
}

function Base64Tool() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState('encode')
  let out = ''
  let err = ''
  try {
    if (text) {
      out = mode === 'encode'
        ? btoa(String.fromCharCode(...new TextEncoder().encode(text)))
        : new TextDecoder().decode(Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0)))
    }
  } catch { err = 'সঠিক Base64 লেখা দাও' }
  return (
    <article className="tool-card util-card">
      <h3>Base64 এনকোড / ডিকোড</h3>
      <p>বাংলাসহ যেকোনো লেখা Base64-তে বদলাও বা ফিরিয়ে আনো।</p>
      <div className="chip-row">
        <button type="button" className={`chip${mode === 'encode' ? ' active' : ''}`} onClick={() => setMode('encode')}>এনকোড</button>
        <button type="button" className={`chip${mode === 'decode' ? ' active' : ''}`} onClick={() => setMode('decode')}>ডিকোড</button>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="লেখা লিখো…" aria-label="Base64 লেখা" rows={3} />
      {err && <p className="util-error">{err}</p>}
      {out && <div className="util-line"><code>{out}</code><CopyBtn text={out} /></div>}
    </article>
  )
}

function IpTool() {
  const [ip, setIp] = useState('')
  const [domain, setDomain] = useState('')
  const [dns, setDns] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then((r) => r.json()).then((d) => setIp(d.ip || ''))
      .catch(() => setIp('পাওয়া যায়নি'))
  }, [])
  async function lookup() {
    const name = domain.trim().replace(/^https?:\/\//, '').split('/')[0]
    if (!name) return
    setBusy(true); setDns(null)
    try {
      const types = ['A', 'AAAA', 'MX', 'TXT']
      const results = {}
      await Promise.all(types.map(async (t) => {
        const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${t}`)
        const d = await r.json()
        results[t] = (d.Answer || []).map((a) => a.data)
      }))
      setDns(results)
    } catch { setDns({ error: 'DNS তথ্য পাওয়া যায়নি' }) }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>IP ও ডোমেইন চেকার</h3>
      <p>তোমার পাবলিক IP: <strong>{ip || 'খুঁজছি…'}</strong> {ip && <CopyBtn text={ip} />}</p>
      <div className="util-row">
        <input type="text" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="ডোমেইন লিখো… যেমন: example.com" aria-label="ডোমেইন" onKeyDown={(e) => e.key === 'Enter' && lookup()} />
        <button type="button" className="btn btn-primary" onClick={lookup} disabled={busy}>{busy ? 'খুঁজছি…' : 'DNS দেখো'}</button>
      </div>
      {dns?.error && <p className="util-error">{dns.error}</p>}
      {dns && !dns.error && Object.entries(dns).map(([t, rows]) => (
        <div key={t} className="util-line"><code>{t}: {rows.length ? rows.join(' | ') : '—'}</code></div>
      ))}
    </article>
  )
}

export default function Utilities() {
  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">UTILITIES • ব্রাউজারেই চলে</span>
        <h1>ইউটিলিটি টুলস</h1>
        <p className="learn-sub">পাসওয়ার্ড চেকার, Hash, Base64 আর IP/DNS চেকার — সব তোমার ব্রাউজারেই, কোনো ডেটা সার্ভারে যায় না।</p>
      </header>
      <section className="section learn-section">
        <div className="tools-grid">
          <PasswordChecker />
          <HashTool />
          <Base64Tool />
          <IpTool />
        </div>
      </section>
    </div>
  )
}
