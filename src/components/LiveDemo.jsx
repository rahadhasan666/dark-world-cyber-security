import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

/* Public Live Demo — real machine via /api/live-terminal (server-side
   allowlist). No key for visitors; key never reaches the browser. */
const CHIPS = ['help', 'whoami', 'uname -a', 'ls', 'date', 'uptime', 'df -h', 'free -h', 'nmap --version', 'echo LEARN EXPLORE SECURE', 'base64 darkworld', 'sha256sum darkworld']

export default function LiveDemo() {
  const { L } = useLang()
  const [lines, setLines] = useState([])
  const [cmd, setCmd] = useState('')
  const [busy, setBusy] = useState(false)
  const bodyRef = useRef(null); const idRef = useRef(0)
  const push = (type, text) => setLines((p) => [...p.slice(-200), { id: ++idRef.current, type, text }])
  useEffect(() => { const el = bodyRef.current; if (el) el.scrollTop = el.scrollHeight }, [lines])

  async function run(c) {
    const command = (c ?? cmd).trim()
    if (!command || busy) return
    setCmd(''); push('cmd', `$ ${command}`); setBusy(true)
    try {
      const res = await fetch('/api/live-terminal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cmd: command }) })
      const data = await res.json().catch(() => ({}))
      if (data.clear) setLines([])
      else if (data.output !== undefined) push('out', String(data.output).replace(/\n$/, ''))
      else push('err', data.error || L('কমান্ড চলেনি।', 'Command failed.'))
    } catch { push('err', L('✖ সার্ভারে পৌঁছানো যায়নি — আবার চেষ্টা করো।', '✖ Could not reach the server — try again.')) }
    finally { setBusy(false) }
  }

  return (
    <div className="live-machine">
      <p className="term-warn">🟢 {L('এটা আসল মেশিনে চলছে — কোনো key পেস্ট করতে হবে না। সবার নিরাপত্তার জন্য শুধু নিরাপদ কমান্ডের তালিকা চলবে; help লিখলেই তালিকা পাবে।',
        'This runs on a real machine — no key to paste. For everyone’s safety only an allowlist of safe commands runs; type help for the list.')}</p>
      <div className="live-chips">
        {CHIPS.map((c) => <button key={c} type="button" className="live-chip" disabled={busy} onClick={() => run(c)}>{c}</button>)}
      </div>
      <div className="term-window live-window">
        <div className="term-head">
          <span className="term-dots" aria-hidden="true"><span className="term-dot term-dot-red" /><span className="term-dot term-dot-yellow" /><span className="term-dot term-dot-green" /></span>
          <span className="term-title">darkworld live machine</span>
          <span className="term-badge">🟢 {L('আসল মেশিনে চলছে', 'REAL MACHINE')}</span>
        </div>
        <div className="term-body" ref={bodyRef}>
          {lines.length === 0 && <pre className="term-line term-line-out">{L('স্বাগতম! উপরের চিপে ক্লিক করো বা কমান্ড লিখো — যেমন whoami, uname -a, ls', 'Welcome! Click a chip above or type a command — e.g. whoami, uname -a, ls')}</pre>}
          {lines.map((line) => <pre key={line.id} className={`term-line term-line-${line.type}`}>{line.text}</pre>)}
          <form className="term-cmdline" onSubmit={(e) => { e.preventDefault(); run() }}>
            <span className="term-prompt">$ </span>
            <input className="term-input" value={cmd} onChange={(e) => setCmd(e.target.value)} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} disabled={busy}
              aria-label={L('লাইভ ডেমোতে কমান্ড লিখো', 'Type a command for the live demo')}
              placeholder={busy ? L('আসল মেশিনে চলছে…', 'running on the real machine…') : L('কমান্ড লিখো… যেমন whoami', 'type a command… e.g. whoami')} />
          </form>
        </div>
      </div>
    </div>
  )
}
