// Beginner learning content — Kali Linux basics + important tools.
// All demos are for the user's own lab (localhost / own VM) only.

export const LEARNING_PATH = [
  {
    step: 1,
    title: 'Kali Linux সেটআপ করো',
    text: 'Kali Linux ইনস্টল বা USB থেকে বুট করো, টার্মিনাল খুলতে শেখো। চ্যানেলের Boot Tutorial ভিডিওটা দেখে নাও।',
  },
  {
    step: 2,
    title: 'বেসিক কমান্ড প্র্যাকটিস করো',
    text: 'নিচের কমান্ডগুলো মুখস্থ না করে টার্মিনালে লিখে লিখে প্র্যাকটিস করো — ফাইল বানানো, দেখা, মুছে ফেলা।',
  },
  {
    step: 3,
    title: 'ফাইল সিস্টেম ও পারমিশন বোঝো',
    text: 'Linux-এ ফোল্ডার কাঠামো, chmod / chown আর sudo কীভাবে কাজ করে — এটা না বুঝলে টুল চালানো কঠিন হবে।',
  },
  {
    step: 4,
    title: 'নেটওয়ার্কিং বেসিক শেখো',
    text: 'IP ঠিকানা, পোর্ট, ping — নেটওয়ার্ক কীভাবে কাজ করে বুঝলে স্ক্যানিং আর টেস্টিং সহজ হয়ে যাবে।',
  },
  {
    step: 5,
    title: 'একটা টুল দিয়ে শুরু করো',
    text: 'Nmap দিয়ে শুরু করো — নেটওয়ার্ক স্ক্যান করা শেখো। তারপর Metasploit আর OWASP ZAP-এ যাও।',
  },
  {
    step: 6,
    title: 'নিজের ল্যাবে প্র্যাকটিস করো',
    text: 'সব প্র্যাকটিস নিজের কম্পিউটারে — localhost, নিজের VM বা নিজের টেস্ট সাইটে। অন্যের সিস্টেমে অনুমতি ছাড়া কখনো নয়।',
  },
]

