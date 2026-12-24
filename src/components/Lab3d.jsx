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
  ['web', 'db'], ['admin', 'db'], ['admin', 'web'], ['user', 'mail'], ['admin', 'mail'],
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


// Defense simulations (Rahad-approved): pick an attack type, press Start,
// watch firewall/IDS/WAF/rate-limit/2FA detect and BLOCK it step by step.
// Defensive/educational only — no bypass methods, commands or targets.
const SIMS = [
  { id: 'sim-nmap', icon: '🔍', name: ['Nmap স্ক্যান', 'Nmap Scan'], steps: [
    { path: ['kali','router','firewall'], hl: ['kali','firewall'], status: 'danger',
      text: ['হ্যাকার স্ক্যান প্যাকেট পাঠাচ্ছে — কোন পোর্ট খোলা খুঁজছে।', 'The hacker sends scan packets — hunting for open ports.'],
      log: ['⚠️ সন্দেহজনক স্ক্যান ট্রাফিক শনাক্ত', '⚠️ Suspicious scan traffic detected'] },
    { path: ['firewall','db'], hl: ['firewall','db'], status: 'block',
      text: ['IDS পোর্ট-স্ক্যানের প্যাটার্ন চিনে ফেলে, ফায়ারওয়াল ডাটাবেস/অ্যাডমিন পোর্টের প্যাকেট ফেলে দেয় ✕', 'IDS recognises the port-scan pattern; the firewall drops packets to database/admin ports ✕'],
      log: ['🛡️ ফায়ারওয়ালে স্ক্যান ব্লক', '🛡️ Scan blocked at firewall'] },
    { path: ['firewall','router'], hl: ['firewall'], status: 'block',
      text: ['Rate-limit চালু হয় — একই ঠিকানা থেকে অতিরিক্ত প্যাকেট আর ঢুকতে পারে না।', 'Rate-limiting kicks in — excess packets from that address can no longer get in.'],
      log: ['🚦 Rate-limit প্রয়োগ', '🚦 Rate-limit applied'] },
    { path: ['firewall','admin'], hl: ['admin'], status: 'ok',
      text: ['অ্যাডমিন অ্যালার্ট পায়, লগ দেখে নিশ্চিত হয় — ল্যাব নিরাপদ ✅', 'The admin gets an alert, checks the logs — lab is safe ✅'],
      log: ['📩 অ্যাডমিনকে অ্যালার্ট পাঠানো হয়েছে', '📩 Admin alerted'] } ] },
  { id: 'sim-msf', icon: '🎯', name: ['Metasploit ধারণা', 'Metasploit Concept'], steps: [
    { path: ['kali','router','firewall','mail'], hl: ['kali','mail'], status: 'danger',
      text: ['হ্যাকার পুরনো মেইল সার্ভিসের দুর্বলতায় এক্সপ্লয়েটের চেষ্টা পাঠায় (শুধু ধারণা)।', 'The hacker sends an exploit attempt at an old mail service weakness (concept only).'],
      log: ['⚠️ অস্বাভাবিক পেলোড শনাক্ত', '⚠️ Abnormal payload detected'] },
    { path: ['mail','firewall'], hl: ['firewall'], status: 'danger',
      text: ['IDS সিগনেচার মিলিয়ে অ্যালার্ট দেয় — আক্রমণের ধরন চেনা গেছে।', 'IDS matches the signature and alerts — the attack type is recognised.'],
      log: ['🚨 IDS অ্যালার্ট: পরিচিত আক্রমণ প্যাটার্ন', '🚨 IDS alert: known attack pattern'] },
    { path: ['kali','router','firewall'], hl: ['firewall'], status: 'block',
      text: ['ফায়ারওয়াল ওই সার্ভিসে বাইরের পথ বন্ধ করে দেয় — লাল প্যাকেট ঢালেই আটকে যায় ✕', 'The firewall closes the outside path to that service — red packets stop at the shield ✕'],
      log: ['🛡️ এক্সপ্লয়েট ফায়ারওয়ালে ব্লক', '🛡️ Exploit blocked at firewall'] },
    { path: ['admin','mail'], hl: ['admin','mail'], status: 'ok',
      text: ['অ্যাডমিন সার্ভিস প্যাচ করে — দুর্বলতাই শেষ, ল্যাব নিরাপদ ✅', 'The admin patches the service — weakness gone, lab safe ✅'],
      log: ['✅ প্যাচ সম্পন্ন, অ্যাডমিন নিশ্চিত', '✅ Patched, admin confirmed'] } ] },
  { id: 'sim-ddos', icon: '🌊', name: ['DDoS ফ্লাড ধারণা', 'DDoS Flood Concept'], steps: [
    { path: ['cloud','router','firewall'], hl: ['cloud','firewall'], status: 'danger',
      text: ['হাজারো ভুয়া রিকোয়েস্টের বন্যা আসছে — সার্ভারকে ব্যস্ত করে ফেলার চেষ্টা।', 'A flood of fake requests arrives — trying to overwhelm the server.'],
      log: ['⚠️ ট্রাফিক হঠাৎ অস্বাভাবিক বেড়েছে', '⚠️ Traffic spike detected'] },
    { path: ['firewall','web'], hl: ['firewall','web'], status: 'block',
      text: ['Rate-limit + ফায়ারওয়াল অতিরিক্ত ভুয়া ট্রাফিক ফেলে দেয় — লাল প্যাকেট ঢালে আটকায় ✕', 'Rate-limit + firewall drop the excess fake traffic — red packets stop at the shield ✕'],
      log: ['🛡️ ফ্লাড ট্রাফিক ব্লক / rate-limit', '🛡️ Flood traffic blocked / rate-limited'] },
    { path: ['user','firewall','web'], hl: ['user','web'], status: 'ok',
      text: ['আসল ব্যবহারকারীর রিকোয়েস্ট ঠিকই পৌঁছায় — ওয়েবসাইট চালু থাকে।', 'Real user requests still get through — the website stays up.'],
      log: ['✅ বৈধ ট্রাফিক স্বাভাবিক', '✅ Legitimate traffic normal'] },
    { path: ['firewall','admin'], hl: ['admin'], status: 'ok',
      text: ['অ্যাডমিন অ্যালার্ট পেয়ে মনিটর করে — আক্রমণ ব্যর্থ ✅', 'The admin is alerted and monitors — attack failed ✅'],
      log: ['📩 অ্যাডমিনকে অ্যালার্ট পাঠানো হয়েছে', '📩 Admin alerted'] } ] },
  { id: 'sim-pass', icon: '🔑', name: ['পাসওয়ার্ড অনুমান ধারণা', 'Password Guessing Concept'], steps: [
    { path: ['kali','router','firewall','web'], hl: ['kali','web'], status: 'danger',
      text: ['হ্যাকার বারবার ভুল পাসওয়ার্ড দিয়ে লগইনের চেষ্টা করছে।', 'The hacker keeps trying wrong passwords to log in.'],
      log: ['⚠️ বারবার ব্যর্থ লগইন শনাক্ত', '⚠️ Repeated failed logins detected'] },
    { path: ['web','firewall'], hl: ['web','firewall'], status: 'block',
      text: ['কয়েকবার ব্যর্থ হলেই অ্যাকাউন্ট লক + rate-limit — আর চেষ্টাই করা যায় না ✕', 'After a few failures: account lockout + rate-limit — no more tries allowed ✕'],
      log: ['🔒 লগইন লকআউট চালু', '🔒 Login lockout engaged'] },
    { path: ['kali','router','firewall'], hl: ['firewall'], status: 'block',
      text: ['পাসওয়ার্ড মিললেও 2FA কোড ছাড়া ঢোকা যায় না — দ্বিতীয় ঢাল আটকে দেয় ✕', 'Even a correct password cannot enter without the 2FA code — the second shield blocks it ✕'],
      log: ['🛡️ 2FA যাচাইয়ে ব্লক', '🛡️ Blocked by 2FA check'] },
    { path: ['web','admin'], hl: ['admin'], status: 'ok',
      text: ['অ্যাডমিন ও ব্যবহারকারী অ্যালার্ট পায়, পাসওয়ার্ড বদলে নেয় — অ্যাকাউন্ট নিরাপদ ✅', 'Admin and user get alerts and change the password — account safe ✅'],
      log: ['📩 অ্যালার্ট পাঠানো, পাসওয়ার্ড পরিবর্তন', '📩 Alert sent, password changed'] } ] },
]

