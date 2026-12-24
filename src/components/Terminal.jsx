import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

/*
  DARK WORLD — Terminal simulator + command builders.
  100% DEMO: nothing here runs a real command, sends a packet, or scans
  anything. All hosts (192.168.1.10 / 192.168.1.1 / localhost) are fictional
  lab examples for learning the shape of the output only.
*/

const PROMPT_USER = 'rahad@darkworld'

const KNOWN_COMMANDS = [
  'help', 'whoami', 'ls', 'pwd', 'cd', 'cat', 'echo', 'date', 'clear',
  'neofetch', 'ifconfig', 'ip', 'ping', 'nmap', 'sqlmap', 'hydra',
  'aircrack-ng', 'sudo', 'exit', 'banner', 'about', 'learn',
]

const DIRS = {
  '~': ['dark-world', 'tools', 'notes', 'readme.txt'],
  '~/dark-world': ['videos', 'thumbnails', 'scripts', 'readme.txt'],
  '~/tools': ['nmap-notes.txt', 'sqlmap-notes.txt', 'wordlists'],
  '~/notes': ['kali-basics.txt', 'linux-commands.txt'],
}

const BANNER = String.raw`
  ____    _    ____  _  __ __        _____  ____  _     ____
 |  _ \  / \  |  _ \| |/ / \ \      / / _ \|  _ \| |   |  _ \
 | | | |/ _ \ | |_) | ' /   \ \ /\ / / | | | |_) | |   | | | |
 | |_| / ___ \|  _ <| . \    \ V  V /| |_| |  _ <| |___| |_| |
 |____/_/   \_\_| \_\_|\_\    \_/\_/  \___/|_| \_\_____|____/
        LEARN  |  EXPLORE  |  SECURE`

let lineId = 0
const mkLine = (type, text) => ({ id: ++lineId, type, text })

function welcomeLines(L) {
  return [
    mkLine('sys', BANNER),
    mkLine('sys', L(
      'DARK WORLD টার্মিনাল সিমুলেটরে স্বাগতম — এটা সম্পূর্ণ DEMO, কোনো আসল কমান্ড চলে না।',
      'Welcome to the DARK WORLD terminal simulator — this is a full DEMO, no real command ever runs.',
    )),
    mkLine('sys', L(
      "শুরু করতে 'help' টাইপ করো। ↑/↓ = আগের কমান্ড, Tab = অটো-কমপ্লিট, 'clear' = স্ক্রিন পরিষ্কার।",
      "Type 'help' to start. ↑/↓ = command history, Tab = autocomplete, 'clear' = clear the screen.",
    )),
    mkLine('sys', L(
      '⚠ শুধু নিজের ল্যাব / নিজের সিস্টেমে প্র্যাকটিস করো — অনুমতি ছাড়া অন্যের সিস্টেমে স্ক্যান/টেস্ট করা বেআইনি।',
      '⚠ Practise only on your own lab / your own systems — scanning or testing others without permission is illegal.',
    )),
  ]
}

function CopyButton({ text }) {
  const { L } = useLang()
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button type="button" className={`builder-copy${copied ? ' copied' : ''}`} onClick={copy}>
      {copied ? L('✓ কপি হয়েছে', '✓ Copied') : L('কপি করো', 'Copy')}
    </button>
  )
}

/* ---------------- command output builders (all fictional/demo) ---------------- */

function helpText(L) {
  const rows = [
    ['help', L('সব কমান্ডের তালিকা', 'list all commands')],
    ['whoami / about', L('আমি কে / DARK WORLD সম্পর্কে', 'who am I / about DARK WORLD')],
    ['ls, ls -la', L('ফাইল-ফোল্ডারের তালিকা', 'list files and folders')],
    ['pwd, cd <folder>', L('বর্তমান ফোল্ডার / ফোল্ডার বদলানো', 'current folder / change folder')],
    ['cat readme.txt', L('ফাইলের ভেতরের লেখা দেখা', 'show a file\'s contents')],
    ['echo <text>', L('লেখা প্রিন্ট করা', 'print text')],
    ['date', L('আজকের তারিখ ও সময়', 'current date and time')],
    ['neofetch / banner', L('সিস্টেম তথ্য + DARK WORLD ব্যানার', 'system info + DARK WORLD banner')],
    ['ifconfig / ip a', L('নেটওয়ার্ক ইন্টারফেস (ডেমো IP)', 'network interfaces (demo IP)')],
    ['ping', L('ডেমো ping 192.168.1.1-এ', 'demo ping to 192.168.1.1')],
    ['nmap 192.168.1.10', L('ডেমো ল্যাব স্ক্যান (কাল্পনিক হোস্ট)', 'demo lab scan (fictional host)')],
    ['nmap --help', L('nmap-এর সংক্ষিপ্ত সাহায্য', 'short nmap help')],
    ['sqlmap --help', L('sqlmap-এর সংক্ষিপ্ত সাহায্য', 'short sqlmap help')],
    ['hydra / aircrack-ng', L('টুল দুটোর usage লাইন', 'usage line for each tool')],
    ['learn', L('কোথা থেকে শিখবে — পেজ সাজেশন', 'where to learn — page suggestions')],
    ['clear / exit', L('স্ক্রিন পরিষ্কার / বিদায় (আবার টাইপ করা যায়)', 'clear screen / say bye (you can type again)')],
  ]
  const pad = Math.max(...rows.map(([c]) => c.length))
  return [
    L('উপলব্ধ কমান্ডসমূহ (সবই ডেমো আউটপুট):', 'Available commands (all demo output):'),
    ...rows.map(([c, d]) => `  ${c.padEnd(pad)}  ${d}`),
    L("টিপস: ↑/↓ দিয়ে আগের কমান্ড, Tab দিয়ে অটো-কমপ্লিট।", 'Tip: ↑/↓ for history, Tab for autocomplete.'),
  ].join('\n')
}

