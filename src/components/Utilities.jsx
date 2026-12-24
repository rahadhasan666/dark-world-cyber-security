import { useEffect, useState } from 'react'
import { CheckIcon } from './icons.jsx'
import { useLang } from '../i18n.jsx'

function CopyBtn({ text }) {
  const { L } = useLang()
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
      {ok ? <><CheckIcon /> {L('কপি হয়েছে', 'Copied')}</> : L('কপি', 'Copy')}
    </button>
  )
}

function strength(pw, lang = 'bn') {
  const T = (bn, en) => (lang === 'en' ? en : bn)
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
  if (seconds < 1) time = T('এক সেকেন্ডেরও কম', 'less than a second')
  else if (seconds < 3600) time = T(`প্রায় ${Math.round(seconds / 60) || 1} মিনিট`, `about ${Math.round(seconds / 60) || 1} minutes`)
  else if (seconds < 86400 * 365) time = T(`প্রায় ${Math.round(seconds / 86400)} দিন`, `about ${Math.round(seconds / 86400)} days`)
  else if (seconds < 86400 * 365 * 1000) time = T(`প্রায় ${Math.round(seconds / (86400 * 365)).toLocaleString()} বছর`, `about ${Math.round(seconds / (86400 * 365)).toLocaleString()} years`)
  else time = T('হাজার হাজার বছর', 'thousands of years')
  const label = bits < 40 ? T('দুর্বল', 'Weak') : bits < 60 ? T('মাঝারি', 'Medium') : bits < 80 ? T('শক্তিশালী', 'Strong') : T('খুব শক্তিশালী', 'Very strong')
  const pct = Math.min(100, Math.round((bits / 100) * 100))
  const tips = []
  if (pw.length < 12) tips.push(T('কমপক্ষে ১২ অক্ষর রাখো', 'Use at least 12 characters'))
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push(T('বড় ও ছোট হাতের অক্ষর মেশাও', 'Mix upper and lower case'))
  if (!/[0-9]/.test(pw)) tips.push(T('সংখ্যা যোগ করো', 'Add numbers'))
  if (!/[^a-zA-Z0-9]/.test(pw)) tips.push(T('চিহ্ন (!@#) যোগ করো', 'Add symbols (!@#)'))
  return { bits: Math.round(bits), label, pct, time, tips }
}

