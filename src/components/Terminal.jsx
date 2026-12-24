import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import LiveMachine from './LiveMachine.jsx'
import LiveDemo from './LiveDemo.jsx'

/*
  DARK WORLD — Terminal simulator + command builders.
  100% DEMO: nothing here runs a real command, sends a packet, or scans
  anything. All hosts (192.168.1.10 / 192.168.1.1 / localhost) are fictional
  lab examples for learning the shape of the output only.
*/

const PROMPT_USER = 'rahad@darkworld'

/* -------- mini virtual filesystem + shell engine (all demo) -------- */

const KNOWN_COMMANDS = [
  'help', 'man', 'whoami', 'hostname', 'id', 'uname', 'date', 'uptime',
  'pwd', 'cd', 'ls', 'mkdir', 'touch', 'cp', 'mv', 'rm', 'rmdir', 'cat',
  'echo', 'nano', 'vim', 'clear', 'history', 'tree', 'find', 'grep',
  'head', 'tail', 'wc', 'chmod', 'chown', 'tar', 'zip', 'unzip',
  'free', 'df', 'du', 'ps', 'top', 'kill', 'systemctl', 'service',
  'ifconfig', 'ip', 'ping', 'curl', 'wget', 'netstat', 'ss', 'dig',
  'nslookup', 'traceroute', 'whois', 'ssh', 'scp', 'git', 'sudo', 'apt',
  'apt-get', 'dpkg', 'python3', 'pip', 'pip3', 'node', 'npm', 'gcc',
  'nmap', 'sqlmap', 'hydra', 'aircrack-ng', 'airmon-ng', 'airodump-ng',
  'msfconsole', 'metasploit', 'wireshark', 'tshark', 'gobuster', 'nikto',
  'john', 'hashcat', 'scapy', 'burpsuite', 'zaproxy', 'theharvester',
  'wifite', 'netcat', 'nc', 'neofetch', 'banner', 'cowsay', 'fortune',
  'about', 'learn', 'exit', 'logout', 'reboot', 'shutdown', 'env',
  'export', 'alias', 'which', 'whereis', 'cal', 'sleep',
]

const file = (content) => ({ type: 'file', content })
const dir = (children = {}) => ({ type: 'dir', children })

function initialFS(L) {
  return dir({
    home: dir({
      rahad: dir({
        'readme.txt': file([
          'DARK WORLD | CYBER SECURITY — LEARN | EXPLORE | SECURE',
          L('বাংলায় সাইবার সিকিউরিটি শেখার চ্যানেল ও ওয়েবসাইট।', 'A channel and website for learning cybersecurity in Bangla.'),
          L('এই টার্মিনালটা প্র্যাকটিসের জন্য — mkdir, touch, nano, git clone সবই ট্রাই করা যায়, সব ডেমো।',
            'This terminal is for practice — try mkdir, touch, nano, git clone; everything is demo.'),
          L("পরের ধাপ: 'help' বা 'learn' টাইপ করো।", "Next step: type 'help' or 'learn'."),
        ].join('\n')),
        'dark-world': dir({
          videos: dir({}),
          thumbnails: dir({}),
          scripts: dir({ 'hello.py': file('print("LEARN | EXPLORE | SECURE")') }),
          'readme.txt': file(L('DARK WORLD প্রজেক্ট ফোল্ডার (ডেমো)।', 'DARK WORLD project folder (demo).')),
        }),
        tools: dir({
          'nmap-notes.txt': file('nmap -sV 192.168.1.10  # version scan, own lab only'),
          'sqlmap-notes.txt': file('sqlmap -u "http://localhost/test.php?id=1" --batch --dbs'),
          wordlists: dir({ 'rockyou-demo.txt': file('password\n123456\nqwerty\nletmein') }),
        }),
        notes: dir({
          'kali-basics.txt': file('ls, cd, pwd, mkdir, touch, cp, mv, rm, cat, nano, chmod, sudo apt update'),
          'linux-commands.txt': file(L('আসল গাইড /learn পেজে পাবে।', 'The real guide lives on the /learn page.')),
        }),
        '.bashrc': file('# ~/.bashrc (demo)\nalias ll="ls -la"'),
      }),
    }),
    etc: dir({ hostname: file('darkworld'), passwd: file('root:x:0:0:root:/root:/bin/bash\nrahad:x:1000:1000:Rahad Hasan:/home/rahad:/usr/bin/zsh') }),
    usr: dir({ bin: dir({}) }),
    tmp: dir({}),
  })
}

const HOME = ['home', 'rahad']

function nodeAt(fs, pathArr) {
  let node = fs
  for (const seg of pathArr) {
    if (!node || node.type !== 'dir') return null
    node = node.children[seg]
  }
  return node || null
}