const nodeById = (id) => NODES.find((n) => n.id === id)
// Cable anchor height per model so lines land on the device (rack top,
// desk monitors, router body, shield) instead of its centre/floor.
const ANCHOR_Y = { kali: 0.8, cloud: 1.3, router: 0.55, firewall: 1.4, web: 1.2, db: 1.3, mail: 1.2, admin: 0.8, user: 0.8 }

export default function Lab3d() {
  const { L, lang } = useLang()
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const [isFs, setIsFs] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState(null)
  const [scenarioId, setScenarioId] = useState(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const stateRef = useRef({})
  const camRef = useRef({ yaw: -0.28, pitch: 0.72, targetYaw: -0.28, targetPitch: 0.72, zoom: 1, focus: [0, 0, 0], targetFocus: [0, 0, 0], targetZoom: 1 })
  const animRef = useRef({ stepT: 0, last: 0 })
  const scenario = [...SCENARIOS, ...SIMS].find((s) => s.id === scenarioId) || null
  const [simPick, setSimPick] = useState('sim-nmap')
  const curStep = scenario ? scenario.steps[Math.min(step, scenario.steps.length - 1)] : null

  stateRef.current = { selected, scenario, step, playing, autoRotate, lang }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAutoRotate(false)
    const onFs = () => setIsFs(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return }
      if (expanded) { setExpanded(false); return }
      const el = stageRef.current
      if (el?.requestFullscreen) await el.requestFullscreen()
      else setExpanded(true)
    } catch { setExpanded((v) => !v) }
  }

  function pickNode(id) {
    setSelected(id)
    const n = nodeById(id)
    if (n) { camRef.current.targetFocus = [...n.pos]; camRef.current.targetZoom = 1.45 }
  }
  function resetView() {
    setSelected(null)
    camRef.current.targetFocus = [0, 0, 0]
    camRef.current.targetZoom = 1
    camRef.current.targetYaw = -0.28; camRef.current.targetPitch = 0.72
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
      W = Math.max(300, r.width); H = (document.fullscreenElement || r.height > 700) ? Math.max(340, r.height) : Math.max(340, Math.min(620, W * 0.62))
      canvas.width = W * dpr; canvas.height = H * dpr
      canvas.style.height = `${H}px`
    }
    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('fullscreenchange', resize)

    const project = (p, cam) => {
      const [fx, , fz] = cam.focus
      let x = p[0] - fx; let y = p[1]; let z = p[2] - fz
      const cy = Math.cos(cam.yaw); const sy = Math.sin(cam.yaw)
      const x1 = x * cy - z * sy; const z1 = x * sy + z * cy
      const cp = Math.cos(cam.pitch); const sp = Math.sin(cam.pitch)
      const y2 = y * cp - z1 * sp; const z2 = y * sp + z1 * cp
      const scale = Math.min(W / 14.2, H / 7.4) * cam.zoom
      const persp = 14 / (14 + z2)
      return { x: W / 2 + x1 * scale * persp, y: H * 0.54 - y2 * scale * persp, z: z2, s: scale * persp }
    }

    const draw = (now) => {
      const st = stateRef.current
      const cam = camRef.current
      const dt = Math.min(0.05, (now - (animRef.current.last || now)) / 1000)
      animRef.current.last = now
      if (st.autoRotate && !reduced && !dragRef.current) { cam.targetYaw += dt * 0.12; cam.yaw = cam.targetYaw }
      cam.yaw += (cam.targetYaw - cam.yaw) * 0.14
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.14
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
      // ---- premium room: back wall with panels/windows, reflective floor ----
      const wallPts = [[-6.4,0,-3.7],[6.4,0,-3.7],[6.4,3.4,-3.7],[-6.4,3.4,-3.7]].map(P)
      ctx.beginPath(); wallPts.forEach((q,i)=> i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)); ctx.closePath()
      const wallG = ctx.createLinearGradient(0,wallPts[3].y,0,wallPts[0].y)
      wallG.addColorStop(0,'#16233f'); wallG.addColorStop(.55,'#0e1830'); wallG.addColorStop(1,'#0a1122')
      ctx.fillStyle = wallG; ctx.fill()
      for (let i=0;i<7;i+=1){ const x=-6.4+i*2.13; const a=P([x,0,-3.69]), b=P([x,3.4,-3.69]);
        ctx.strokeStyle='rgba(125,211,252,.13)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke() }
      for (let i=0;i<5;i+=1){ const x=-5.4+i*2.7; const a=P([x,2.15,-3.68]), b=P([x+1.7,2.15,-3.68]), c=P([x+1.7,3.05,-3.68]), d=P([x,3.05,-3.68]);
        ctx.beginPath(); [a,b,c,d].forEach((q,j)=> j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)); ctx.closePath()
        const wg2=ctx.createLinearGradient(0,d.y,0,a.y); wg2.addColorStop(0,'rgba(56,189,248,.34)'); wg2.addColorStop(1,'rgba(56,189,248,.05)')
        ctx.fillStyle=wg2; ctx.fill(); ctx.strokeStyle='rgba(125,211,252,.4)'; ctx.stroke() }
      const floorPts = [[-6.4,0,-3.7],[6.4,0,-3.7],[6.4,0,3.8],[-6.4,0,3.8]].map(P)
      ctx.beginPath(); floorPts.forEach((q,i)=> i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)); ctx.closePath()
      const floorG = ctx.createLinearGradient(0,floorPts[0].y,0,floorPts[2].y)
      floorG.addColorStop(0,'#0d1830'); floorG.addColorStop(.5,'#12203f'); floorG.addColorStop(1,'#060b18')
      ctx.fillStyle=floorG; ctx.fill()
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
        const pa = P([a.pos[0], ANCHOR_Y[aId] ?? 0.7, a.pos[2]]); const pb = P([b.pos[0], ANCHOR_Y[bId] ?? 0.7, b.pos[2]])
        const active = hl.includes(aId) && hl.includes(bId)
        ctx.strokeStyle = active ? THEME.b : 'rgba(125,211,252,.38)'
        ctx.lineWidth = active ? 2.6 : 1.4
        ctx.shadowColor = active ? THEME.b : 'transparent'; ctx.shadowBlur = active ? 10 : 0
        const mx=(pa.x+pb.x)/2, my=Math.min(pa.y,pb.y)-Math.hypot(pb.x-pa.x,pb.y-pa.y)*0.07-8
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.quadraticCurveTo(mx,my,pb.x,pb.y); ctx.stroke()
        ctx.shadowBlur = 0
        if (!reduced) {
          for (let k = 0; k < 2; k += 1) {
            const f = ((t * 0.22 + k * 0.5 + (aId.length + bId.length) * 0.07) % 1)
            ctx.fillStyle = active ? '#fff' : 'rgba(165,243,252,.9)'
            ctx.beginPath()
            ctx.arc((1-f)*(1-f)*pa.x+2*(1-f)*f*mx+f*f*pb.x, (1-f)*(1-f)*pa.y+2*(1-f)*f*my+f*f*pb.y, active ? 3.4 : 2.2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // scenario packet
      if (st.scenario) {
        const s = st.scenario.steps[Math.min(st.step, st.scenario.steps.length - 1)]
        const pts = s.path.map((id) => { const n = nodeById(id); return [n.pos[0], ANCHOR_Y[id] ?? 0.7, n.pos[2]] })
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
            pos = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, pts[i][2] + (pts[i + 1][2] - pts[i][2]) * f]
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

      // defense-simulation effects: shield flash on block, DDoS flood dots
      if (st.scenario) {
        const s2 = st.scenario.steps[Math.min(st.step, st.scenario.steps.length - 1)]
        const fw = nodeById('firewall'); const fp = P([fw.pos[0], 1.4, fw.pos[2]])
        if (s2.status === 'block' || s2.status === 'danger') {
          const pulse = reduced ? 0.6 : 0.45 + 0.35 * Math.sin(now / 160)
          ctx.save(); ctx.globalAlpha = pulse; ctx.shadowColor = '#fb923c'; ctx.shadowBlur = 34
          ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 3
          ctx.beginPath(); ctx.arc(fp.x, fp.y, 46 + (reduced ? 0 : (now / 18) % 26), 0, Math.PI * 2); ctx.stroke()
          ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🛡️', fp.x, fp.y + 12); ctx.restore()
        }
        if (st.scenario.id === 'sim-ddos' && !reduced) {
          const cl = nodeById('cloud'); const cp2 = P([cl.pos[0], 1.3, cl.pos[2]])
          ctx.fillStyle = '#f87171'
          for (let i = 0; i < 26; i += 1) {
            const f = ((now / 900) + i / 26) % 1
            const jx = Math.sin(i * 12.9) * 26; const jy = Math.cos(i * 7.7) * 20
            ctx.beginPath(); ctx.arc(cp2.x + (fp.x - cp2.x) * f + jx * (1 - f), cp2.y + (fp.y - cp2.y) * f + jy, 2.6, 0, Math.PI * 2); ctx.fill()
          }
        }
      }
      // ---- premium detailed objects (web-drawn 3D, depth sorted) ----
      const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
      const poly=(pts,fill,stroke)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke()}}
      const isoBox=(x,y,w,h,d,front,top,side)=>{
        poly([[x,y-h],[x+d,y-h-d*.55],[x+w+d,y-h-d*.55],[x+w,y-h]],top,'rgba(255,255,255,.18)')
        poly([[x+w,y-h],[x+w+d,y-h-d*.55],[x+w+d,y-d*.55],[x+w,y]],side,'rgba(0,0,0,.35)')
        const g=ctx.createLinearGradient(x,y-h,x,y);g.addColorStop(0,front);g.addColorStop(1,'#0a0f1e')
        ctx.fillStyle=g;ctx.fillRect(x,y-h,w,h);ctx.strokeStyle='rgba(255,255,255,.22)';ctx.strokeRect(x,y-h,w,h)
      }
      const led=(x,y,c,on,r=1.8)=>{ctx.save();ctx.shadowColor=c;ctx.shadowBlur=on?7:0;ctx.fillStyle=on?c:'rgba(255,255,255,.18)';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
      const screen=(x,y,w,h,c,seed)=>{
        ctx.save();ctx.shadowColor=c;ctx.shadowBlur=14;rr(x,y,w,h,3);ctx.fillStyle='#06121f';ctx.fill();ctx.restore()
        ctx.strokeStyle=c;ctx.lineWidth=1.4;rr(x,y,w,h,3);ctx.stroke()
        for(let i=0;i<5;i+=1){const lw=w*(.35+((seed+i*37)%50)/90);ctx.fillStyle=i%2?c:'rgba(255,255,255,.75)';ctx.globalAlpha=.85;ctx.fillRect(x+4,y+5+i*(h-8)/5,lw,2)}
        ctx.globalAlpha=1
      }
      const personDesk=(n,hood,shirt,monitors)=>{
        // chair
        ctx.fillStyle='#111827';rr(-13,-52,26,34,8);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.25)';ctx.stroke()
        ctx.fillStyle='#1f2937';ctx.fillRect(-2,-20,4,14);poly([[-14,-4],[14,-4],[8,-1],[-8,-1]],'#111827')
        // person: hood/head, torso, arms to keyboard
        ctx.save();ctx.shadowColor=n.color;ctx.shadowBlur=10
        ctx.fillStyle=hood;ctx.beginPath();ctx.arc(0,-62,13,Math.PI*.95,Math.PI*2.05);ctx.lineTo(10,-46);ctx.lineTo(-10,-46);ctx.closePath();ctx.fill();ctx.restore()
        ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(0,-58,8.5,0,Math.PI*2);ctx.fill()
        ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(-8.5,-62,17,4) // visor/shadow
        const tg=ctx.createLinearGradient(0,-48,0,-16);tg.addColorStop(0,shirt);tg.addColorStop(1,'#0b1120')
        ctx.fillStyle=tg;rr(-14,-48,28,32,9);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.2)';ctx.stroke()
        ctx.strokeStyle=shirt;ctx.lineWidth=6;ctx.lineCap='round'
        ctx.beginPath();ctx.moveTo(-12,-38);ctx.quadraticCurveTo(-24,-28,-16,-20);ctx.stroke()
        ctx.beginPath();ctx.moveTo(12,-38);ctx.quadraticCurveTo(24,-28,16,-20);ctx.stroke()
        ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(-16,-20,3.4,0,Math.PI*2);ctx.arc(16,-20,3.4,0,Math.PI*2);ctx.fill()
        // desk (in front, lower)
        poly([[-42,-14],[42,-14],[52,-4],[-52,-4]],'#2b3a55','rgba(255,255,255,.25)')
        ctx.fillStyle='#16233c';ctx.fillRect(-52,-4,104,7);ctx.fillRect(-48,3,6,12);ctx.fillRect(42,3,6,12)
        // monitors on desk
        const mw=monitors===3?30:36
        for(let i=0;i<monitors;i+=1){const mx=(i-(monitors-1)/2)*(mw+5)-mw/2
          ctx.fillStyle='#0f172a';ctx.fillRect(mx+mw/2-2,-20,4,7)
          screen(mx,-52,mw,30,n.color,i*13+n.id.length)}
        // keyboard + mug + tower
        ctx.fillStyle='#0f172a';rr(-20,-12,40,6,2);ctx.fill()
        ctx.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<8;i+=1)ctx.fillRect(-17+i*4.6,-10.5,3,2)
        ctx.fillStyle='#f8fafc';rr(30,-13,7,8,2);ctx.fill();ctx.strokeStyle='#f8fafc';ctx.beginPath();ctx.arc(38,-9,3,-1.2,1.2);ctx.stroke()
        isoBox(46,14,13,30,6,'#1e293b','#334155','#0f172a');led(52,-10,n.color,Math.sin(t*4)>0,2);led(52,-4,'#4ade80',Math.sin(t*4+2)>0,1.6)
      }
      const serverRack=(n,big)=>{
        const w=big?44:38,h=big?92:80
        isoBox(-w/2,8,w,h,13,'#1c2a44','#3b5175','#0d1626')
        for(let i=0;i<6;i+=1){const y=-h+10+i*(h-16)/6
          ctx.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.28)';ctx.fillRect(-w/2+4,y,w-8,(h-16)/6-3)
          for(let v=0;v<4;v+=1){ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(-w/2+7+v*5,y+3,3,(h-16)/6-9)}
          led(w/2-8,y+6,n.color,Math.sin(t*3+i*1.7)>-0.2,2)
          led(w/2-14,y+6,'#4ade80',Math.sin(t*5+i*2.3)>0,1.6)}
        screen(-13,-h-16,26,15,n.color,n.id.length*7)
        ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(w/2+8,-h+14);ctx.quadraticCurveTo(w/2+22,-30,w/2+12,8);ctx.stroke()
        ctx.strokeStyle=n.color;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(w/2+8,-h+14);ctx.quadraticCurveTo(w/2+22,-30,w/2+12,8);ctx.stroke()
      }
      const drawObject=(n)=>{
        if(n.id==='kali') personDesk(n,'#111827','#1f1030',3)
        else if(n.id==='admin') personDesk(n,'#0ea5e9','#155e8a',2)
        else if(n.id==='user') personDesk(n,'#16a34a','#14532d',1)
        else if(n.id==='web'||n.id==='db') serverRack(n,n.id==='db')
        else if(n.id==='mail'){serverRack(n,false);ctx.font='20px system-ui';ctx.fillText('✉️',0,-96)}
        else if(n.id==='router'){
          for(let i=-1;i<=1;i+=1){ctx.strokeStyle='#e2e8f0';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(i*18,-18);ctx.lineTo(i*26,-66);ctx.stroke();led(i*26,-68,'#fbbf24',Math.sin(t*4+i)>0,3)}
          for(let i=0;i<3;i+=1){ctx.strokeStyle=`rgba(251,191,36,${.65-i*.18})`;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,-58,12+i*10+((t*14)%6),-2.25,-0.9);ctx.stroke()}
          isoBox(-36,10,72,24,16,'#24344f','#475e82','#101c30')
          for(let i=0;i<5;i+=1)led(-24+i*12,-4,i%2?'#4ade80':'#fbbf24',Math.sin(t*5+i*1.9)>-0.3,2.4)
          ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='800 8px system-ui';ctx.fillText('Wi-Fi 6 • ROUTER',0,4)
        }
        else if(n.id==='cloud'){
          const bob=reduced?0:Math.sin(t*1.4)*3
          ctx.save();ctx.translate(0,-46+bob);ctx.shadowColor='#7dd3fc';ctx.shadowBlur=24
          const cg=ctx.createLinearGradient(0,-34,0,22);cg.addColorStop(0,'#e0f2fe');cg.addColorStop(1,'#38bdf8')
          ctx.fillStyle=cg;ctx.beginPath()
          ctx.arc(-24,8,20,0,Math.PI*2);ctx.arc(0,-8,28,0,Math.PI*2);ctx.arc(26,8,21,0,Math.PI*2);ctx.arc(0,14,26,0,Math.PI*2);ctx.fill();ctx.restore()
          ctx.font='24px system-ui';ctx.fillText('🌐',0,-38+bob)
          for(let i=0;i<6;i+=1)led(-28+i*11,-8+((t*22+i*9)%22),'#bae6fd',true,1.8)
        }
        else if(n.id==='firewall'){
          // brick shield wall + big shield
          for(let rI=0;rI<5;rI+=1)for(let cI=0;cI<4;cI+=1){ctx.fillStyle=(rI+cI)%2?'rgba(251,146,60,.20)':'rgba(251,146,60,.10)';ctx.fillRect(-38+cI*19+(rI%2)*8,-78+rI*16,17,14)}
          ctx.save();ctx.shadowColor='#fb923c';ctx.shadowBlur=24
          poly([[0,-88],[30,-76],[30,-38],[0,-8],[-30,-38],[-30,-76]],'rgba(124,45,18,.92)','#fdba74');ctx.restore()
          poly([[0,-80],[23,-71],[23,-40],[0,-16],[-23,-40],[-23,-71]],'rgba(251,146,60,.28)','#ffedd5')
          ctx.strokeStyle='#fff7ed';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round'
          ctx.beginPath();ctx.moveTo(-11,-50);ctx.lineTo(-3,-41);ctx.lineTo(13,-62);ctx.stroke()
        }
      }
      const projected = NODES.map((n) => ({ n, p: P([n.pos[0], 0, n.pos[2]]) }))
        .sort((a, b) => b.p.z - a.p.z)
      hitRef.current = []
      for (const { n, p } of projected) {
        const isSel = st.selected === n.id
        const isHl = hl.includes(n.id)
        const k = Math.max(.62, Math.min(1.35, p.s / 62))
        // reflection + shadow on floor
        const refl=ctx.createRadialGradient(p.x,p.y,2,p.x,p.y,58*k)
        refl.addColorStop(0,n.color+'55');refl.addColorStop(1,'rgba(0,0,0,0)')
        ctx.fillStyle=refl;ctx.beginPath();ctx.ellipse(p.x,p.y+4,58*k,15*k,0,0,Math.PI*2);ctx.fill()
        ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(p.x,p.y+3,42*k,10*k,0,0,Math.PI*2);ctx.fill()
        ctx.strokeStyle=n.color;ctx.globalAlpha=isSel||isHl?.95:.4;ctx.lineWidth=isSel?2.6:1.4
        ctx.beginPath();ctx.ellipse(p.x,p.y+3,50*k,13*k,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1
        ctx.save();ctx.translate(p.x,p.y);ctx.scale(k,k);ctx.textAlign='center'
        if(isSel||isHl){ctx.save();ctx.shadowColor=n.color;ctx.shadowBlur=26;ctx.strokeStyle=n.color;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,-42,58,52,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
        drawObject(n)
        ctx.restore()
        // label pill
        const label = st.lang === 'en' ? n.name[1] : n.name[0]
        ctx.font = `800 ${Math.max(10, Math.min(13, W / 88))}px system-ui, sans-serif`
        const tw = ctx.measureText(label).width + 20
        const ly = p.y + 20*k
        ctx.fillStyle = isSel||isHl ? n.color : 'rgba(5,10,24,.88)'
        rr(p.x-tw/2, ly-11, tw, 21, 10); ctx.fill()
        ctx.strokeStyle=n.color;ctx.lineWidth=1.2;rr(p.x-tw/2, ly-11, tw, 21, 10);ctx.stroke()
        ctx.fillStyle = isSel||isHl ? '#0b1120' : '#fff'
        ctx.textAlign='center';ctx.fillText(label, p.x, ly+4)
        hitRef.current.push({ id: n.id, x: p.x, y: p.y-42*k, r: 62*k })
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); document.removeEventListener('fullscreenchange', resize) }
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
        camRef.current.targetZoom = Math.max(0.7, Math.min(2.2, camRef.current.targetZoom * (d / dragRef.current.pinch)))
      }
      if (dragRef.current) { dragRef.current.pinch = d; dragRef.current.moved = 99 }
      return
    }
    if (!dragRef.current) return
    const dx = e.clientX - prev.x; const dy = e.clientY - prev.y
    dragRef.current.moved += Math.abs(dx) + Math.abs(dy)
    camRef.current.targetYaw += dx * 0.009
    camRef.current.targetPitch = Math.max(0.32, Math.min(1.12, camRef.current.targetPitch - dy * 0.0075))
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
    camRef.current.targetZoom = Math.max(0.7, Math.min(2.2, camRef.current.targetZoom * (e.deltaY < 0 ? 1.1 : 0.9)))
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

      <div ref={stageRef} className={`lab3d-stage reveal visible${expanded ? ' expanded' : ''}`}>
        <canvas ref={canvasRef} className="lab3d-canvas"
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}
          aria-label={L('ইন্টারঅ্যাক্টিভ 3D ল্যাব নেটওয়ার্ক', 'Interactive 3D lab network')} />
        <div className="lab3d-controls">
          <button type="button" onClick={() => { camRef.current.targetZoom = Math.min(2.2, camRef.current.targetZoom * 1.2) }} aria-label="Zoom in">＋</button>
          <button type="button" onClick={() => { camRef.current.targetZoom = Math.max(0.7, camRef.current.targetZoom * 0.83) }} aria-label="Zoom out">－</button>
          <button type="button" className={autoRotate ? 'on' : ''} onClick={() => setAutoRotate((v) => !v)}>
            {autoRotate ? '⏸' : '▶'} {L('ঘূর্ণন', 'Rotate')}
          </button>
          <button type="button" onClick={resetView}>⟲ {L('রিসেট ভিউ', 'Reset view')}</button>
          <button type="button" className={isFs || expanded ? 'on' : ''} onClick={toggleFullscreen}>
            {isFs || expanded ? `⛶ ${L('ফুলস্ক্রিন বন্ধ', 'Exit fullscreen')}` : `⛶ ${L('ফুলস্ক্রিন', 'Fullscreen')}`}
          </button>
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
          <h2>🛡️ {L('ডিফেন্স সিমুলেশন', 'Defense Simulation')}</h2>
          <div className="lab3d-scenarios">
            {SIMS.map((s) => (
              <button key={s.id} type="button" className={simPick === s.id ? 'on' : ''}
                onClick={() => setSimPick(s.id)}>
                {s.icon} {pick(s.name)}
              </button>
            ))}
          </div>
          <button type="button" className="lab3d-start" onClick={() => startScenario(simPick)}>
            ▶ {L('সিমুলেশন শুরু', 'Start Simulation')}
          </button>
          {scenario && scenario.id.startsWith('sim-') && (
            <div className="lab3d-log" aria-live="polite">
              <strong>📋 {L('স্ট্যাটাস লগ', 'Status Log')}</strong>
              {scenario.steps.slice(0, step + 1).map((st2, i) => (
                <p key={i} className={i === step ? 'now' : ''}>{pick(st2.log)}</p>
              ))}
              {!playing && step >= scenario.steps.length - 1 && (
                <p className="done">🏁 {L('সিমুলেশন শেষ — আক্রমণ ব্লক, ল্যাব নিরাপদ ✅', 'Simulation complete — attack blocked, lab safe ✅')}</p>
              )}
            </div>
          )}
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
