import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

// Flat 2D serial network: Hacker -> Internet -> Router -> Firewall -> servers/users
const NODES = [
  { id: 'hacker', icon: '🧑‍💻', x: 70, y: 250, bn: 'হ্যাকার (Kali)', en: 'Hacker (Kali)', color: '#e5484d',
    dbn: 'আক্রমণকারীর Kali Linux ল্যাপটপ — ল্যাবের বাইরে থেকে ট্রাফিক পাঠায়।', den: 'Attacker Kali Linux laptop — sends traffic from outside the lab.',
    cbn: 'কানেকশন: ইন্টারনেট → রাউটার। সব ট্রাফিক ফায়ারওয়াল পেরোতে হয়।', cen: 'Connection: Internet → Router. All traffic must pass the firewall.' },
  { id: 'internet', icon: '🌐', x: 215, y: 250, bn: 'ইন্টারনেট', en: 'Internet', color: '#3e9bdc',
    dbn: 'পাবলিক ইন্টারনেট — এখান থেকে যেকোনো ট্রাফিক আসতে পারে, তাই বিশ্বাস করা যায় না।', den: 'Public internet — any traffic can come from here, so it is never trusted.',
    cbn: 'কানেকশন: হ্যাকার ↔ রাউটার (WAN)।', cen: 'Connection: Hacker ↔ Router (WAN).' },
  { id: 'router', icon: '📡', x: 360, y: 250, bn: 'রাউটার', en: 'Router', color: '#f5a524',
    dbn: 'নেটওয়ার্কের দরজা — WAN থেকে LAN-এ প্যাকেট পৌঁছে দেয়, NAT করে।', den: 'Network gateway — forwards packets WAN to LAN, does NAT.',
    cbn: 'কানেকশন: ইন্টারনেট → ফায়ারওয়াল।', cen: 'Connection: Internet → Firewall.' },
  { id: 'firewall', icon: '🛡️', x: 505, y: 250, bn: 'ফায়ারওয়াল', en: 'Firewall', color: '#30a46c',
    dbn: 'প্রতিরক্ষার দেয়াল — নিয়ম মেনে ট্রাফিক ছাড়ে বা আটকায়, IDS/WAF সন্দেহজনক প্যাটার্ন ধরে।', den: 'Defense wall — allows or blocks traffic by rules; IDS/WAF catches suspicious patterns.',
    cbn: 'কানেকশন: রাউটার → ওয়েব/ডাটাবেস/মেইল সার্ভার ও ইউজার।', cen: 'Connection: Router → Web/DB/Mail servers and users.' },
  { id: 'web', icon: '🗄️', x: 720, y: 80, bn: 'ওয়েব সার্ভার', en: 'Web Server', color: '#7c5cff',
    dbn: 'ওয়েবসাইট হোস্ট করে (HTTPS 443)। ডাটাবেসের সঙ্গে কথা বলে।', den: 'Hosts the website (HTTPS 443). Talks to the database.',
    cbn: 'কানেকশন: ফায়ারওয়াল → ওয়েব → ডাটাবেস।', cen: 'Connection: Firewall → Web → Database.' },
  { id: 'db', icon: '🛢️', x: 720, y: 190, bn: 'ডাটাবেস সার্ভার', en: 'Database Server', color: '#d6409f',
    dbn: 'সব ডেটা থাকে এখানে। বাইরে থেকে সরাসরি অ্যাক্সেস বন্ধ — শুধু ওয়েব সার্ভার পৌঁছাতে পারে।', den: 'All data lives here. No direct outside access — only the web server can reach it.',
    cbn: 'কানেকশন: ওয়েব সার্ভার → ডাটাবেস (ভেতরের নেটওয়ার্ক)।', cen: 'Connection: Web server → Database (internal only).' },
  { id: 'mail', icon: '✉️', x: 720, y: 300, bn: 'মেইল সার্ভার', en: 'Mail Server', color: '#12a594',
    dbn: 'ইমেইল পাঠানো/পাওয়া (SMTP/IMAP)। স্প্যাম ফিল্টার থাকে।', den: 'Sends/receives email (SMTP/IMAP) with spam filtering.',
    cbn: 'কানেকশন: ফায়ারওয়াল → মেইল; ইউজার/অ্যাডমিন ↔ মেইল।', cen: 'Connection: Firewall → Mail; User/Admin ↔ Mail.' },
  { id: 'admin', icon: '👨‍💼', x: 720, y: 410, bn: 'অ্যাডমিন PC', en: 'Admin PC', color: '#e93d82',
    dbn: 'অ্যাডমিন সার্ভার পরিচালনা করে, অ্যালার্ট পায়, প্যাচ দেয়।', den: 'Admin manages servers, receives alerts, applies patches.',
    cbn: 'কানেকশন: ভেতরের নেটওয়ার্কে সব সার্ভারের সঙ্গে।', cen: 'Connection: internal network to all servers.' },
  { id: 'user', icon: '🧑', x: 905, y: 250, bn: 'ব্যবহারকারী', en: 'User', color: '#0091ff',
    dbn: 'সাধারণ ইউজার — ওয়েবসাইট ব্যবহার করে, মেইল পড়ে।', den: 'Normal user — uses the website, reads mail.',
    cbn: 'কানেকশন: ফায়ারওয়ালের ভেতরে LAN-এ।', cen: 'Connection: inside the firewall on the LAN.' },
]
const LINKS = [['hacker','internet'],['internet','router'],['router','firewall'],['firewall','web'],['firewall','mail'],['firewall','admin'],['firewall','user'],['web','db'],['user','mail'],['admin','mail']]
const byId = (id) => NODES.find((n) => n.id === id)