function resolvePath(cwdArr, input) {
  if (!input || input === '~') return [...HOME]
  let parts
  if (input.startsWith('/')) parts = []
  else if (input === '~' || input.startsWith('~/')) parts = [...HOME]
  else parts = [...cwdArr]
  const rest = input.replace(/^~\/?/, '').replace(/^\//, '')
  for (const seg of rest.split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') parts.pop()
    else parts.push(seg)
  }
  return parts
}

const displayPath = (arr) => {
  const p = '/' + arr.join('/')
  if (p === '/home/rahad') return '~'
  if (p.startsWith('/home/rahad/')) return '~' + p.slice(11)
  return p || '/'
}

const MAN = {
  ls: 'ls [OPTION]... [FILE]... — list directory contents. -l long format, -a show hidden files.',
  cd: 'cd [DIR] — change directory. cd .. goes up, cd ~ goes home.',
  pwd: 'pwd — print the current working directory.',
  mkdir: 'mkdir DIRECTORY... — create directories. -p creates parents too.',
  touch: 'touch FILE... — create empty files (or update timestamps).',
  cp: 'cp SOURCE DEST — copy files. -r copies folders recursively.',
  mv: 'mv SOURCE DEST — move or rename files and folders.',
  rm: 'rm FILE... — remove files. -r folders, -f force. Careful: no recycle bin!',
  cat: 'cat FILE... — print file contents to the terminal.',
  echo: 'echo [TEXT] — print text. echo "hi" > file.txt writes it into a file.',
  nano: 'nano FILE — simple terminal text editor. Ctrl+O save, Ctrl+X exit.',
  chmod: 'chmod MODE FILE — change permissions, e.g. chmod +x script.sh or chmod 755 file.',
  grep: 'grep PATTERN FILE — search lines matching a pattern.',
  find: 'find [PATH] -name PATTERN — search for files by name.',
  sudo: 'sudo COMMAND — run a command as root (administrator).',
  apt: 'apt update / apt install PKG / apt upgrade — Debian/Kali package manager.',
  git: 'git clone URL / git status / git pull — version control.',
  nmap: 'nmap [options] TARGET — network scanner. Own lab only!',
  sqlmap: 'sqlmap -u URL [options] — SQL injection testing tool. Own lab only!',
  ping: 'ping HOST — check if a host is reachable (ICMP echo).',
  ssh: 'ssh user@host — secure remote login.',
  curl: 'curl URL — transfer data from a URL. -I shows headers only.',
  wget: 'wget URL — download a file from the web.',
  ps: 'ps aux — list running processes.',
  top: 'top — live process monitor (snapshot in this demo).',
  history: 'history — show commands you typed earlier.',
  man: 'man COMMAND — show the manual page for a command.',
  tar: 'tar -czvf archive.tar.gz FOLDER — create a compressed archive.',
}

const FORTUNES = [
  'LEARN | EXPLORE | SECURE 🛡️',
  'The best firewall is an aware human.',
  'Update your software — attackers love old versions.',
  'A strong password + 2FA beats any hacker movie scene.',
  'প্রতিদিন একটা করে কমান্ড শেখো, এক বছরে ৩৬৫টা!',
]

function helpText(L) {
  const sec = (title, rows) => [
    `\n${title}`,
    ...rows.map(([c, d]) => `  ${c.padEnd(28)} ${d}`),
  ]
  return [
    L('উপলব্ধ কমান্ডসমূহ (সবই ডেমো — ভার্চুয়াল ফাইলসিস্টেমে সত্যিই কাজ করে):',
      'Available commands (all demo — they really work in the virtual filesystem):'),
    ...sec(L('📁 ফাইল ও ফোল্ডার', '📁 Files & folders'), [
      ['ls / ls -la', L('তালিকা দেখা', 'list files')],
      ['cd / pwd / tree', L('ফোল্ডার বদলানো / অবস্থান / গাছের মতো তালিকা', 'change / show folder / tree view')],
      ['mkdir / touch', L('ফোল্ডার / ফাইল বানানো', 'create folder / file')],
      ['cp / mv / rm', L('কপি / সরানো-নাম বদল / মুছে ফেলা', 'copy / move-rename / delete')],
      ['cat / head / tail / wc', L('ফাইল পড়া', 'read files')],
      ['echo "hi" > file.txt', L('ফাইলে লেখা', 'write into a file')],
      ['nano file.txt', L('টেক্সট এডিটর', 'text editor')],
      ['grep / find', L('খোঁজা', 'search')],
      ['chmod +x / tar / zip', L('পারমিশন / আর্কাইভ', 'permissions / archive')],
    ]),
    ...sec(L('🖥️ সিস্টেম', '🖥️ System'), [
      ['whoami / hostname / id', L('ইউজার তথ্য', 'user info')],
      ['uname -a / date / uptime', L('সিস্টেম তথ্য', 'system info')],
      ['free -h / df -h / ps aux / top', L('মেমোরি / ডিস্ক / প্রসেস', 'memory / disk / processes')],
      ['sudo apt update', L('প্যাকেজ আপডেট (ডেমো)', 'package update (demo)')],
      ['apt install <pkg>', L('প্যাকেজ ইনস্টল (ডেমো)', 'install package (demo)')],
      ['history / clear / exit', L('হিস্ট্রি / পরিষ্কার / বিদায়', 'history / clear / bye')],
      ['neofetch / banner / cowsay', L('মজার তথ্য ও ব্যানার', 'fun info & banner')],
    ]),
    ...sec(L('🌐 নেটওয়ার্ক (ডেমো)', '🌐 Network (demo)'), [
      ['ifconfig / ip a', L('IP ঠিকানা', 'IP address')],
      ['ping / curl / wget', L('কানেকশন টেস্ট / ডাউনলোড', 'connection test / download')],
      ['dig / nslookup / whois', L('DNS ও ডোমেইন তথ্য', 'DNS & domain info')],
      ['netstat / ss / ssh', L('পোর্ট / রিমোট লগইন', 'ports / remote login')],
      ['git clone <url>', L('রিপো ক্লোন (ডেমো)', 'clone a repo (demo)')],
    ]),
    ...sec(L('🛡️ Kali টুলস (ডেমো, শুধু নিজের ল্যাবে)', '🛡️ Kali tools (demo, own lab only)'), [
      ['nmap -sV 192.168.1.10', L('ল্যাব স্ক্যান ডেমো', 'lab scan demo')],
      ['sqlmap / hydra / nikto', L('usage ও ডেমো', 'usage & demo')],
      ['aircrack-ng / gobuster / john', L('usage ও ডেমো', 'usage & demo')],
      ['msfconsole / wireshark / scapy', L('ব্যানার ও ডেমো', 'banner & demo')],
      ['man <command>', L('কমান্ডের ম্যানুয়াল', 'manual for a command')],
      ['learn / about', L('শেখার পেজ / আমার সম্পর্কে', 'learning pages / about me')],
    ]),
    '',
    L('টিপস: ↑/↓ হিস্ট্রি, Tab অটো-কমপ্লিট, Ctrl+L পরিষ্কার, Ctrl+C বাতিল।',
      'Tips: ↑/↓ history, Tab autocomplete, Ctrl+L clear, Ctrl+C cancel.'),
  ].join('\n')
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
    'Terminal:  darkworld-web-terminal',
    'CPU:       Virtual CPU (4) @ 2.40GHz',
    'Memory:    2048MiB / 8192MiB',
    'Channel:   DARK WORLD | CYBER SECURITY',
    'Motto:     LEARN | EXPLORE | SECURE',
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
      L('নোট: কাল্পনিক ল্যাব হোস্টের ডেমো আউটপুট — আসল স্ক্যান হয়নি। শুধু নিজের ল্যাবেই স্ক্যান করো।',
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
    : ['22/tcp   open  ssh', '80/tcp   open  http', '443/tcp  open  https', '3306/tcp open  mysql']
  return [
    ...head,
    'Not shown: 996 closed tcp ports (reset)',
    'PORT     STATE SERVICE' + (version ? ' VERSION' : ''),
    ...ports,
    'MAC Address: 08:00:27:00:00:10 (VirtualBox virtual NIC)',
    '',
    'Nmap done: 1 IP address (1 host up) scanned in 1.24 seconds',
    L('নোট: কাল্পনিক ল্যাব হোস্টের ডেমো আউটপুট — আসল স্ক্যান হয়নি। শুধু নিজের ল্যাবেই স্ক্যান করো।',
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

const TOOL_USAGE = {
  hydra: [
    'Hydra v9.5 (c) 2023 by van Hauser/THC & David Maciejak',
    'Syntax: hydra -l LOGIN -P wordlist.txt service://server',
    'Example (own lab): hydra -l admin -P rockyou.txt ssh://192.168.1.10',
  ],
  'aircrack-ng': [
    'Aircrack-ng 1.7  -  (C) 2006-2022 Thomas d\'Otreppe',
    'usage: aircrack-ng [options] <input file(s)>',
    '  -w <words> : path to wordlist    -b <bssid> : AP MAC    -e <essid> : AP SSID',
  ],
  'airmon-ng': ['usage: airmon-ng <start|stop|check> [interface]', 'Example (own lab): sudo airmon-ng start wlan0'],
  'airodump-ng': ['usage: airodump-ng [options] <interface>', 'Example (own lab): sudo airodump-ng wlan0mon'],
  gobuster: [
    'Gobuster v3.6 — directory/file & DNS busting tool',
    'Usage: gobuster dir -u http://localhost -w wordlist.txt',
  ],
  nikto: ['Nikto v2.5.0 — web server scanner', 'Usage: nikto -h http://localhost'],
  john: ['John the Ripper 1.9.0-jumbo-1', 'Usage: john --wordlist=rockyou.txt hashes.txt'],
  hashcat: ['hashcat (v6.2.6) — advanced password recovery', 'Usage: hashcat -m 0 -a 0 hashes.txt rockyou.txt'],
  wireshark: ['Wireshark — GUI packet analyser. In a real Kali: wireshark &', 'Terminal version: tshark -i eth0'],
  tshark: ['tshark — terminal packet capture (demo: no packets captured)', 'Usage: tshark -i eth0 -c 10'],
  burpsuite: ['Burp Suite — web security testing proxy (GUI). Demo only here.'],
  zaproxy: ['OWASP ZAP — web app security scanner (GUI). Demo only here.'],
  theharvester: ['theHarvester — OSINT email/subdomain gathering', 'Usage: theHarvester -d example.com -b all'],
  wifite: ['Wifite2 — automated wireless auditing (own network only)', 'Usage: sudo wifite'],
  netcat: ['nc (netcat) — TCP/UDP Swiss army knife', 'Usage: nc -lvnp 4444   (listener, own lab)'],
  nc: ['nc (netcat) — TCP/UDP Swiss army knife', 'Usage: nc -lvnp 4444   (listener, own lab)'],
  scapy: [
    'Welcome to Scapy (2.5.0) — Python packet crafting (demo)',
    '>>> pkt = IP(dst="192.168.1.1")/ICMP()',
    '>>> send(pkt)   # own lab only',
  ],
  msfconsole: [
    '       =[ metasploit v6.4.0-dev                          ]',
    '+ -- --=[ 2395 exploits - 1234 auxiliary - 413 post       ]',
    '+ -- --=[ 1390 payloads - 46 encoders - 11 nops           ]',
    'msf6 > (demo banner — type "exit" to leave, practise in your own lab)',
  ],
  metasploit: ['Metasploit Framework — start it with: msfconsole'],
}


/* -------- line helpers, banner, welcome, copy button -------- */

let lineId = 0
const mkLine = (type, text) => ({ id: ++lineId, type, text })

const BANNER = `
 ____    _    ____  _  __ __        _____  ____  _     ____
|  _ \\  / \\  |  _ \\| |/ / \\ \\      / / _ \\|  _ \\| |   |  _ \\
| | | |/ _ \\ | |_) | ' /   \\ \\ /\\ / / | | | |_) | |   | | | |
| |_| / ___ \\|  _ <| . \\    \\ V  V /| |_| |  _ <| |___| |_| |
|____/_/   \\_\\_| \\_\\_|\\_\\    \\_/\\_/  \\___/|_| \\_\\_____|____/
        DARK WORLD | CYBER SECURITY — LEARN | EXPLORE | SECURE
`

function welcomeLines(L) {
  return [
    mkLine('sys', BANNER.trim()),
    mkLine('out', L(
      'স্বাগতম! এটা DARK WORLD টার্মিনাল সিমুলেটর (ডেমো) — আসল কোনো কমান্ড চলে না।',
      'Welcome! This is the DARK WORLD terminal simulator (demo) — no real command runs.')),
    mkLine('out', L(
      "'help' লিখলে সব কমান্ড দেখবে। ট্রাই করো: ls, mkdir test, nano notes.txt, git clone, nmap, neofetch",
      "Type 'help' to see all commands. Try: ls, mkdir test, nano notes.txt, git clone, nmap, neofetch")),
  ]
}

function CopyButton({ text }) {
  const { L } = useLang()
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="builder-copy"
      onClick={() => {
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {})
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1600)
      }}
    >
      {copied ? L('✔ কপি হয়েছে', '✔ Copied') : L('কপি করো', 'Copy')}
    </button>
  )
}

/* ---------------- main component ---------------- */

export default function Terminal({ onNavigate }) {
  const { L, lp, lang } = useLang()
  const [lines, setLines] = useState(() => welcomeLines(L))
  const [input, setInput] = useState('')
  const fsRef = useRef(null)
  if (!fsRef.current) fsRef.current = initialFS(L)
  const [cwdArr, setCwdArr] = useState(HOME)
  const [nano, setNano] = useState(null)
  const [sudoPending, setSudoPending] = useState(false)
  const cwd = displayPath(cwdArr)
  const [history, setHistory] = useState([])
  const [mode, setMode] = useState('demo')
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

    if (sudoPending) {
      push(mkLine('cmd', '[sudo] password for rahad: ********'))
      setSudoPending(false)
      push(mkLine('out', L('✔ পাসওয়ার্ড মিলেছে (ডেমো) — তুমি এখন root ক্ষমতায় আছো 😎',
        '✔ Password accepted (demo) — you now have root power 😎')))
      return
    }

    push(mkLine('cmd', prompt + raw))
    if (!trimmed) return
    setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed]))
    histIdxRef.current = -1

    const fs = fsRef.current
    const out = (text) => { if (text) push(mkLine('out', text)) }
    const err = (text) => push(mkLine('err', text))
    const demoNote = L('(ডেমো — আসল কিছু হয়নি)', '(demo — nothing real happened)')
    const labOnly = L('শুধু নিজের ল্যাব / অনুমতি থাকা সিস্টেমেই চালাও।',
      'Only run this on your own lab / systems you have permission for.')

    // split on && and ; (simple chaining)
    const segments = trimmed.split(/\s*(?:&&|;)\s*/).filter(Boolean)
    if (segments.length > 1) {
      segments.forEach((s) => exec(s))
      return
    }
    exec(trimmed)

    function exec(line) {
      // echo redirect
      const redir = line.match(/^echo\s+(.*?)\s*(>>?)\s*(\S+)\s*$/)
      const parts = line.split(/\s+/)
      let cmd = parts[0].toLowerCase()
      let args = parts.slice(1)
      const argStr = line.slice(parts[0].length).trim()
      const plain = args.filter((a) => !a.startsWith('-'))
      const flags = args.filter((a) => a.startsWith('-')).join(' ')

      if (redir) {
        const text = redir[1].replace(/^["']|["']$/g, '')
        const target = resolvePath(cwdArr, redir[3])
        const parent = nodeAt(fs, target.slice(0, -1))
        const name = target[target.length - 1]
        if (!parent || parent.type !== 'dir') { err(`bash: ${redir[3]}: ${L('ফোল্ডার পাওয়া যায়নি', 'No such directory')}`); return }
        const existing = parent.children[name]
        if (existing && existing.type === 'dir') { err(`bash: ${redir[3]}: ${L('এটা ফোল্ডার', 'Is a directory')}`); return }
        parent.children[name] = file(redir[2] === '>>' && existing ? existing.content + '\n' + text : text)
        return
      }

      // sudo prefix
      if (cmd === 'sudo') {
        if (!args.length) { setSudoPending(true); out(L('[sudo] rahad-এর পাসওয়ার্ড দাও (যেকোনো কিছু টাইপ করে Enter):',
          '[sudo] password for rahad (type anything and press Enter):')); return }
        if (args[0] === '-i' || args[0] === 'su') { out(L('root@darkworld:~# (ডেমো root শেল — সাবধানে!)', 'root@darkworld:~# (demo root shell — careful!)')); return }
        cmd = args[0].toLowerCase(); args = args.slice(1)
        // fall through with unwrapped command
      }

      const resolve = (p) => resolvePath(cwdArr, p)
      const nodeOf = (p) => nodeAt(fs, resolve(p))

      switch (cmd) {
        case 'help': out(helpText(L)); break
        case 'man': {
          const topic = (args[0] || '').toLowerCase()
          if (!topic) err(L('কোন কমান্ডের ম্যানুয়াল? যেমন: man ls', 'Manual for which command? e.g. man ls'))
          else if (MAN[topic]) out(`${topic.toUpperCase()}(1)\n\n${MAN[topic]}\n\n${L('(সংক্ষিপ্ত ডেমো ম্যানুয়াল)', '(short demo manual)')}`)
          else err(L(`man: ${topic}-এর ম্যানুয়াল এই ডেমোতে নেই — 'help' দেখো`, `man: no manual for ${topic} in this demo — try 'help'`))
          break
        }
        case 'whoami': out('rahad'); break
        case 'hostname': out('darkworld'); break
        case 'id': out('uid=1000(rahad) gid=1000(rahad) groups=1000(rahad),27(sudo),100(users)'); break
        case 'uname':
          out(args.includes('-a') || flags.includes('a')
            ? 'Linux darkworld 6.x-demo-amd64 #1 SMP PREEMPT_DYNAMIC Debian x86_64 GNU/Linux'
            : 'Linux'); break
        case 'date': out(new Date().toString()); break
        case 'cal': out(new Date().toLocaleString(lang === 'en' ? 'en-US' : 'bn-BD', { month: 'long', year: 'numeric' })); break
        case 'uptime': out(` ${new Date().toTimeString().slice(0, 8)} up 3 days,  7:42,  1 user,  load average: 0.42, 0.35, 0.28`); break
        case 'env': out(['USER=rahad', 'HOME=/home/rahad', 'SHELL=/usr/bin/zsh', 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin', 'LANG=en_US.UTF-8'].join('\n')); break
        case 'export': out(args.length ? '' : 'declare -x HOME="/home/rahad"\ndeclare -x USER="rahad"'); break
        case 'alias': out("ll='ls -la'\nla='ls -A'\ncls='clear'"); break
        case 'which': case 'whereis': {
          const t = args[0]
          if (!t) { err(`${cmd}: ${L('কমান্ডের নাম দাও', 'give a command name')}`); break }
          out(KNOWN_COMMANDS.includes(t) ? `/usr/bin/${t}` : `${t} ${L('পাওয়া যায়নি', 'not found')}`)
          break
        }
        case 'sleep': break
        case 'about':
          out([
            L('আমি রাহাদ — DARK WORLD | CYBER SECURITY-এর ক্রিয়েটর।', "I'm Rahad — creator of DARK WORLD | CYBER SECURITY."),
            L('বাংলায় সাইবার সিকিউরিটি, Kali Linux আর নেটওয়ার্কিং শেখাই — একদম বেসিক থেকে।',
              'I teach cybersecurity, Kali Linux and networking in Bangla — from the very basics.'),
            L('মূলমন্ত্র: LEARN | EXPLORE | SECURE', 'Motto: LEARN | EXPLORE | SECURE'),
          ].join('\n')); break
        case 'banner': out(BANNER.trim()); break
        case 'neofetch': out(neofetchText(L)); break
        case 'fortune': out(FORTUNES[Math.floor(Math.random() * FORTUNES.length)]); break
        case 'cowsay': {
          const msg = argStr || 'LEARN | EXPLORE | SECURE'
          out([` ${'_'.repeat(msg.length + 2)}`, `< ${msg} >`, ` ${'-'.repeat(msg.length + 2)}`,
            '        \\   ^__^', '         \\  (oo)\\_______', '            (__)\\       )\\/\\', '                ||----w |', '                ||     ||'].join('\n'))
          break
        }
        case 'pwd': out('/' + cwdArr.join('/')); break
        case 'ls': {
          const target = plain[0] ? resolve(plain[0]) : cwdArr
          const node = nodeAt(fs, target)
          if (!node) { err(`ls: cannot access '${plain[0]}': ${L('এমন ফাইল/ফোল্ডার নেই', 'No such file or directory')}`); break }
          if (node.type === 'file') { out(plain[0]); break }
          const showAll = flags.includes('a')
          const long = flags.includes('l')
          let names = Object.keys(node.children).sort()
          if (!showAll) names = names.filter((n) => !n.startsWith('.'))
          if (!long) {
            out(names.map((n) => node.children[n].type === 'dir' ? n + '/' : n).join('  ') || '')
          } else {
            const rows = names.map((n) => {
              const c = node.children[n]
              const size = c.type === 'dir' ? 4096 : c.content.length
              return `${c.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'}  1 rahad rahad ${String(size).padStart(6)} Dec 24 10:00 ${n}${c.type === 'dir' ? '/' : ''}`
            })
            out([`total ${names.length * 4}`, ...(showAll ? ['drwxr-xr-x  1 rahad rahad   4096 Dec 24 10:00 ./', 'drwxr-xr-x  1 rahad rahad   4096 Dec 24 10:00 ../'] : []), ...rows].join('\n'))
          }
          break
        }
        case 'tree': {
          const start = plain[0] ? resolve(plain[0]) : cwdArr
          const node = nodeAt(fs, start)
          if (!node || node.type !== 'dir') { err(`tree: ${plain[0] || ''} ${L('ফোল্ডার নয়', 'not a directory')}`); break }
          const linesOut = [displayPath(start)]
          const walk = (n, prefix) => {
            const names = Object.keys(n.children).sort()
            names.forEach((name, i) => {
              const last = i === names.length - 1
              linesOut.push(prefix + (last ? '└── ' : '├── ') + name + (n.children[name].type === 'dir' ? '/' : ''))
              if (n.children[name].type === 'dir') walk(n.children[name], prefix + (last ? '    ' : '│   '))
            })
          }
          walk(node, '')
          out(linesOut.join('\n')); break
        }
        case 'cd': {
          const dest = args[0] || '~'
          const target = resolve(dest)
          const node = nodeAt(fs, target)
          if (!node) err(`bash: cd: ${dest}: ${L('এমন ফোল্ডার নেই — ls দিয়ে দেখো', 'No such directory — try ls')}`)
          else if (node.type !== 'dir') err(`bash: cd: ${dest}: ${L('এটা ফোল্ডার নয়', 'Not a directory')}`)
          else setCwdArr(target)
          break
        }
        case 'mkdir': {
          if (!plain.length) { err(L('mkdir: ফোল্ডারের নাম দাও, যেমন: mkdir mylab', 'mkdir: give a folder name, e.g. mkdir mylab')); break }
          plain.forEach((p) => {
            const target = resolve(p)
            const parent = nodeAt(fs, target.slice(0, -1))
            const name = target[target.length - 1]
            if (!parent) err(`mkdir: cannot create directory '${p}': ${L('প্যারেন্ট ফোল্ডার নেই (-p ট্রাই করো)', 'No such parent (try -p)')}`)
            else if (parent.children[name]) err(`mkdir: cannot create directory '${p}': ${L('আগেই আছে', 'File exists')}`)
            else parent.children[name] = dir({})
          })
          break
        }
        case 'touch': {
          if (!plain.length) { err(L('touch: ফাইলের নাম দাও, যেমন: touch note.txt', 'touch: give a file name, e.g. touch note.txt')); break }
          plain.forEach((p) => {
            const target = resolve(p)
            const parent = nodeAt(fs, target.slice(0, -1))
            const name = target[target.length - 1]
            if (!parent) err(`touch: cannot touch '${p}': ${L('ফোল্ডার নেই', 'No such directory')}`)
            else if (!parent.children[name]) parent.children[name] = file('')
          })
          break
        }
        case 'cp': case 'mv': {
          const [src, dst] = plain
          if (!src || !dst) { err(`${cmd}: ${L('উৎস ও গন্তব্য দুটোই দাও', 'give source and destination')}`); break }
          const srcNode = nodeOf(src)
          if (!srcNode) { err(`${cmd}: cannot stat '${src}': ${L('এমন ফাইল নেই', 'No such file')}`); break }
          if (srcNode.type === 'dir' && cmd === 'cp' && !flags.includes('r')) {
            err(`cp: -r not specified; omitting directory '${src}'`); break
          }
          let dstArr = resolve(dst)
          const dstNode = nodeAt(fs, dstArr)
          if (dstNode && dstNode.type === 'dir') dstArr = [...dstArr, src.split('/').pop()]
          const parent = nodeAt(fs, dstArr.slice(0, -1))
          if (!parent) { err(`${cmd}: ${L('গন্তব্য ফোল্ডার নেই', 'destination folder does not exist')}`); break }
          parent.children[dstArr[dstArr.length - 1]] = JSON.parse(JSON.stringify(srcNode))
          if (cmd === 'mv') {
            const srcArr = resolve(src)
            const sp = nodeAt(fs, srcArr.slice(0, -1))
            if (sp) delete sp.children[srcArr[srcArr.length - 1]]
          }
          break
        }
        case 'rm': case 'rmdir': {
          if (!plain.length) { err(`${cmd}: ${L('কী মুছবে বলো', 'tell me what to remove')}`); break }
          plain.forEach((p) => {
            if (p === '/' || p === '~' || p === '/home/rahad') {
              err(L('⛔ না! পুরো সিস্টেম মোছা যাবে না — ডেমোতেও না 😄', '⛔ Nope! Not deleting the whole system — not even in a demo 😄'))
              return
            }
            const target = resolve(p)
            const parent = nodeAt(fs, target.slice(0, -1))
            const name = target[target.length - 1]
            const node = parent && parent.children[name]
            if (!node) err(`${cmd}: cannot remove '${p}': ${L('এমন ফাইল নেই', 'No such file')}`)
            else if (node.type === 'dir' && cmd === 'rm' && !flags.includes('r')) err(`rm: cannot remove '${p}': ${L('এটা ফোল্ডার — rm -r ব্যবহার করো', 'Is a directory — use rm -r')}`)
            else if (node.type === 'dir' && cmd === 'rmdir' && Object.keys(node.children).length) err(`rmdir: failed to remove '${p}': ${L('ফোল্ডার খালি নয়', 'Directory not empty')}`)
            else delete parent.children[name]
          })
          break
        }
        case 'cat': case 'head': case 'tail': case 'wc': {
          if (!plain.length) { err(`${cmd}: ${L('ফাইলের নাম দাও, যেমন: cat readme.txt', 'give a file name, e.g. cat readme.txt')}`); break }
          plain.forEach((p) => {
            const node = nodeOf(p)
            if (!node) err(`${cmd}: ${p}: ${L('এমন ফাইল নেই — ls দিয়ে দেখো', 'No such file — try ls')}`)
            else if (node.type === 'dir') err(`${cmd}: ${p}: ${L('এটা ফোল্ডার', 'Is a directory')}`)
            else if (cmd === 'cat') out(node.content || L('(খালি ফাইল)', '(empty file)'))
            else if (cmd === 'head') out(node.content.split('\n').slice(0, 10).join('\n'))
            else if (cmd === 'tail') out(node.content.split('\n').slice(-10).join('\n'))
            else out(` ${node.content.split('\n').length} ${node.content.split(/\s+/).filter(Boolean).length} ${node.content.length} ${p}`)
          })
          break
        }
        case 'echo': out(argStr.replace(/^["']|["']$/g, '')); break
        case 'nano': case 'vim': {
          const p = plain[0] || 'untitled.txt'
          const target = resolve(p)
          const node = nodeAt(fs, target)
          if (node && node.type === 'dir') { err(`${cmd}: ${p}: ${L('এটা ফোল্ডার', 'Is a directory')}`); break }
          setNano({ pathArr: target, name: p, content: node ? node.content : '' })
          break
        }
        case 'grep': {
          const [pattern, p] = plain
          if (!pattern || !p) { err(L('grep: প্যাটার্ন ও ফাইল দাও, যেমন: grep Kali notes/kali-basics.txt', 'grep: give pattern and file, e.g. grep Kali notes/kali-basics.txt')); break }
          const node = nodeOf(p)
          if (!node || node.type !== 'file') { err(`grep: ${p}: ${L('এমন ফাইল নেই', 'No such file')}`); break }
          const hits = node.content.split('\n').filter((l) => l.toLowerCase().includes(pattern.toLowerCase()))
          out(hits.join('\n') || L('(কোনো মিল পাওয়া যায়নি)', '(no matches)'))
          break
        }
        case 'find': {
          const nameIdx = args.indexOf('-name')
          const pattern = nameIdx >= 0 ? (args[nameIdx + 1] || '').replace(/["'*]/g, '') : ''
          const hits = []
          const walk = (node, arr) => {
            Object.entries(node.children).forEach(([name, child]) => {
              const childArr = [...arr, name]
              if (!pattern || name.toLowerCase().includes(pattern.toLowerCase())) hits.push('/' + childArr.join('/'))
              if (child.type === 'dir') walk(child, childArr)
            })
          }
          walk(nodeAt(fs, cwdArr) || fs, cwdArr)
          out(hits.join('\n') || L('(কিছু পাওয়া যায়নি)', '(nothing found)'))
          break
        }
        case 'chmod': {
          if (plain.length < 2) { err(L('chmod: মোড ও ফাইল দাও, যেমন: chmod +x script.sh', 'chmod: give mode and file, e.g. chmod +x script.sh')); break }
          const node = nodeOf(plain[1])
          if (!node) err(`chmod: cannot access '${plain[1]}': ${L('এমন ফাইল নেই', 'No such file')}`)
          else out(L(`✔ ${plain[1]}-এর পারমিশন ${plain[0]} করা হলো (ডেমো)`, `✔ Permissions of ${plain[1]} set to ${plain[0]} (demo)`))
          break
        }
        case 'chown':
          out(plain.length >= 2 ? L(`✔ মালিকানা বদলানো হলো: ${plain[1]} → ${plain[0]} (ডেমো)`, `✔ Ownership changed: ${plain[1]} → ${plain[0]} (demo)`)
            : L('chown: ইউজার ও ফাইল দাও, যেমন: chown rahad file.txt', 'chown: give user and file, e.g. chown rahad file.txt'))
          break
        case 'tar': case 'zip': case 'unzip': {
          const target = plain.find((p) => !p.endsWith('.tar.gz') && !p.endsWith('.zip')) || plain[0]
          if (cmd === 'unzip') {
            const node = target && nodeOf(target)
            if (!node) { err(`unzip: cannot find ${target || ''}`); break }
            out(`Archive:  ${target}\n  inflating: extracted/readme.txt\n${demoNote}`); break
          }
          const archive = plain.find((p) => p.endsWith('.tar.gz') || p.endsWith('.zip')) || (target ? `${target}.tar.gz` : 'archive.tar.gz')
          if (!target || !nodeOf(target)) { err(`${cmd}: ${target || ''}: ${L('এমন ফাইল/ফোল্ডার নেই', 'No such file or folder')}`); break }
          const parent = nodeAt(fs, cwdArr)
          parent.children[archive.split('/').pop()] = file(`(demo archive of ${target})`)
          out(`${target}/\n${L(`✔ ${archive} তৈরি হলো`, `✔ Created ${archive}`)} ${demoNote}`)
          break
        }
        case 'clear': setLines([]); break
        case 'history':
          out(history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`).join('\n') || L('(হিস্ট্রি খালি)', '(history is empty)'))
          break
        case 'free':
          out(['               total        used        free      shared  buff/cache   available',
            'Mem:           7.8Gi       2.0Gi       3.1Gi       0.2Gi       2.7Gi       5.4Gi',
            'Swap:          2.0Gi          0B       2.0Gi'].join('\n')); break
        case 'df':
          out(['Filesystem      Size  Used Avail Use% Mounted on',
            '/dev/sda1        50G   18G   30G  38% /',
            'tmpfs           3.9G     0  3.9G   0% /dev/shm'].join('\n')); break
        case 'du': out(`4.0K\t${plain[0] || '.'}`); break
        case 'ps':
          out(['USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND',
            'root           1  0.1  0.4 168000 12000 ?        Ss   08:00   0:12 /sbin/init',
            'rahad       1337  2.4  3.1 980000 95000 ?        Sl   09:15   4:20 /usr/bin/firefox',
            'rahad       2048  0.3  0.8 210000 24000 pts/0    Ss   10:00   0:03 zsh'].join('\n')); break
        case 'top':
          out([`top - ${new Date().toTimeString().slice(0, 8)} up 3 days, load average: 0.42, 0.35, 0.28`,
            'Tasks: 214 total,   1 running, 213 sleeping',
            '%Cpu(s):  8.2 us,  2.1 sy,  0.0 ni, 89.4 id',
            'MiB Mem :   7980.0 total,   3170.0 free,   2050.0 used',
            '',
            '  PID USER      %CPU  %MEM     TIME+ COMMAND',
            ' 1337 rahad      2.4   3.1   4:20.10 firefox',
            ' 2048 rahad      0.3   0.8   0:03.44 zsh',
            L('(ডেমো স্ন্যাপশট — আসল top লাইভ আপডেট হয়, q চাপলে বের হয়)', '(demo snapshot — real top updates live, press q to quit)')].join('\n')); break
        case 'kill':
          out(plain[0] ? L(`✔ প্রসেস ${plain[0]}-কে সিগন্যাল পাঠানো হলো (ডেমো)`, `✔ Signal sent to process ${plain[0]} (demo)`)
            : L('kill: PID দাও, যেমন: kill 1337', 'kill: give a PID, e.g. kill 1337')); break
        case 'systemctl': case 'service': {
          const svc = plain.find((p) => !['status', 'start', 'stop', 'restart'].includes(p)) || 'ssh'
          const action = plain.find((p) => ['status', 'start', 'stop', 'restart'].includes(p)) || 'status'
          out(action === 'status'
            ? [`● ${svc}.service - ${svc} service (demo)`, '   Loaded: loaded (/lib/systemd/system/' + svc + '.service; enabled)',
              '   Active: active (running) since today; 3 days ago', ' Main PID: 2048 (demo)'].join('\n')
            : L(`✔ ${svc} ${action} করা হলো (ডেমো)`, `✔ ${svc} ${action} done (demo)`))
          break
        }
        case 'ifconfig': out(ifconfigText()); break
        case 'ip':
          if (!args[0] || ['a', 'addr', 'address'].includes(args[0])) out(ipText())
          else if (args[0] === 'route' || args[0] === 'r') out('default via 192.168.1.1 dev eth0 proto dhcp metric 100\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.10')
          else err(L(`ip: '${args[0]}' এই ডেমোতে নেই — 'ip a' বা 'ip route' ট্রাই করো`, `ip: '${args[0]}' not in this demo — try 'ip a' or 'ip route'`))
          break
        case 'ping': {
          const host = plain[0] || '192.168.1.1'
          if (['192.168.1.1', '192.168.1.10', 'localhost', '127.0.0.1'].includes(host)) out(pingText(host === 'localhost' ? '127.0.0.1' : host, L))
          else err(L('ডেমো মোড: শুধু কাল্পনিক ল্যাব হোস্টে ping দেখানো হয়। ট্রাই করো: ping 192.168.1.1',
            'Demo mode: ping is only shown for the fictional lab host. Try: ping 192.168.1.1'))
          break
        }
        case 'curl': {
          const url = plain[0]
          if (!url) { err(L('curl: URL দাও, যেমন: curl http://localhost', 'curl: give a URL, e.g. curl http://localhost')); break }
          if (/localhost|127\.0\.0\.1|192\.168\.1\.10|darkworld\.cv/.test(url)) {
            out(flags.includes('I')
              ? ['HTTP/1.1 200 OK', 'Server: Apache/2.4.57 (Debian)', 'Content-Type: text/html; charset=UTF-8', demoNote].join('\n')
              : ['<!doctype html>', '<title>DARK WORLD | CYBER SECURITY</title>', '<h1>LEARN | EXPLORE | SECURE</h1>', demoNote].join('\n'))
          } else err(L('ডেমো মোড: শুধু localhost / darkworld.cv-তে curl দেখানো হয়।', 'Demo mode: curl is only shown for localhost / darkworld.cv.'))
          break
        }
        case 'wget': {
          const url = plain[0]
          if (!url) { err(L('wget: URL দাও', 'wget: give a URL')); break }
          const fname = url.split('/').pop() || 'index.html'
          const parent = nodeAt(fs, cwdArr)
          parent.children[fname] = file(`(demo download from ${url})`)
          out([`--${new Date().toISOString().slice(0, 19)}--  ${url}`, 'Resolving... connected. HTTP request sent, awaiting response... 200 OK',
            `Length: 1024 (1.0K) [application/octet-stream]`, `Saving to: '${fname}'`,
            `${fname}  100%[===================>]   1.00K  --.-KB/s    in 0s`,
            L(`✔ '${fname}' ডাউনলোড হলো — ls দিয়ে দেখো`, `✔ Downloaded '${fname}' — check with ls`), demoNote].join('\n'))
          break
        }
        case 'netstat': case 'ss':
          out(['Proto Recv-Q Send-Q Local Address           Foreign Address         State',
            'tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN',
            'tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN',
            'tcp        0      0 192.168.1.10:51234      192.168.1.1:443         ESTABLISHED'].join('\n')); break
        case 'dig': case 'nslookup': {
          const host = plain[0] || 'darkworld.cv'
          out(cmd === 'dig'
            ? [`; <<>> DiG 9.18 <<>> ${host}`, ';; ANSWER SECTION:', `${host}.  300  IN  A  76.76.21.21`, demoNote].join('\n')
            : ['Server:  192.168.1.1', 'Address: 192.168.1.1#53', '', 'Non-authoritative answer:',
              `Name: ${host}`, 'Address: 76.76.21.21', demoNote].join('\n'))
          break
        }
        case 'traceroute': {
          const host = plain[0] || '192.168.1.1'
          out([`traceroute to ${host} (${host}), 30 hops max`,
            ' 1  192.168.1.1  0.412 ms  0.388 ms  0.401 ms', demoNote].join('\n')); break
        }
        case 'whois': {
          const domain = plain[0] || 'darkworld.cv'
          out([`Domain Name: ${domain.toUpperCase()}`, 'Registrar: Demo Registrar', 'Registrant: Rahad Hasan (DARK WORLD)',
            'Status: active', demoNote].join('\n')); break
        }
        case 'ssh': {
          const target = plain[0] || 'rahad@192.168.1.10'
          out([`The authenticity of host '${target.split('@').pop()}' can't be established. (demo)`,
            L(`✔ ${target}-এ লগইন হলো (ডেমো সেশন) — আসল কানেকশন হয়নি।`, `✔ Logged in to ${target} (demo session) — no real connection was made.`),
            labOnly].join('\n')); break
        }
        case 'scp': out(L('✔ ফাইল কপি হলো (ডেমো) — আসল ট্রান্সফার হয়নি।', '✔ File copied (demo) — no real transfer happened.')); break
        case 'git': {
          const sub = args[0]
          if (sub === 'clone') {
            const url = args[1]
            if (!url) { err(L('git clone: URL দাও, যেমন: git clone https://github.com/rahadhasan666/dark-world-cyber-security.git',
              'git clone: give a URL, e.g. git clone https://github.com/rahadhasan666/dark-world-cyber-security.git')); break }
            const repo = (url.replace(/\.git$/, '').split('/').pop() || 'repo').replace(/[^a-zA-Z0-9._-]/g, '-')
            const parent = nodeAt(fs, cwdArr)
            if (parent.children[repo]) { err(`fatal: destination path '${repo}' already exists and is not an empty directory.`); break }
            parent.children[repo] = dir({
              'README.md': file(`# ${repo}\n${L('(ডেমো ক্লোন — আসল ডাউনলোড হয়নি)', '(demo clone — nothing was really downloaded)')}`),
              '.git': dir({}),
            })
            out([`Cloning into '${repo}'...`, 'remote: Enumerating objects: 128, done.',
              'remote: Counting objects: 100% (128/128), done.',
              'Receiving objects: 100% (128/128), 1.24 MiB | 5.20 MiB/s, done.',
              'Resolving deltas: 100% (64/64), done.',
              L(`✔ ক্লোন শেষ — 'ls' আর 'cd ${repo}' দিয়ে দেখো`, `✔ Clone done — try 'ls' and 'cd ${repo}'`), demoNote].join('\n'))
          } else if (sub === 'status') {
            out(['On branch main', "Your branch is up to date with 'origin/main'.", '',
              'nothing to commit, working tree clean', demoNote].join('\n'))
          } else if (sub === 'pull') out(['Already up to date.', demoNote].join('\n'))
          else if (sub === '--version' || sub === 'version') out('git version 2.43.0')
          else out(['usage: git <command> [<args>]', '  clone <url>   status   pull   --version'].join('\n'))
          break
        }
        case 'apt': case 'apt-get': {
          const sub = args.find((a) => !a.startsWith('-'))
          if (sub === 'update') {
            out(['Hit:1 http://http.kali.org/kali kali-rolling InRelease',
              'Get:2 http://http.kali.org/kali kali-rolling/main amd64 Packages [21.4 MB]',
              'Fetched 21.4 MB in 3s (7,120 kB/s)',
              L('✔ প্যাকেজ তালিকা আপডেট হলো। 12 packages can be upgraded.', '✔ Package lists updated. 12 packages can be upgraded.'),
              demoNote].join('\n'))
          } else if (sub === 'install') {
            const pkg = plain[1] || 'htop'
            out([`Reading package lists... Done`, `The following NEW packages will be installed: ${pkg}`,
              `Get:1 http://http.kali.org/kali kali-rolling/main amd64 ${pkg} [512 kB]`,
              `Setting up ${pkg} ...`, L(`✔ ${pkg} ইনস্টল হলো`, `✔ ${pkg} installed`), demoNote].join('\n'))
          } else if (sub === 'upgrade') {
            out(['Reading package lists... Done', 'Calculating upgrade... Done', '12 upgraded, 0 newly installed, 0 to remove.',
              L('✔ সব আপগ্রেড শেষ', '✔ All upgrades done'), demoNote].join('\n'))
          } else if (sub === 'search') out(`${plain[1] || 'nmap'} - ${L('প্যাকেজ পাওয়া গেছে (ডেমো)', 'package found (demo)')}`)
          else out(['apt 2.7.14 (amd64)', 'Usage: apt update | apt install <pkg> | apt upgrade | apt search <name>'].join('\n'))
          break
        }
        case 'dpkg': out('dpkg-query: ' + (plain[0] || 'nmap') + ' 7.94 (demo)'); break
        case 'python3': case 'python':
          out(args.includes('--version') || args.includes('-V') ? 'Python 3.12.4'
            : ['Python 3.12.4 (demo REPL)', '>>> print("LEARN | EXPLORE | SECURE")', 'LEARN | EXPLORE | SECURE'].join('\n')); break
        case 'pip': case 'pip3':
          out(args[0] === 'install'
            ? [`Collecting ${args[1] || 'requests'}`, `Successfully installed ${args[1] || 'requests'}-2.32.0`, demoNote].join('\n')
            : 'pip 24.0 from /usr/lib/python3/dist-packages/pip (python 3.12)'); break
        case 'node': out(args.includes('-v') || args.includes('--version') ? 'v20.14.0' : 'Welcome to Node.js v20.14.0 (demo)'); break
        case 'npm': out(args.includes('-v') || args.includes('--version') ? '10.7.0' : 'npm <command> — try npm -v'); break
        case 'gcc': out('gcc (Debian 13.2.0) 13.2.0'); break
        case 'nmap': {
          if (args.includes('--help') || args.includes('-h') || args.length === 0) { out(NMAP_HELP); break }
          const target = plain[plain.length - 1]
          if (['192.168.1.10', 'localhost', '127.0.0.1'].includes(target)) out(nmapScanText(args, L))
          else err([
            L('ডেমো মোড: শুধু কাল্পনিক ল্যাব হোস্ট 192.168.1.10-এর স্ক্যান আউটপুট দেখানো হয়।',
              'Demo mode: scan output is only shown for the fictional lab host 192.168.1.10.'),
            L('ট্রাই করো: nmap -sV 192.168.1.10', 'Try: nmap -sV 192.168.1.10'), labOnly,
          ].join('\n'))
          break
        }
        case 'sqlmap':
          if (args.includes('--help') || args.includes('-h') || args.length === 0) out(SQLMAP_HELP)
          else out([
            L('(ডেমো) sqlmap আসল কোনো রিকোয়েস্ট পাঠায়নি।', '(demo) sqlmap sent no real request.'),
            L('নিজের ল্যাব সার্ভারে (localhost-এর DVWA) প্র্যাকটিস করো — নিচের বিল্ডার দিয়ে কমান্ড বানাও।',
              'Practise on your own lab server (DVWA on localhost) — build the command with the builder below.'),
            labOnly,
          ].join('\n'))
          break
        case 'learn':
          out([
            L('শেখা শুরু করার সেরা জায়গাগুলো:', 'Best places to start learning:'),
            `  /learn    — ${L('Kali Linux ও কমান্ড গাইড', 'Kali Linux and command guides')}`,
            `  /roadmap  — ${L('ধাপে ধাপে সাইবার সিকিউরিটি রোডম্যাপ', 'step-by-step cybersecurity roadmap')}`,
            `  /glossary — ${L('শব্দের মানে', 'term meanings')}`,
            `  /tools    — ${L('ফ্রি টুলস কালেকশন', 'free tools collection')}`,
            `  /blog     — ${L('বাংলায় আর্টিকেল', 'articles in Bangla')}`,
          ].join('\n')); break
        case 'exit': case 'logout':
          out(['logout', L('বিদায়! 👋 তবে চাইলে আবার টাইপ করতে পারো — টার্মিনাল খোলাই আছে।',
            'Bye! 👋 But you can keep typing — the terminal stays open.')].join('\n')); break
        case 'reboot': case 'shutdown':
          out(L('😄 ডেমো টার্মিনাল রিবুট হয় না — বরং আরেকটা কমান্ড ট্রাই করো!',
            '😄 The demo terminal does not reboot — try another command instead!')); break
        default: {
          if (TOOL_USAGE[cmd]) {
            out([...TOOL_USAGE[cmd], labOnly, demoNote].join('\n'))
            break
          }
          const near = KNOWN_COMMANDS.find((c) => c.startsWith(cmd.slice(0, 3)) && cmd.length >= 3)
          err([
            `bash: ${cmd}: ${L('কমান্ড পাওয়া যায়নি', 'command not found')}`,
            near ? L(`তুমি কি '${near}' লিখতে চেয়েছিলে?`, `Did you mean '${near}'?`)
              : L("'help' টাইপ করে দেখো কী কী কমান্ড আছে।", "Type 'help' to see the available commands."),
          ].join('\n'))
        }
      }
    }
  }


  function saveNano() {
    if (!nano) return
    const parent = nodeAt(fsRef.current, nano.pathArr.slice(0, -1))
    if (parent) parent.children[nano.pathArr[nano.pathArr.length - 1]] = file(nano.content)
    push(mkLine('sys', L(`✔ ${nano.name} সেভ হলো — 'cat ${nano.name}' দিয়ে পড়ো`, `✔ Saved ${nano.name} — read it with 'cat ${nano.name}'`)))
    setNano(null)
    if (inputRef.current) inputRef.current.focus()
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
      const words = input.split(/\s+/)
      if (words.length <= 1) {
        const word = words[0] || ''
        if (!word) return
        const matches = KNOWN_COMMANDS.filter((c) => c.startsWith(word.toLowerCase()))
        if (matches.length === 1) setInput(matches[0] + ' ')
        else if (matches.length > 1) {
          let prefix = matches[0]
          for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1)
          if (prefix.length > word.length) setInput(prefix)
          else push(mkLine('sys', matches.join('  ')))
        }
      } else {
        const last = words[words.length - 1]
        const node = nodeAt(fsRef.current, cwdArr)
        if (!node || node.type !== 'dir') return
        const names = Object.keys(node.children)
        const matches = names.filter((n) => n.startsWith(last))
        if (matches.length === 1) {
          const suffix = node.children[matches[0]].type === 'dir' ? '/' : ' '
          setInput([...words.slice(0, -1), matches[0] + suffix].join(' '))
        } else if (matches.length > 1) push(mkLine('sys', matches.join('  ')))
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

  const quickCmds = ['help', 'ls -la', 'mkdir mylab', 'git clone https://github.com/rahadhasan666/dark-world-cyber-security.git', 'sudo apt update', 'nmap -sV 192.168.1.10', 'neofetch', 'clear']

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

      <div className="term-mode-toggle" role="tablist" aria-label={L('টার্মিনাল মোড', 'Terminal mode')}>
        <button type="button" role="tab" aria-selected={mode === 'sim'} className={mode === 'sim' ? 'term-mode active' : 'term-mode'} onClick={() => setMode('sim')}>
          🧪 {L('সিমুলেটর (ডেমো)', 'Simulator (demo)')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'demo'} className={mode === 'demo' ? 'term-mode active' : 'term-mode'} onClick={() => setMode('demo')}>
          🟢 {L('Live Demo (সবার জন্য)', 'Live Demo (for everyone)')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'live'} className={mode === 'live' ? 'term-mode active' : 'term-mode'} onClick={() => setMode('live')}>
          🟢 {L('Live Machine (নিজের InstaBox)', 'Live Machine (your InstaBox)')}
        </button>
      </div>
      {mode === 'demo' && <LiveDemo />}
      {mode === 'live' && <LiveMachine />}
      {mode === 'sim' && (<>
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
              type={sudoPending ? 'password' : 'text'}
              aria-label={L('টার্মিনাল কমান্ড লিখো', 'Type a terminal command')}
              placeholder={L("কমান্ড লিখো… যেমন help", 'type a command… e.g. help')}
            />
          </div>
        </div>
        {nano && (
          <div className="nano-overlay" role="dialog" aria-label="nano editor">
            <div className="nano-head">GNU nano 7.2 — {nano.name} {L('(ডেমো এডিটর)', '(demo editor)')}</div>
            <textarea
              className="nano-body"
              value={nano.content}
              autoFocus
              onChange={(e) => setNano({ ...nano, content: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'o' && e.ctrlKey) { e.preventDefault(); saveNano() }
                if (e.key === 'x' && e.ctrlKey) { e.preventDefault(); setNano(null) }
              }}
            />
            <div className="nano-foot">
              <button type="button" onClick={saveNano}>^O {L('সেভ করো', 'Save')}</button>
              <button type="button" onClick={() => setNano(null)}>^X {L('বের হও', 'Exit')}</button>
              <span>{L('সেভ করলে cat দিয়ে পড়তে পারবে', 'After saving, read it back with cat')}</span>
            </div>
          </div>
        )}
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

      </>)}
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
