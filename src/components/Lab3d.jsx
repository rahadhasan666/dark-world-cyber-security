import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { THEME } from '../theme.js'

// 3D Lab (2026-12-24): an interactive 3D room visualising a simulated
// lab network — attacker Kali laptop, internet, router, firewall shield
// wall, web/database/mail servers, admin & user PCs — with glowing
// connections and animated packets. Drag to rotate, scroll/pinch/buttons
// to zoom, click a node to focus + read its role/defence (Bangla/EN).
// Three step-by-step educational scenarios (Nmap / SQLMap concept /
// Metasploit concept) are lab-only and defensive-framed: they show how
// attacks travel and how firewall/WAF/patching stops them. No real
// target, no exploit instructions — concepts only.

const NODES = [
  { id: 'kali', icon: '💻', color: '#f472b6', pos: [-4.6, 0, 1.7],
    name: ['আক্রমণকারীর Kali ল্যাপটপ', 'Attacker Kali Laptop'],
    role: ['ল্যাবের বাইরের আক্রমণকারী। এখান থেকে স্ক্যান, ভুয়া রিকোয়েস্ট আর এক্সপ্লয়েটের চেষ্টা শুরু হয় — সবই সিমুলেশন, আসল টার্গেট নেই।', 'The attacker outside the lab. Scans, malicious requests and exploit attempts start here — all simulated, no real target.'],
    conn: ['ইন্টারনেট → রাউটার → ফায়ারওয়াল হয়ে ভেতরে ঢোকার চেষ্টা করে।', 'Tries to reach inside via Internet → Router → Firewall.'],
    ports: ['নিজের কোনো সার্ভিস খোলা রাখে না; শুধু আউটগোয়িং কানেকশন পাঠায়।', 'Runs no open services; only sends outgoing connections.'],
    defense: ['ফায়ারওয়াল, WAF আর প্যাচ করা সার্ভিসই এর প্রতিটা চেষ্টা আটকায়।', 'Firewall, WAF and patched services stop each of its attempts.'] },
  { id: 'cloud', icon: '☁️', color: '#7dd3fc', pos: [-4.6, 0, -1.9],
    name: ['ইন্টারনেট / ক্লাউড', 'Internet / Cloud'],
    role: ['বাইরের পুরো ইন্টারনেট। সব ট্রাফিক এই পথ দিয়ে ল্যাবের দরজায় আসে — ভালো ব্যবহারকারীরও, আক্রমণকারীরও।', 'The whole outside internet. All traffic arrives at the lab door through here — legitimate users and attackers alike.'],
    conn: ['রাউটারের সঙ্গে যুক্ত; তারপর ফায়ারওয়াল ঠিক করে কে ভেতরে যাবে।', 'Connects to the router; the firewall then decides who gets inside.'],
    ports: ['সব ধরনের ট্রাফিক আসতে পারে — তাই দরজায় যাচাই জরুরি।', 'Any kind of traffic can arrive — so checking at the door is essential.'],
    defense: ['কখনোই সরাসরি সার্ভারে পৌঁছাতে দেওয়া হয় না; মাঝখানে রাউটার + ফায়ারওয়াল।', 'Never allowed straight to a server; router + firewall sit in between.'] },
  { id: 'router', icon: '📡', color: '#fbbf24', pos: [-2.6, 0, 0],
    name: ['রাউটার', 'Router'],
    role: ['নেটওয়ার্কের দরজা ও ট্রাফিক পুলিশ। কোন প্যাকেট কোথায় যাবে, কোন ঠিকানা (IP) কার — এসব ঠিক করে।', 'The network door and traffic police. Decides where each packet goes and which address (IP) belongs to whom.'],
    conn: ['ইন্টারনেট ↔ ফায়ারওয়াল। ভেতরের সব ডিভাইস এর পেছনে লুকানো (NAT)।', 'Internet ↔ Firewall. All inside devices hide behind it (NAT).'],
    ports: ['সাধারণত শুধু দরকারি পোর্ট ফরোয়ার্ড করে, বাকি সব বন্ধ।', 'Usually forwards only needed ports; everything else stays closed.'],
    defense: ['শক্তিশালী অ্যাডমিন পাসওয়ার্ড, আপডেটেড ফার্মওয়্যার, অপ্রয়োজনীয় পোর্ট ফরোয়ার্ডিং বন্ধ।', 'Strong admin password, updated firmware, no unnecessary port forwarding.'] },
  { id: 'firewall', icon: '🛡️', color: '#fb923c', pos: [-0.9, 0, 0],
    name: ['ফায়ারওয়াল (ঢাল দেয়াল)', 'Firewall (Shield Wall)'],
    role: ['ল্যাবের প্রধান ঢাল। প্রতিটা প্যাকেট পরীক্ষা করে নিয়ম মিলিয়ে সিদ্ধান্ত নেয় — ঢুকতে দেবে, নাকি আটকে দেবে (লাল ✕)।', 'The lab’s main shield. Inspects every packet against its rules and decides — allow in, or block (red ✕).'],
    conn: ['রাউটার থেকে আসা ট্রাফিক ওয়েব/মেইল সার্ভার আর ভেতরের PC-তে ভাগ করে দেয়। ডাটাবেসে সরাসরি কাউকে যেতে দেয় না।', 'Passes router traffic to web/mail servers and inside PCs. Never lets anyone reach the database directly.'],
    ports: ['শুধু অনুমোদিত পোর্ট খোলা: ওয়েব 443, মেইল 25/587। বাকি সব পোর্টে প্যাকেট ফেলে দেয়।', 'Only approved ports open: web 443, mail 25/587. Packets to all other ports are dropped.'],
    defense: ['নিয়ম যত কঠোর, আক্রমণের পথ তত কম। IDS/লগ মনিটরিং সন্দেহজনক চেষ্টায় অ্যালার্ট দেয়।', 'Stricter rules mean fewer attack paths. IDS/log monitoring alerts on suspicious attempts.'] },
  { id: 'web', icon: '🌐', color: '#34d399', pos: [1.3, 0, -1.7],
    name: ['ওয়েব সার্ভার', 'Web Server'],
    role: ['ওয়েবসাইট চালায়। ব্রাউজারের রিকোয়েস্ট নিয়ে পেজ বানায়, দরকার হলে ডাটাবেসকে জিজ্ঞেস করে তথ্য আনে।', 'Runs the website. Takes browser requests, builds pages, and asks the database when it needs data.'],
    conn: ['ফায়ারওয়াল ← বাইরের ব্যবহারকারী; ডাটাবেসের সঙ্গে ভেতরের নিরাপদ লাইনে যুক্ত।', 'Firewall ← outside users; linked to the database on an internal safe line.'],
    ports: ['443 (HTTPS) খোলা, 80 সাধারণত 443-এ পাঠিয়ে দেয়। অ্যাডমিন প্যানেল বাইরে থেকে বন্ধ।', '443 (HTTPS) open, 80 usually redirects to 443. Admin panel closed from outside.'],
    defense: ['WAF খারাপ রিকোয়েস্ট ছাঁকে, prepared statement SQL injection আটকায়, নিয়মিত প্যাচ/আপডেট।', 'WAF filters bad requests, prepared statements stop SQL injection, regular patching.'] },
  { id: 'db', icon: '🗄️', color: '#a78bfa', pos: [3.9, 0, -1.9],
    name: ['ডাটাবেস সার্ভার', 'Database Server'],
    role: ['সব তথ্যের ভান্ডার — ব্যবহারকারী, পাসওয়ার্ড হ্যাশ, অর্ডার। সবচেয়ে মূল্যবান, তাই সবচেয়ে ভেতরে লুকানো।', 'The vault of all data — users, password hashes, orders. Most valuable, so hidden deepest inside.'],
    conn: ['শুধু ওয়েব সার্ভার আর অ্যাডমিন PC কথা বলতে পারে। ইন্টারনেট থেকে সরাসরি কোনো পথ নেই।', 'Only the web server and admin PC may talk to it. No direct path from the internet.'],
    ports: ['3306/5432 শুধু ভেতরের নেটওয়ার্কে; বাইরে থেকে সম্পূর্ণ বন্ধ।', '3306/5432 on the internal network only; fully closed from outside.'],
    defense: ['নেটওয়ার্ক সেগমেন্টেশন, কম-ক্ষমতার DB ইউজার, এনক্রিপশন আর ব্যাকআপ।', 'Network segmentation, least-privilege DB user, encryption and backups.'] },
  { id: 'mail', icon: '✉️', color: '#facc15', pos: [1.4, 0, 0.9],
    name: ['মেইল সার্ভার', 'Mail Server'],
    role: ['ইমেইল পাঠায় ও গ্রহণ করে। ফিশিং আর স্প্যামের প্রধান দরজা, তাই এখানে ছাঁকনি সবচেয়ে জরুরি।', 'Sends and receives email. The main door for phishing and spam, so filtering matters most here.'],
    conn: ['ফায়ারওয়াল হয়ে ইন্টারনেটের সঙ্গে, ভেতরে ব্যবহারকারীদের মেইলবক্সে।', 'To the internet via the firewall, and to user mailboxes inside.'],
    ports: ['25/587 (পাঠানো), 993 (IMAPS পড়া)। পুরনো অনিরাপদ পোর্ট বন্ধ।', '25/587 (sending), 993 (IMAPS reading). Old insecure ports closed.'],
    defense: ['SPF/DKIM/DMARC যাচাই, অ্যান্টি-স্প্যাম ফিল্টার, প্যাচ করা মেইল সফটওয়্যার।', 'SPF/DKIM/DMARC checks, anti-spam filtering, patched mail software.'] },
  { id: 'admin', icon: '🧑‍💼', color: '#38bdf8', pos: [3.9, 0, 0.7],
    name: ['অ্যাডমিন PC', 'Admin PC'],
    role: ['সিস্টেম অ্যাডমিনের কম্পিউটার। এখান থেকে সার্ভার ম্যানেজ হয় — তাই আক্রমণকারীর সবচেয়ে লোভনীয় লক্ষ্য।', 'The system admin’s computer. Servers are managed from here — the attacker’s most tempting target.'],
    conn: ['ভেতরের নেটওয়ার্কে ওয়েব/ডাটাবেস/মেইল সার্ভারের সঙ্গে যুক্ত।', 'Linked inside the network to web/database/mail servers.'],
    ports: ['SSH/RDP শুধু এই PC থেকেই অনুমোদিত, বাইরে থেকে নয়।', 'SSH/RDP allowed only from this PC, never from outside.'],
    defense: ['2FA, আলাদা অ্যাডমিন অ্যাকাউন্ট, আপডেটেড সিস্টেম, সন্দেহজনক লিংকে ক্লিক না করা।', '2FA, separate admin account, updated system, never clicking suspicious links.'] },
  { id: 'user', icon: '🧑', color: '#4ade80', pos: [1.7, 0, 2.6],
    name: ['সাধারণ ব্যবহারকারীর PC', 'User PC'],
    role: ['অফিসের সাধারণ কর্মীর কম্পিউটার। ওয়েব আর মেইল ব্যবহার করে — ফিশিংয়ে ক্লিক করলেই বিপদ শুরু হতে পারে।', 'An ordinary office worker’s computer. Uses web and mail — one phishing click can start trouble.'],
    conn: ['ফায়ারওয়াল হয়ে ইন্টারনেটে যায়, মেইল সার্ভার থেকে মেইল পড়ে।', 'Reaches the internet via the firewall, reads mail from the mail server.'],
    ports: ['কোনো সার্ভিস খোলা নেই; শুধু ব্রাউজার/মেইল ক্লায়েন্ট বাইরে যায়।', 'No open services; only browser/mail client go out.'],
    defense: ['অ্যান্টিভাইরাস, অটো-আপডেট, শক্তিশালী পাসওয়ার্ড + 2FA, ফিশিং চেনার প্রশিক্ষণ।', 'Antivirus, auto-updates, strong password + 2FA, phishing awareness training.'] },
]