export const COMMAND_GROUPS = [
  {
    id: 'nav',
    title: 'নেভিগেশন — কোথায় আছো, কী আছে',
    commands: [
      { cmd: 'pwd', desc: 'তুমি এখন কোন ফোল্ডারে আছো দেখাবে' },
      { cmd: 'ls', desc: 'এই ফোল্ডারের ফাইল আর ফোল্ডারগুলো দেখাবে' },
      { cmd: 'ls -l', desc: 'ফাইলের বিস্তারিত তথ্য — সাইজ, পারমিশন, তারিখসহ দেখাবে' },
      { cmd: 'ls -la', desc: 'লুকানো (hidden) ফাইলসহ সবকিছু দেখাবে' },
      { cmd: 'cd Documents', desc: 'Documents ফোল্ডারে যাবে' },
      { cmd: 'cd ..', desc: 'এক ধাপ উপরের ফোল্ডারে যাবে' },
      { cmd: 'clear', desc: 'টার্মিনালের স্ক্রিন পরিষ্কার করবে' },
    ],
  },
  {
    id: 'files',
    title: 'ফাইল তৈরি, দেখা ও এডিট',
    commands: [
      { cmd: 'touch note.txt', desc: 'note.txt নামে খালি ফাইল বানাবে' },
      { cmd: 'nano note.txt', desc: 'টার্মিনালের ভেতরেই ফাইলটি খুলে লেখা যাবে (Ctrl+X দিয়ে বের হও)' },
      { cmd: 'cat note.txt', desc: 'ফাইলের ভেতরের লেখা স্ক্রিনে দেখাবে' },
      { cmd: 'mkdir myfolder', desc: 'myfolder নামে নতুন ফোল্ডার বানাবে' },
      { cmd: 'cp note.txt copy.txt', desc: 'note.txt-এর একটা কপি copy.txt নামে বানাবে' },
      { cmd: 'mv note.txt newname.txt', desc: 'ফাইলের নাম বদলাবে (বা অন্য ফোল্ডারে সরাবে)' },
      { cmd: 'rm note.txt', desc: 'ফাইলটি মুছে ফেলবে — সাবধানে, ফিরে পাওয়া যায় না' },
    ],
  },
  {
    id: 'system',
    title: 'নিজের সিস্টেম চেনা',
    commands: [
      { cmd: 'whoami', desc: 'তুমি কোন ইউজার হিসেবে লগইন আছো দেখাবে' },
      { cmd: 'hostname', desc: 'তোমার কম্পিউটারের নাম দেখাবে' },
      { cmd: 'uname -a', desc: 'অপারেটিং সিস্টেম আর কার্নেলের তথ্য দেখাবে' },
      { cmd: 'history', desc: 'তুমি আগে যেসব কমান্ড চালিয়েছো তার তালিকা দেখাবে' },
    ],
  },
  {
    id: 'permission',
    title: 'পারমিশন ও অ্যাডমিন (sudo)',
    commands: [
      { cmd: 'sudo apt update', desc: 'অ্যাডমিন অনুমতি নিয়ে প্যাকেজ তালিকা আপডেট করবে' },
      { cmd: 'chmod +x script.sh', desc: 'script.sh ফাইলটিকে চালানোর (execute) অনুমতি দেবে' },
      { cmd: 'chmod 755 file.txt', desc: 'ফাইলের পারমিশন নম্বর দিয়ে বদলাবে (rwxr-xr-x)' },
      { cmd: 'chown rahad file.txt', desc: 'ফাইলের মালিক বদলে rahad করবে' },
    ],
  },
  {
    id: 'packages',
    title: 'সফটওয়্যার ইনস্টল ও আপডেট',
    commands: [
      { cmd: 'sudo apt update', desc: 'কোন সফটওয়্যারের নতুন ভার্সন আছে তা চেক করবে' },
      { cmd: 'sudo apt upgrade', desc: 'ইনস্টল করা সফটওয়্যারগুলো আপডেট করবে' },
      { cmd: 'sudo apt install nmap', desc: 'nmap টুলটি ইনস্টল করবে' },
    ],
  },
  {
    id: 'search',
    title: 'খোঁজাখুঁজি ও সাহায্য',
    commands: [
      { cmd: 'find /home -name "*.txt"', desc: '/home-এ সব .txt ফাইল খুঁজে বের করবে' },
      { cmd: 'grep "error" log.txt', desc: 'log.txt-এ "error" লেখা লাইনগুলো খুঁজবে' },
      { cmd: 'which nmap', desc: 'nmap কমান্ডটি কোথায় ইনস্টল আছে দেখাবে' },
      { cmd: 'man ls', desc: 'ls কমান্ডের সম্পূর্ণ ম্যানুয়াল/সাহায্য দেখাবে' },
      { cmd: 'echo "Hello World"', desc: 'স্ক্রিনে লেখা ছাপাবে — স্ক্রিপ্টে খুব কাজের' },
    ],
  },
  {
    id: 'network',
    title: 'নেটওয়ার্ক বেসিক',
    commands: [
      { cmd: 'ip a', desc: 'তোমার IP ঠিকানা আর নেটওয়ার্ক ইন্টারফেস দেখাবে' },
      { cmd: 'ping google.com', desc: 'ইন্টারনেট সংযোগ ঠিক আছে কি না চেক করবে (Ctrl+C দিয়ে থামাও)' },
      { cmd: 'hostname -I', desc: 'শুধু তোমার IP ঠিকানাটা দেখাবে' },
      { cmd: 'ifconfig', desc: 'নেটওয়ার্ক ইন্টারফেসের পুরনো স্টাইলের তথ্য দেখাবে' },
    ],
  },
  {
    id: 'monitor',
    title: 'সিস্টেম মনিটর করা',
    commands: [
      { cmd: 'df -h', desc: 'হার্ডডিস্কে কত জায়গা খালি আছে দেখাবে' },
      { cmd: 'free -h', desc: 'RAM কতটুকু ব্যবহার হচ্ছে দেখাবে' },
      { cmd: 'ps aux', desc: 'এখন কোন কোন প্রোগ্রাম চলছে তার তালিকা দেখাবে' },
    ],
  },
]

