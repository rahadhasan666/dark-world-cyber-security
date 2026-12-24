import { useLang } from '../i18n.jsx'

const CARDS = [
  { icon: '🐉', path: '/lab/kali', bn: 'Kali Linux ল্যাব টেস্টিং', en: 'Kali Linux Lab Testing', dbn: 'টার্মিনাল সিমুলেটর, টুল গাইড আর ডিফেন্স সিমুলেশন — সব এক জায়গায় হাতে-কলমে প্র্যাকটিস।', den: 'Terminal simulator, tool guides and defense simulation — hands-on practice in one place.', tag: 'KALI' },
  { icon: '🛡️', path: '/lab/simulation', bn: '2D নেটওয়ার্ক সিমুলেশন', en: '2D Network Simulation', dbn: 'হ্যাকার থেকে সার্ভার পর্যন্ত সিরিয়াল সাজানো নেটওয়ার্ক — প্যাকেট যাত্রা আর ফায়ারওয়াল ডিফেন্স লাইভ দেখো।', den: 'Serial hacker-to-server network — watch packet journeys and firewall defense live.', tag: '2D SIM' },
  { icon: '📡', path: '/lab/mikrotik', bn: 'MikroTik লার্নিং', en: 'MikroTik Learning', dbn: 'ডেমো MikroTik-এ লগইন করে WinBox স্টাইলে কনফিগার শেখো — DHCP, NAT, Firewall, Queue, Hotspot A–Z।', den: 'Log in to a demo MikroTik and learn WinBox-style config — DHCP, NAT, Firewall, Queue, Hotspot A–Z.', tag: 'MIKROTIK' },
  { icon: '💻', path: '/terminal', bn: 'টার্মিনাল সিমুলেটর', en: 'Terminal Simulator', dbn: 'ব্রাউজারেই Kali টার্মিনাল — ১০০+ কমান্ড প্র্যাকটিস, কোনো ইনস্টল ছাড়া।', den: 'Kali terminal in your browser — practice 100+ commands, no install.', tag: 'TERMINAL' },
  { icon: '🏴', path: '/ctf', bn: 'CTF ও কুইজ', en: 'CTF & Quiz', dbn: 'ফ্ল্যাগ ধরো, কুইজ খেলো, স্কোরের ছবি ডাউনলোড করো।', den: 'Capture flags, play the quiz, download your score image.', tag: 'CTF' },
  { icon: '⌨️', path: '/typing', bn: 'টাইপিং টেস্ট', en: 'Typing Test', dbn: 'বাংলা ও English টাইপিং স্পিড মাপো — WPM আর নির্ভুলতা।', den: 'Measure Bangla & English typing speed — WPM and accuracy.', tag: 'TYPING' },
]

export default function LabHub({ onNavigate }) {
  const { L, lp } = useLang()
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  return (
    <section className="section lab-page">
      <div className="learn-hero">
        <span className="kicker">🧪 LAB TESTING</span>
        <h1>{L('ল্যাব টেস্টিং', 'Lab Testing')}</h1>
        <p>{L('সব হাতে-কলমে ল্যাব এক জায়গায় — Kali প্র্যাকটিস, 2D নেটওয়ার্ক সিমুলেশন আর MikroTik কনফিগার শেখা। সবই নিরাপদ ডেমো, আসল সার্ভার বা রাউটারে কিছু হয় না।', 'All hands-on labs in one place — Kali practice, 2D network simulation and MikroTik configuration learning. All safe demos; nothing touches a real server or router.')}</p>
      </div>
      <div className="lab-grid">
        {CARDS.map((c) => (
          <a key={c.path} className="lab-card reveal" href={lp(c.path)} onClick={go(c.path)}>
            <span className="lab-card-icon">{c.icon}</span>
            <span className="lab-card-tag">{c.tag}</span>
            <h2>{L(c.bn, c.en)}</h2>
            <p>{L(c.dbn, c.den)}</p>
            <span className="lab-card-go">{L('ল্যাবে ঢোকো →', 'Enter lab →')}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

export function KaliLab({ onNavigate }) {
  const { L, lp } = useLang()
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }
  const items = [
    { icon: '💻', path: '/terminal', bn: 'Kali টার্মিনাল সিমুলেটর', en: 'Kali Terminal Simulator', dbn: 'nmap, sqlmap, ls, sudo সহ ১০০+ কমান্ড ব্রাউজারেই চালাও — ভার্চুয়াল ফাইলসিস্টেম, nano এডিটর, Tab কমপ্লিশনসহ।', den: 'Run 100+ commands including nmap, sqlmap, ls, sudo in the browser — virtual filesystem, nano editor, Tab completion.' },
    { icon: '📚', path: '/learn', bn: 'টুল গাইড (২১টি টুল)', en: 'Tool Guides (21 tools)', dbn: 'Nmap, Metasploit, SQLMap, Burp, Wireshark সহ প্রতিটি টুলের বাংলা গাইড আর কপি করার কমান্ড।', den: 'Bangla guides and copyable commands for Nmap, Metasploit, SQLMap, Burp, Wireshark and more.' },
    { icon: '🛡️', path: '/lab/simulation', bn: 'ডিফেন্স সিমুলেশন', en: 'Defense Simulation', dbn: 'Nmap / Metasploit / DDoS / পাসওয়ার্ড অনুমান — ফায়ারওয়াল কীভাবে শনাক্ত করে ব্লক করে লাইভ দেখো।', den: 'Nmap / Metasploit / DDoS / password guessing — watch the firewall detect and block live.' },
    { icon: '🏴', path: '/ctf', bn: 'CTF চ্যালেঞ্জ', en: 'CTF Challenges', dbn: 'Base64, Caesar, Hex, ROT13 ফ্ল্যাগ ধরো আর কুইজে নিজেকে যাচাই করো।', den: 'Capture Base64, Caesar, Hex, ROT13 flags and test yourself in the quiz.' },
  ]
  return (
    <section className="section lab-page">
      <div className="learn-hero">
        <span className="kicker">🐉 KALI LINUX LAB</span>
        <h1>{L('Kali Linux ল্যাব টেস্টিং', 'Kali Linux Lab Testing')}</h1>
        <p>{L('নিজের ল্যাবে নিরাপদে প্র্যাকটিস করো — টার্মিনাল, টুল গাইড, ডিফেন্স সিমুলেশন আর CTF। মনে রাখো: শুধু নিজের সিস্টেম বা অনুমতি পাওয়া ল্যাবেই টেস্টিং বৈধ।', 'Practice safely in your own lab — terminal, tool guides, defense simulation and CTF. Remember: testing is only legal on your own systems or labs you have permission for.')}</p>
      </div>
      <div className="lab-grid">
        {items.map((c) => (
          <a key={c.path} className="lab-card reveal" href={lp(c.path)} onClick={go(c.path)}>
            <span className="lab-card-icon">{c.icon}</span>
            <h2>{L(c.bn, c.en)}</h2>
            <p>{L(c.dbn, c.den)}</p>
            <span className="lab-card-go">{L('খোলো →', 'Open →')}</span>
          </a>
        ))}
      </div>
      <div className="btn-row" style={{ justifyContent: 'center', marginTop: 28 }}>
        <a className="btn btn-ghost" href={lp('/lab')} onClick={go('/lab')}>🧪 {L('ল্যাব টেস্টিং হাবে ফিরে যাও', 'Back to Lab Testing hub')}</a>
      </div>
    </section>
  )
}
