// Per-tool SEO pages: /learn/<slug> (bn) and /en/learn/<slug>.
// Keyed by tool name as it appears in learning.js TOOLS.
export const TOOL_PAGES = {
  Nmap: {
    slug: 'nmap', related: ['wireshark', 'netcat', 'theharvester'], blog: 'kali-basic-commands',
    intro: {
      bn: 'Nmap (Network Mapper) হলো নেটওয়ার্ক স্ক্যানিংয়ের সবচেয়ে পরিচিত ওপেন-সোর্স টুল। সাইবার সিকিউরিটি শেখার প্রায় প্রতিটা রোডম্যাপেই প্রথম টুল হিসেবে Nmap থাকে, কারণ কোনো সিস্টেম সুরক্ষিত করার আগে জানতে হয় সেখানে কী কী চলছে — কোন ডিভাইস অনলাইন, কোন পোর্ট খোলা, কোন সার্ভিসের কোন ভার্সন চলছে।',
      en: 'Nmap (Network Mapper) is the best-known open-source network scanner. It is the first tool on almost every cybersecurity roadmap, because before you can secure a system you must know what is running on it — which devices are online, which ports are open, and which service versions are exposed.',
    },
    can: {
      bn: ['নিজের Wi-Fi নেটওয়ার্কে কোন কোন ডিভাইস যুক্ত আছে তা খুঁজে বের করা', 'খোলা পোর্ট আর সার্ভিসের ভার্সন শনাক্ত করা (যেমন SSH, HTTP)', 'অপারেটিং সিস্টেম অনুমান করা (OS detection)', 'অপ্রয়োজনীয় খোলা পোর্ট বন্ধ করে নেটওয়ার্ক সুরক্ষিত করা'],
      en: ['Discover which devices are connected to your own Wi-Fi network', 'Identify open ports and service versions (SSH, HTTP, etc.)', 'Guess the operating system (OS detection)', 'Find and close unnecessary open ports to harden your network'],
    },
  },
  Metasploit: {
    slug: 'metasploit', related: ['nmap', 'sqlmap', 'burp-suite'], blog: 'kali-basic-commands', videoId: 'B4gYTHxDqiM',
    intro: {
      bn: 'Metasploit Framework হলো পেনিট্রেশন টেস্টিংয়ের সবচেয়ে বড় ফ্রেমওয়ার্ক — হাজার হাজার এক্সপ্লয়েট মডিউল এক জায়গায় সাজানো। সিকিউরিটি পেশাদাররা এটি দিয়ে যাচাই করেন কোনো দুর্বলতা সত্যিই কাজে লাগানো যায় কি না। শেখার সঠিক উপায় হলো নিজের ল্যাবে একটি দুর্বল VM (যেমন Metasploitable) বসিয়ে সেটিতে প্র্যাকটিস করা।',
      en: 'The Metasploit Framework is the largest penetration-testing framework — thousands of exploit modules in one place. Security professionals use it to verify whether a vulnerability is really exploitable. The right way to learn is to set up a vulnerable VM (like Metasploitable) in your own lab and practice on that.',
    },
    can: {
      bn: ['পরিচিত দুর্বলতার এক্সপ্লয়েট মডিউল খুঁজে বের করা (search)', 'নিজের ল্যাব VM-এ দুর্বলতা যাচাই করা', 'পেলোড ও সেশন কীভাবে কাজ করে তা হাতে-কলমে বোঝা', 'প্যাচ না করা সিস্টেমের ঝুঁকি নিজের চোখে দেখা'],
      en: ['Search exploit modules for known vulnerabilities', 'Verify vulnerabilities on your own lab VM', 'Understand payloads and sessions hands-on', 'See with your own eyes why unpatched systems are risky'],
    },
  },
  SQLMap: {
    slug: 'sqlmap', related: ['burp-suite', 'zap', 'gobuster'], blog: 'sqlmap-lab-guide', videoId: 'nRj87CUIG3A',
    intro: {
      bn: 'SQLMap হলো SQL Injection দুর্বলতা অটোমেটিকভাবে খুঁজে বের ও যাচাই করার ওপেন-সোর্স টুল। ওয়েবসাইটের ফর্ম বা URL প্যারামিটারে দুর্বলতা থাকলে আক্রমণকারী ডাটাবেসের তথ্য বের করে নিতে পারে — SQLMap সেই ঝুঁকিটাই নিজের টেস্ট সাইটে (localhost) যাচাই করে দেখায়, যাতে ডেভেলপাররা prepared statement দিয়ে সেটি বন্ধ করতে পারেন।',
      en: 'SQLMap is an open-source tool that automatically detects and tests SQL Injection flaws. If a website form or URL parameter is vulnerable, an attacker can extract database contents — SQLMap demonstrates that risk on your own test site (localhost) so developers can fix it with prepared statements.',
    },
    can: {
      bn: ['নিজের টেস্ট সাইটে SQL Injection আছে কি না অটোমেটিক যাচাই', 'ডাটাবেস, টেবিল ও কলামের নাম বের করা (শুধু নিজের ল্যাবে)', 'লগইন ফর্ম ও সেশন কুকিসহ পেজ টেস্ট করা', 'দুর্বলতা বুঝে prepared statement দিয়ে প্রতিরোধ শেখা'],
      en: ['Automatically test your own test site for SQL Injection', 'List database, table and column names (your lab only)', 'Test login forms and pages behind a session cookie', 'Understand the flaw and learn to prevent it with prepared statements'],
    },
  },
  Scapy: {
    slug: 'scapy', related: ['wireshark', 'nmap', 'netcat'], blog: 'scapy-intro',
    intro: {
      bn: 'Scapy হলো Python দিয়ে তৈরি শক্তিশালী নেটওয়ার্ক টুল, যেটা দিয়ে নিজে হাতে প্যাকেট বানানো, পাঠানো, ধরা আর বিশ্লেষণ করা যায়। Wireshark শুধু প্যাকেট দেখে, কিন্তু Scapy প্যাকেট তৈরি করতেও পারে — তাই নেটওয়ার্কের গভীরে বুঝতে এটি অতুলনীয়, আবার ভুল ব্যবহারে বিপজ্জনকও। শুধু নিজের ল্যাব নেটওয়ার্কে প্র্যাকটিস করো।',
      en: 'Scapy is a powerful Python network tool for crafting, sending, sniffing and analysing packets by hand. Wireshark only watches packets, but Scapy can create them too — unmatched for understanding networks deeply, and dangerous if misused. Practice only on your own lab network.',
    },
    can: {
      bn: ['IP, TCP, UDP, ICMP প্যাকেট নিজে সাজিয়ে পাঠানো', 'নিজের নেটওয়ার্কের প্যাকেট ধরে (sniff) বিশ্লেষণ করা', 'ARP দিয়ে নিজের Wi-Fi-র ডিভাইস খোঁজা', '.pcap ফাইলে ক্যাপচার সেভ করে Wireshark-এ খোলা'],
      en: ['Craft and send IP, TCP, UDP and ICMP packets yourself', 'Sniff and analyse packets on your own network', 'Find devices on your own Wi-Fi with ARP', 'Save captures as .pcap and open them in Wireshark'],
    },
  },
  'OWASP ZAP': {
    slug: 'zap', related: ['burp-suite', 'nikto', 'sqlmap'], blog: 'sqlmap-lab-guide', videoId: 'NrUbzKRH6Is',
    intro: {
      bn: 'OWASP ZAP (Zed Attack Proxy) হলো OWASP-এর ফ্রি ওয়েব অ্যাপ্লিকেশন সিকিউরিটি স্ক্যানার। এটি নিজের লোকাল সাইট স্ক্যান করে XSS, SQL Injection, ভুল হেডারসহ নানা দুর্বলতার রিপোর্ট দেয়। ওয়েবসাইট বানালে লাইভ করার আগে ZAP দিয়ে নিজের সাইট যাচাই করা ভালো অভ্যাস।',
      en: 'OWASP ZAP (Zed Attack Proxy) is OWASP’s free web application security scanner. It scans your own local site and reports flaws like XSS, SQL Injection and missing security headers. If you build websites, scanning your own site with ZAP before going live is a great habit.',
    },
    can: {
      bn: ['নিজের লোকাল ওয়েবসাইটে অটোমেটিক দুর্বলতা স্ক্যান', 'Alerts ট্যাবে ঝুঁকির মাত্রাসহ রিপোর্ট দেখা', 'স্পাইডার দিয়ে সাইটের সব পেজ খুঁজে বের করা', 'সিকিউরিটি হেডার ঠিক আছে কি না যাচাই'],
      en: ['Automated vulnerability scans of your own local website', 'Risk-rated reports in the Alerts tab', 'Spidering to discover all pages of a site', 'Checking security headers are set correctly'],
    },
  },
  'Burp Suite': {
    slug: 'burp-suite', related: ['zap', 'sqlmap', 'gobuster'], blog: 'sqlmap-lab-guide', videoId: 'jCR3LQyhKd4',
    intro: {
      bn: 'Burp Suite হলো ওয়েব সিকিউরিটি টেস্টিংয়ের সবচেয়ে জনপ্রিয় প্রক্সি টুল। এটি ব্রাউজার আর ওয়েবসাইটের মাঝখানে বসে প্রতিটা রিকোয়েস্ট আটকে দেখতে ও বদলাতে দেয় — ওয়েব অ্যাপ কীভাবে কাজ করে তা বোঝার এটাই মূল হাতিয়ার। শুধু নিজের টেস্ট সাইটে ব্যবহার করো।',
      en: 'Burp Suite is the most popular proxy tool for web security testing. It sits between your browser and a website, letting you intercept, view and modify every request — the core tool for understanding how web apps really work. Use it only on your own test sites.',
    },
    can: {
      bn: ['ব্রাউজারের রিকোয়েস্ট আটকে (intercept) দেখা ও বদলানো', 'সাইটের পেজগুলোর ম্যাপ (site map) বানানো', 'রিকোয়েস্ট সেভ করে SQLMap-এর মতো টুলে ব্যবহার', 'লগইন ফর্মে ডেটা কীভাবে যায় তা বোঝা'],
      en: ['Intercept, view and modify browser requests', 'Build a site map of pages you browse', 'Save requests for tools like SQLMap', 'Understand how login form data travels'],
    },
  },
  Wireshark: {
    slug: 'wireshark', related: ['scapy', 'nmap', 'netcat'], blog: 'scapy-intro',
    intro: {
      bn: 'Wireshark হলো বিশ্বের সবচেয়ে জনপ্রিয় নেটওয়ার্ক প্রোটোকল অ্যানালাইজার। নেটওয়ার্ক দিয়ে কী ডেটা যাচ্ছে, কোন প্রোটোকলে, কার কাছে — সব প্যাকেট ধরে বিশ্লেষণ করা যায়। নেটওয়ার্কিং শেখা আর সমস্যা খুঁজে বের করা (troubleshooting) দুটোতেই এটি অপরিহার্য। শুধু নিজের নেটওয়ার্কের ট্রাফিক দেখো।',
      en: 'Wireshark is the world’s most popular network protocol analyser. It captures packets so you can see what data flows on a network, in which protocol, and to whom. Essential both for learning networking and for troubleshooting. Only inspect traffic on your own network.',
    },
    can: {
      bn: ['নিজের নেটওয়ার্কের প্যাকেট ধরে প্রোটোকল অনুযায়ী বিশ্লেষণ', 'http, dns, ip.addr ফিল্টার দিয়ে নির্দিষ্ট ট্রাফিক খোঁজা', 'এনক্রিপ্ট ছাড়া (HTTP) ডেটা কেন বিপজ্জনক তা নিজে দেখা', 'Scapy-র .pcap ক্যাপচার খুলে পড়া'],
      en: ['Capture packets on your own network and analyse by protocol', 'Filter traffic with http, dns, ip.addr and more', 'See for yourself why unencrypted HTTP data is dangerous', 'Open and read .pcap captures from Scapy'],
    },
  },
  Hydra: {
    slug: 'hydra', related: ['john-the-ripper', 'netcat', 'nmap'], blog: 'password-security',
    intro: {
      bn: 'THC Hydra হলো লগইন সার্ভিসে দুর্বল পাসওয়ার্ড টেস্ট করার টুল — SSH, FTPসহ নানা প্রোটোকল সাপোর্ট করে। এর আসল শিক্ষা হলো: দুর্বল পাসওয়ার্ড আর রেট-লিমিট না থাকলে লগইন কত সহজে ভাঙে। শুধু নিজের ল্যাব সার্ভার ও নিজের অ্যাকাউন্টে টেস্ট করো।',
      en: 'THC Hydra tests login services for weak passwords across protocols like SSH and FTP. Its real lesson: how easily logins fall when passwords are weak and there is no rate limiting. Test only on your own lab server and accounts.',
    },
    can: {
      bn: ['নিজের ল্যাব SSH/FTP সার্ভারে পাসওয়ার্ড লিস্ট টেস্ট', 'শক্তিশালী পাসওয়ার্ড ও fail2ban-এর গুরুত্ব বোঝা', 'লগইন রেট-লিমিট কাজ করছে কি না যাচাই', 'নিজের সার্ভারের লগইন নিরাপত্তা অডিট'],
      en: ['Test password lists against your own lab SSH/FTP server', 'Understand why strong passwords and fail2ban matter', 'Verify login rate limiting actually works', 'Audit login security on your own server'],
    },
  },
  'Aircrack-ng': {
    slug: 'aircrack-ng', related: ['wifite', 'wireshark', 'john-the-ripper'], blog: 'wifi-security-aircrack', videoId: 'dI6Z4ZNqGA4',
    intro: {
      bn: 'Aircrack-ng হলো Kali Linux-এর Wi-Fi নিরাপত্তা যাচাইয়ের স্যুট — airmon-ng, airodump-ng, aireplay-ng আর aircrack-ng মিলে একটি পরিবার। এটি দিয়ে নিজের রাউটারের এনক্রিপশন ও পাসওয়ার্ডের শক্তি যাচাই করা যায়। দুর্বল পাসওয়ার্ড হ্যান্ডশেক ধরে অফলাইনে ভাঙা সম্ভব — তাই শক্তিশালী পাসওয়ার্ড আর WPA2/WPA3 জরুরি। শুধু নিজের Wi-Fi-তে টেস্ট করো।',
      en: 'Aircrack-ng is Kali Linux’s Wi-Fi security auditing suite — a family of airmon-ng, airodump-ng, aireplay-ng and aircrack-ng. It lets you check your own router’s encryption and password strength. Weak passwords can be cracked offline from a captured handshake, so a strong password with WPA2/WPA3 is essential. Test only your own Wi-Fi.',
    },
    can: {
      bn: ['নিজের রাউটারের এনক্রিপশন (WPA2/WPA3) ও চ্যানেল দেখা', 'মনিটর মোডে নিজের নেটওয়ার্কের প্যাকেট ধরা', 'নিজের পাসওয়ার্ড ওয়ার্ডলিস্টে আছে কি না যাচাই', 'দুর্বল হলে পাসওয়ার্ড বদলে নেটওয়ার্ক সুরক্ষিত করা'],
      en: ['See your router’s encryption (WPA2/WPA3) and channel', 'Capture your own network packets in monitor mode', 'Check whether your password is in a wordlist', 'Change weak passwords and secure your network'],
    },
  },
  'John the Ripper': {
    slug: 'john-the-ripper', related: ['hydra', 'aircrack-ng', 'netcat'], blog: 'password-security',
    intro: {
      bn: 'John the Ripper হলো অফলাইনে পাসওয়ার্ড হ্যাশের শক্তি টেস্ট করার ক্লাসিক টুল। নিজের বানানো হ্যাশে প্র্যাকটিস করলে নিজেই দেখবে 123456 বা নাম-জন্মতারিখের পাসওয়ার্ড সেকেন্ডে ভেঙে যায়, কিন্তু লম্বা পাসফ্রেজ ভাঙা প্রায় অসম্ভব। পাসওয়ার্ড সিকিউরিটি শেখার সেরা হাতে-কলমে উপায়।',
      en: 'John the Ripper is the classic offline password-hash strength tester. Practice on hashes you create and you will see 123456 or name-and-birthday passwords crack in seconds, while long passphrases are nearly impossible. The best hands-on way to learn password security.',
    },
    can: {
      bn: ['নিজের বানানো MD5/SHA হ্যাশ ভাঙার চেষ্টা করে শক্তি যাচাই', 'rockyou ওয়ার্ডলিস্টে নিজের পাসওয়ার্ড আছে কি না দেখা', 'নিজের ZIP ফাইলের পাসওয়ার্ড সুরক্ষা টেস্ট', 'শক্তিশালী পাসফ্রেজ কেন জরুরি তা প্রমাণসহ বোঝা'],
      en: ['Test hash strength on MD5/SHA hashes you create', 'Check if your password is in the rockyou wordlist', 'Test password protection on your own ZIP files', 'See proof of why strong passphrases matter'],
    },
  },
  Gobuster: {
    slug: 'gobuster', related: ['nikto', 'zap', 'burp-suite'], blog: 'sqlmap-lab-guide',
    intro: {
      bn: 'Gobuster হলো ওয়ার্ডলিস্ট দিয়ে ওয়েবসাইটের লুকানো পেজ, ফোল্ডার আর সাবডোমেইন খুঁজে বের করার দ্রুত টুল। এর শিক্ষা পরিষ্কার: /admin পেজের নাম গোপন রাখলেই নিরাপত্তা হয় না — সঠিক লগইন ও পারমিশন লাগে। শুধু নিজের টেস্ট সাইটে (localhost) চালাও।',
      en: 'Gobuster is a fast wordlist tool for finding hidden pages, folders and subdomains of a website. Its lesson is clear: hiding an /admin page name is not security — you need proper login and permissions. Run it only on your own test site (localhost).',
    },
    can: {
      bn: ['নিজের লোকাল সাইটের লুকানো ফোল্ডার/পেজ খোঁজা', 'php, txt, html এক্সটেনশনের ফাইল খুঁজে বের করা', 'নিজের ল্যাব ডোমেইনের সাবডোমেইন আবিষ্কার', 'ভুলে আপলোড হওয়া ব্যাকআপ ফাইল আছে কি না যাচাই'],
      en: ['Find hidden folders/pages on your own local site', 'Search for php, txt, html files', 'Discover subdomains of your lab domain', 'Check for accidentally uploaded backup files'],
    },
  },
  Nikto: {
    slug: 'nikto', related: ['gobuster', 'zap', 'nmap'], blog: 'sqlmap-lab-guide',
    intro: {
      bn: 'Nikto হলো ওয়েব সার্ভার স্ক্যানার — পুরনো সফটওয়্যার ভার্সন, ভুল কনফিগারেশন আর পরিচিত দুর্বলতা খুঁজে রিপোর্ট দেয়। নিজের লোকাল সার্ভারে চালালে বুঝবে সার্ভার আপডেট রাখা আর অপ্রয়োজনীয় তথ্য (ভার্সন হেডার) লুকানো কেন জরুরি।',
      en: 'Nikto is a web server scanner that reports outdated software versions, misconfigurations and known flaws. Run it on your own local server to learn why keeping servers updated and hiding version headers matters.',
    },
    can: {
      bn: ['নিজের লোকাল ওয়েব সার্ভারের দুর্বলতা স্ক্যান', 'পুরনো সফটওয়্যার ভার্সন শনাক্ত করা', 'HTML রিপোর্ট তৈরি করে সংরক্ষণ', 'সার্ভার হার্ডেনিংয়ের চেকলিস্ট বানানো'],
      en: ['Scan your own local web server for flaws', 'Detect outdated software versions', 'Generate and save HTML reports', 'Build a server-hardening checklist'],
    },
  },
  Netcat: {
    slug: 'netcat', related: ['nmap', 'scapy', 'wireshark'], blog: 'kali-basic-commands',
    intro: {
      bn: 'Netcat (nc) হলো নেটওয়ার্কের "সুইস আর্মি নাইফ" — পোর্টে সংযোগ, চ্যাট, ফাইল পাঠানো, পোর্ট খোলা আছে কি না যাচাই, সবই এক টুলে। TCP/UDP কীভাবে কাজ করে তা হাতে-কলমে বুঝতে নিজের দুটি টার্মিনাল বা VM-এর মধ্যে প্র্যাকটিস করো।',
      en: 'Netcat (nc) is the network “Swiss Army knife” — connect to ports, chat, send files, check whether ports are open, all in one tool. Practice between your own two terminals or VMs to understand how TCP/UDP really work.',
    },
    can: {
      bn: ['নিজের মেশিনে listener বসিয়ে চ্যাট প্র্যাকটিস', 'পোর্ট খোলা আছে কি না দ্রুত যাচাই', 'নেটওয়ার্কে ফাইল পাঠানো ও গ্রহণ', 'সার্ভিসের ব্যানার দেখে ভার্সন বোঝা'],
      en: ['Set up a listener and practice chat on your own machine', 'Quickly check whether ports are open', 'Send and receive files over the network', 'Read service banners to identify versions'],
    },
  },
  Wifite: {
    slug: 'wifite', related: ['aircrack-ng', 'john-the-ripper', 'wireshark'], blog: 'wifi-security-aircrack', videoId: 'dI6Z4ZNqGA4',
    intro: {
      bn: 'Wifite হলো Aircrack-ng-এর ধাপগুলো অটোমেটিক করে দেওয়ার টুল — মনিটর মোড, স্ক্যান, হ্যান্ডশেক ধরা সব সাজিয়ে দেয়। নিজের Wi-Fi-র নিরাপত্তা যাচাইয়ে এটি সহজ শুরু, তবে ভেতরে কী হচ্ছে বুঝতে Aircrack-ng-এর ধাপগুলো আগে শেখা ভালো। অন্যের Wi-Fi-তে কখনো নয়।',
      en: 'Wifite automates the Aircrack-ng workflow — monitor mode, scanning and handshake capture arranged for you. An easy start for auditing your own Wi-Fi, though learning the manual Aircrack-ng steps first helps you understand what happens inside. Never use it on others’ Wi-Fi.',
    },
    can: {
      bn: ['নিজের Wi-Fi অটোমেটিক স্ক্যান ও যাচাই', 'চ্যানেল ও এনক্রিপশন অনুযায়ী ফিল্টার', 'নিজের পাসওয়ার্ড ওয়ার্ডলিস্টে আছে কি না পরীক্ষা', 'WPA2/WPA3 ও শক্তিশালী পাসওয়ার্ডের গুরুত্ব বোঝা'],
      en: ['Automated scan and audit of your own Wi-Fi', 'Filter by channel and encryption', 'Check whether your password is in a wordlist', 'Understand why WPA2/WPA3 and strong passwords matter'],
    },
  },
  theHarvester: {
    slug: 'theharvester', related: ['nmap', 'gobuster', 'scapy'], blog: 'phishing-awareness', videoId: '7jwAbTOeSOw',
    intro: {
      bn: 'theHarvester হলো OSINT টুল — পাবলিক সোর্স (সার্চ ইঞ্জিন, সার্টিফিকেট রেকর্ড) থেকে একটি ডোমেইনের ইমেইল, সাবডোমেইন ও হোস্টের তথ্য জোগাড় করে। নিজের ডোমেইনে চালিয়ে দেখো তোমার সম্পর্কে অনলাইনে কতটা তথ্য ছড়িয়ে আছে — আক্রমণকারীরা আক্রমণের আগে এভাবেই তথ্য জোগাড় করে।',
      en: 'theHarvester is an OSINT tool that gathers emails, subdomains and hosts for a domain from public sources (search engines, certificate records). Run it on your own domain to see how much of your information is public — this is exactly how attackers gather intel before an attack.',
    },
    can: {
      bn: ['নিজের ডোমেইনের পাবলিক ইমেইল ও সাবডোমেইন খোঁজা', 'সার্টিফিকেট রেকর্ড (crt.sh) থেকে সাবডোমেইন আবিষ্কার', 'নিজের ডিজিটাল ফুটপ্রিন্ট অডিট করা', 'OSINT কীভাবে কাজ করে তা হাতে-কলমে শেখা'],
      en: ['Find public emails and subdomains of your own domain', 'Discover subdomains from certificate records (crt.sh)', 'Audit your own digital footprint', 'Learn how OSINT works hands-on'],
    },
  },
  'Nuclei': {
    slug: 'nuclei', related: ['nikto', 'zap', 'gobuster'], blog: 'sqlmap-lab-guide',
    intro: {
      bn: 'Nuclei হলো ProjectDiscovery-র তৈরি টেমপ্লেট-ভিত্তিক দুর্বলতা স্ক্যানার। এর শক্তি হলো কমিউনিটির বানানো হাজার হাজার YAML টেমপ্লেট — প্রতিটা টেমপ্লেট একটি নির্দিষ্ট দুর্বলতা বা ভুল কনফিগারেশন পরীক্ষা করে। নতুন কোনো CVE প্রকাশ পেলেই কয়েক ঘণ্টার মধ্যে টেমপ্লেট এসে যায়, তাই বাগ বাউন্টি হান্টার আর সিকিউরিটি টিমদের কাছে Nuclei এখন অপরিহার্য। নিজের টেস্ট সাইটে (localhost) চালিয়ে শেখো, অন্যের সাইটে অনুমতি ছাড়া কখনো নয়।',
      en: 'Nuclei is ProjectDiscovery’s template-based vulnerability scanner. Its power comes from thousands of community YAML templates — each template tests one specific flaw or misconfiguration. When a new CVE drops, a template often appears within hours, which is why bug bounty hunters and security teams rely on Nuclei. Learn on your own test site (localhost), never on others’ sites without permission.',
    },
    can: {
      bn: ['নিজের টেস্ট সাইটে পরিচিত CVE ও দুর্বলতা স্ক্যান', 'ভুল কনফিগারেশন ও এক্সপোজড অ্যাডমিন প্যানেল খোঁজা', 'severity/tag দিয়ে শুধু দরকারি টেমপ্লেট চালানো', 'রেজাল্ট ফাইলে সেভ করে রিপোর্ট বানানো'],
      en: ['Scan your test site for known CVEs and flaws', 'Find misconfigurations and exposed admin panels', 'Run only the templates you need by severity/tag', 'Save results to a file for reporting'],
    },
  },
  'ffuf': {
    slug: 'ffuf', related: ['gobuster', 'dirsearch', 'nikto'], blog: 'sqlmap-lab-guide',
    intro: {
      bn: 'ffuf মানে Fuzz Faster U Fool — Go ভাষায় লেখা অতি দ্রুত ওয়েব ফাজার। ওয়ার্ডলিস্টের প্রতিটা শব্দ URL-এর FUZZ জায়গায় বসিয়ে রিকোয়েস্ট পাঠায়, আর স্ট্যাটাস কোড ও সাইজ দেখে বোঝে কোন পেজ সত্যিই আছে। ডিরেক্টরি ছাড়াও প্যারামিটার, হেডার, এমনকি সাবডোমেইন ফাজ করা যায়। শিক্ষা একই: লুকানো পেজের নাম গোপন রাখলেই নিরাপত্তা হয় না। শুধু নিজের টেস্ট সাইটে চালাও।',
      en: 'ffuf stands for Fuzz Faster U Fool — a very fast web fuzzer written in Go. It places each wordlist word where FUZZ sits in the URL and uses status codes and response sizes to tell which pages really exist. Beyond directories, it can fuzz parameters, headers and even subdomains. The lesson: hiding a page name is not security. Run it only on your own test site.',
    },
    can: {
      bn: ['নিজের লোকাল সাইটের লুকানো ডিরেক্টরি ও ফাইল খোঁজা', 'URL প্যারামিটারের নাম আবিষ্কার', 'স্ট্যাটাস কোড/সাইজ ফিল্টার দিয়ে ভুয়া ফলাফল বাদ দেওয়া', 'JSON/CSV রিপোর্ট সেভ করা'],
      en: ['Find hidden directories and files on your local site', 'Discover URL parameter names', 'Filter false positives by status code/size', 'Save JSON/CSV reports'],
    },
  },
  'Subfinder': {
    slug: 'subfinder', related: ['amass', 'theharvester', 'gobuster'], blog: 'phishing-awareness',
    intro: {
      bn: 'Subfinder হলো ProjectDiscovery-র প্যাসিভ সাবডোমেইন ডিসকভারি টুল। এটি টার্গেট সার্ভারে সরাসরি রিকোয়েস্ট না পাঠিয়ে সার্টিফিকেট ট্রান্সপারেন্সি লগ, সার্চ ইঞ্জিন ও অন্যান্য পাবলিক ডেটাবেস থেকে সাবডোমেইন জোগাড় করে — তাই এটি দ্রুত ও নীরব। রিকনের প্রথম ধাপ হিসেবে বাগ বাউন্টিতে এটি সবার আগে চলে। নিজের ডোমেইনে চালিয়ে নিজের অ্যাটাক সারফেস নিজে দেখো।',
      en: 'Subfinder is ProjectDiscovery’s passive subdomain discovery tool. Instead of sending requests to the target server, it collects subdomains from certificate transparency logs, search engines and other public databases — fast and quiet. It is usually the first recon step in bug bounty. Run it on your own domain to see your own attack surface.',
    },
    can: {
      bn: ['নিজের ডোমেইনের সব পাবলিক সাবডোমেইন খোঁজা', 'ভুলে যাওয়া পুরনো সাবডোমেইন (ঝুঁকি) শনাক্ত করা', 'ফলাফল ফাইলে সেভ করে অন্য টুলে ব্যবহার', 'নিজের অ্যাটাক সারফেস অডিট করা'],
      en: ['Find all public subdomains of your domain', 'Spot forgotten old subdomains (a risk)', 'Save results for use in other tools', 'Audit your own attack surface'],
    },
  },
  'Hashcat': {
    slug: 'hashcat', related: ['john-the-ripper', 'hydra', 'aircrack-ng'], blog: 'password-security',
    intro: {
      bn: 'Hashcat হলো GPU-ভিত্তিক পাসওয়ার্ড রিকভারি টুল, নিজেকে বলে "বিশ্বের দ্রুততম পাসওয়ার্ড ক্র্যাকার"। John the Ripper যেখানে CPU দিয়ে কাজ করে, Hashcat গ্রাফিক্স কার্ডের হাজার হাজার কোর ব্যবহার করে প্রতি সেকেন্ডে কোটি কোটি হ্যাশ পরীক্ষা করে। ৩০০-র বেশি হ্যাশ টাইপ সাপোর্ট করে — MD5, NTLM, WPA হ্যান্ডশেক, ZIP, PDF সবই। নিজের বানানো হ্যাশে প্র্যাকটিস করলেই বুঝবে কেন লম্বা পাসফ্রেজ আর bcrypt/Argon2-এর মতো ধীর হ্যাশিং জরুরি।',
      en: 'Hashcat is a GPU-based password recovery tool that calls itself the world’s fastest password cracker. Where John the Ripper uses the CPU, Hashcat uses thousands of graphics-card cores to test billions of hashes per second. It supports 300+ hash types — MD5, NTLM, WPA handshakes, ZIP, PDF and more. Practice on hashes you create and you will understand why long passphrases and slow hashing like bcrypt/Argon2 matter.',
    },
    can: {
      bn: ['নিজের বানানো হ্যাশের শক্তি GPU দিয়ে যাচাই', 'ওয়ার্ডলিস্ট, মাস্ক ও রুল-ভিত্তিক অ্যাটাক শেখা', 'নিজের Wi-Fi হ্যান্ডশেকের পাসওয়ার্ড শক্তি টেস্ট', 'কোন হ্যাশ অ্যালগরিদম নিরাপদ তা বেঞ্চমার্কে দেখা'],
      en: ['Test your own hash strength with the GPU', 'Learn wordlist, mask and rule-based attacks', 'Test your own Wi-Fi handshake password strength', 'See which hash algorithms are safe via benchmarks'],
    },
  },
  'Dirsearch': {
    slug: 'dirsearch', related: ['gobuster', 'ffuf', 'nikto'], blog: 'sqlmap-lab-guide',
    intro: {
      bn: 'Dirsearch হলো Python-ভিত্তিক ওয়েব পাথ স্ক্যানার, যেটি ওয়ার্ডলিস্ট ধরে ওয়েবসাইটের লুকানো ডিরেক্টরি ও ফাইল খুঁজে বের করে। Gobuster ও ffuf-এর মতোই কাজ, তবে Dirsearch-এর নিজস্ব সাজানো ওয়ার্ডলিস্ট আর সহজ রিপোর্ট বিগিনারদের জন্য সুবিধাজনক। ভুলে আপলোড হওয়া backup.zip বা .git ফোল্ডার পাবলিক থাকলে সেটাই বড় ঝুঁকি — নিজের সাইটে চালিয়ে যাচাই করো।',
      en: 'Dirsearch is a Python-based web path scanner that walks a wordlist to find hidden directories and files on a website. It does the same job as Gobuster and ffuf, but its curated built-in wordlist and simple reports make it beginner-friendly. A publicly reachable backup.zip or .git folder is a serious risk — run it on your own site to check.',
    },
    can: {
      bn: ['নিজের লোকাল সাইটের লুকানো ডিরেক্টরি/ফাইল খোঁজা', 'backup, .git-এর মতো বিপজ্জনক ফাইল পাবলিক আছে কি না যাচাই', 'এক্সটেনশন ও স্ট্যাটাস কোড ফিল্টার', 'রিপোর্ট সেভ করে পরে মিলিয়ে দেখা'],
      en: ['Find hidden directories/files on your local site', 'Check whether dangerous files like backup or .git are public', 'Filter by extension and status code', 'Save reports to compare later'],
    },
  },
  'Amass': {
    slug: 'amass', related: ['subfinder', 'theharvester', 'nmap'], blog: 'phishing-awareness',
    intro: {
      bn: 'Amass হলো OWASP ফাউন্ডেশনের অ্যাটাক সারফেস ম্যাপিং ও অ্যাসেট ডিসকভারি টুল। শুধু সাবডোমেইন নয় — DNS রেকর্ড, সার্টিফিকেট, ASN, IP রেঞ্জসহ একটি সংগঠনের পুরো বাইরের ডিজিটাল চেহারা এটি সাজিয়ে দেয় এবং গ্রাফ আকারে দেখায় কোনটা কার সঙ্গে যুক্ত। গভীর রিকনের জন্য এটি Subfinder-এর পরের ধাপ। নিজের ডোমেইনে প্যাসিভ মোডে চালিয়ে শুরু করো।',
      en: 'Amass is the OWASP Foundation’s attack surface mapping and asset discovery tool. Beyond subdomains, it maps DNS records, certificates, ASNs and IP ranges — the whole external digital footprint of an organisation — and can show how everything connects as a graph. For deep recon it is the step after Subfinder. Start with passive mode on your own domain.',
    },
    can: {
      bn: ['নিজের ডোমেইনের সাবডোমেইন ও DNS রেকর্ড ম্যাপ করা', 'সংগঠনের ASN ও IP রেঞ্জ শনাক্ত করা', 'ভুলে যাওয়া পুরনো অ্যাসেট (ঝুঁকি) খুঁজে বের করা', 'স্ক্যানের ফলাফল ডাটাবেসে রেখে পরে তুলনা করা'],
      en: ['Map subdomains and DNS records of your domain', 'Identify organisation ASNs and IP ranges', 'Find forgotten old assets (a risk)', 'Store scan results in a database to compare later'],
    },
  },
}