function lsText(cwd, long, L) {
  const items = DIRS[cwd] || DIRS['~']
  if (!long) return items.join('  ')
  const rows = items.map((name) => {
    const isDir = !name.includes('.')
    const size = isDir ? '4096' : String(512 + name.length * 37)
    return `${isDir ? 'drwxr-xr-x' : '-rw-r--r--'}  1 rahad rahad ${size.padStart(5)} Dec 23 22:00 ${name}${isDir ? '/' : ''}`
  })
  return [`total ${items.length * 4}`, ...rows].join('\n')
}

function catText(file, L) {
  if (!file) return { err: L('cat: ফাইলের নাম দাও, যেমন: cat readme.txt', 'cat: give a file name, e.g. cat readme.txt') }
  if (file === 'readme.txt') {
    return {
      out: [
        L('DARK WORLD | CYBER SECURITY — LEARN | EXPLORE | SECURE', 'DARK WORLD | CYBER SECURITY — LEARN | EXPLORE | SECURE'),
        L('বাংলায় সাইবার সিকিউরিটি শেখার চ্যানেল ও ওয়েবসাইট।', 'A channel and website for learning cybersecurity in Bangla.'),
        L('এই টার্মিনালটা শুধু প্র্যাকটিসের জন্য — সব আউটপুট ডেমো।', 'This terminal is only for practice — all output is demo.'),
        L("পরের ধাপ: 'learn' টাইপ করো, অথবা নিচের কমান্ড বিল্ডার দিয়ে nmap/sqlmap কমান্ড বানাও।",
          "Next step: type 'learn', or build nmap/sqlmap commands with the builders below."),
      ].join('\n'),
    }
  }
  if (file.endsWith('-notes.txt') || file.endsWith('-basics.txt') || file.endsWith('-commands.txt')) {
    return { out: L(`(ডেমো) ${file} — আসল নোট /learn পেজে পাবে।`, `(demo) ${file} — the real notes live on the /learn page.`) }
  }
  return { err: L(`cat: ${file}: এমন ফাইল নেই (ডেমো) — 'ls' দিয়ে দেখো কী আছে`, `cat: ${file}: No such file (demo) — try 'ls' to see what exists`) }
}

function neofetchText(L) {
  return [
    BANNER.trim(),
    '',
    'rahad@darkworld',
    '---------------',
    `OS:        Kali GNU/Linux Rolling x86_64 (${L('ডেমো', 'demo')})`,
    'Host:      DARK WORLD Lab VM',
    'Kernel:    6.x-demo-amd64',
    'Shell:     zsh 5.9 (simulated)',
    `Terminal:  darkworld-web-terminal`,
    `CPU:       Virtual CPU (4) @ 2.40GHz`,
    `Memory:    2048MiB / 8192MiB`,
    `Channel:   DARK WORLD | CYBER SECURITY`,
    `Motto:     LEARN | EXPLORE | SECURE`,
  ].join('\n')
}

function ifconfigText() {
  return [
    'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500',
    '        inet 192.168.1.10  netmask 255.255.255.0  broadcast 192.168.1.255',
    '        inet6 fe80::a00:27ff:fe00:0001  prefixlen 64  scopeid 0x20<link>',
    '        ether 08:00:27:00:00:01  txqueuelen 1000  (Ethernet)',
    '',
    'lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536',
    '        inet 127.0.0.1  netmask 255.0.0.0',
    '        inet6 ::1  prefixlen 128  scopeid 0x10<host>',
  ].join('\n')
}

function ipText() {
  return [
    '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN',
    '    inet 127.0.0.1/8 scope host lo',
    '    inet6 ::1/128 scope host',
    '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP',
    '    inet 192.168.1.10/24 brd 192.168.1.255 scope global dynamic eth0',
    '    inet6 fe80::a00:27ff:fe00:1/64 scope link',
  ].join('\n')
}