function PasswordChecker() {
  const { L, lang } = useLang()
  const [pw, setPw] = useState('')
  const s = strength(pw, lang)
  return (
    <article className="tool-card util-card">
      <h3>{L('পাসওয়ার্ড স্ট্রেংথ চেকার', 'Password Strength Checker')}</h3>
      <p>{L('তোমার পাসওয়ার্ড ভাঙতে কত সময় লাগতে পারে দেখো। পাসওয়ার্ড কোথাও পাঠানো হয় না — হিসাব তোমার ব্রাউজারেই হয়।', 'See how long your password would take to crack. It is never sent anywhere — the maths happens in your browser.')}</p>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={L('পাসওয়ার্ড লিখো…', 'Type a password…')} aria-label={L('পাসওয়ার্ড', 'Password')} autoComplete="off" />
      {s && (
        <div className="util-result">
          <div className="strength-bar"><span style={{ width: `${s.pct}%` }} /></div>
          <p><strong>{s.label}</strong> • {s.bits} bits • {L('ভাঙতে আনুমানিক:', 'Estimated crack time:')} <strong>{s.time}</strong></p>
          {s.tips.length > 0 && <p>{L('পরামর্শ:', 'Tips:')} {s.tips.join(' • ')}</p>}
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
  const { L, lang } = useLang()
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
      <h3>{L('Hash জেনারেটর', 'Hash Generator')} (SHA-1 / SHA-256 / SHA-512)</h3>
      <p>{L('লেখা থেকে হ্যাশ বানাও — ফাইল যাচাই আর পাসওয়ার্ড সংরক্ষণের ধারণা বুঝতে কাজের।', 'Generate hashes from text — useful for file verification and understanding password storage.')}</p>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={L('লেখা লিখো…', 'Type text…')} aria-label={L('হ্যাশের লেখা', 'Text to hash')} />
      {Object.entries(out).map(([k, v]) => (
        <div key={k} className="util-line"><code>{k}: {v}</code><CopyBtn text={v} /></div>
      ))}
    </article>
  )
}

function Base64Tool() {
  const { L, lang } = useLang()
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
  } catch { err = L('সঠিক Base64 লেখা দাও', 'Enter valid Base64 text') }
  return (
    <article className="tool-card util-card">
      <h3>{L('Base64 এনকোড / ডিকোড', 'Base64 Encode / Decode')}</h3>
      <p>{L('বাংলাসহ যেকোনো লেখা Base64-তে বদলাও বা ফিরিয়ে আনো।', 'Convert any text, including Bangla, to Base64 and back.')}</p>
      <div className="chip-row">
        <button type="button" className={`chip${mode === 'encode' ? ' active' : ''}`} onClick={() => setMode('encode')}>{L('এনকোড', 'Encode')}</button>
        <button type="button" className={`chip${mode === 'decode' ? ' active' : ''}`} onClick={() => setMode('decode')}>{L('ডিকোড', 'Decode')}</button>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={L('লেখা লিখো…', 'Type text…')} aria-label={L('Base64 লেখা', 'Base64 text')} rows={3} />
      {err && <p className="util-error">{err}</p>}
      {out && <div className="util-line"><code>{out}</code><CopyBtn text={out} /></div>}
    </article>
  )
}

function IpTool() {
  const { L, lang } = useLang()
  const [ip, setIp] = useState('')
  const [domain, setDomain] = useState('')
  const [dns, setDns] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then((r) => r.json()).then((d) => setIp(d.ip || ''))
      .catch(() => setIp('—'))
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
    } catch { setDns({ error: L('DNS তথ্য পাওয়া যায়নি', 'Could not get DNS info') }) }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>{L('IP ও ডোমেইন চেকার', 'IP & Domain Checker')}</h3>
      <p>{L('তোমার পাবলিক IP:', 'Your public IP:')} <strong>{ip || L('খুঁজছি…', 'Looking up…')}</strong> {ip && <CopyBtn text={ip} />}</p>
      <div className="util-row">
        <input type="text" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder={L('ডোমেইন লিখো… যেমন: example.com', 'Enter a domain… e.g. example.com')} aria-label={L('ডোমেইন', 'Domain')} onKeyDown={(e) => e.key === 'Enter' && lookup()} />
        <button type="button" className="btn btn-primary" onClick={lookup} disabled={busy}>{busy ? L('খুঁজছি…', 'Looking up…') : L('DNS দেখো', 'Check DNS')}</button>
      </div>
      {dns?.error && <p className="util-error">{dns.error}</p>}
      {dns && !dns.error && Object.entries(dns).map(([t, rows]) => (
        <div key={t} className="util-line"><code>{t}: {rows.length ? rows.join(' | ') : '—'}</code></div>
      ))}
    </article>
  )
}

// --- Free keyless-API tools (2026-12-24): no account, no API key. ---