const SCEN = {
  nmap: { icon: '🔍', bn: 'Nmap স্ক্যান', en: 'Nmap Scan', target: 'web', steps: [
    ['হ্যাকার পোর্ট স্ক্যান প্যাকেট পাঠাচ্ছে…', 'Hacker sends port-scan packets…'],
    ['ফায়ারওয়াল স্ক্যান প্যাটার্ন শনাক্ত করেছে (IDS অ্যালার্ট)', 'Firewall detected the scan pattern (IDS alert)'],
    ['শুধু 443 (HTTPS) খোলা দেখা যাচ্ছে, ডাটাবেস পোর্ট ব্লক ✕', 'Only 443 (HTTPS) visible, database port blocked ✕'],
    ['অ্যাডমিনকে অ্যালার্ট পাঠানো হয়েছে', 'Alert sent to admin'],
  ]},
  metasploit: { icon: '🎯', bn: 'Metasploit ধারণা', en: 'Metasploit Concept', target: 'web', steps: [
    ['হ্যাকার পুরনো সার্ভিসে এক্সপ্লয়েটের চেষ্টা করছে…', 'Hacker tries an exploit on an old service…'],
    ['IDS সন্দেহজনক পেলোড প্যাটার্ন ধরেছে', 'IDS caught the suspicious payload pattern'],
    ['ফায়ারওয়াল সংযোগ ব্লক করেছে ✕ — সার্ভার প্যাচ করা থাকায় ঝুঁকি নেই', 'Firewall blocked the connection ✕ — patched server, no risk'],
    ['অ্যাডমিন লগ দেখে IP ব্লকলিস্টে যোগ করেছে', 'Admin reviewed logs and blocklisted the IP'],
  ]},
  ddos: { icon: '🌊', bn: 'DDoS ফ্লাড ধারণা', en: 'DDoS Flood Concept', target: 'web', steps: [
    ['হাজার হাজার ভুয়া রিকোয়েস্টের বন্যা আসছে…', 'A flood of thousands of fake requests is coming…'],
    ['Rate-limit চালু হয়েছে — অতিরিক্ত ট্রাফিক ছাঁটাই হচ্ছে', 'Rate limiting kicked in — excess traffic is being dropped'],
    ['ফায়ারওয়াল ফ্লাড ব্লক করেছে ✕, আসল ইউজাররা সাইট পাচ্ছে', 'Firewall blocked the flood ✕, real users still reach the site'],
    ['অ্যাডমিনকে অ্যালার্ট, ট্রাফিক স্বাভাবিক হচ্ছে', 'Admin alerted, traffic returning to normal'],
  ]},
  password: { icon: '🔑', bn: 'পাসওয়ার্ড অনুমান ধারণা', en: 'Password Guessing Concept', target: 'mail', steps: [
    ['হ্যাকার বারবার পাসওয়ার্ড অনুমান করে লগইন চেষ্টা করছে…', 'Hacker repeatedly guesses passwords to log in…'],
    ['৫ বার ভুলের পর অ্যাকাউন্ট সাময়িক লক + CAPTCHA', 'After 5 failures: temporary lock + CAPTCHA'],
    ['2FA থাকায় পাসওয়ার্ড জানলেও ঢুকতে পারবে না ✕', 'With 2FA, even a known password is not enough ✕'],
    ['ইউজার ও অ্যাডমিনকে সতর্কবার্তা পাঠানো হয়েছে', 'Warning sent to user and admin'],
  ]},
}