export const slugOf = (name) => TOOL_PAGES[name]?.slug
export const toolNameBySlug = (slug) =>
  Object.keys(TOOL_PAGES).find((n) => TOOL_PAGES[n].slug === slug) || null

// FAQ (also used for FAQPage JSON-LD in App.jsx)
export function toolFaq(tool, lang) {
  const page = TOOL_PAGES[tool.name]
  const first = tool.commands[0]?.cmd || ''
  if (lang === 'en') {
    return [
      [`What is ${tool.name}?`, page.intro.en],
      [`Is ${tool.name} legal to use?`, `Yes — ${tool.name} is a legitimate security tool used by professionals. Using it on your own systems, your lab, or with written permission is legal. Using it on other people's sites, accounts or networks without permission is a crime.`],
      [`How do I install ${tool.name} on Kali Linux?`, `Run: ${tool.install} — on Kali Linux most tools come pre-installed or install with one apt command. Always update first with sudo apt update.`],
      [`What is the first ${tool.name} command to learn?`, `Start with: ${first} — then work through the command list on this page in your own lab.`],
    ]
  }
  return [
    [`${tool.name} কী?`, page.intro.bn],
    [`${tool.name} ব্যবহার করা কি বৈধ?`, `হ্যাঁ — ${tool.name} পেশাদারদের ব্যবহৃত বৈধ সিকিউরিটি টুল। নিজের সিস্টেমে, নিজের ল্যাবে বা লিখিত অনুমতি নিয়ে ব্যবহার করা বৈধ। অনুমতি ছাড়া অন্যের সাইট, অ্যাকাউন্ট বা নেটওয়ার্কে ব্যবহার করা অপরাধ।`],
    [`Kali Linux-এ ${tool.name} ইনস্টল করব কীভাবে?`, `কমান্ড: ${tool.install} — Kali Linux-এ বেশিরভাগ টুল আগে থেকেই ইনস্টল থাকে বা এক apt কমান্ডেই হয়ে যায়। আগে sudo apt update দিয়ে আপডেট করে নাও।`],
    [`${tool.name}-এর প্রথম কোন কমান্ডটা শিখব?`, `শুরু করো এটা দিয়ে: ${first} — তারপর এই পেজের কমান্ড তালিকা ধরে নিজের ল্যাবে প্র্যাকটিস করো।`],
  ]
}

export function toolSeo(tool, lang) {
  if (lang === 'en') {
    return {
      title: `What is ${tool.name}? Commands & Beginner Guide | DARK WORLD`,
      description: `What is ${tool.name} and how does it work? ${tool.tag} explained for beginners — install command, essential ${tool.name} commands with examples, safety tips and FAQ.`,
    }
  }
  return {
    title: `${tool.name} কী, কীভাবে ব্যবহার করবে — Bangla Guide | DARK WORLD`,
    description: `${tool.name} কী, কী কাজে লাগে, কীভাবে ইনস্টল ও ব্যবহার করবে — বাংলায় বিগিনার গাইড। ${tool.tag}: দরকারি কমান্ড, উদাহরণ, নিরাপত্তা সতর্কতা ও FAQ।`,
  }
}
