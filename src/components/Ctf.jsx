import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { THEME } from '../theme.js'
import { confettiBurst, playSfx } from './Fx.jsx'

// CTF + Quiz (2026-12-24): beginner challenges + cyber MCQ, playable in
// Bangla and English. RANDOMIZED per load/refresh (Rahad): CTF flags are
// generated procedurally with random words/numbers/keys, quiz picks 15
// from a 65-question pool with shuffled options — not the same for
// everyone. Score lives only within the current set/session (no
// localStorage carry-over). Score share = downloadable PNG image.

function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function freshSeed() {
  // New random seed every load/refresh; 40s time bucket mixed in so the
  // set also rotates with time. Random part => different per visitor.
  const bucket = Math.floor(Date.now() / 40000)
  const rand = Math.floor(Math.random() * 0xffffffff)
  return (rand ^ Math.imul(bucket, 2654435761)) >>> 0
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)]
function shuffled(rng, arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const WORDS_A = ['shadow', 'cyber', 'dark', 'ghost', 'neon', 'silent', 'rapid', 'hidden', 'crimson', 'quantum', 'pixel', 'storm', 'iron', 'velvet', 'cosmic', 'rogue', 'binary', 'stealth', 'turbo', 'lunar', 'solar', 'alpha', 'omega', 'delta', 'cipher', 'vector', 'phantom', 'tiger', 'falcon', 'cobra']
const WORDS_B = ['hunter', 'master', 'runner', 'keeper', 'walker', 'breaker', 'finder', 'rider', 'smith', 'guard', 'seeker', 'coder', 'hacker', 'ninja', 'wizard', 'pirate', 'knight', 'dragon', 'wolf', 'eagle', 'shark', 'viper', 'fox', 'bear', 'lion', 'storm', 'blade', 'shield', 'spark', 'wave']

const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', _: '..--.-' }
const shiftLetters = (s, n) => s.replace(/[a-z]/gi, (ch) => {
  const base = ch <= 'Z' ? 65 : 97
  return String.fromCharCode(((ch.charCodeAt(0) - base + n) % 26 + 26) % 26 + base)
})
const toHex = (s) => [...s].map((ch) => ch.charCodeAt(0).toString(16).padStart(2, '0')).join('')

function makeChallenges(rng) {
  const used = new Set()
  const inner = () => {
    let v
    do {
      v = `${pick(rng, WORDS_A)}_${pick(rng, WORDS_B)}`
      if (rng() < 0.55) v += Math.floor(rng() * 90 + 10)
    } while (used.has(v))
    used.add(v)
    return v
  }
  const pts = (base) => base + (Math.floor(rng() * 5) - 2) * 5
  const caesarShift = 2 + Math.floor(rng() * 8) // 2..9
  const xorKey = pick(rng, [0x2a, 0x13, 0x37, 0x55, 0x1f, 0x42, 0x6d])
  const xorHex = xorKey.toString(16).toUpperCase().padStart(2, '0')
  const F = () => `DW{${inner()}}`
  const flags = { b64: F(), caesar: F(), hex: F(), hidden: F(), reverse: F(), rot13: F(), binary: F(), morse: F(), url: F(), xor: F() }
  const caesarInner = flags.caesar.slice(3, -1)
  const morseInner = flags.morse.slice(3, -1)
  const urlData = [...flags.url].map((ch) => {
    if (ch === '{') return '%7B'
    if (ch === '}') return '%7D'
    if (/[a-z]/.test(ch) && rng() < 0.35) return '%' + ch.charCodeAt(0).toString(16).toUpperCase()
    return ch
  }).join('')

  return [
    { id: 'b64', pts: pts(50), title: ['Base64 রহস্য', 'Base64 Mystery'], flag: flags.b64,
      desc: ['নিচের লেখাটা Base64 এনকোড করা। ডিকোড করলেই ফ্ল্যাগ পাবে। ইউটিলিটি পেজের Base64 টুলও ব্যবহার করতে পারো!',
             'This text is Base64-encoded. Decode it to get the flag. The Base64 tool on the Utilities page can help!'],
      data: btoa(flags.b64),
      hint: ['Base64 লেখা সাধারণত = দিয়ে শেষ হয়।', 'Base64 text usually ends with =.'] },
    { id: 'caesar', pts: pts(60), title: ['সিজার সাইফার', 'Caesar Cipher'], flag: flags.caesar,
      desc: [`প্রতিটা অক্ষর ${caesarShift} ঘর এগিয়ে সরানো হয়েছে। আসল ফ্ল্যাগের ভেতরের অংশটা বের করো: DW{...}`,
             `Every letter is shifted ${caesarShift} places forward. Recover the inside of the flag: DW{...}`],
      data: shiftLetters(caesarInner, caesarShift),
      hint: [`${caesarShift} ঘর পেছনে যাও।`, `Shift ${caesarShift} places back.`] },
    { id: 'hex', pts: pts(70), title: ['Hex শিকারি', 'Hex Hunter'], flag: flags.hex,
      desc: ['এটা হেক্সাডেসিমালে লেখা ফ্ল্যাগ। প্রতিটা জোড়া একটা করে অক্ষর।',
             'This is the flag written in hexadecimal. Each pair is one character.'],
      data: toHex(flags.hex),
      hint: ['44 = D, 57 = W, 7b = { …', '44 = D, 57 = W, 7b = { …'] },
    { id: 'hidden', pts: pts(80), title: ['লুকানো লেখা', 'Hidden Text'], flag: flags.hidden,
      desc: ['ফ্ল্যাগটা এই কার্ডেই কোথাও লুকিয়ে আছে — চোখের সামনেই, কিন্তু দেখা যাচ্ছে না। লেখাটা সিলেক্ট করে দেখো!',
             'The flag is hidden somewhere in this card — in plain sight, but invisible. Try selecting the text!'],
      data: '', hidden: flags.hidden,
      hint: ['মাউস দিয়ে কার্ডের লেখা সিলেক্ট/হাইলাইট করো।', 'Select/highlight the text in this card with your mouse.'] },
    { id: 'reverse', pts: pts(50), title: ['উল্টো দুনিয়া', 'Reverse World'], flag: flags.reverse,
      desc: ['ফ্ল্যাগটা উল্টো করে লেখা আছে। সোজা করলেই পেয়ে যাবে।',
             'The flag is written backwards. Flip it around.'],
      data: [...flags.reverse].reverse().join(''),
      hint: ['শেষ থেকে পড়া শুরু করো।', 'Start reading from the end.'] },
    { id: 'rot13', pts: pts(60), title: ['ROT13', 'ROT13'], flag: flags.rot13,
      desc: ['প্রতিটা অক্ষর ১৩ ঘর সরানো (ROT13)। ডিকোড করো!',
             'Every letter is rotated by 13 (ROT13). Decode it!'],
      data: shiftLetters(flags.rot13, 13),
      hint: ['Q → D, J → W। ROT13 দুইবার করলে আসলটা ফিরে আসে।', 'Q → D, J → W. Applying ROT13 twice returns the original.'] },
    { id: 'binary', pts: pts(90), title: ['বাইনারি বস', 'Binary Boss'], flag: flags.binary,
      desc: ['কম্পিউটারের ভাষায় (বাইনারি) লেখা ফ্ল্যাগ। প্রতিটা ৮ বিট = একটা অক্ষর।',
             'The flag in computer language (binary). Every 8 bits = one character.'],
      data: [...flags.binary].map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0')).join(' '),
      hint: ['01000100 = 68 = D', '01000100 = 68 = D'] },
    { id: 'morse', pts: pts(90), title: ['মোর্স কোড', 'Morse Code'], flag: flags.morse,
      desc: ['মোর্স কোডে ফ্ল্যাগের ভেতরের অংশ: DW{...}। ডট-ড্যাশ ডিকোড করো।',
             'The inside of the flag in Morse code: DW{...}. Decode the dots and dashes.'],
      data: [...morseInner].map((ch) => MORSE[ch]).join(' '),
      hint: ['.- = a, -... = b, -.-. = c …', '.- = a, -... = b, -.-. = c …'] },
    { id: 'url', pts: pts(50), title: ['URL এনকোডিং', 'URL Encoding'], flag: flags.url,
      desc: ['URL-এ যেভাবে বিশেষ চিহ্ন লেখা হয়, সেভাবে ফ্ল্যাগটা লেখা। %7B মানে কী?',
             'The flag is written the way special characters appear in URLs. What does %7B mean?'],
      data: urlData,
      hint: ['%7B = { আর %7D = }', '%7B = { and %7D = }'] },
    { id: 'xor', pts: pts(120), title: ['XOR চ্যালেঞ্জ', 'XOR Challenge'], flag: flags.xor,
      desc: [`সবচেয়ে কঠিনটা! ফ্ল্যাগের প্রতিটা বাইটের সঙ্গে 0x${xorHex} দিয়ে XOR করে হেক্সে লেখা হয়েছে। আবার XOR করলেই ফ্ল্যাগ ফিরবে।`,
             `The hardest one! Each flag byte was XORed with 0x${xorHex} and written as hex. XOR again to get the flag back.`],
      data: [...flags.xor].map((ch) => (ch.charCodeAt(0) ^ xorKey).toString(16).padStart(2, '0')).join(''),
      hint: [`প্রথম বাইট XOR 0x${xorHex} = D (0x44)`, `First byte XOR 0x${xorHex} = D (0x44)`] },
  ]
}

// Quiz pool: [question[bn,en], opt1..opt4 [bn,en], correctIndex]
const QUIZ_POOL = [
  [['ফিশিং কী?', 'What is phishing?'], ['ভুয়া মেসেজ/সাইট দিয়ে তথ্য চুরি', 'Stealing info with fake messages/sites'], ['মাছ ধরা', 'Catching fish'], ['ভাইরাসের নাম', 'A virus name'], ['ওয়াই-ফাই হ্যাক', 'Wi-Fi hacking'], 0],
  [['শক্তিশালী পাসওয়ার্ড কোনটা?', 'Which is a strong password?'], ['123456', '123456'], ['rahad123', 'rahad123'], ['Tr0ub4dor&3!xK', 'Tr0ub4dor&3!xK'], ['password', 'password'], 2],
  [['2FA মানে কী?', 'What does 2FA mean?'], ['দুইটা ফোন', 'Two phones'], ['দুই ধাপের যাচাই', 'Two-factor authentication'], ['দুইটা পাসওয়ার্ড', 'Two passwords'], ['ফ্রি অ্যাকাউন্ট', 'Free account'], 1],
  [['Nmap দিয়ে কী করা হয়?', 'What is Nmap used for?'], ['ভিডিও এডিট', 'Video editing'], ['নেটওয়ার্ক স্ক্যান', 'Network scanning'], ['পাসওয়ার্ড ক্র্যাক', 'Password cracking'], ['ছবি আঁকা', 'Drawing'], 1],
  [['HTTPS-এ S মানে?', 'In HTTPS, S means?'], ['Speed', 'Speed'], ['Secure', 'Secure'], ['Server', 'Server'], ['Super', 'Super'], 1],
  [['ম্যালওয়্যার কী?', 'What is malware?'], ['ভালো সফটওয়্যার', 'Good software'], ['ক্ষতিকর সফটওয়্যার', 'Malicious software'], ['গেম', 'A game'], ['অ্যান্টিভাইরাস', 'Antivirus'], 1],
  [['VPN কী করে?', 'What does a VPN do?'], ['ইন্টারনেট ফ্রি করে', 'Makes internet free'], ['কানেকশন এনক্রিপ্ট করে IP লুকায়', 'Encrypts connection, hides IP'], ['ফোন চার্জ দেয়', 'Charges phone'], ['ভাইরাস মারে', 'Kills viruses'], 1],
  [['SQL Injection কোথায় হয়?', 'Where does SQL Injection happen?'], ['ডেটাবেস ইনপুটে', 'Database input'], ['মনিটরে', 'Monitor'], ['কীবোর্ডে', 'Keyboard'], ['প্রিন্টারে', 'Printer'], 0],
  [['Kali Linux কীসের জন্য বিখ্যাত?', 'Kali Linux is famous for?'], ['গেমিং', 'Gaming'], ['পেনিট্রেশন টেস্টিং টুলস', 'Penetration testing tools'], ['ভিডিও এডিটিং', 'Video editing'], ['অফিস কাজ', 'Office work'], 1],
  [['OTP কাকে দেওয়া উচিত?', 'Who should you give your OTP to?'], ['ব্যাংকের ফোন করা লোককে', 'Bank caller'], ['কাউকেই না', 'Nobody'], ['বন্ধুকে', 'Friend'], ['ডেলিভারি ম্যানকে', 'Delivery man'], 1],
  [['Firewall-এর কাজ?', 'What does a firewall do?'], ['আগুন নেভানো', 'Puts out fire'], ['অনুমোদনহীন ট্র্যাফিক আটকানো', 'Blocks unauthorized traffic'], ['স্পিড বাড়ানো', 'Speeds up'], ['ব্যাকআপ রাখা', 'Backup'], 1],
  [['Base64 কি এনক্রিপশন?', 'Is Base64 encryption?'], ['হ্যাঁ', 'Yes'], ['না, শুধু এনকোডিং', 'No, just encoding'], ['মাঝে মাঝে', 'Sometimes'], ['শুধু ছবিতে', 'Only images'], 1],
  [['Ransomware কী করে?', 'What does ransomware do?'], ['ফাইল লক করে মুক্তিপণ চায়', 'Locks files, demands ransom'], ['ফ্রি টাকা দেয়', 'Gives free money'], ['স্পিড বাড়ায়', 'Speeds up'], ['ব্যাকআপ নেয়', 'Backs up'], 0],
  [['পাবলিক Wi-Fi-তে সবচেয়ে নিরাপদ?', 'Safest on public Wi-Fi?'], ['ব্যাংকিং করা', 'Banking'], ['VPN ব্যবহার করা', 'Using a VPN'], ['পাসওয়ার্ড শেয়ার', 'Sharing password'], ['সব খোলা রাখা', 'Leaving everything open'], 1],
  [['Ethical hacking মানে?', 'Ethical hacking means?'], ['অনুমতি ছাড়া হ্যাক', 'Hacking without permission'], ['অনুমতি নিয়ে নিরাপত্তা টেস্ট', 'Security testing with permission'], ['ফ্রি ইন্টারনেট', 'Free internet'], ['গেম হ্যাক', 'Game hacks'], 1],
  [['IP Address কী?', 'What is an IP address?'], ['ডিভাইসের নেটওয়ার্ক ঠিকানা', 'Network address of a device'], ['ইমেইল ঠিকানা', 'Email address'], ['বাসার ঠিকানা', 'Home address'], ['পাসওয়ার্ড', 'A password'], 0],
  [['Wireshark দিয়ে কী দেখা যায়?', 'What does Wireshark show?'], ['নেটওয়ার্ক প্যাকেট', 'Network packets'], ['ছবি', 'Photos'], ['ভিডিও', 'Videos'], ['গান', 'Songs'], 0],
  [['Hash ফাংশনের বৈশিষ্ট্য?', 'Property of a hash function?'], ['উল্টানো যায়', 'Reversible'], ['একমুখী (one-way)', 'One-way'], ['পাসওয়ার্ড দেখায়', 'Shows password'], ['ফাইল বড় করে', 'Makes files bigger'], 1],
  [['Brute force আক্রমণ মানে?', 'Brute force attack means?'], ['সব সম্ভাবনা চেষ্টা করা', 'Trying every possibility'], ['জোরে ধাক্কা', 'Pushing hard'], ['ভাইরাস পাঠানো', 'Sending virus'], ['ইমেইল পাঠানো', 'Sending email'], 0],
  [['XSS-এর পূর্ণরূপ?', 'XSS stands for?'], ['Cross-Site Scripting', 'Cross-Site Scripting'], ['Extra Secure System', 'Extra Secure System'], ['X-ray Scan System', 'X-ray Scan System'], ['XML Style Sheet', 'XML Style Sheet'], 0],
  [['DDoS আক্রমণে কী হয়?', 'In a DDoS attack?'], ['সার্ভারে অতিরিক্ত ট্র্যাফিক পাঠিয়ে ডাউন করা', 'Server flooded with traffic'], ['পাসওয়ার্ড চুরি', 'Password stolen'], ['ফাইল ডিলিট', 'Files deleted'], ['মনিটর বন্ধ', 'Monitor off'], 0],
  [['সোশ্যাল ইঞ্জিনিয়ারিং কী?', 'What is social engineering?'], ['মানুষকে ঠকিয়ে তথ্য নেওয়া', 'Tricking people to get info'], ['ব্রিজ বানানো', 'Building bridges'], ['সোশ্যাল মিডিয়া চালানো', 'Running social media'], ['গেম খেলা', 'Playing games'], 0],
  [['Port 443 কোন সার্ভিসের?', 'Port 443 is for?'], ['HTTP', 'HTTP'], ['HTTPS', 'HTTPS'], ['FTP', 'FTP'], ['SSH', 'SSH'], 1],
  [['SSH-এর ডিফল্ট পোর্ট?', 'Default SSH port?'], ['21', '21'], ['22', '22'], ['80', '80'], ['3306', '3306'], 1],
  [['DNS-এর কাজ?', 'What does DNS do?'], ['ডোমেইন নামকে IP-তে বদলানো', 'Turns domain names into IPs'], ['ভাইরাস মারা', 'Kills viruses'], ['ফাইল কমপ্রেস', 'Compresses files'], ['ইমেইল পাঠানো', 'Sends email'], 0],
  [['Trojan কী?', 'What is a Trojan?'], ['ভালো সেজে থাকা ক্ষতিকর প্রোগ্রাম', 'Malicious program disguised as good'], ['ঘোড়া', 'A horse'], ['অ্যান্টিভাইরাস', 'Antivirus'], ['ব্রাউজার', 'A browser'], 0],
  [['Keylogger কী রেকর্ড করে?', 'A keylogger records?'], ['কীবোর্ডের চাপ', 'Keystrokes'], ['গান', 'Music'], ['ছবি', 'Photos'], ['তাপমাত্রা', 'Temperature'], 0],
  [['Cookie (ওয়েব) কী?', 'What is a web cookie?'], ['ব্রাউজারে সেভ ছোট তথ্য', 'Small data saved in browser'], ['বিস্কুট', 'A biscuit'], ['ভাইরাস', 'A virus'], ['পাসওয়ার্ড', 'A password'], 0],
  [['SSL সার্টিফিকেট কেন লাগে?', 'Why is an SSL certificate needed?'], ['ওয়েবসাইটের কানেকশন এনক্রিপ্ট করতে', 'To encrypt website connection'], ['স্পিড বাড়াতে', 'To speed up'], ['ডিজাইন সুন্দর করতে', 'For design'], ['বিজ্ঞাপনের জন্য', 'For ads'], 0],
  [['Phishing ইমেইল চেনার উপায়?', 'How to spot a phishing email?'], ['ভুয়া সেন্ডার আর সন্দেহজনক লিংক', 'Fake sender and suspicious link'], ['সুন্দর ডিজাইন', 'Nice design'], ['বড় ফন্ট', 'Big font'], ['ছবি থাকা', 'Having images'], 0],
  [['Malware ছড়ানোর সাধারণ মাধ্যম?', 'Common malware spread method?'], ['সন্দেহজনক অ্যাটাচমেন্ট/লিংক', 'Suspicious attachments/links'], ['বই', 'Books'], ['রেডিও', 'Radio'], ['টিভি', 'TV'], 0],
  [['পাসওয়ার্ড ম্যানেজারের সুবিধা?', 'Benefit of a password manager?'], ['সব সাইটে আলাদা শক্ত পাসওয়ার্ড রাখা যায়', 'Unique strong password per site'], ['ইন্টারনেট ফ্রি', 'Free internet'], ['ফোন দ্রুত হয়', 'Phone gets faster'], ['ব্যাটারি বাঁচে', 'Saves battery'], 0],
  [['WPA2/WPA3 কীসের নিরাপত্তা?', 'WPA2/WPA3 secures?'], ['Wi-Fi', 'Wi-Fi'], ['ব্লুটুথ', 'Bluetooth'], ['USB', 'USB'], ['প্রিন্টার', 'Printer'], 0],
  [['Metasploit কী?', 'What is Metasploit?'], ['পেনিট্রেশন টেস্টিং ফ্রেমওয়ার্ক', 'Penetration testing framework'], ['গেম', 'A game'], ['ব্রাউজার', 'A browser'], ['অ্যান্টিভাইরাস', 'Antivirus'], 0],
  [['Burp Suite দিয়ে কী টেস্ট হয়?', 'Burp Suite tests?'], ['ওয়েব অ্যাপ্লিকেশন', 'Web applications'], ['হার্ডওয়্যার', 'Hardware'], ['নেটওয়ার্ক কেবল', 'Network cables'], ['প্রিন্টার', 'Printers'], 0],
  [['SQLMap কীসের টুল?', 'SQLMap is a tool for?'], ['SQL Injection টেস্টিং', 'SQL Injection testing'], ['ছবি এডিট', 'Photo editing'], ['গান শোনা', 'Music'], ['চ্যাট করা', 'Chatting'], 0],
  [['Hydra টুল কী করে?', 'What does Hydra do?'], ['লগইন ব্রুট-ফোর্স টেস্ট', 'Login brute-force testing'], ['পানি দেয়', 'Waters plants'], ['ভিডিও বানায়', 'Makes videos'], ['ব্যাকআপ নেয়', 'Backs up'], 0],
  [['John the Ripper কীসের জন্য?', 'John the Ripper is for?'], ['পাসওয়ার্ড হ্যাশ ক্র্যাক টেস্ট', 'Password hash cracking tests'], ['কাপড় ছেঁড়া', 'Tearing clothes'], ['রান্না', 'Cooking'], ['ড্রাইভিং', 'Driving'], 0],
  [['OSINT মানে?', 'OSINT means?'], ['ওপেন সোর্স থেকে তথ্য সংগ্রহ', 'Open-source intelligence'], ['গোপন হ্যাক', 'Secret hack'], ['ভাইরাসের নাম', 'Virus name'], ['গেম মোড', 'Game mode'], 0],
  [['Zero-day vulnerability কী?', 'What is a zero-day vulnerability?'], ['আবিষ্কারের আগেই অজানা দুর্বলতা, প্যাচ নেই', 'Unknown flaw with no patch yet'], ['শূন্য দিনের ছুটি', 'Zero days leave'], ['ফ্রি সফটওয়্যার', 'Free software'], ['পুরনো বাগ', 'Old bug'], 0],
  [['Patch মানে কী?', 'What is a patch?'], ['নিরাপত্তা আপডেট/মেরামত', 'Security update/fix'], ['কাপড়ের তালি', 'Cloth patch'], ['গেমের ম্যাপ', 'Game map'], ['পাসওয়ার্ড', 'A password'], 0],
  [['Botnet কী?', 'What is a botnet?'], ['নিয়ন্ত্রিত সংক্রমিত ডিভাইসের নেটওয়ার্ক', 'Network of controlled infected devices'], ['রোবটের দোকান', 'Robot shop'], ['চ্যাট অ্যাপ', 'Chat app'], ['গেম সার্ভার', 'Game server'], 0],
  [['Spoofing মানে?', 'Spoofing means?'], ['ভুয়া পরিচয় ধারণ করা', 'Faking identity'], ['ঘুমানো', 'Sleeping'], ['দৌড়ানো', 'Running'], ['রান্না করা', 'Cooking'], 0],
  [['Man-in-the-middle আক্রমণে?', 'In a man-in-the-middle attack?'], ['মাঝখানে বসে ট্র্যাফিক পড়া/বদলানো', 'Traffic intercepted in the middle'], ['মাঝখানে দাঁড়ানো', 'Standing in middle'], ['ফোন বন্ধ', 'Phone off'], ['ব্যাটারি শেষ', 'Battery dead'], 0],
  [['Encryption-এর মূল উদ্দেশ্য?', 'Main purpose of encryption?'], ['তথ্য গোপন রাখা', 'Keeping data secret'], ['ফাইল বড় করা', 'Making files bigger'], ['স্পিড বাড়ানো', 'Speeding up'], ['ডিজাইন করা', 'Designing'], 0],
  [['Public key / Private key কোন এনক্রিপশনে?', 'Public/private keys are used in?'], ['Asymmetric encryption', 'Asymmetric encryption'], ['Symmetric encryption', 'Symmetric encryption'], ['Hashing', 'Hashing'], ['Encoding', 'Encoding'], 0],
  [['সবচেয়ে নিরাপদ পাসওয়ার্ড অভ্যাস?', 'Safest password habit?'], ['প্রতি সাইটে আলাদা পাসওয়ার্ড + 2FA', 'Unique password per site + 2FA'], ['একই পাসওয়ার্ড সবখানে', 'Same password everywhere'], ['জন্মতারিখ ব্যবহার', 'Using birthdate'], ['নোটে লিখে রাখা', 'Writing on a note'], 0],
  [['Incognito মোড কী লুকায় না?', 'Incognito mode does NOT hide?'], ['ISP/ওয়েবসাইটের কাছে তোমার কার্যকলাপ', 'Your activity from ISP/websites'], ['লোকাল হিস্টরি', 'Local history'], ['কুকি সেভ', 'Cookie saving'], ['ডাউনলোড লিস্ট', 'Download list'], 0],
  [['Tor ব্রাউজার কী করে?', 'What does Tor browser do?'], ['ট্র্যাফিক অনেক রিলে ঘুরিয়ে পরিচয় লুকায়', 'Routes traffic through relays to hide identity'], ['স্পিড বাড়ায়', 'Speeds up'], ['ভাইরাস মারে', 'Kills viruses'], ['ফ্রি গেম দেয়', 'Gives free games'], 0],
  [['Bug bounty প্রোগ্রাম কী?', 'What is a bug bounty program?'], ['বাগ খুঁজে দিলে পুরস্কার', 'Rewards for reporting bugs'], ['পোকা ধরা', 'Catching insects'], ['ফ্রি ফোন', 'Free phone'], ['গেম প্রতিযোগিতা', 'Game contest'], 0],
  [['CTF মানে?', 'CTF means?'], ['Capture The Flag', 'Capture The Flag'], ['Catch The Fish', 'Catch The Fish'], ['Cyber Team Force', 'Cyber Team Force'], ['Computer Test File', 'Computer Test File'], 0],
  [['Linux-এ sudo কী করে?', 'What does sudo do in Linux?'], ['অ্যাডমিন (root) ক্ষমতায় কমান্ড চালায়', 'Runs command with admin (root) power'], ['ফোন বন্ধ করে', 'Turns off phone'], ['গান বাজায়', 'Plays music'], ['ছবি তোলে', 'Takes photo'], 0],
  [['chmod +x কী করে?', 'What does chmod +x do?'], ['ফাইলকে এক্সিকিউটেবল করে', 'Makes file executable'], ['ফাইল ডিলিট করে', 'Deletes file'], ['ফাইল লুকায়', 'Hides file'], ['ফাইল বড় করে', 'Makes file bigger'], 0],
  [['MAC address কী?', 'What is a MAC address?'], ['নেটওয়ার্ক কার্ডের হার্ডওয়্যার ঠিকানা', 'Hardware address of network card'], ['বাসার ঠিকানা', 'Home address'], ['ইমেইল', 'Email'], ['পাসওয়ার্ড', 'Password'], 0],
  [['ARP spoofing কোন নেটওয়ার্কে হয়?', 'ARP spoofing happens on?'], ['লোকাল নেটওয়ার্কে (LAN)', 'Local network (LAN)'], ['স্যাটেলাইটে', 'Satellite'], ['রেডিওতে', 'Radio'], ['টিভিতে', 'TV'], 0],
  [['সন্দেহজনক লিংকে ক্লিক করার আগে?', 'Before clicking a suspicious link?'], ['URL যাচাই করা', 'Verify the URL'], ['তাড়াতাড়ি ক্লিক', 'Click quickly'], ['বন্ধুকে পাঠানো', 'Send to friend'], ['পাসওয়ার্ড দেওয়া', 'Give password'], 0],
  [['Antivirus-এর প্রধান কাজ?', 'Main job of antivirus?'], ['ম্যালওয়্যার শনাক্ত ও বাধা দেওয়া', 'Detect and block malware'], ['স্পিড বাড়ানো', 'Speed up'], ['ব্যাটারি বাঁচানো', 'Save battery'], ['ছবি এডিট', 'Edit photos'], 0],
  [['Data breach মানে?', 'Data breach means?'], ['তথ্য ফাঁস/চুরি হওয়া', 'Data leaked/stolen'], ['ডেটা শেষ', 'Data finished'], ['ইন্টারনেট বন্ধ', 'Internet off'], ['ফোন ভাঙা', 'Phone broken'], 0],
  [['Social media-তে সবচেয়ে ঝুঁকিপূর্ণ শেয়ার?', 'Riskiest thing to share on social media?'], ['OTP/পাসওয়ার্ড/ব্যক্তিগত নথি', 'OTP/password/personal documents'], ['খাবারের ছবি', 'Food photo'], ['গান', 'Song'], ['মিম', 'Meme'], 0],
  [['Wi-Fi পাসওয়ার্ড দুর্বল হলে ঝুঁকি?', 'Risk of weak Wi-Fi password?'], ['অন্যরা নেটওয়ার্কে ঢুকে অপব্যবহার করতে পারে', 'Others can join and misuse network'], ['স্পিড বাড়ে', 'Speed increases'], ['বিল কমে', 'Bill decreases'], ['কিছুই না', 'Nothing'], 0],
  [['Nuclei টুল কীসের জন্য?', 'Nuclei tool is for?'], ['ভালনারেবিলিটি স্ক্যানিং', 'Vulnerability scanning'], ['ভিডিও এডিট', 'Video editing'], ['চ্যাট', 'Chat'], ['গেম', 'Gaming'], 0],
  [['Subfinder কী খোঁজে?', 'Subfinder finds?'], ['সাবডোমেইন', 'Subdomains'], ['সাবমেরিন', 'Submarines'], ['গান', 'Songs'], ['ছবি', 'Photos'], 0],
  [['Hashcat কী করে?', 'What does Hashcat do?'], ['GPU দিয়ে হ্যাশ ক্র্যাক টেস্ট', 'Hash cracking tests with GPU'], ['বিড়াল পোষে', 'Keeps cats'], ['রান্না করে', 'Cooks'], ['ড্রাইভ করে', 'Drives'], 0],
  [['Gobuster দিয়ে কী খোঁজা হয়?', 'Gobuster searches for?'], ['ওয়েবসাইটের লুকানো ডিরেক্টরি/ফাইল', 'Hidden directories/files on websites'], ['হারানো চাবি', 'Lost keys'], ['গান', 'Songs'], ['বন্ধু', 'Friends'], 0],
  [['Nikto কী স্ক্যান করে?', 'Nikto scans?'], ['ওয়েব সার্ভারের দুর্বলতা', 'Web server vulnerabilities'], ['হার্ডডিস্ক', 'Hard disk'], ['প্রিন্টার', 'Printer'], ['মনিটর', 'Monitor'], 0],
  [['Netcat-কে কী বলা হয়?', 'Netcat is called?'], ['নেটওয়ার্কের সুইস আর্মি নাইফ', 'Swiss army knife of networking'], ['মাছ ধরার জাল', 'Fishing net'], ['বিড়াল', 'A cat'], ['ব্রাউজার', 'A browser'], 0],
]

function makeQuiz(rng) {
  return shuffled(rng, QUIZ_POOL).slice(0, 15).map((q) => {
    const order = shuffled(rng, [0, 1, 2, 3])
    const opts = order.map((oi) => q[1 + oi])
    return [q[0], ...opts, order.indexOf(q[5])]
  })
}

function rankFor(pct, L) {
  if (pct >= 100) return L('🏆 CTF লেজেন্ড', '🏆 CTF Legend')
  if (pct >= 75) return L('🔥 হ্যাকার প্রো', '🔥 Hacker Pro')
  if (pct >= 50) return L('⚔️ সাইবার যোদ্ধা', '⚔️ Cyber Warrior')
  if (pct >= 25) return L('🌱 সাইবার শিক্ষানবিশ', '🌱 Cyber Rookie')
  return L('👶 নতুন শুরু', '👶 Just Starting')
}

// Downloadable score image (canvas PNG) — user shares it as an image.
function downloadScoreImage({ L, title, score, total, pct }) {
  const c = document.createElement('canvas')
  c.width = 1080; c.height = 1080
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 1080, 1080)
  g.addColorStop(0, '#0b0b0b'); g.addColorStop(1, '#1a1a1a')
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080)
  const tg = x.createLinearGradient(0, 0, 1080, 0)
  tg.addColorStop(0, THEME.a); tg.addColorStop(0.5, THEME.b); tg.addColorStop(1, THEME.c)
  x.fillStyle = tg; x.fillRect(0, 0, 1080, 18); x.fillRect(0, 1062, 1080, 18)
  x.textAlign = 'center'
  x.fillStyle = THEME.b
  x.font = '900 64px system-ui, sans-serif'
  x.fillText('DARK WORLD', 540, 170)
  x.fillStyle = '#ffffff'
  x.font = '700 34px system-ui, sans-serif'
  x.fillText('CYBER SECURITY', 540, 225)
  x.font = '800 52px system-ui, sans-serif'
  x.fillText(title, 540, 380)
  x.fillStyle = THEME.b
  x.font = '900 200px system-ui, sans-serif'
  x.fillText(String(score), 540, 620)
  x.fillStyle = '#cccccc'
  x.font = '700 40px system-ui, sans-serif'
  x.fillText(`/ ${total} ${L('পয়েন্ট', 'points')} • ${pct}%`, 540, 695)
  x.fillStyle = '#ffffff'
  x.font = '800 56px system-ui, sans-serif'
  x.fillText(rankFor(pct, L), 540, 815)
  x.fillStyle = '#333'; x.beginPath(); x.roundRect(190, 860, 700, 26, 13); x.fill()
  x.fillStyle = tg; x.beginPath(); x.roundRect(190, 860, Math.max(26, 700 * pct / 100), 26, 13); x.fill()
  x.fillStyle = THEME.b
  x.font = '800 42px system-ui, sans-serif'
  x.fillText('www.darkworld.cv/ctf', 540, 985)
  const a = document.createElement('a')
  a.download = 'dark-world-score.png'
  a.href = c.toDataURL('image/png')
  a.click()
}

