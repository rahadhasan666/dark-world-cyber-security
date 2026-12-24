import { useEffect, useState } from 'react'
import { useLang } from '../i18n.jsx'

// Demo MikroTik RouterOS simulator (WinBox/WebFig style). Browser state only —
// no real router is contacted. Data resets on refresh (lessons progress saved).

const SECTIONS = [
  { id: 'interfaces', menu: 'Interfaces', cols: ['name', 'type', 'mtu', 'status'], fields: ['name', 'type', 'mtu'],
    seed: [
      { name: 'ether1-WAN', type: 'ether', mtu: '1500', status: 'running' },
      { name: 'ether2-LAN', type: 'ether', mtu: '1500', status: 'running' },
      { name: 'wlan1', type: 'wireless', mtu: '1500', status: 'running' },
      { name: 'bridge-LAN', type: 'bridge', mtu: '1500', status: 'running' },
    ] },
  { id: 'addresses', menu: 'IP → Addresses', cols: ['address', 'network', 'interface'], fields: ['address', 'interface'],
    seed: [
      { address: '192.168.88.1/24', network: '192.168.88.0', interface: 'bridge-LAN' },
      { address: '103.105.86.10/30', network: '103.105.86.8', interface: 'ether1-WAN' },
    ] },
  { id: 'dhcp', menu: 'IP → DHCP Server', cols: ['name', 'interface', 'pool', 'lease'], fields: ['name', 'interface', 'pool'],
    seed: [{ name: 'dhcp1', interface: 'bridge-LAN', pool: '192.168.88.10-192.168.88.254', lease: '1d' }] },
  { id: 'dns', menu: 'IP → DNS', cols: ['server', 'allowRemote'], fields: ['server'],
    seed: [{ server: '8.8.8.8', allowRemote: 'yes' }, { server: '1.1.1.1', allowRemote: 'yes' }] },
  { id: 'routes', menu: 'IP → Routes', cols: ['dst', 'gateway', 'distance'], fields: ['dst', 'gateway'],
    seed: [
      { dst: '0.0.0.0/0', gateway: '103.105.86.9', distance: '1' },
      { dst: '192.168.88.0/24', gateway: 'bridge-LAN', distance: '0' },
    ] },
  { id: 'filter', menu: 'Firewall → Filter Rules', cols: ['chain', 'action', 'src', 'comment'], fields: ['chain', 'action', 'src', 'comment'],
    seed: [
      { chain: 'input', action: 'accept', src: '192.168.88.0/24', comment: 'allow LAN' },
      { chain: 'input', action: 'drop', src: '0.0.0.0/0', comment: 'drop WAN input' },
      { chain: 'forward', action: 'accept', src: '192.168.88.0/24', comment: 'LAN to internet' },
    ] },
  { id: 'nat', menu: 'Firewall → NAT', cols: ['chain', 'outInterface', 'action', 'comment'], fields: ['chain', 'outInterface', 'action', 'comment'],
    seed: [{ chain: 'srcnat', outInterface: 'ether1-WAN', action: 'masquerade', comment: 'internet sharing' }] },
  { id: 'queues', menu: 'Queues', cols: ['name', 'target', 'maxLimit'], fields: ['name', 'target', 'maxLimit'],
    seed: [
      { name: 'user-rahim', target: '192.168.88.50', maxLimit: '10M/10M' },
      { name: 'user-karim', target: '192.168.88.51', maxLimit: '5M/5M' },
    ] },
  { id: 'hotspot', menu: 'Hotspot → Users', cols: ['name', 'profile', 'limitUptime'], fields: ['name', 'profile'],
    seed: [
      { name: 'guest1', profile: 'default', limitUptime: '1h' },
      { name: 'student01', profile: 'student', limitUptime: '30d' },
    ] },
  { id: 'wireless', menu: 'Wireless', cols: ['ssid', 'band', 'security'], fields: ['ssid', 'band', 'security'],
    seed: [{ ssid: 'DARK-WORLD-WiFi', band: '2ghz-b/g/n', security: 'WPA2-PSK' }] },
  { id: 'users', menu: 'System → Users', cols: ['name', 'group', 'lastLogin'], fields: ['name', 'group'],
    seed: [
      { name: 'admin', group: 'full', lastLogin: 'today' },
      { name: 'rahim', group: 'read', lastLogin: 'yesterday' },
    ] },
]