function BreachTool() {
  const { L } = useLang()
  const [pw, setPw] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  async function check() {
    if (!pw) return
    setBusy(true); setRes(null)
    try {
      // k-anonymity: only first 5 chars of the SHA-1 hash leave the browser.
      const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(pw))
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
      const r = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`)
      const text = await r.text()
      const line = text.split('\n').find((l) => l.startsWith(hash.slice(5)))
      setRes(line ? Number(line.split(':')[1]) : 0)
    } catch { setRes(-1) }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>{L('পাসওয়ার্ড লিক চেকার', 'Password Leak Checker')} 🔓</h3>
      <p>{L('তোমার পাসওয়ার্ড কোনো ডেটা ব্রিচে ফাঁস হয়েছে কিনা দেখো (Have I Been Pwned)। পাসওয়ার্ড পাঠানো হয় না — শুধু হ্যাশের প্রথম ৫ অক্ষর যায়।',
        'Check if your password appeared in a data breach (Have I Been Pwned). The password is never sent — only the first 5 hash characters.')}</p>
      <div className="util-row">
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={L('পাসওয়ার্ড লিখো…', 'Type a password…')} aria-label={L('লিক চেক পাসওয়ার্ড', 'Leak check password')} autoComplete="off" onKeyDown={(e) => e.key === 'Enter' && check()} />
        <button type="button" className="btn btn-primary" onClick={check} disabled={busy}>{busy ? L('দেখছি…', 'Checking…') : L('চেক করো', 'Check')}</button>
      </div>
      {res === 0 && <p className="ctf-ok">✅ {L('ভালো খবর! এই পাসওয়ার্ড কোনো পরিচিত ব্রিচে পাওয়া যায়নি।', 'Good news! This password was not found in any known breach.')}</p>}
      {res > 0 && <p className="util-error">🚨 {L(`সতর্কতা! এই পাসওয়ার্ড ${res.toLocaleString()} বার ব্রিচে পাওয়া গেছে — এখনই বদলে ফেলো!`, `Warning! This password was found ${res.toLocaleString()} times in breaches — change it now!`)}</p>}
      {res === -1 && <p className="util-error">{L('চেক করা যায়নি, আবার চেষ্টা করো।', 'Could not check, try again.')}</p>}
    </article>
  )
}

function QrTool() {
  const { L } = useLang()
  const [text, setText] = useState('')
  const src = text.trim() ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(text.trim())}` : ''
  return (
    <article className="tool-card util-card">
      <h3>{L('QR কোড জেনারেটর', 'QR Code Generator')} 📱</h3>
      <p>{L('লিংক বা লেখা দিলে QR কোড বানিয়ে দেবে — ডাউনলোড করে শেয়ার করো।', 'Turn any link or text into a QR code — download and share it.')}</p>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={L('লিংক বা লেখা লিখো…', 'Type a link or text…')} aria-label="QR text" />
      {src && (
        <div className="qr-out">
          <img src={src} alt="QR code" width="220" height="220" />
          <a className="btn btn-primary" href={src} download="dark-world-qr.png" target="_blank" rel="noopener noreferrer">⬇ {L('QR ডাউনলোড', 'Download QR')}</a>
        </div>
      )}
    </article>
  )
}

function GeoTool() {
  const { L } = useLang()
  const [ip, setIp] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  async function lookup() {
    setBusy(true); setRes(null)
    try {
      const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip.trim())}`)
      const d = await r.json()
      setRes(d.success ? d : { error: d.message || 'not found' })
    } catch { setRes({ error: 'network' }) }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>{L('IP লোকেশন চেকার', 'IP Location Checker')} 🌍</h3>
      <p>{L('যেকোনো IP কোন দেশ/শহর থেকে আসছে দেখো। খালি রাখলে তোমার নিজের IP দেখাবে।', 'See which country/city any IP comes from. Leave empty for your own IP.')}</p>
      <div className="util-row">
        <input type="text" value={ip} onChange={(e) => setIp(e.target.value)} placeholder={L('IP লিখো… (খালি = নিজেরটা)', 'Enter IP… (empty = yours)')} aria-label="IP address" onKeyDown={(e) => e.key === 'Enter' && lookup()} />
        <button type="button" className="btn btn-primary" onClick={lookup} disabled={busy}>{busy ? L('খুঁজছি…', 'Looking…') : L('দেখো', 'Check')}</button>
      </div>
      {res?.error && <p className="util-error">{L('তথ্য পাওয়া যায়নি — IP ঠিক আছে কিনা দেখো।', 'No info found — check the IP.')}</p>}
      {res && !res.error && (
        <div className="util-result">
          <p><strong>{res.ip}</strong> {res.flag?.emoji || ''}</p>
          <p>{L('দেশ', 'Country')}: <strong>{res.country}</strong> • {L('শহর', 'City')}: <strong>{res.city}</strong> • {L('অঞ্চল', 'Region')}: {res.region}</p>
          <p>ISP: {res.connection?.isp || '—'} • {L('টাইমজোন', 'Timezone')}: {res.timezone?.id || '—'}</p>
        </div>
      )}
    </article>
  )
}

function HeadersTool() {
  const { L } = useLang()
  const [domain, setDomain] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  async function check() {
    const name = domain.trim().replace(/^https?:\/\//, '').split('/')[0]
    if (!name) return
    setBusy(true); setRes(null)
    try {
      const r = await fetch(`https://api.hackertarget.com/httpheaders/?q=${encodeURIComponent(name)}`)
      const text = await r.text()
      if (/error|exceeded/i.test(text) && text.length < 200) throw new Error(text)
      const wanted = ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy']
      const lower = text.toLowerCase()
      setRes({ raw: text.trim(), checks: wanted.map((h) => [h, lower.includes(h + ':')]) })
    } catch { setRes({ error: true }) }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>{L('ওয়েবসাইট সিকিউরিটি হেডার চেকার', 'Website Security Headers Checker')} 🛡️</h3>
      <p>{L('যেকোনো ওয়েবসাইটের সিকিউরিটি হেডার আছে কিনা দেখো — HSTS, CSP, X-Frame-Options ইত্যাদি।', 'Check if a website sends security headers — HSTS, CSP, X-Frame-Options and more.')}</p>
      <div className="util-row">
        <input type="text" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder={L('ডোমেইন লিখো… যেমন: darkworld.cv', 'Enter a domain… e.g. darkworld.cv')} aria-label={L('হেডার চেক ডোমেইন', 'Headers check domain')} onKeyDown={(e) => e.key === 'Enter' && check()} />
        <button type="button" className="btn btn-primary" onClick={check} disabled={busy}>{busy ? L('দেখছি…', 'Checking…') : L('চেক করো', 'Check')}</button>
      </div>
      {res?.error && <p className="util-error">{L('চেক করা যায়নি (ফ্রি লিমিট শেষ হতে পারে) — একটু পরে আবার চেষ্টা করো।', 'Could not check (free limit may be reached) — try again later.')}</p>}
      {res && !res.error && (
        <div className="util-result">
          {res.checks.map(([h, ok]) => <p key={h}>{ok ? '✅' : '❌'} <code>{h}</code></p>)}
          <p><strong>{L('স্কোর', 'Score')}: {res.checks.filter(([, ok]) => ok).length}/{res.checks.length}</strong></p>
        </div>
      )}
    </article>
  )
}