export default function Ctf() {
  const { L, lang } = useLang()
  const [seed, setSeed] = useState(freshSeed)
  const [tab, setTab] = useState('ctf')
  const [solved, setSolved] = useState([])
  const [inputs, setInputs] = useState({})
  const [msg, setMsg] = useState({})
  const [hints, setHints] = useState({})
  const [answers, setAnswers] = useState({})

  // New random set per seed (page load / refresh / "new set" button).
  const { challenges, quiz, totalPts } = useMemo(() => {
    const rng = mulberry32(seed)
    const ch = makeChallenges(rng)
    return { challenges: ch, quiz: makeQuiz(rng), totalPts: ch.reduce((s, c) => s + c.pts, 0) }
  }, [seed])

  function newSet() {
    setSeed(freshSeed())
    setSolved([]); setInputs({}); setMsg({}); setHints({}); setAnswers({})
    prevDone.current = { quiz: 0, ctf: 0 }
  }

  const ctfScore = useMemo(() => challenges.filter((c) => solved.includes(c.id)).reduce((s, c) => s + c.pts, 0), [challenges, solved])
  const quizDone = Object.keys(answers).length
  const quizScore = quiz.reduce((s, q, i) => s + (answers[i] === q[5] ? 10 : 0), 0)

  // Auto-download score image the moment quiz/CTF is finished in this
  // session. Manual button remains as fallback. New set resets baseline.
  const prevDone = useRef({ quiz: 0, ctf: 0 })
  useEffect(() => {
    const now = { quiz: quizDone, ctf: solved.length }
    const prev = prevDone.current
    prevDone.current = now
    if (prev.quiz < quiz.length && now.quiz === quiz.length) {
      if (quizScore >= quiz.length * 10 * 0.7) confettiBurst(true)
      playSfx('success')
      downloadScoreImage({ L, title: L('🧠 কুইজ স্কোর', '🧠 Quiz Score'), score: quizScore, total: quiz.length * 10, pct: Math.round(quizScore / (quiz.length * 10) * 100) })
    }
    if (prev.ctf < challenges.length && now.ctf === challenges.length) {
      downloadScoreImage({ L, title: L('🏴 CTF স্কোর', '🏴 CTF Score'), score: ctfScore, total: totalPts, pct: Math.round(ctfScore / totalPts * 100) })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizDone, solved.length])

  function submit(ch) {
    const val = (inputs[ch.id] || '').trim()
    if (val === ch.flag) {
      if (!solved.includes(ch.id)) { setSolved([...solved, ch.id]); confettiBurst(solved.length + 1 === challenges.length); playSfx('success') }
      setMsg({ ...msg, [ch.id]: ['ok', L(`🎉 সঠিক! +${ch.pts} পয়েন্ট`, `🎉 Correct! +${ch.pts} points`)] })
    } else {
      playSfx('error')
      setMsg({ ...msg, [ch.id]: ['err', L('❌ ভুল ফ্ল্যাগ, আবার চেষ্টা করো', '❌ Wrong flag, try again')] })
    }
  }

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">🏴 CTF • QUIZ • {L('বাংলা + English', 'Bangla + English')}</span>
        <h1>{L('CTF খেলো — ফ্ল্যাগ ধরো!', 'Play CTF — Capture the Flag!')}</h1>
        <p className="learn-sub">{L('১০টা বিগিনার চ্যালেঞ্জ আর ১৫টা কুইজ প্রশ্ন। ফ্ল্যাগের ফরম্যাট DW{...} — স্কোর জমাও, শেষে স্কোরের ছবি অটোমেটিক ডাউনলোড হবে! 🔀 প্রতি রিফ্রেশে নতুন সেট — সবার জন্য এক না!',
          '10 beginner challenges and 15 quiz questions. Flag format DW{...} — earn points, your score image downloads automatically at the end! 🔀 New random set on every refresh — not the same for everyone!')}</p>
        <div className="chip-row ctf-tabs">
          <button type="button" className={`chip${tab === 'ctf' ? ' active' : ''}`} onClick={() => setTab('ctf')}>🏴 CTF ({ctfScore}/{totalPts})</button>
          <button type="button" className={`chip${tab === 'quiz' ? ' active' : ''}`} onClick={() => setTab('quiz')}>🧠 {L('কুইজ', 'Quiz')} ({quizScore}/{quiz.length * 10})</button>
          <button type="button" className="chip" onClick={newSet}>🔀 {L('নতুন সেট', 'New set')}</button>
        </div>
      </header>

      {tab === 'ctf' ? (
        <section className="section learn-section">
          <div className="ctf-scorebar">
            <strong>{L('তোমার স্কোর', 'Your score')}: {ctfScore} / {totalPts} • {solved.length}/{challenges.length} {L('সমাধান', 'solved')}</strong>
            <div className="strength-bar"><span style={{ width: `${Math.round(ctfScore / totalPts * 100)}%` }} /></div>
            <p>{rankFor(Math.round(ctfScore / totalPts * 100), L)}</p>
            {solved.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={() => downloadScoreImage({ L, title: L('🏴 CTF স্কোর', '🏴 CTF Score'), score: ctfScore, total: totalPts, pct: Math.round(ctfScore / totalPts * 100) })}>
                📸 {L('স্কোরের ছবি ডাউনলোড করে শেয়ার করো', 'Download score image & share')}
              </button>
            )}
          </div>
          <div className="tools-grid">
            {challenges.map((ch, i) => {
              const done = solved.includes(ch.id)
              return (
                <article key={ch.id} className={`tool-card util-card ctf-card${done ? ' solved' : ''}`}>
                  <h3>{done ? '✅' : '🏴'} {i + 1}. {L(ch.title[0], ch.title[1])} <span className="ctf-pts">{ch.pts} {L('পয়েন্ট', 'pts')}</span></h3>
                  <p>{L(ch.desc[0], ch.desc[1])}</p>
                  {ch.data && <div className="util-line"><code className="ctf-data">{ch.data}</code></div>}
                  {ch.hidden && <p className="ctf-hidden" aria-hidden="true">{ch.hidden}</p>}
                  {done ? (
                    <p className="ctf-done">🎉 {L('সমাধান হয়েছে!', 'Solved!')} <code>{ch.flag}</code></p>
                  ) : (
                    <>
                      <div className="util-row">
                        <input type="text" value={inputs[ch.id] || ''} placeholder="DW{...}" aria-label="flag"
                          onChange={(e) => setInputs({ ...inputs, [ch.id]: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && submit(ch)} />
                        <button type="button" className="btn btn-primary" onClick={() => submit(ch)}>{L('জমা দাও', 'Submit')}</button>
                      </div>
                      <button type="button" className="ctf-hint-btn" onClick={() => setHints({ ...hints, [ch.id]: !hints[ch.id] })}>
                        💡 {L('হিন্ট', 'Hint')}
                      </button>
                      {hints[ch.id] && <p className="ctf-hint">{L(ch.hint[0], ch.hint[1])}</p>}
                      {msg[ch.id] && <p className={msg[ch.id][0] === 'ok' ? 'ctf-ok' : 'util-error'}>{msg[ch.id][1]}</p>}
                    </>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="section learn-section">
          <div className="ctf-scorebar">
            <strong>{L('কুইজ স্কোর', 'Quiz score')}: {quizScore} / {quiz.length * 10} • {quizDone}/{quiz.length} {L('উত্তর দিয়েছো', 'answered')}</strong>
            <div className="strength-bar"><span style={{ width: `${Math.round(quizScore / (quiz.length * 10) * 100)}%` }} /></div>
            <p>{rankFor(Math.round(quizScore / (quiz.length * 10) * 100), L)}</p>
            {quizDone === quiz.length && (
              <button type="button" className="btn btn-primary" onClick={() => downloadScoreImage({ L, title: L('🧠 কুইজ স্কোর', '🧠 Quiz Score'), score: quizScore, total: quiz.length * 10, pct: Math.round(quizScore / (quiz.length * 10) * 100) })}>
                📸 {L('স্কোরের ছবি ডাউনলোড করে শেয়ার করো', 'Download score image & share')}
              </button>
            )}
            {quizDone > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => { setAnswers({}); prevDone.current = { ...prevDone.current, quiz: 0 } }}>↺ {L('আবার খেলো', 'Play again')}</button>
            )}
          </div>
          <div className="tools-grid">
            {quiz.map((q, i) => {
              const picked = answers[i]
              return (
                <article key={i} className="tool-card util-card quiz-card">
                  <h3>{i + 1}. {L(q[0][0], q[0][1])}</h3>
                  <div className="quiz-opts">
                    {[1, 2, 3, 4].map((oi) => {
                      const idx = oi - 1
                      const state = picked === undefined ? '' : idx === q[5] ? ' correct' : picked === idx ? ' wrong' : ''
                      return (
                        <button key={oi} type="button" className={`quiz-opt${state}`} disabled={picked !== undefined}
                          onClick={() => { setAnswers({ ...answers, [i]: idx }); playSfx(idx === q[5] ? 'success' : 'error'); }}>
                          {lang === 'en' ? ['A', 'B', 'C', 'D'][idx] : ['ক', 'খ', 'গ', 'ঘ'][idx]}. {L(q[oi][0], q[oi][1])}
                          {state === ' correct' ? ' ✅' : state === ' wrong' ? ' ❌' : ''}
                        </button>
                      )
                    })}
                  </div>
                  {picked !== undefined && (
                    <p className={picked === q[5] ? 'ctf-ok' : 'util-error'}>
                      {picked === q[5] ? L('🎉 সঠিক! +১০ পয়েন্ট', '🎉 Correct! +10 points') : L('❌ ভুল — সঠিক উত্তর সবুজে দেখানো হয়েছে', '❌ Wrong — correct answer is marked green')}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