const LESSONS = [
  { id: 'basic', bn: 'বেসিক সেটআপ: Identity ও পাসওয়ার্ড', en: 'Basic setup: Identity & password',
    sbn: 'System → Identity-তে রাউটারের নাম দাও, System → Users-এ admin পাসওয়ার্ড বদলাও। ডিফল্ট পাসওয়ার্ড রাখা সবচেয়ে বড় ঝুঁকি।', sen: 'Set the router name in System → Identity and change the admin password in System → Users. Default passwords are the biggest risk.' },
  { id: 'wan', bn: 'WAN সেটআপ: ether1-এ IP/PPPoE', en: 'WAN setup: IP/PPPoE on ether1',
    sbn: 'IP → Addresses-এ ISP-র দেওয়া IP বসাও (বা PPPoE ক্লায়েন্ট), IP → Routes-এ ডিফল্ট গেটওয়ে 0.0.0.0/0 যোগ করো।', sen: 'Add the ISP IP in IP → Addresses (or a PPPoE client) and the default gateway 0.0.0.0/0 in IP → Routes.' },
  { id: 'dhcp', bn: 'DHCP সার্ভার: অটো IP বণ্টন', en: 'DHCP server: automatic IPs',
    sbn: 'IP → DHCP Server-এ bridge-LAN ইন্টারফেসে সার্ভার চালু করো, পুল দাও 192.168.88.10–254। ইউজাররা অটো IP পাবে।', sen: 'Enable a server on bridge-LAN in IP → DHCP Server with pool 192.168.88.10–254. Users get IPs automatically.' },
  { id: 'nat', bn: 'NAT Masquerade: ইন্টারনেট শেয়ারিং', en: 'NAT masquerade: internet sharing',
    sbn: 'Firewall → NAT-এ srcnat, out-interface ether1-WAN, action masquerade — এটা ছাড়া LAN থেকে ইন্টারনেট চলবে না।', sen: 'In Firewall → NAT add srcnat, out-interface ether1-WAN, action masquerade — without it the LAN has no internet.' },
  { id: 'fw', bn: 'Firewall: WAN থেকে রাউটার রক্ষা', en: 'Firewall: protect router from WAN',
    sbn: 'Filter Rules-এ input চেইনে LAN accept, তারপর WAN থেকে সব drop। ক্রম গুরুত্বপূর্ণ — উপর থেকে নিচে মিলে।', sen: 'In Filter Rules, input chain: accept LAN first, then drop everything from WAN. Order matters — top to bottom.' },
  { id: 'queue', bn: 'Queue: ব্যান্ডউইথ লিমিট', en: 'Queue: bandwidth limit',
    sbn: 'Queues-এ প্রতিটি ইউজারের IP-তে max-limit দাও (যেমন 10M/10M) — একজন সব ব্যান্ডউইথ খেয়ে ফেলতে পারবে না।', sen: 'In Queues set max-limit per user IP (e.g. 10M/10M) so one user cannot eat all bandwidth.' },
  { id: 'hotspot', bn: 'Hotspot: লগইন পেজসহ Wi-Fi', en: 'Hotspot: Wi-Fi with login page',
    sbn: 'Hotspot সার্ভার চালু করে Users-এ ইউজার বানাও, প্রোফাইলে সময়/স্পিড লিমিট দাও — ক্যাফে/হোস্টেলের জন্য পারফেক্ট।', sen: 'Enable the Hotspot server, create users with time/speed profiles — perfect for cafés and hostels.' },
  { id: 'wifi', bn: 'Wireless: SSID ও WPA2 সিকিউরিটি', en: 'Wireless: SSID & WPA2 security',
    sbn: 'Wireless-এ SSID বদলাও, WPA2-PSK শক্ত পাসওয়ার্ড দাও, WPS বন্ধ রাখো।', sen: 'Change the SSID in Wireless, use a strong WPA2-PSK password and keep WPS off.' },
]