function pingText(host, L) {
  const times = ['0.412', '0.388', '0.401', '0.395']
  return [
    `PING ${host} (${host}) 56(84) bytes of data.`,
    ...times.map((t, i) => `64 bytes from ${host}: icmp_seq=${i + 1} ttl=64 time=${t} ms`),
    '',
    `--- ${host} ping statistics ---`,
    '4 packets transmitted, 4 received, 0% packet loss, time 3005ms',
    'rtt min/avg/max/mdev = 0.388/0.399/0.412/0.009 ms',
    L('(ডেমো: আসল কোনো প্যাকেট পাঠানো হয়নি)', '(demo: no real packets were sent)'),
  ].join('\n')
}

function nmapScanText(args, L) {
  const version = args.includes('-sV') || args.includes('-A')
  const pingSweep = args.includes('-sn')
  const head = [
    'Starting Nmap 7.94 ( https://nmap.org ) at 2026-12-23 22:00 +06',
    'Nmap scan report for lab-target (192.168.1.10)',
    'Host is up (0.00042s latency).',
  ]
  if (pingSweep) {
    return [
      ...head,
      'MAC Address: 08:00:27:00:00:10 (VirtualBox virtual NIC)',
      '',
      'Nmap done: 1 IP address (1 host up) scanned in 0.08 seconds',
      L('নোট: এটা কাল্পনিক ল্যাব হোস্টের ডেমো আউটপুট — আসল স্ক্যান হয়নি। শুধু নিজের ল্যাবেই স্ক্যান করো।',
        'Note: demo output for a fictional lab host — no real scan ran. Only scan your own lab.'),
    ].join('\n')
  }
  const ports = version
    ? [
        '22/tcp   open  ssh     OpenSSH 9.2p1 Debian (protocol 2.0)',
        '80/tcp   open  http    Apache httpd 2.4.57 ((Debian))',
        '443/tcp  open  https   Apache httpd 2.4.57 ((Debian))',
        '3306/tcp open  mysql   MySQL 8.0.36',
      ]
    : [
        '22/tcp   open  ssh',
        '80/tcp   open  http',
        '443/tcp  open  https',
        '3306/tcp open  mysql',
      ]
  return [
    ...head,
    'Not shown: 996 closed tcp ports (reset)',
    'PORT     STATE SERVICE' + (version ? ' VERSION' : ''),
    ...ports,
    'MAC Address: 08:00:27:00:00:10 (VirtualBox virtual NIC)',
    '',
    'Nmap done: 1 IP address (1 host up) scanned in 1.24 seconds',
    L('নোট: এটা কাল্পনিক ল্যাব হোস্টের ডেমো আউটপুট — আসল স্ক্যান হয়নি। শুধু নিজের ল্যাবেই স্ক্যান করো।',
      'Note: demo output for a fictional lab host — no real scan ran. Only scan your own lab.'),
  ].join('\n')
}

const NMAP_HELP = [
  'Nmap 7.94 ( https://nmap.org )',
  'Usage: nmap [Scan Type(s)] [Options] {target specification}',
  '  -sS   TCP SYN scan (stealth, needs root/sudo)',
  '  -sV   probe open ports for service/version info',
  '  -A    aggressive: OS detection + version + scripts + traceroute',
  '  -sn   ping sweep only (host discovery, no port scan)',
  '  -p 80,443   scan only these ports    -p-   scan all 65535 ports',
  '  -T2/-T3/-T4   timing template (slower = quieter, faster = louder)',
  'Example (your own lab only):  nmap -sV -T4 192.168.1.10',
].join('\n')

const SQLMAP_HELP = [
  'sqlmap/1.8 ( https://sqlmap.org ) — automatic SQL injection tool',
  'Usage: sqlmap -u <url> [options]',
  '  -u URL          target URL, e.g. "http://localhost/test.php?id=1"',
  '  --batch         never ask, use default answers',
  '  --dbs           enumerate databases',
  '  --current-user  retrieve the current database user',
  '  --level=3       level of tests (1-5, higher = more tests)',
  '  --risk=2        risk of tests (1-3, higher = more aggressive)',
  'Example (your own lab only):  sqlmap -u "http://localhost/test.php?id=1" --batch --dbs',
].join('\n')

/* ---------------- main component ---------------- */