function ShortenerTool() {
  const { L } = useLang()
  const [url, setUrl] = useState('')
  const [res, setRes] = useState('')
  const [busy, setBusy] = useState(false)
  async function shorten() {
    const u = url.trim()
    if (!/^https?:\/\//i.test(u)) { setRes('!'); return }
    setBusy(true); setRes('')
    try {
      const r = await fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(u)}`)
      const text = (await r.text()).trim()
      setRes(text.startsWith('http') ? text : '!')
    } catch { setRes('!') }
    setBusy(false)
  }
  return (
    <article className="tool-card util-card">
      <h3>{L('URL শর্টনার', 'URL Shortener')} 🔗</h3>
      <p>{L('লম্বা লিংক ছোট করো (is.gd) — অ্যাকাউন্ট লাগবে না।', 'Shorten long links (is.gd) — no account needed.')}</p>
      <div className="util-row">
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" aria-label="URL to shorten" onKeyDown={(e) => e.key === 'Enter' && shorten()} />
        <button type="button" className="btn btn-primary" onClick={shorten} disabled={busy}>{busy ? L('করছি…', 'Working…') : L('ছোট করো', 'Shorten')}</button>
      </div>
      {res === '!' && <p className="util-error">{L('সঠিক https:// লিংক দাও।', 'Enter a valid https:// link.')}</p>}
      {res && res !== '!' && <div className="util-line"><code>{res}</code><CopyBtn text={res} /></div>}
    </article>
  )
}

// Hacker name generator (2026-12-24): fun leetspeak handles, copy/share.
function HackerNameTool() {
  const { L } = useLang()
  const [name, setName] = useState('')
  const [out, setOut] = useState([])
  const A = ['Shadow', 'Cyber', 'Dark', 'Ghost', 'Neon', 'Silent', 'Crimson', 'Quantum', 'Rogue', 'Stealth', 'Phantom', 'Cipher', 'Zero', 'Void', 'Iron', 'Lunar']
  const B = ['Hunter', 'Breaker', 'Walker', 'Ninja', 'Wizard', 'Knight', 'Dragon', 'Wolf', 'Viper', 'Blade', 'Shield', 'Reaper', 'Fox', 'Eagle', 'Storm', 'Byte']
  const leet = (s) => s.replace(/a/gi, '4').replace(/e/gi, '3').replace(/i/gi, '1').replace(/o/gi, '0').replace(/s/gi, '5').replace(/t/gi, '7')
  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)]
  function gen() {
    const base = name.trim().replace(/\s+/g, '')
    const names = new Set()
    while (names.size < 6) {
      const n = Math.floor(Math.random() * 90 + 10)
      const combos = [
        `${rnd(A)}${rnd(B)}${n}`,
        `xX${rnd(A)}_${rnd(B)}Xx`,
        leet(`${rnd(A)}${rnd(B)}`),
        base ? `${leet(base)}_${rnd(B)}${n}` : `${rnd(A)}_${rnd(B)}_${n}`,
        `The${rnd(A)}${rnd(B)}`,
        `${rnd(B)}Of${rnd(A)}${n}`,
      ]
      names.add(rnd(combos))
    }
    setOut([...names])
  }
  async function share(text) {
    if (navigator.share) { try { await navigator.share({ title: 'DARK WORLD', text: `${text} — darkworld.cv` }); return } catch { /* fall through */ } }
    try { await navigator.clipboard.writeText(text) } catch { /* ignore */ }
  }
  return (
    <article className="tool-card util-card">
      <h3>🥷 {L('হ্যাকার নেম জেনারেটর', 'Hacker Name Generator')}</h3>
      <p>{L('মজার হ্যাকার নাম বানাও — নিজের নাম দিলে সেটা মিশিয়েও বানাবে। পছন্দেরটা কপি বা শেয়ার করো!', 'Generate a cool hacker handle — add your name and it mixes it in. Copy or share your favourite!')}</p>
      <div className="util-row">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={L('তোমার নাম (ঐচ্ছিক)…', 'Your name (optional)…')} aria-label={L('তোমার নাম', 'Your name')} />
        <button type="button" className="btn btn-primary" onClick={gen}>🎲 {L('নাম বানাও', 'Generate')}</button>
      </div>
      {out.map((n) => (
        <div key={n} className="util-line"><code>{n}</code><CopyBtn text={n} />
          <button type="button" className="copy-btn" onClick={() => share(n)}>{L('শেয়ার', 'Share')}</button>
        </div>
      ))}
    </article>
  )
}

export default function Utilities() {
  const { L } = useLang()
  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">{L('UTILITIES • ব্রাউজারেই চলে', 'UTILITIES • RUNS IN YOUR BROWSER')}</span>
        <h1>{L('ইউটিলিটি টুলস', 'Utility Tools')}</h1>
        <p className="learn-sub">{L('পাসওয়ার্ড চেকার, লিক চেকার, Hash, Base64, QR, IP লোকেশন, সিকিউরিটি হেডার আর URL শর্টনার — অ্যাকাউন্ট ছাড়াই ফ্রি। পাসওয়ার্ড কখনোই পাঠানো হয় না।', 'Password checker, leak checker, Hash, Base64, QR, IP location, security headers and URL shortener — free, no account. Passwords are never sent.')}</p>
      </header>
      <section className="section learn-section">
        <div className="tools-grid">
          <PasswordChecker />
          <BreachTool />
          <HashTool />
          <Base64Tool />
          <QrTool />
          <IpTool />
          <GeoTool />
          <HeadersTool />
          <ShortenerTool />
          <HackerNameTool />
        </div>
      </section>
    </div>
  )
}