const EDGES = [
  ['kali', 'cloud'], ['cloud', 'router'], ['kali', 'router'],
  ['router', 'firewall'],
  ['firewall', 'web'], ['firewall', 'mail'], ['firewall', 'user'], ['firewall', 'admin'],
  ['web', 'db'], ['admin', 'db'], ['admin', 'web'], ['user', 'mail'],
]

const SCENARIOS = [
  { id: 'nmap', icon: '🔍', name: ['Nmap স্ক্যান — কোন পোর্ট খোলা?', 'Nmap Scan — Which Ports Are Open?'],
    steps: [
      { path: ['kali', 'router'], hl: ['kali', 'router'], status: 'go',
        text: ['আক্রমণকারী Kali থেকে Nmap দিয়ে ল্যাবের ঠিকানায় স্ক্যান প্যাকেট পাঠায় — কোন কোন পোর্ট খোলা আছে জানতে।', 'The attacker sends Nmap scan packets from Kali toward the lab address — to learn which ports are open.'] },
      { path: ['router', 'firewall'], hl: ['firewall'], status: 'go',
        text: ['প্যাকেট রাউটার পেরিয়ে ফায়ারওয়ালের ঢাল দেয়ালে পৌঁছায়। ফায়ারওয়াল প্রতিটা পোর্টের নিয়ম যাচাই করে।', 'Packets pass the router and reach the firewall shield wall, which checks the rule for each port.'] },
      { path: ['firewall', 'web'], hl: ['web'], status: 'ok',
        text: ['443 (HTTPS) পোর্ট অনুমোদিত — স্ক্যানের উত্তর ফিরে যায়: “পোর্ট খোলা”। ওয়েবসাইট সবার জন্য খোলা বলেই এটা স্বাভাবিক।', 'Port 443 (HTTPS) is allowed — the scan reply says “open”. Normal, because the website is public.'] },
      { path: ['firewall', 'db'], hl: ['firewall', 'db'], status: 'block', blockAt: 'firewall',
        text: ['ডাটাবেস পোর্টে স্ক্যান গেলেই ফায়ারওয়াল আটকে দেয় ✕ — বাইরে থেকে ডাটাবেসের অস্তিত্বই জানা যায় না।', 'A scan toward the database port is blocked by the firewall ✕ — from outside, the database is invisible.'] },
      { path: ['web', 'firewall'], hl: ['firewall'], status: 'ok',
        text: ['শিক্ষা: যত কম পোর্ট খোলা, আক্রমণকারীর মানচিত্র তত ছোট। অপ্রয়োজনীয় সার্ভিস বন্ধ রাখাই প্রথম প্রতিরক্ষা।', 'Lesson: fewer open ports = a smaller map for the attacker. Closing unused services is defence number one.'] },
    ] },
  { id: 'sqlmap', icon: '💉', name: ['SQLMap ধারণা — ইনজেকশন বনাম WAF', 'SQLMap Concept — Injection vs WAF'],
    steps: [
      { path: ['kali', 'cloud', 'router', 'firewall', 'web'], hl: ['kali', 'web'], status: 'go',
        text: ['আক্রমণকারী ওয়েবসাইটের ফর্মে সাধারণ লেখার বদলে ডাটাবেসের ভাষা (SQL) লুকিয়ে পাঠানোর চেষ্টা করে — এটাই SQL injection-এর ধারণা।', 'The attacker hides database language (SQL) inside a website form instead of normal text — the SQL injection concept.'] },
      { path: ['web', 'db'], hl: ['web', 'db'], status: 'danger',
        text: ['ওয়েব অ্যাপ যদি ইনপুট যাচাই না করে সরাসরি ডাটাবেসে পাঠায়, ডাটাবেস ভুয়া নির্দেশ মেনে গোপন তথ্য ফেরত দিতে পারে — এটাই বিপদ।', 'If the web app forwards input to the database unchecked, the database may obey the fake instruction and leak secret data — that is the danger.'] },
      { path: ['kali', 'cloud', 'router', 'firewall'], hl: ['firewall'], status: 'block', blockAt: 'firewall',
        text: ['কিন্তু WAF (ওয়েব ফায়ারওয়াল) রিকোয়েস্টে SQL-এর চিহ্ন দেখলেই আটকে দেয় ✕ — প্যাকেট ওয়েব সার্ভার পর্যন্তই পৌঁছায় না।', 'But the WAF spots SQL patterns in the request and blocks it ✕ — the packet never even reaches the web server.'] },
      { path: ['web', 'db'], hl: ['web', 'db'], status: 'ok',
        text: ['Prepared statement ব্যবহার করলে ডাটাবেস ইনপুটকে শুধু “তথ্য” হিসেবে দেখে, নির্দেশ হিসেবে নয় — ইনজেকশন কাজই করে না।', 'With prepared statements the database treats input as plain data, never as instructions — injection simply cannot work.'] },
      { path: ['db', 'web'], hl: ['db'], status: 'ok',
        text: ['শিক্ষা: ইনপুট যাচাই + prepared statement + WAF — এই তিন স্তর থাকলে SQLMap-জাতীয় আক্রমণ ল্যাবেই আটকে যায়।', 'Lesson: input validation + prepared statements + WAF — with these three layers, SQLMap-style attacks die in the lab.'] },
    ] },
  { id: 'msf', icon: '🎯', name: ['Metasploit ধারণা — এক্সপ্লয়েট বনাম প্যাচ', 'Metasploit Concept — Exploit vs Patch'],
    steps: [
      { path: ['kali', 'router', 'firewall', 'mail'], hl: ['kali', 'mail'], status: 'danger',
        text: ['আক্রমণকারী পুরনো, প্যাচ-না-করা মেইল সার্ভিসের জানা দুর্বলতায় এক্সপ্লয়েট পাঠানোর চেষ্টা করে (শুধু ধারণা, আসল কোড নয়)।', 'The attacker tries an exploit against a known weakness in an old, unpatched mail service (concept only, no real code).'] },
      { path: ['mail', 'firewall'], hl: ['firewall'], status: 'danger',
        text: ['IDS (অনুপ্রবেশ শনাক্তকরণ) অস্বাভাবিক প্যাটার্ন দেখে সঙ্গে সঙ্গে অ্যালার্ট দেয় — অ্যাডমিন সতর্ক হয়ে যায়।', 'The IDS (intrusion detection) spots the abnormal pattern and alerts immediately — the admin is warned.'] },
      { path: ['kali', 'router', 'firewall'], hl: ['firewall'], status: 'block', blockAt: 'firewall',
        text: ['ফায়ারওয়াল নিয়ম কঠোর করলে ওই সার্ভিসে বাইরে থেকে পৌঁছানোই যায় না ✕ — এক্সপ্লয়েটের পথ বন্ধ।', 'With stricter firewall rules the service cannot be reached from outside at all ✕ — the exploit path is closed.'] },
      { path: ['admin', 'mail'], hl: ['admin', 'mail'], status: 'ok',
        text: ['অ্যাডমিন সার্ভিসটা প্যাচ/আপডেট করে দেয় — দুর্বলতাটাই আর থাকে না, একই এক্সপ্লয়েট বারবার ব্যর্থ হয়।', 'The admin patches/updates the service — the weakness is gone, and the same exploit fails every time.'] },
      { path: ['firewall', 'web'], hl: ['firewall', 'web', 'db'], status: 'ok',
        text: ['শিক্ষা: নিয়মিত প্যাচ + ফায়ারওয়াল + IDS অ্যালার্ট + নেটওয়ার্ক ভাগ করা — এক স্তর ভাঙলেও বাকিগুলো বাঁচায়।', 'Lesson: regular patching + firewall + IDS alerts + network segmentation — if one layer breaks, the others save you.'] },
    ] },
]