export default function Terminal({ onNavigate }) {
  const { L, lp, lang } = useLang()
  const [lines, setLines] = useState(() => welcomeLines(L))
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState('~')
  const [history, setHistory] = useState([])
  const histIdxRef = useRef(-1)
  const inputRef = useRef(null)
  const bodyRef = useRef(null)

  // builder state
  const [nTarget, setNTarget] = useState('192.168.1.10')
  const [nScan, setNScan] = useState('-sS')
  const [nPorts, setNPorts] = useState('')
  const [nTiming, setNTiming] = useState('-T3')
  const [sUrl, setSUrl] = useState('http://localhost/test.php?id=1')
  const [sOpts, setSOpts] = useState({ batch: true, dbs: false, currentUser: false, level: false, risk: false })

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const prompt = `${PROMPT_USER}:${cwd}$ `

  function push(...newLines) {
    setLines((prev) => [...prev, ...newLines])
  }

  function run(raw) {
    const trimmed = raw.trim()
    push(mkLine('cmd', prompt + raw))
    if (!trimmed) return
    setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed]))
    histIdxRef.current = -1

    const parts = trimmed.split(/\s+/)
    const cmd = parts[0].toLowerCase()
    const args = parts.slice(1)
    const argStr = trimmed.slice(parts[0].length).trim()
    const out = (text) => push(mkLine('out', text))
    const err = (text) => push(mkLine('err', text))

    switch (cmd) {
      case 'help':
        out(helpText(L)); break
      case 'whoami':
        out('rahad'); break
      case 'about':
        out([
          L('আমি রাহাদ — DARK WORLD | CYBER SECURITY-এর ক্রিয়েটর।', "I'm Rahad — creator of DARK WORLD | CYBER SECURITY."),
          L('বাংলায় সাইবার সিকিউরিটি, Kali Linux আর নেটওয়ার্কিং শেখাই — একদম বেসিক থেকে।',
            'I teach cybersecurity, Kali Linux and networking in Bangla — from the very basics.'),
          L('মূলমন্ত্র: LEARN | EXPLORE | SECURE', 'Motto: LEARN | EXPLORE | SECURE'),
        ].join('\n')); break
      case 'banner':
        out(BANNER.trim()); break
      case 'neofetch':
        out(neofetchText(L)); break
      case 'ls':
        out(lsText(cwd, args.some((a) => a.startsWith('-') && a.includes('l')), L)); break
      case 'pwd':
        out(cwd === '~' ? '/home/rahad' : `/home/rahad/${cwd.slice(2)}`); break
      case 'cd': {
        const dest = (args[0] || '~').replace(/\/$/, '')
        if (dest === '~' || dest === '/home/rahad') { setCwd('~'); break }
        if (dest === '..') { setCwd('~'); break }
        if (dest === '.') break
        const next = dest.startsWith('~/') ? dest : cwd === '~' ? `~/${dest}` : `${cwd}/${dest}`
        if (DIRS[next]) setCwd(next)
        else err(L(`bash: cd: ${args[0]}: এমন ফোল্ডার নেই (ডেমো) — 'ls' দিয়ে দেখো`, `bash: cd: ${args[0]}: No such directory (demo) — try 'ls'`))
        break
      }
      case 'cat': {
        const r = catText(args[0], L)
        if (r.err) err(r.err); else out(r.out)
        break
      }
      case 'echo':
        out(argStr.replace(/^["']|["']$/g, '')); break
      case 'date':
        out(new Date().toString()); break
      case 'clear':
        setLines([]); break
      case 'ifconfig':
        out(ifconfigText()); break
      case 'ip':
        if (args[0] === 'a' || args[0] === 'addr' || args[0] === 'address' || !args[0]) out(ipText())
        else err(L(`ip: '${args[0]}' সাপোর্ট করে না এই ডেমোতে — 'ip a' ট্রাই করো`, `ip: '${args[0]}' is not supported in this demo — try 'ip a'`))
        break
      case 'ping': {
        const host = args.find((a) => !a.startsWith('-')) || '192.168.1.1'
        if (host === '192.168.1.1' || host === '192.168.1.10' || host === 'localhost' || host === '127.0.0.1') {
          out(pingText(host === 'localhost' ? '127.0.0.1' : host, L))
        } else {
          err(L(`ডেমো মোড: শুধু কাল্পনিক ল্যাব হোস্টে ping দেখানো হয়। ট্রাই করো: ping 192.168.1.1`,
            'Demo mode: ping is only shown for the fictional lab host. Try: ping 192.168.1.1'))
        }
        break
      }
      case 'nmap': {
        if (args.includes('--help') || args.includes('-h') || args.length === 0) { out(NMAP_HELP); break }
        const target = args.find((a) => !a.startsWith('-'))
        if (target === '192.168.1.10' || target === 'localhost' || target === '127.0.0.1') {
          out(nmapScanText(args, L))
        } else {
          err([
            L('ডেমো মোড: এই সিমুলেটর শুধু কাল্পনিক ল্যাব হোস্ট 192.168.1.10 স্ক্যানের আউটপুট দেখায়।',
              'Demo mode: this simulator only shows scan output for the fictional lab host 192.168.1.10.'),
            L('ট্রাই করো: nmap -sV 192.168.1.10  (আসল জীবনে শুধু নিজের ল্যাব/অনুমতি থাকা সিস্টেমে স্ক্যান করো)',
              'Try: nmap -sV 192.168.1.10  (in real life, only scan your own lab / systems you have permission for)'),
          ].join('\n'))
        }
        break
      }
      case 'sqlmap':
        if (args.includes('--help') || args.includes('-h') || args.length === 0) out(SQLMAP_HELP)
        else out([
          L('(ডেমো) sqlmap আসল কোনো রিকোয়েস্ট পাঠায়নি।', '(demo) sqlmap sent no real request.'),
          L('নিজের ল্যাব সার্ভারে (যেমন localhost-এর DVWA) প্র্যাকটিস করো — নিচের বিল্ডার দিয়ে কমান্ড বানাতে পারো।',
            'Practise on your own lab server (e.g. DVWA on localhost) — build the command with the builder below.'),
        ].join('\n'))
        break
      case 'hydra':
        out([
          'Hydra v9.5 (c) 2023 by van Hauser/THC & David Maciejak',
          'Syntax: hydra [[[-l LOGIN|-L FILE] [-p PASS|-P FILE]] | [-C FILE]] [-e nsr] [-o FILE] [-t TASKS] [-M FILE [-T TASKS]] [-w TIME] [-W TIME] [-f] [-s PORT] [-x MIN:MAX:CHARSET] [-c TIME] [service://server[:PORT][/OPT]]',
          L('(ডেমো usage লাইন — শুধু নিজের ল্যাব সার্ভিসে, অনুমতি নিয়ে টেস্ট করো)', '(demo usage line — only test your own lab services, with permission)'),
        ].join('\n')); break
      case 'aircrack-ng':
        out([
          'Aircrack-ng 1.7  -  (C) 2006-2022 Thomas d\'Otreppe',
          'usage: aircrack-ng [options] <input file(s)>',
          '  -w <words> : path to wordlist(s) filename(s)',
          '  -b <bssid> : AP MAC address, WPA',
          '  -e <essid> : AP SSID, WPA',
          L('(ডেমো usage — শুধু নিজের Wi-Fi নেটওয়ার্কে টেস্ট করো)', '(demo usage — only test your own Wi-Fi network)'),
        ].join('\n')); break
      case 'sudo':
        out(L('rahad ইতিমধ্যেই এই ডেমোতে root 😎 — sudo লাগবে না!', 'rahad is already root in this demo 😎 — no sudo needed!')); break
      case 'exit':
      case 'logout':
        out([
          'logout',
          L('বিদায়! 👋 তবে চাইলে আবার টাইপ করতে পারো — টার্মিনাল খোলাই আছে।',
            'Bye! 👋 But you can keep typing if you want — the terminal stays open.'),
        ].join('\n')); break
      case 'learn':
        out([
          L('শেখা শুরু করার সেরা জায়গাগুলো:', 'Best places to start learning:'),
          `  /learn   — ${L('Kali Linux ও কমান্ড গাইড, ধাপে ধাপে', 'Kali Linux and command guides, step by step')}`,
          `  /tools   — ${L('ফ্রি টুলস কালেকশন', 'free tools collection')}`,
          `  /videos  — ${L('DARK WORLD-এর সব ভিডিও', 'all DARK WORLD videos')}`,
          `  /blog    — ${L('বাংলায় সাইবার সিকিউরিটি আর্টিকেল', 'cybersecurity articles in Bangla')}`,
          L('নিচের বাটনগুলোতে ক্লিক করেও যেতে পারো 👇', 'You can also click the buttons below 👇'),
        ].join('\n')); break
      default:
        err([
          `bash: ${cmd}: ${L('কমান্ড পাওয়া যায়নি', 'command not found')}`,
          L("'help' টাইপ করে দেখো কী কী কমান্ড আছে।", "Type 'help' to see the available commands."),
        ].join('\n'))
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') {
      run(input)
      setInput('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const next = histIdxRef.current === -1 ? history.length - 1 : Math.max(0, histIdxRef.current - 1)
      histIdxRef.current = next
      setInput(history[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdxRef.current === -1) return
      const next = histIdxRef.current + 1
      if (next >= history.length) { histIdxRef.current = -1; setInput('') }
      else { histIdxRef.current = next; setInput(history[next]) }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const word = input.trim().split(/\s+/)[0] || ''
      if (!word || input.includes(' ')) return
      const matches = KNOWN_COMMANDS.filter((c) => c.startsWith(word.toLowerCase()))
      if (matches.length === 1) setInput(matches[0] + ' ')
      else if (matches.length > 1) {
        let prefix = matches[0]
        for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1)
        if (prefix.length > word.length) setInput(prefix)
        else push(mkLine('sys', matches.join('  ')))
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault()
      push(mkLine('cmd', prompt + input + '^C'))
      setInput('')
      histIdxRef.current = -1
    }
  }

  const go = (path) => (e) => { if (onNavigate) { e.preventDefault(); onNavigate(path) } }

  /* -------- builders -------- */
  const nmapParts = ['nmap', nScan]
  if (nPorts && nScan !== '-sn') nmapParts.push(nPorts)
  nmapParts.push(nTiming, nTarget.trim() || '192.168.1.10')
  const nmapCmd = nmapParts.join(' ')

  const NMAP_EXPLAIN = {
    '-sS': L('-sS — SYN (stealth) স্ক্যান: পুরো TCP হ্যান্ডশেক না করে পোর্ট খোলা কিনা দেখে। root/sudo লাগতে পারে।',
      '-sS — SYN (stealth) scan: checks if a port is open without completing the TCP handshake. May need root/sudo.'),
    '-sV': L('-sV — ভার্সন ডিটেকশন: খোলা পোর্টে কোন সার্ভিসের কোন ভার্সন চলছে বের করে।',
      '-sV — version detection: finds which service and version runs on each open port.'),
    '-A': L('-A — অ্যাগ্রেসিভ: OS ডিটেকশন + ভার্সন + স্ক্রিপ্ট + traceroute একসাথে। জোরালো, সহজে ধরা পড়ে।',
      '-A — aggressive: OS detection + version + scripts + traceroute together. Loud and easy to detect.'),
    '-sn': L('-sn — ping sweep: পোর্ট স্ক্যান না করে শুধু কোন হোস্টগুলো অনলাইন আছে দেখে। তাই পোর্ট অপশন এখানে বাদ দেওয়া হয়েছে।',
      '-sn — ping sweep: only checks which hosts are online, no port scan. So the ports option is dropped here.'),
    '': L('পোর্ট: ডিফল্ট — সবচেয়ে কমন ১০০০টি TCP পোর্ট স্ক্যান হবে।',
      'Ports: default — scans the 1000 most common TCP ports.'),
    '-p 80,443': L('-p 80,443 — শুধু ওয়েব পোর্ট দুটো (HTTP/HTTPS) স্ক্যান হবে, তাই দ্রুত।',
      '-p 80,443 — scans only the two web ports (HTTP/HTTPS), so it is fast.'),
    '-p-': L('-p- — সব ৬৫৫৩৫টি পোর্ট স্ক্যান হবে। সম্পূর্ণ, কিন্তু অনেক সময় লাগে।',
      '-p- — scans all 65535 ports. Complete, but takes a long time.'),
    '--top-ports 100': L('--top-ports 100 — সবচেয়ে কমন ১০০টি পোর্ট। দ্রুত প্রাথমিক ধারণার জন্য ভালো।',
      '--top-ports 100 — the 100 most common ports. Good for a quick first look.'),
    '-T2': L('-T2 — ধীর ও শান্ত টাইমিং: কম শব্দ, কিন্তু সময় বেশি লাগে।',
      '-T2 — slow, quiet timing: less noise, but takes longer.'),
    '-T3': L('-T3 — স্বাভাবিক টাইমিং (ডিফল্ট গতি)।', '-T3 — normal timing (the default speed).'),
    '-T4': L('-T4 — দ্রুত টাইমিং: ভালো নেটওয়ার্কে ল্যাব স্ক্যানের জন্য ঠিক আছে।',
      '-T4 — fast timing: fine for lab scans on a good network.'),
  }
  const nmapExplain = [NMAP_EXPLAIN[nScan], NMAP_EXPLAIN[nScan === '-sn' ? '' : nPorts], NMAP_EXPLAIN[nTiming]]
    .filter(Boolean)

  const sqlParts = ['sqlmap', '-u', `"${sUrl.trim() || 'http://localhost/test.php?id=1'}"`]
  if (sOpts.batch) sqlParts.push('--batch')
  if (sOpts.dbs) sqlParts.push('--dbs')
  if (sOpts.currentUser) sqlParts.push('--current-user')
  if (sOpts.level) sqlParts.push('--level=3')
  if (sOpts.risk) sqlParts.push('--risk=2')
  const sqlCmd = sqlParts.join(' ')

  const SQL_EXPLAIN = {
    url: L('-u — টার্গেট URL; id=1-এর মতো প্যারামিটার থাকলেই sqlmap সেখানে ইনজেকশন টেস্ট করে।',
      '-u — the target URL; sqlmap tests parameters like id=1 for injection.'),
    batch: L('--batch — কোনো প্রশ্ন না করে ডিফল্ট উত্তর নিয়ে এগিয়ে যায়।',
      '--batch — never asks questions, continues with default answers.'),
    dbs: L('--dbs — সার্ভারে থাকা সব ডাটাবেসের নামের তালিকা বের করে।',
      '--dbs — lists the names of all databases on the server.'),
    currentUser: L('--current-user — ডাটাবেসে এখন কোন ইউজার দিয়ে কানেক্ট হয়েছে সেটা দেখায়।',
      '--current-user — shows which database user the connection is running as.'),
    level: L('--level=3 — টেস্টের গভীরতা (১–৫); বেশি মানে বেশি জায়গায় (header, cookie ইত্যাদি) টেস্ট।',
      '--level=3 — depth of tests (1–5); higher tests more places (headers, cookies, etc.).'),
    risk: L('--risk=2 — টেস্টের ঝুঁকির মাত্রা (১–৩); বেশি মানে আরও অ্যাগ্রেসিভ পেলোড, ল্যাব ছাড়া ব্যবহার নয়।',
      '--risk=2 — risk level of tests (1–3); higher means more aggressive payloads — lab only.'),
  }
  const sqlExplain = [SQL_EXPLAIN.url, ...Object.keys(sOpts).filter((k) => sOpts[k]).map((k) => SQL_EXPLAIN[k])]

  const labWarning = L(
    '⚠ শুধু নিজের ল্যাব / নিজের সিস্টেম / লিখিত অনুমতি থাকা সিস্টেমেই এই কমান্ড চালাও। অন্যের ওয়েবসাইটে অনুমতি ছাড়া স্ক্যান বা ইনজেকশন টেস্ট করা বেআইনি।',
    '⚠ Run this only on your own lab / your own system / a system you have written permission for. Scanning or injection-testing someone else\'s site without permission is illegal.',
  )

  const quickCmds = ['help', 'neofetch', 'ls -la', 'nmap -sV 192.168.1.10', 'learn', 'clear']

  return (
    <section className="section term-page">
      <div className="section-head term-hero">
        <span className="kicker">{L('প্র্যাকটিস ল্যাব', 'Practice Lab')}</span>
        <h2>{L('টার্মিনাল সিমুলেটর', 'Terminal Simulator')} <span className="term-badge">DEMO</span></h2>
        <p>
          {L(
            'আসল Kali টার্মিনালের মতো দেখতে একটা নিরাপদ প্র্যাকটিস জায়গা — এখানে কোনো আসল কমান্ড চলে না, সব আউটপুট ডেমো। কমান্ড টাইপ করে হাত পাকাও, তারপর নিচের বিল্ডার দিয়ে nmap ও sqlmap কমান্ড বানানো শেখো।',
            'A safe practice space that looks like a real Kali terminal — no real command runs here, all output is demo. Type commands to build muscle memory, then learn to build nmap and sqlmap commands with the builders below.',
          )}
        </p>
        <p className="term-warn">{labWarning}</p>
      </div>

      {/* ---------- terminal window ---------- */}
      <div
        className="term-window"
        onClick={() => inputRef.current && inputRef.current.focus()}
      >
        <div className="term-head">
          <span className="term-dots" aria-hidden="true">
            <span className="term-dot term-dot-red" />
            <span className="term-dot term-dot-yellow" />
            <span className="term-dot term-dot-green" />
          </span>
          <span className="term-title">{PROMPT_USER}: ~</span>
          <span className="term-badge">DEMO</span>
        </div>

        <div className="term-body" ref={bodyRef}>
          {lines.map((line) => (
            <pre key={line.id} className={`term-line term-line-${line.type}`}>{line.text}</pre>
          ))}
          <div className="term-cmdline">
            <span className="term-prompt">{prompt}</span>
            <input
              ref={inputRef}
              className="term-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label={L('টার্মিনাল কমান্ড লিখো', 'Type a terminal command')}
              placeholder={L("কমান্ড লিখো… যেমন help", 'type a command… e.g. help')}
            />
          </div>
        </div>
      </div>

      <div className="term-quick">
        <span className="term-quick-label">{L('ঝটপট ট্রাই করো:', 'Quick try:')}</span>
        {quickCmds.map((c) => (
          <button
            key={c}
            type="button"
            className="term-chip"
            onClick={() => { run(c); if (inputRef.current) inputRef.current.focus() }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="term-links">
        {[
          ['/learn', L('📚 শেখার গাইড', '📚 Learning guides')],
          ['/tools', L('🧰 ফ্রি টুলস', '🧰 Free tools')],
          ['/videos', L('🎬 ভিডিও', '🎬 Videos')],
          ['/blog', L('✍️ ব্লগ', '✍️ Blog')],
        ].map(([path, label]) => (
          <a key={path} className="btn btn-ghost" href={lp(path)} onClick={go(path)}>{label}</a>
        ))}
      </div>

      {/* ---------- command builders ---------- */}
      <div className="section-head term-builder-head">
        <span className="kicker">{L('কমান্ড বিল্ডার', 'Command Builder')}</span>
        <h2>{L('অপশন বেছে কমান্ড বানাও', 'Pick options, build the command')}</h2>
        <p>
          {L(
            'অপশন বদলালেই কমান্ড আর তার ব্যাখ্যা আপডেট হবে। কপি করে নিজের ল্যাব টার্মিনালে চালাও।',
            'Change an option and the command plus its explanation update instantly. Copy it and run it in your own lab terminal.',
          )}
        </p>
      </div>

      <div className="builder-grid">
        {/* Nmap builder */}
        <div className="builder-card">
          <h3>{L('Nmap বিল্ডার', 'Nmap Builder')}</h3>
          <p className="builder-sub">
            {L('নেটওয়ার্ক স্ক্যানার — কোন পোর্ট খোলা, কোন সার্ভিস চলছে বের করে।',
              'Network scanner — finds open ports and the services running on them.')}
          </p>

          <label className="builder-field">
            <span className="builder-label">{L('টার্গেট (নিজের ল্যাব হোস্ট)', 'Target (your lab host)')}</span>
            <input
              className="builder-input"
              value={nTarget}
              onChange={(e) => setNTarget(e.target.value)}
              autoComplete="off" autoCapitalize="off" spellCheck={false}
            />
          </label>

          <label className="builder-field">
            <span className="builder-label">{L('স্ক্যানের ধরন', 'Scan type')}</span>
            <select className="builder-select" value={nScan} onChange={(e) => setNScan(e.target.value)}>
              <option value="-sS">-sS — SYN scan</option>
              <option value="-sV">-sV — {L('ভার্সন ডিটেকশন', 'version detection')}</option>
              <option value="-A">-A — {L('অ্যাগ্রেসিভ (সব একসাথে)', 'aggressive (everything)')}</option>
              <option value="-sn">-sn — {L('ping sweep (শুধু হোস্ট খোঁজা)', 'ping sweep (host discovery)')}</option>
            </select>
          </label>

          <label className="builder-field">
            <span className="builder-label">{L('পোর্ট', 'Ports')}</span>
            <select
              className="builder-select"
              value={nPorts}
              onChange={(e) => setNPorts(e.target.value)}
              disabled={nScan === '-sn'}
            >
              <option value="">{L('ডিফল্ট (কমন ১০০০ পোর্ট)', 'Default (top 1000 ports)')}</option>
              <option value="-p 80,443">-p 80,443 — {L('শুধু ওয়েব পোর্ট', 'web ports only')}</option>
              <option value="-p-">-p- — {L('সব পোর্ট (৬৫৫৩৫)', 'all ports (65535)')}</option>
              <option value="--top-ports 100">--top-ports 100</option>
            </select>
          </label>

          <label className="builder-field">
            <span className="builder-label">{L('টাইমিং (গতি)', 'Timing (speed)')}</span>
            <select className="builder-select" value={nTiming} onChange={(e) => setNTiming(e.target.value)}>
              <option value="-T2">-T2 — {L('ধীর ও শান্ত', 'slow & quiet')}</option>
              <option value="-T3">-T3 — {L('স্বাভাবিক', 'normal')}</option>
              <option value="-T4">-T4 — {L('দ্রুত', 'fast')}</option>
            </select>
          </label>

          <div className="builder-out">
            <code>{nmapCmd}</code>
            <CopyButton text={nmapCmd} />
          </div>

          <ul className="builder-explain">
            {nmapExplain.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
          <p className="builder-warn">{labWarning}</p>
        </div>

        {/* SQLMap builder */}
        <div className="builder-card">
          <h3>{L('SQLMap বিল্ডার', 'SQLMap Builder')}</h3>
          <p className="builder-sub">
            {L('SQL ইনজেকশন টেস্টিং টুল — শুধু নিজের ল্যাব অ্যাপে (যেমন localhost-এর DVWA) প্র্যাকটিসের জন্য।',
              'SQL injection testing tool — for practising on your own lab app only (e.g. DVWA on localhost).')}
          </p>

          <label className="builder-field">
            <span className="builder-label">{L('টার্গেট URL (নিজের ল্যাব)', 'Target URL (your lab)')}</span>
            <input
              className="builder-input"
              value={sUrl}
              onChange={(e) => setSUrl(e.target.value)}
              autoComplete="off" autoCapitalize="off" spellCheck={false}
            />
          </label>

          <div className="builder-checks">
            {[
              ['batch', '--batch', L('প্রশ্ন ছাড়া ডিফল্টে চলবে', 'run with defaults, no questions')],
              ['dbs', '--dbs', L('ডাটাবেসের তালিকা', 'list databases')],
              ['currentUser', '--current-user', L('বর্তমান DB ইউজার', 'current DB user')],
              ['level', '--level=3', L('গভীর টেস্ট', 'deeper tests')],
              ['risk', '--risk=2', L('অ্যাগ্রেসিভ পেলোড', 'aggressive payloads')],
            ].map(([key, flag, desc]) => (
              <label key={key} className="builder-check">
                <input
                  type="checkbox"
                  checked={sOpts[key]}
                  onChange={(e) => setSOpts((o) => ({ ...o, [key]: e.target.checked }))}
                />
                <code>{flag}</code>
                <span>{desc}</span>
              </label>
            ))}
          </div>

          <div className="builder-out">
            <code>{sqlCmd}</code>
            <CopyButton text={sqlCmd} />
          </div>

          <ul className="builder-explain">
            {sqlExplain.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
          <p className="builder-warn">{labWarning}</p>
        </div>
      </div>

      <p className="term-foot" lang={lang}>
        {L(
          'মনে রেখো: এই পেজের সবকিছুই শেখার জন্য ডেমো। আসল প্র্যাকটিস সবসময় নিজের ল্যাবে — LEARN | EXPLORE | SECURE 🛡️',
          'Remember: everything on this page is a demo for learning. Real practice always happens in your own lab — LEARN | EXPLORE | SECURE 🛡️',
        )}
      </p>
    </section>
  )
}