export const TOOLS = [
  {
    name: 'Nmap',
    tag: 'Network Scanner',
    desc: 'নেটওয়ার্কে কোন ডিভাইস আছে, কোন পোর্ট খোলা — এটা খুঁজে বের করার সবচেয়ে জনপ্রিয় টুল। শেখার শুরু এখান থেকেই।',
    install: 'sudo apt install nmap',
    commands: [
      { cmd: 'nmap -sn 192.168.1.0/24', desc: 'তোমার Wi-Fi নেটওয়ার্কে কোন কোন ডিভাইস আছে দেখাবে' },
      { cmd: 'nmap -sV 192.168.1.1', desc: 'একটা ডিভাইসের খোলা পোর্ট আর সার্ভিসের ভার্সন দেখাবে' },
      { cmd: 'nmap -A 192.168.1.1', desc: 'OS শনাক্তকরণসহ বিস্তারিত স্ক্যান করবে (সময় বেশি লাগে)' },
    ],
  },
  {
    name: 'Metasploit',
    tag: 'Exploitation Framework',
    desc: 'দুর্বলতা খুঁজে বের করে টেস্ট করার ফ্রেমওয়ার্ক — শুধু নিজের ল্যাবের দুর্বল VM-এ প্র্যাকটিস করো।',
    install: 'sudo apt install metasploit-framework',
    commands: [
      { cmd: 'msfconsole', desc: 'Metasploit কনসোল চালু করবে' },
      { cmd: 'search smb', desc: 'SMB-সংক্রান্ত এক্সপ্লয়েট খুঁজবে' },
      { cmd: 'use exploit/windows/smb/ms17_010_eternalblue', desc: 'একটি এক্সপ্লয়েট বেছে নেবে' },
      { cmd: 'show options', desc: 'ওই এক্সপ্লয়েটের সেটিংস দেখাবে' },
      { cmd: 'set RHOSTS 192.168.1.10', desc: 'টার্গেট IP সেট করবে (নিজের ল্যাবের IP)' },
      { cmd: 'run', desc: 'এক্সপ্লয়েটটি চালাবে' },
    ],
  },
  {
    name: 'SQLMap',
    tag: 'SQL Injection Testing',
    desc: 'ওয়েবসাইটে SQL Injection দুর্বলতা আছে কি না টেস্ট করার টুল — শুধু নিজের টেস্ট সাইটে ব্যবহার করো।',
    install: 'sudo apt install sqlmap',
    commands: [
      { cmd: 'sqlmap -u "http://localhost/test.php?id=1" --dbs', desc: 'টেস্ট সাইটের ডাটাবেসগুলোর নাম বের করবে' },
      { cmd: 'sqlmap -u "http://localhost/test.php?id=1" -D mydb --tables', desc: 'একটি ডাটাবেসের টেবিলগুলো দেখাবে' },
      { cmd: 'sqlmap -u "http://localhost/test.php?id=1" --batch', desc: 'প্রশ্ন না করে অটোমেটিক টেস্ট চালাবে' },
    ],
  },
  {
    name: 'OWASP ZAP',
    tag: 'Web Vulnerability Scanner',
    desc: 'ওয়েবসাইটের নিরাপত্তা দুর্বলতা স্ক্যান করার ফ্রি টুল — নিজের লোকাল সাইট স্ক্যান করে শেখো।',
    install: 'sudo apt install zaproxy',
    commands: [
      { cmd: 'zaproxy', desc: 'ZAP চালু করবে (গ্রাফিক্যাল ইন্টারফেস আসবে)' },
      { cmd: 'Quick Start → Automated Scan', desc: 'তোমার টেস্ট সাইটের URL দিয়ে অটো স্ক্যান চালাও' },
      { cmd: 'Alerts ট্যাব', desc: 'স্ক্যান শেষে পাওয়া দুর্বলতাগুলো এখানে দেখাবে' },
    ],
  },
  {
    name: 'Burp Suite',
    tag: 'Web Proxy & Testing',
    desc: 'ব্রাউজার আর ওয়েবসাইটের মাঝখানে বসে রিকোয়েস্ট দেখা আর বদলানোর টুল — ওয়েব হ্যাকিং শেখার মূল হাতিয়ার।',
    install: 'sudo apt install burpsuite',
    commands: [
      { cmd: 'burpsuite', desc: 'Burp Suite চালু করবে' },
      { cmd: 'Proxy → Intercept on', desc: 'ব্রাউজারের রিকোয়েস্ট আটকে দেখতে পারবে' },
      { cmd: 'Target → Site map', desc: 'ঘুরে দেখা সাইটের পেজগুলোর ম্যাপ বানাবে' },
    ],
  },
  {
    name: 'Wireshark',
    tag: 'Network Analyzer',
    desc: 'নেটওয়ার্ক দিয়ে কী ডেটা যাচ্ছে তা ধরে বিশ্লেষণ করার টুল — প্যাকেট কীভাবে কাজ করে বুঝতে সেরা।',
    install: 'sudo apt install wireshark',
    commands: [
      { cmd: 'sudo wireshark', desc: 'Wireshark চালু করবে, ইন্টারফেস বেছে নাও' },
      { cmd: 'http', desc: 'ফিল্টারে লিখলে শুধু HTTP প্যাকেট দেখাবে' },
      { cmd: 'ip.addr == 192.168.1.1', desc: 'একটি নির্দিষ্ট IP-এর প্যাকেট ফিল্টার করবে' },
    ],
  },
  {
    name: 'Hydra',
    tag: 'Login Testing',
    desc: 'লগইন পেজে দুর্বল পাসওয়ার্ড টেস্ট করার টুল — শুধু নিজের ল্যাবের সার্ভারে, নিজের অ্যাকাউন্টে ব্যবহার করো।',
    install: 'sudo apt install hydra',
    commands: [
      { cmd: 'hydra -l admin -P passwords.txt ssh://192.168.1.10', desc: 'নিজের ল্যাবের SSH সার্ভারে পাসওয়ার্ড লিস্ট টেস্ট করবে' },
      { cmd: 'hydra -L users.txt -P passwords.txt ftp://192.168.1.10', desc: 'ইউজার আর পাসওয়ার্ড লিস্ট দিয়ে FTP টেস্ট করবে' },
    ],
  },
  {
    name: 'Aircrack-ng',
    tag: 'WiFi Security Testing',
    desc: 'নিজের Wi-Fi নেটওয়ার্কের নিরাপত্তা টেস্ট করার টুল — অন্যের Wi-Fi-তে কখনো ব্যবহার করবে না।',
    install: 'sudo apt install aircrack-ng',
    commands: [
      { cmd: 'sudo airmon-ng start wlan0', desc: 'Wi-Fi কার্ডকে মনিটর মোডে নেবে' },
      { cmd: 'sudo airodump-ng wlan0mon', desc: 'আশেপাশের Wi-Fi নেটওয়ার্কগুলো দেখাবে' },
      { cmd: 'sudo airmon-ng stop wlan0mon', desc: 'মনিটর মোড বন্ধ করে স্বাভাবিক অবস্থায় ফেরাবে' },
    ],
  },
]

export const KALI_CLASS_VIDEO = {
  id: 'qC54vxV8CrI',
  title: 'Kali Linux Zero to Hero Class 01 — Basic Commands Tutorial in Bangla',
}