export default function Mikrotik() {
  const { L, lang } = useLang()
  const [logged, setLogged] = useState(false)
  const [user, setUser] = useState('admin')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [section, setSection] = useState('interfaces')
  const [data, setData] = useState(() => Object.fromEntries(SECTIONS.map((s) => [s.id, s.seed.map((r) => ({ ...r, _off: false }))])))
  const [form, setForm] = useState({})
  const [identity, setIdentity] = useState('DARK-WORLD-Router')
  const [pingHost, setPingHost] = useState('8.8.8.8')
  const [pingOut, setPingOut] = useState([])
  const [done, setDone] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('dw-mikrotik-lessons') || '[]') } catch { return [] }
  })
  const sec = SECTIONS.find((s) => s.id === section)

  useEffect(() => {
    try { window.localStorage.setItem('dw-mikrotik-lessons', JSON.stringify(done)) } catch { /* ignore */ }
  }, [done])

  function login(e) {
    e.preventDefault()
    if (user.trim() === 'admin' && (pass === '' || pass === 'demo')) { setLogged(true); setErr('') }
    else setErr(L('ভুল লগইন — ডেমোতে user: admin, password: খালি বা demo', 'Wrong login — demo user: admin, password: blank or demo'))
  }
  function addRow(e) {
    e.preventDefault()
    const row = { _off: false }
    sec.fields.forEach((f) => { row[f] = form[f] || '' })
    sec.cols.forEach((c) => { if (!(c in row)) row[c] = c === 'status' ? 'running' : c === 'network' ? '—' : c === 'allowRemote' ? 'yes' : c === 'distance' ? '1' : c === 'lease' ? '1d' : c === 'limitUptime' ? '1h' : c === 'lastLogin' ? 'never' : '—' })
    if (!row[sec.fields[0]]) return
    setData((d) => ({ ...d, [section]: [...d[section], row] }))
    setForm({})
  }
  function delRow(i) { setData((d) => ({ ...d, [section]: d[section].filter((_, j) => j !== i) })) }
  function toggleRow(i) { setData((d) => ({ ...d, [section]: d[section].map((r, j) => (j === i ? { ...r, _off: !r._off } : r)) })) }
  function runPing() {
    setPingOut([`PING ${pingHost} 56(84) bytes of data.`])
    ;[12, 9, 14, 10].forEach((ms, i) => {
      setTimeout(() => setPingOut((p) => [...p, `64 bytes from ${pingHost}: icmp_seq=${i + 1} ttl=117 time=${ms}ms`]), 350 * (i + 1))
    })
    setTimeout(() => setPingOut((p) => [...p, `--- ${pingHost} ping statistics ---`, '4 packets transmitted, 4 received, 0% packet loss']), 1900)
  }

  if (!logged) {
    return (
      <section className="section lab-page">
        <div className="learn-hero">
          <span className="kicker">📡 MIKROTIK LEARNING • DEMO SIMULATOR</span>
          <h1>{L('MikroTik লার্নিং', 'MikroTik Learning')}</h1>
          <p>{L('ডেমো MikroTik রাউটারে লগইন করে WinBox স্টাইলে কনফিগার শেখো। এটা সিমুলেটর — আসল রাউটারে কোনো কানেকশন হয় না।', 'Log in to a demo MikroTik router and learn WinBox-style configuration. This is a simulator — no real router is contacted.')}</p>
        </div>
        <form className="mt-login reveal" onSubmit={login}>
          <div className="mt-login-head">📡 RouterOS {L('ডেমো', 'Demo')} — {identity}</div>
          <label>{L('ইউজারনেম', 'Username')}<input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" /></label>
          <label>{L('পাসওয়ার্ড (ডেমো: খালি রাখো বা demo)', 'Password (demo: blank or demo)')}<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" /></label>
          {err && <p className="mt-err">{err}</p>}
          <button type="submit" className="btn btn-primary">{L('লগইন করো', 'Log In')}</button>
          <p className="mt-login-note">{L('ডেমো লগইন: admin / (খালি)', 'Demo login: admin / (blank)')}</p>
        </form>
      </section>
    )
  }

  return (
    <section className="section lab-page">
      <div className="learn-hero">
        <span className="kicker">📡 MIKROTIK DEMO SIMULATOR</span>
        <h1>{identity}</h1>
        <p>{L('WinBox স্টাইল ডেমো — মেনু থেকে সেকশন বেছে এন্ট্রি যোগ/মুছো/বন্ধ করো, নিচের লেসন ধরে A–Z শেখো। সব পরিবর্তন শুধু এই ব্রাউজারেই থাকে।', 'WinBox-style demo — pick a section, add/delete/disable entries, and learn A–Z with the lessons below. Changes live only in this browser.')}</p>
      </div>

      <div className="mt-win">
        <aside className="mt-menu">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className={section === s.id ? 'active' : ''} onClick={() => { setSection(s.id); setForm({}) }}>{s.menu}</button>
          ))}
          <button type="button" className={section === 'system' ? 'active' : ''} onClick={() => setSection('system')}>System → Identity / Clock</button>
          <button type="button" className={section === 'ping' ? 'active' : ''} onClick={() => setSection('ping')}>Tools → Ping</button>
          <button type="button" className="mt-logout" onClick={() => setLogged(false)}>⏻ {L('লগআউট', 'Log out')}</button>
        </aside>

        <div className="mt-main">
          {section === 'system' ? (
            <div className="mt-panel">
              <h3>System → Identity</h3>
              <label className="mt-field">{L('রাউটারের নাম', 'Router name')}
                <input value={identity} onChange={(e) => setIdentity(e.target.value)} />
              </label>
              <h3 style={{ marginTop: 22 }}>System → Clock</h3>
              <p>{L('সময় অঞ্চল', 'Time zone')}: Asia/Dhaka • {new Date().toLocaleString(lang === 'en' ? 'en-GB' : 'bn-BD')}</p>
              <p className="mt-note">{L('NTP চালু থাকলে রাউটার নিজে সময় মিলিয়ে নেয় — লগের সময় ঠিক থাকার জন্য জরুরি।', 'With NTP on, the router syncs time itself — important for correct log timestamps.')}</p>
            </div>
          ) : section === 'ping' ? (
            <div className="mt-panel">
              <h3>Tools → Ping</h3>
              <div className="mt-ping-row">
                <input value={pingHost} onChange={(e) => setPingHost(e.target.value)} aria-label="Ping host" />
                <button type="button" className="btn btn-primary" onClick={runPing}>▶ Ping</button>
              </div>
              <pre className="mt-term">{pingOut.length ? pingOut.join('\n') : L('হোস্ট লিখে Ping চাপো — যেমন 8.8.8.8 বা 192.168.88.1', 'Type a host and press Ping — e.g. 8.8.8.8 or 192.168.88.1')}</pre>
            </div>
          ) : (
            <div className="mt-panel">
              <h3>{sec.menu}</h3>
              <div className="mt-table-wrap">
                <table className="mt-table">
                  <thead><tr><th>#</th>{sec.cols.map((c) => <th key={c}>{c}</th>)}<th>{L('অ্যাকশন', 'Action')}</th></tr></thead>
                  <tbody>
                    {data[section].map((r, i) => (
                      <tr key={i} className={r._off ? 'off' : ''}>
                        <td>{i}</td>
                        {sec.cols.map((c) => <td key={c}>{r[c]}{c === 'status' && r._off ? ' (disabled)' : ''}</td>)}
                        <td className="mt-row-actions">
                          <button type="button" onClick={() => toggleRow(i)}>{r._off ? L('চালু', 'Enable') : L('বন্ধ', 'Disable')}</button>
                          <button type="button" className="danger" onClick={() => delRow(i)}>{L('মুছো', 'Delete')}</button>
                        </td>
                      </tr>
                    ))}
                    {data[section].length === 0 && <tr><td colSpan={sec.cols.length + 2}>{L('কোনো এন্ট্রি নেই — নিচে যোগ করো।', 'No entries — add one below.')}</td></tr>}
                  </tbody>
                </table>
              </div>
              <form className="mt-add" onSubmit={addRow}>
                {sec.fields.map((f) => (
                  <input key={f} placeholder={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} aria-label={f} />
                ))}
                <button type="submit" className="btn btn-primary">＋ {L('যোগ করো', 'Add')}</button>
              </form>
            </div>
          )}
        </div>
      </div>

      <div className="mt-lessons">
        <h2>🎓 {L('গাইডেড লেসন A–Z', 'Guided Lessons A–Z')} <span className="mt-progress">{done.length}/{LESSONS.length}</span></h2>
        <div className="mt-lesson-bar"><span style={{ width: `${(done.length / LESSONS.length) * 100}%` }} /></div>
        {LESSONS.map((ls, i) => (
          <label key={ls.id} className={`mt-lesson${done.includes(ls.id) ? ' done' : ''}`}>
            <input type="checkbox" checked={done.includes(ls.id)}
              onChange={(e) => setDone((d) => (e.target.checked ? [...d, ls.id] : d.filter((x) => x !== ls.id)))} />
            <span>
              <strong>{i + 1}. {L(ls.bn, ls.en)}</strong>
              <small>{L(ls.sbn, ls.sen)}</small>
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}