export default function LabSim() {
  const { L, lang } = useLang()
  const [sel, setSel] = useState('firewall')
  const [scen, setScen] = useState('nmap')
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(-1)
  const [log, setLog] = useState([])
  const [pkt, setPkt] = useState(0) // 0..1 along hacker->firewall path
  const [blocked, setBlocked] = useState(false)
  const [fs, setFs] = useState(false)
  const boxRef = useRef(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else boxRef.current?.requestFullscreen?.().catch(() => {})
  }

  function start() {
    timers.current.forEach(clearTimeout); timers.current = []
    setRunning(true); setStep(-1); setLog([]); setBlocked(false); setPkt(0)
    const steps = SCEN[scen].steps
    // packet travels hacker->internet->router->firewall over ~2.4s then blocked
    const t0 = Date.now()
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / 2400)
      setPkt(p)
      if (p < 1) timers.current.push(setTimeout(tick, 40))
      else setBlocked(true)
    }
    tick()
    steps.forEach((s, i) => {
      timers.current.push(setTimeout(() => {
        setStep(i)
        setLog((prev) => [...prev, s[lang === 'en' ? 1 : 0]])
        if (i === steps.length - 1) {
          timers.current.push(setTimeout(() => {
            setLog((prev) => [...prev, L('✅ আক্রমণ ব্লক — ল্যাব নিরাপদ', '✅ Attack blocked — lab is safe')])
            setRunning(false)
          }, 900))
        }
      }, 700 + i * 1300))
    })
  }

  // packet position along polyline hacker-internet-router-firewall
  const path = ['hacker', 'internet', 'router', 'firewall'].map(byId)
  const seg = Math.min(2, Math.floor(pkt * 3))
  const segT = pkt * 3 - seg
  const px = path[seg].x + (path[seg + 1].x - path[seg].x) * segT
  const py = path[seg].y + (path[seg + 1].y - path[seg].y) * segT
  const node = byId(sel)

  return (
    <section className="section lab-page">
      <div className="learn-hero">
        <span className="kicker">🛡️ 2D NETWORK SIMULATION</span>
        <h1>{L('2D নেটওয়ার্ক সিমুলেশন', '2D Network Simulation')}</h1>
        <p>{L('সিরিয়াল সাজানো নেটওয়ার্ক — হ্যাকার থেকে সার্ভার পর্যন্ত প্যাকেট কীভাবে যায় আর ফায়ারওয়াল কীভাবে আটকায়, চোখের সামনে দেখো। যেকোনো নোডে ক্লিক করলে বিস্তারিত জানবে।', 'A serial network layout — watch how packets travel from hacker to server and how the firewall stops them. Click any node for details.')}</p>
      </div>

      <div className="sim-box" ref={boxRef}>
        <div className="sim-toolbar">
          <div className="sim-scen-row" role="group" aria-label={L('আক্রমণের ধরন', 'Attack type')}>
            {Object.entries(SCEN).map(([k, s]) => (
              <button key={k} type="button" className={`sim-chip${scen === k ? ' active' : ''}`} onClick={() => setScen(k)} disabled={running}>
                {s.icon} {L(s.bn, s.en)}
              </button>
            ))}
          </div>
          <div className="sim-actions">
            <button type="button" className="btn btn-primary sim-start" onClick={start} disabled={running}>
              {running ? L('চলছে…', 'Running…') : `▶ ${L('সিমুলেশন শুরু', 'Start Simulation')}`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={toggleFs}>{fs ? '✕' : '⛶'} {L('ফুলস্ক্রিন', 'Fullscreen')}</button>
          </div>
        </div>

        <div className="sim-stage">
          <svg viewBox="0 0 980 500" className="sim-svg" role="img" aria-label={L('নেটওয়ার্ক ডায়াগ্রাম', 'Network diagram')}>
            <rect x="585" y="18" width="380" height="464" rx="18" className="sim-zone" />
            <text x="775" y="42" textAnchor="middle" className="sim-zone-label">{L('ভেতরের নেটওয়ার্ক (LAN)', 'Internal Network (LAN)')}</text>
            <text x="290" y="42" textAnchor="middle" className="sim-zone-label">{L('বাইরে (ইন্টারনেট)', 'Outside (Internet)')}</text>
            {LINKS.map(([a, b]) => (
              <line key={a + b} x1={byId(a).x} y1={byId(a).y} x2={byId(b).x} y2={byId(b).y} className="sim-link" />
            ))}
            {(running || pkt > 0) && !blocked && <circle cx={px} cy={py} r="9" className="sim-packet" />}
            {blocked && (
              <g className="sim-blocked">
                <circle cx={byId('firewall').x - 52} cy={byId('firewall').y} r="17" />
                <text x={byId('firewall').x - 52} y={byId('firewall').y + 6} textAnchor="middle">✕</text>
              </g>
            )}
            {NODES.map((n) => (
              <g key={n.id} className={`sim-node${sel === n.id ? ' sel' : ''}${running && SCEN[scen].target === n.id ? ' target' : ''}`}
                onClick={() => setSel(n.id)} role="button" aria-label={L(n.bn, n.en)}>
                <rect x={n.x - 52} y={n.y - 40} width="104" height="80" rx="14" style={{ '--nc': n.color }} />
                <text x={n.x} y={n.y - 4} textAnchor="middle" className="sim-node-icon">{n.icon}</text>
                <text x={n.x} y={n.y + 24} textAnchor="middle" className="sim-node-label">{L(n.bn, n.en)}</text>
              </g>
            ))}
          </svg>
        </div>

        <div className="sim-bottom">
          <div className="sim-info">
            <h3>{node.icon} {L(node.bn, node.en)}</h3>
            <p>{L(node.dbn, node.den)}</p>
            <p className="sim-info-conn">{L(node.cbn, node.cen)}</p>
          </div>
          <div className="sim-log">
            <h3>📋 {L('স্ট্যাটাস লগ', 'Status Log')}</h3>
            {log.length === 0
              ? <p className="sim-log-empty">{L('আক্রমণের ধরন বেছে ▶ সিমুলেশন শুরু চাপো — এখানে ধাপে ধাপে দেখাবে শনাক্ত → ব্লক → অ্যালার্ট।', 'Pick an attack type and press ▶ Start Simulation — steps appear here: detect → block → alert.')}</p>
              : <ol>{log.map((l, i) => <li key={i} className={i === step + 1 || l.startsWith('✅') ? 'done' : ''}>{l}</li>)}</ol>}
          </div>
        </div>
      </div>
      <p className="sim-note">{L('শিক্ষামূলক সিমুলেশন — বাইপাসের উপায়, আসল কমান্ড বা টার্গেট এখানে নেই; শুধু প্রতিরক্ষা কীভাবে কাজ করে তা দেখানো হয়।', 'Educational simulation — no bypass methods, real commands or targets; only how defense works.')}</p>
    </section>
  )
}
