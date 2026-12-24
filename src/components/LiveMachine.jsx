import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

/*
  Live Machine mode — visitor's OWN InstaBox machine.
  The API key is entered by the visitor, kept only in their own
  browser localStorage, and sent directly from their browser to
  api.instabox.sh. It never touches darkworld.cv servers and no
  key is embedded in this site's code.
*/
const KEY_STORAGE = 'dw-instabox-key'
const API = 'https://api.instabox.sh'

export default function LiveMachine() {
  const { L } = useLang()
  const [key, setKey] = useState(() => { try { return localStorage.getItem(KEY_STORAGE) || '' } catch { return '' } })
  const [keyInput, setKeyInput] = useState('')
  const [machines, setMachines] = useState([])
  const [machineId, setMachineId] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [lines, setLines] = useState([])
  const [cmd, setCmd] = useState('')
  const bodyRef = useRef(null)
  const idRef = useRef(0)
  const push = (type, text) => setLines((p) => [...p, { id: ++idRef.current, type, text }])

  useEffect(() => { const el = bodyRef.current; if (el) el.scrollTop = el.scrollHeight }, [lines])

  async function api(path, opts = {}, useKey = key) {
    const res = await fetch(API + path, {
      ...opts,
      headers: { 'Content-Type': 'application/json', 'X-API-Key': useKey, ...(opts.headers || {}) },
    })
    const text = await res.text()
    let data = null
    try { data = JSON.parse(text) } catch { /* plain text */ }
    if (!res.ok) {
      const msg = (data && (data.error?.message || data.message || data.error?.code)) || text.slice(0, 200) || res.status
      throw new Error(`${res.status}: ${msg}`)
    }
    return data
  }

  async function connect(k) {
    const useKey = (k ?? keyInput).trim()
    if (!useKey) { setStatus(L('আগে তোমার InstaBox API key পেস্ট করো।', 'Paste your InstaBox API key first.')); return }
    setBusy(true); setStatus(L('কানেক্ট হচ্ছে…', 'Connecting…'))
    try {
      const data = await api('/v1/machines', {}, useKey)
      const list = Array.isArray(data) ? data : (data.machines || data.items || data.data || [])
      try { localStorage.setItem(KEY_STORAGE, useKey) } catch { /* ignore */ }
      setKey(useKey); setKeyInput('')
      setMachines(list)
      if (list.length) setMachineId(list[0].id || list[0].machine_id || '')
      setStatus(list.length
        ? L(`✔ কানেক্ট হয়েছে — ${list.length}টা মেশিন পাওয়া গেছে।`, `✔ Connected — ${list.length} machine(s) found.`)
        : L('✔ কানেক্ট হয়েছে, কিন্তু কোনো মেশিন নেই। InstaBox ড্যাশবোর্ডে আগে মেশিন তৈরি করো।', '✔ Connected, but no machines. Create one in the InstaBox dashboard first.'))
      push('out', L('🟢 নিজের InstaBox মেশিনে কানেক্ট হয়েছে। কমান্ড লিখে Enter দাও — যেমন: uname -a', '🟢 Connected to your own InstaBox machine. Type a command — e.g. uname -a'))
    } catch (e) {
      setStatus(L(`✖ কানেক্ট হয়নি: ${e.message} — key ঠিক আছে কিনা দেখো। ব্রাউজার থেকে সরাসরি কল ব্লক (CORS) হলেও এমন হতে পারে; তখন InstaBox ড্যাশবোর্ড/CLI ব্যবহার করো।`,
        `✖ Could not connect: ${e.message} — check the key. A browser CORS block can also cause this; then use the InstaBox dashboard/CLI.`))
    } finally { setBusy(false) }
  }

  function disconnect() {
    try { localStorage.removeItem(KEY_STORAGE) } catch { /* ignore */ }
    setKey(''); setMachines([]); setMachineId(''); setLines([])
    setStatus(L('ডিসকানেক্ট হয়েছে, key এই ব্রাউজার থেকে মুছে ফেলা হয়েছে।', 'Disconnected — key removed from this browser.'))
  }

  async function runCmd(e) {
    e.preventDefault()
    const c = cmd.trim()
    if (!c || busy) return
    if (!machineId) { push('err', L('আগে একটা মেশিন সিলেক্ট করো।', 'Select a machine first.')); return }
    setCmd(''); push('cmd', `$ ${c}`); setBusy(true)
    try {
      const data = await api(`/v1/machines/${encodeURIComponent(machineId)}/exec`, {
        method: 'POST', body: JSON.stringify({ cmd: c }),
      })
      const out = data?.stdout ?? data?.output ?? data?.result?.stdout ?? ''
      const err = data?.stderr ?? data?.result?.stderr ?? ''
      if (out) push('out', String(out).replace(/\n$/, ''))
      if (err) push('err', String(err).replace(/\n$/, ''))
      if (!out && !err) push('out', L('(কোনো আউটপুট নেই)', '(no output)'))
      if (data?.exit_code != null && data.exit_code !== 0) push('err', `exit code: ${data.exit_code}`)
    } catch (err) {
      push('err', L(`✖ কমান্ড চলেনি: ${err.message}`, `✖ Command failed: ${err.message}`))
    } finally { setBusy(false) }
  }

  return (
    <div className="live-machine">
      <p className="term-warn">
        🔐 {L('তোমার নিজের InstaBox API key শুধু তোমার এই ব্রাউজারেই থাকে (localStorage) আর সরাসরি api.instabox.sh-এ যায় — darkworld.cv-তে কখনো পাঠানো হয় না, এই সাইটে কারো key বসানোও নেই। শেয়ার করা কম্পিউটারে ব্যবহার শেষে Disconnect চাপো।',
          'Your own InstaBox API key stays only in this browser (localStorage) and goes directly to api.instabox.sh — it is never sent to darkworld.cv, and no key is embedded in this site. On a shared computer, press Disconnect when done.')}
      </p>

      {!key ? (
        <form className="live-keyform" onSubmit={(e) => { e.preventDefault(); connect() }}>
          <input
            type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)}
            placeholder={L('তোমার InstaBox API key পেস্ট করো (ibk_…)', 'Paste your InstaBox API key (ibk_…)')}
            autoComplete="off" aria-label={L('InstaBox API key', 'InstaBox API key')}
          />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? L('কানেক্ট হচ্ছে…', 'Connecting…') : L('কানেক্ট করো', 'Connect')}
          </button>
        </form>
      ) : (
        <div className="live-controls">
          <label>
            {L('মেশিন:', 'Machine:')}{' '}
            <select value={machineId} onChange={(e) => setMachineId(e.target.value)}>
              {machines.map((m) => {
                const id = m.id || m.machine_id
                return <option key={id} value={id}>{m.name || id}{m.state || m.status ? ` (${m.state || m.status})` : ''}</option>
              })}
            </select>
          </label>
          <button type="button" className="btn btn-ghost" onClick={() => connect(key)} disabled={busy}>{L('↻ রিফ্রেশ', '↻ Refresh')}</button>
          <button type="button" className="btn btn-ghost" onClick={disconnect}>{L('Disconnect / key মুছো', 'Disconnect / clear key')}</button>
        </div>
      )}
      {status && <p className="live-status" role="status">{status}</p>}

      <div className="term-window live-window">
        <div className="term-head">
          <span className="term-dots" aria-hidden="true">
            <span className="term-dot term-dot-red" /><span className="term-dot term-dot-yellow" /><span className="term-dot term-dot-green" />
          </span>
          <span className="term-title">instabox: {machineId ? machineId.slice(0, 18) : L('কানেক্ট হয়নি', 'not connected')}</span>
          <span className="term-badge">LIVE</span>
        </div>
        <div className="term-body" ref={bodyRef}>
          {lines.length === 0 && (
            <pre className="term-line term-line-out">{L('নিজের InstaBox key দিয়ে কানেক্ট করলেই এখানে তোমার আসল মেশিনে কমান্ড চলবে।', 'Connect with your own InstaBox key and commands will run on your real machine here.')}</pre>
          )}
          {lines.map((line) => (
            <pre key={line.id} className={`term-line term-line-${line.type}`}>{line.text}</pre>
          ))}
          <form className="term-cmdline" onSubmit={runCmd}>
            <span className="term-prompt">$ </span>
            <input
              className="term-input" value={cmd} onChange={(e) => setCmd(e.target.value)}
              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              disabled={!key || busy}
              aria-label={L('লাইভ মেশিনে কমান্ড লিখো', 'Type a command for the live machine')}
              placeholder={busy ? L('চলছে…', 'running…') : L('কমান্ড লিখো… যেমন uname -a', 'type a command… e.g. uname -a')}
            />
          </form>
        </div>
      </div>
    </div>
  )
}