const nodeById = (id) => NODES.find((n) => n.id === id)

export default function Lab3d() {
  const { L, lang } = useLang()
  const canvasRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const [scenarioId, setScenarioId] = useState(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const stateRef = useRef({})
  const camRef = useRef({ yaw: -0.32, pitch: 0.62, zoom: 1, focus: [0, 0, 0], targetFocus: [0, 0, 0], targetZoom: 1 })
  const animRef = useRef({ stepT: 0, last: 0 })
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || null
  const curStep = scenario ? scenario.steps[Math.min(step, scenario.steps.length - 1)] : null

  stateRef.current = { selected, scenario, step, playing, autoRotate, lang }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAutoRotate(false)
  }, [])

  function pickNode(id) {
    setSelected(id)
    const n = nodeById(id)
    if (n) { camRef.current.targetFocus = [...n.pos]; camRef.current.targetZoom = 1.45 }
  }
  function resetView() {
    setSelected(null)
    camRef.current.targetFocus = [0, 0, 0]
    camRef.current.targetZoom = 1
    camRef.current.yaw = -0.32; camRef.current.pitch = 0.62
  }
  function startScenario(id) {
    setScenarioId(id); setStep(0); setPlaying(true); animRef.current.stepT = 0
  }
  function resetScenario() { setStep(0); setPlaying(false); animRef.current.stepT = 0 }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let W = 0; let H = 0; let dpr = 1
    const resize = () => {
      const r = canvas.parentElement.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = Math.max(300, r.width); H = Math.max(340, Math.min(620, W * 0.62))
      canvas.width = W * dpr; canvas.height = H * dpr
      canvas.style.height = `${H}px`
    }
    resize()
    window.addEventListener('resize', resize)

    const project = (p, cam) => {
      const [fx, , fz] = cam.focus
      let x = p[0] - fx; let y = p[1]; let z = p[2] - fz
      const cy = Math.cos(cam.yaw); const sy = Math.sin(cam.yaw)
      const x1 = x * cy - z * sy; const z1 = x * sy + z * cy
      const cp = Math.cos(cam.pitch); const sp = Math.sin(cam.pitch)
      const y2 = y * cp - z1 * sp; const z2 = y * sp + z1 * cp
      const scale = (Math.min(W, H * 1.5) / 11) * cam.zoom
      const persp = 14 / (14 + z2)
      return { x: W / 2 + x1 * scale * persp, y: H * 0.56 - y2 * scale * persp, z: z2, s: scale * persp }
    }

    const draw = (now) => {
      const st = stateRef.current
      const cam = camRef.current
      const dt = Math.min(0.05, (now - (animRef.current.last || now)) / 1000)
      animRef.current.last = now
      if (st.autoRotate && !reduced && !dragRef.current) cam.yaw += dt * 0.12
      cam.focus = cam.focus.map((v, i) => v + (cam.targetFocus[i] - v) * 0.06)
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.06

      // scenario progression
      if (st.scenario && st.playing) {
        animRef.current.stepT += dt / 2.4
        if (animRef.current.stepT >= 1) {
          animRef.current.stepT = 0
          if (st.step < st.scenario.steps.length - 1) setStep(st.step + 1)
          else setPlaying(false)
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const bg = ctx.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#070b16'); bg.addColorStop(0.6, '#0b1226'); bg.addColorStop(1, '#05070f')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)
      // stars / dust
      ctx.fillStyle = 'rgba(255,255,255,.35)'
      for (let i = 0; i < 60; i += 1) {
        const sx = ((i * 137.5) % W); const sy2 = ((i * 89.3) % (H * 0.55))
        ctx.fillRect(sx, sy2, 1.4, 1.4)
      }

      const P = (p) => project(p, cam)
      // floor grid
      ctx.lineWidth = 1
      for (let gx = -6; gx <= 6; gx += 1) {
        const a = P([gx, 0, -3.6]); const b = P([gx, 0, 3.6])
        ctx.strokeStyle = 'rgba(56,189,248,.14)'
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      for (let gz = -3.6; gz <= 3.61; gz += 0.9) {
        const a = P([-6, 0, gz]); const b = P([6, 0, gz])
        ctx.strokeStyle = 'rgba(56,189,248,.14)'
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      // zone labels on floor
      ctx.font = `700 ${Math.max(10, W / 70)}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      const zl1 = P([-3.6, 0, 3.3]); ctx.fillStyle = 'rgba(244,114,182,.8)'
      ctx.fillText(st.lang === 'en' ? '🌍 OUTSIDE / INTERNET' : '🌍 বাইরে / ইন্টারনেট', zl1.x, zl1.y)
      const zl2 = P([2.6, 0, 3.3]); ctx.fillStyle = 'rgba(74,222,128,.85)'
      ctx.fillText(st.lang === 'en' ? '🏠 INSIDE LAB NETWORK' : '🏠 ভেতরের ল্যাব নেটওয়ার্ক', zl2.x, zl2.y)

      // firewall shield wall (plane x=-0.9)
      const wall = [[-0.9, 0, -3.4], [-0.9, 0, 3.4], [-0.9, 2.7, 3.4], [-0.9, 2.7, -3.4]].map(P)
      ctx.beginPath()
      wall.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      ctx.closePath()
      const wg = ctx.createLinearGradient(wall[0].x, wall[3].y, wall[0].x, wall[0].y)
      wg.addColorStop(0, 'rgba(251,146,60,.05)'); wg.addColorStop(1, 'rgba(251,146,60,.30)')
      ctx.fillStyle = wg; ctx.fill()
      ctx.strokeStyle = 'rgba(251,146,60,.75)'; ctx.lineWidth = 1.6; ctx.stroke()
      for (let i = 1; i < 6; i += 1) {
        const z = -3.4 + (6.8 * i) / 6
        const a = P([-0.9, 0, z]); const b = P([-0.9, 2.7, z])
        ctx.strokeStyle = 'rgba(251,146,60,.28)'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      const shieldTop = P([-0.9, 2.95, 0])
      ctx.font = `${Math.max(16, W / 34)}px system-ui, sans-serif`
      ctx.fillText('🛡️', shieldTop.x, shieldTop.y)

      // edges + ambient packets
      const t = reduced ? 0 : now / 1000
      const hl = st.scenario ? (st.scenario.steps[Math.min(st.step, st.scenario.steps.length - 1)].hl || []) : []
      for (const [aId, bId] of EDGES) {
        const a = nodeById(aId); const b = nodeById(bId)
        const pa = P([a.pos[0], 0.55, a.pos[2]]); const pb = P([b.pos[0], 0.55, b.pos[2]])
        const active = hl.includes(aId) && hl.includes(bId)
        ctx.strokeStyle = active ? THEME.b : 'rgba(125,211,252,.38)'
        ctx.lineWidth = active ? 2.6 : 1.4
        ctx.shadowColor = active ? THEME.b : 'transparent'; ctx.shadowBlur = active ? 10 : 0
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke()
        ctx.shadowBlur = 0
        if (!reduced) {
          for (let k = 0; k < 2; k += 1) {
            const f = ((t * 0.22 + k * 0.5 + (aId.length + bId.length) * 0.07) % 1)
            ctx.fillStyle = active ? '#fff' : 'rgba(165,243,252,.9)'
            ctx.beginPath()
            ctx.arc(pa.x + (pb.x - pa.x) * f, pa.y + (pb.y - pa.y) * f, active ? 3.4 : 2.2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // scenario packet
      if (st.scenario) {
        const s = st.scenario.steps[Math.min(st.step, st.scenario.steps.length - 1)]
        const pts = s.path.map((id) => { const n = nodeById(id); return [n.pos[0], 0.55, n.pos[2]] })
        const segs = []
        let total = 0
        for (let i = 0; i < pts.length - 1; i += 1) {
          const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2])
          segs.push(d); total += d
        }
        const frac = st.playing || animRef.current.stepT > 0 ? animRef.current.stepT : 1
        let dist = total * Math.min(1, frac)
        let pos = pts[pts.length - 1]
        for (let i = 0; i < segs.length; i += 1) {
          if (dist <= segs[i]) {
            const f = segs[i] ? dist / segs[i] : 0
            pos = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, 0.55, pts[i][2] + (pts[i + 1][2] - pts[i][2]) * f]
            break
          }
          dist -= segs[i]
        }
        const pp = P(pos)
        const col = s.status === 'block' ? '#f87171' : s.status === 'danger' ? '#ef4444' : s.status === 'ok' ? '#4ade80' : '#facc15'
        ctx.shadowColor = col; ctx.shadowBlur = 18
        ctx.fillStyle = col
        ctx.beginPath(); ctx.arc(pp.x, pp.y, 7, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = '#fff'
        ctx.beginPath(); ctx.arc(pp.x, pp.y, 2.8, 0, Math.PI * 2); ctx.fill()
        if (frac >= 0.98 && (s.status === 'block' || s.status === 'ok')) {
          ctx.font = `900 ${Math.max(20, W / 26)}px system-ui, sans-serif`
          ctx.fillStyle = s.status === 'block' ? '#f87171' : '#4ade80'
          ctx.fillText(s.status === 'block' ? '✕' : '✓', pp.x, pp.y - 18)
        }
      }

      // nodes (depth sorted, far first)
      const projected = NODES.map((n) => ({ n, p: P([n.pos[0], 0, n.pos[2]]) }))
        .sort((a, b) => b.p.z - a.p.z)
      hitRef.current = []
      for (const { n, p } of projected) {
        const isSel = st.selected === n.id
        const isHl = hl.includes(n.id)
        const wBox = Math.max(52, p.s * 1.55); const hBox = wBox * 0.82
        const top = P([n.pos[0], 1.05, n.pos[2]])
        // pedestal beam
        ctx.strokeStyle = isSel || isHl ? n.color : 'rgba(255,255,255,.25)'
        ctx.lineWidth = isSel ? 2.4 : 1.2
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(top.x, top.y + hBox / 2); ctx.stroke()
        // floor ring
        ctx.strokeStyle = n.color; ctx.globalAlpha = isSel || isHl ? 0.95 : 0.45
        ctx.beginPath(); ctx.ellipse(p.x, p.y, wBox * 0.42, wBox * 0.14, 0, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 1
        // box
        const bx = top.x - wBox / 2; const by = top.y - hBox / 2
        ctx.shadowColor = n.color; ctx.shadowBlur = isSel || isHl ? 22 : 8
        ctx.fillStyle = 'rgba(10,16,34,.92)'
        ctx.strokeStyle = n.color; ctx.lineWidth = isSel ? 3 : 1.8
        ctx.beginPath(); ctx.roundRect(bx, by, wBox, hBox, 10); ctx.fill(); ctx.stroke()
        ctx.shadowBlur = 0
        ctx.font = `${wBox * 0.34}px system-ui, sans-serif`
        ctx.fillText(n.icon, top.x, top.y - hBox * 0.02)
        ctx.font = `800 ${Math.max(9, Math.min(13, wBox * 0.15))}px system-ui, sans-serif`
        ctx.fillStyle = '#fff'
        const label = st.lang === 'en' ? n.name[1] : n.name[0]
        ctx.fillText(label.length > 20 ? `${label.slice(0, 19)}…` : label, top.x, top.y + hBox * 0.34)
        hitRef.current.push({ id: n.id, x: top.x, y: top.y, r: Math.max(wBox, hBox) * 0.62 })
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const hitRef = useRef([])
  const dragRef = useRef(null)
  const pointersRef = useRef(new Map())

  function onPointerDown(e) {
    canvasRef.current.setPointerCapture?.(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    dragRef.current = { x: e.clientX, y: e.clientY, moved: 0 }
  }
  function onPointerMove(e) {
    if (!pointersRef.current.has(e.pointerId)) return
    const prev = pointersRef.current.get(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()]
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      if (dragRef.current?.pinch) {
        camRef.current.targetZoom = Math.max(0.55, Math.min(2.4, camRef.current.targetZoom * (d / dragRef.current.pinch)))
      }
      if (dragRef.current) { dragRef.current.pinch = d; dragRef.current.moved = 99 }
      return
    }
    if (!dragRef.current) return
    const dx = e.clientX - prev.x; const dy = e.clientY - prev.y
    dragRef.current.moved += Math.abs(dx) + Math.abs(dy)
    camRef.current.yaw += dx * 0.008
    camRef.current.pitch = Math.max(0.18, Math.min(1.25, camRef.current.pitch + dy * 0.006))
  }
  function onPointerUp(e) {
    pointersRef.current.delete(e.pointerId)
    const drag = dragRef.current
    dragRef.current = null
    if (!drag || drag.moved > 7) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left; const y = e.clientY - rect.top
    const hit = [...hitRef.current].reverse().find((h) => Math.hypot(h.x - x, h.y - y) <= h.r)
    if (hit) pickNode(hit.id)
  }
  function onWheel(e) {
    camRef.current.targetZoom = Math.max(0.55, Math.min(2.4, camRef.current.targetZoom * (e.deltaY < 0 ? 1.1 : 0.9)))
  }

  const sel = selected ? nodeById(selected) : null
  const pick = (pair) => (lang === 'en' ? pair[1] : pair[0])

  return (
    <section className="section lab3d-page">
      <div className="learn-hero">
        <span className="kicker">🧪 3D LAB • INTERACTIVE</span>
        <h1>{L('3D ল্যাব — সার্ভার রুম ঘুরে দেখো', '3D Lab — Explore the Server Room')}</h1>
        <p>{L('ড্র্যাগ করে রুম ঘোরাও, স্ক্রল/পিঞ্চে জুম করো, যেকোনো সার্ভার বা ডিভাইসে ক্লিক করলেই তার কাজ, কানেকশন আর প্রতিরক্ষা জানতে পারবে। নিচের সিনারিও চালিয়ে দেখো Nmap, SQLMap আর Metasploit-এর আক্রমণ ফায়ারওয়াল কীভাবে আটকায় — সবই নিরাপদ সিমুলেশন, নিজের ল্যাবে শেখার জন্য।',
          'Drag to rotate the room, scroll/pinch to zoom, and click any server or device to learn its role, connections and defence. Run the scenarios below to see how the firewall stops Nmap, SQLMap and Metasploit-style attacks — all a safe simulation for learning in your own lab.')}</p>
      </div>

      <div className="lab3d-stage reveal visible">
        <canvas ref={canvasRef} className="lab3d-canvas"
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}
          aria-label={L('ইন্টারঅ্যাক্টিভ 3D ল্যাব নেটওয়ার্ক', 'Interactive 3D lab network')} />
        <div className="lab3d-controls">
          <button type="button" onClick={() => { camRef.current.targetZoom = Math.min(2.4, camRef.current.targetZoom * 1.2) }} aria-label="Zoom in">＋</button>
          <button type="button" onClick={() => { camRef.current.targetZoom = Math.max(0.55, camRef.current.targetZoom * 0.83) }} aria-label="Zoom out">－</button>
          <button type="button" className={autoRotate ? 'on' : ''} onClick={() => setAutoRotate((v) => !v)}>
            {autoRotate ? '⏸' : '▶'} {L('ঘূর্ণন', 'Rotate')}
          </button>
          <button type="button" onClick={resetView}>⟲ {L('রিসেট ভিউ', 'Reset view')}</button>
        </div>
        <p className="lab3d-hint">{L('🖱️ ড্র্যাগ = ঘোরাও • স্ক্রল/পিঞ্চ = জুম • নোডে ক্লিক = বিস্তারিত', '🖱️ Drag = rotate • Scroll/pinch = zoom • Click a node = details')}</p>
      </div>

      <div className="lab3d-chips">
        {NODES.map((n) => (
          <button key={n.id} type="button" className={selected === n.id ? 'on' : ''}
            style={{ '--chip': n.color }} onClick={() => pickNode(n.id)}>
            {n.icon} {pick(n.name)}
          </button>
        ))}
      </div>

      <div className="lab3d-grid">
        <div className="lab3d-panel">
          {sel ? (
            <>
              <h2>{sel.icon} {pick(sel.name)}</h2>
              <p><strong>{L('কাজ:', 'Role:')}</strong> {pick(sel.role)}</p>
              <p><strong>{L('কানেকশন:', 'Connections:')}</strong> {pick(sel.conn)}</p>
              <p><strong>{L('পোর্ট/সার্ভিস:', 'Ports/services:')}</strong> {pick(sel.ports)}</p>
              <p><strong>{L('প্রতিরক্ষা:', 'Defence:')}</strong> {pick(sel.defense)}</p>
            </>
          ) : (
            <>
              <h2>🧪 {L('ল্যাবটা কীভাবে সাজানো?', 'How is the lab arranged?')}</h2>
              <p>{L('বাম দিকে বাইরের জগৎ — আক্রমণকারীর Kali ল্যাপটপ আর ইন্টারনেট। মাঝখানে রাউটার, তারপর কমলা ঢাল দেয়াল: ফায়ারওয়াল। ডান দিকে ভেতরের নেটওয়ার্ক — ওয়েব, ডাটাবেস ও মেইল সার্ভার, অ্যাডমিন আর ব্যবহারকারীর PC। জ্বলজ্বলে লাইনগুলো কানেকশন, চলন্ত বিন্দুগুলো ডেটা প্যাকেট।',
                'On the left is the outside world — the attacker’s Kali laptop and the internet. In the middle, the router, then the orange shield wall: the firewall. On the right, the inside network — web, database and mail servers, admin and user PCs. Glowing lines are connections; moving dots are data packets.')}</p>
              <p>{L('যেকোনো নোডে ক্লিক করো — ক্যামেরা জুম করে সেখানে যাবে আর বিস্তারিত এখানে দেখাবে।', 'Click any node — the camera zooms to it and details appear here.')}</p>
            </>
          )}
        </div>

        <div className="lab3d-panel">
          <h2>🎬 {L('আক্রমণ বনাম প্রতিরক্ষা — সিনারিও চালাও', 'Attack vs Defence — Run a Scenario')}</h2>
          <div className="lab3d-scenarios">
            {SCENARIOS.map((s) => (
              <button key={s.id} type="button" className={scenarioId === s.id ? 'on' : ''}
                onClick={() => startScenario(s.id)}>
                {s.icon} {pick(s.name)}
              </button>
            ))}
          </div>
          {scenario && curStep ? (
            <>
              <p className="lab3d-step-count">
                {L('ধাপ', 'Step')} {step + 1}/{scenario.steps.length}
                {curStep.status === 'block' ? ` • 🛡️ ${L('ফায়ারওয়ালে আটকে গেছে!', 'Blocked at the firewall!')}`
                  : curStep.status === 'danger' ? ` • ⚠️ ${L('বিপদ!', 'Danger!')}`
                    : curStep.status === 'ok' ? ` • ✅ ${L('নিরাপদ', 'Safe')}` : ''}
              </p>
              <p className="lab3d-narration">{pick(curStep.text)}</p>
              <div className="lab3d-progress">
                <span style={{ width: `${((step + 1) / scenario.steps.length) * 100}%` }} />
              </div>
              <div className="lab3d-playrow">
                <button type="button" onClick={() => { setStep(Math.max(0, step - 1)); animRef.current.stepT = 1 }}>◀ {L('আগের', 'Prev')}</button>
                <button type="button" className="primary" onClick={() => {
                  if (!playing && step >= scenario.steps.length - 1 && animRef.current.stepT >= 1) { setStep(0); animRef.current.stepT = 0 }
                  setPlaying((v) => !v)
                }}>{playing ? `⏸ ${L('থামাও', 'Pause')}` : `▶ ${L('চালাও', 'Play')}`}</button>
                <button type="button" onClick={() => { setStep(Math.min(scenario.steps.length - 1, step + 1)); animRef.current.stepT = 1 }}>{L('পরের', 'Next')} ▶</button>
                <button type="button" onClick={resetScenario}>⟲ {L('রিসেট', 'Reset')}</button>
              </div>
            </>
          ) : (
            <p>{L('একটা সিনারিও বেছে নাও — প্যাকেট কীভাবে যায়, কোথায় ফায়ারওয়াল আটকায়, কোথায় প্যাচ বাঁচায়, ধাপে ধাপে অ্যানিমেশনে দেখবে।', 'Pick a scenario — watch step by step how packets travel, where the firewall blocks, and where patching saves the day.')}</p>
          )}
          <p className="lab3d-note">{L('⚠️ এটি শুধু শিক্ষামূলক সিমুলেশন। আসল সিস্টেমে টেস্ট শুধু নিজের ল্যাবে বা লিখিত অনুমতি নিয়ে।', '⚠️ Educational simulation only. Test real systems only in your own lab or with written permission.')}</p>
        </div>
      </div>
    </section>
  )
}
