export const CHANNEL = {
  name: 'DARK WORLD | CYBER SECURITY',
  handle: '@darkworld45',
  url: 'https://youtube.com/@darkworld45',
  tagline: 'LEARN | EXPLORE | SECURE',
  subscribers: 77,
  totalVideos: 25,
  totalViews: 11503,
  github: 'https://github.com/rahadhasan666',
  portfolio: 'https://rahadhasan.iam.bd',
  email: 'rahad.mondal@vbd.com.bd',
}

// Last time the view/like counts below were refreshed from YouTube
// (hourly auto-sync, scripts/sync_views.py). Shown under each video
// section so visitors know how fresh the numbers are.
export const VIEWS_UPDATED = '2026-12-30T12:44:52Z'

export function viewsUpdatedLabel() {
  try {
    return new Date(VIEWS_UPDATED).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Dhaka',
    })
  } catch {
    return VIEWS_UPDATED
  }
}

// All long-form videos, newest first. Source: YouTube channel, auto-synced 30 Dec 2026.
export const VIDEOS = [
  { id: 'FeS53Dsy-X4', title: 'SVG File দিয়ে কি সত্যিই Browser Hack করা সম্ভব? 😱 | Cyber Security Bangla', date: '21 Dec 2026', views: 49, likes: 0, duration: '2:46' },
  { id: 'wKBtnDUcjFM', title: 'How to Install Kali Linux on Windows 10/11 Using VirtualBox | Full Tutorial Bangla 2026 🔥', date: '6 Dec 2026', views: 119, likes: 2, duration: '4:42' },
  { id: 'auRXWXE-I0w', title: 'Localhost এ Free Domain সেটআপ! 😱 টাকা ছাড়াই নিজের Custom Domain | Hosts File Tutorial', date: '24 Nov 2026', views: 237, likes: 5, duration: '1:43' },
  { id: 'NrUbzKRH6Is', title: 'Nuclei Vulnerability Scanner in Kali Linux 🔥 | Website Security Testing Hindi #02', date: '28 Oct 2026', views: 85, likes: 0, duration: '2:56' },
  { id: '4_p2rzNMCZ4', title: 'OWASP ZAP Tutorial Bangla 🔥 Website Vulnerability Scanning | Cyber Security #01', date: '21 Oct 2026', views: 132, likes: 4, duration: '3:26' },
  { id: 'qC54vxV8CrI', title: 'Kali Linux Zero to Hero Class 01 🔥 Basic Commands Tutorial in Bangla', date: '14 Oct 2026', views: 245, likes: 4, duration: '8:34' },
  { id: 'Xn2T8p_dpHQ', title: 'This is how hackers gain remote access to a system. Let\'s break it down', date: '2 Oct 2026', views: 54, likes: 2, duration: '2:34' },
  { id: 'KqG14j7clJQ', title: '🔐 POST Data Injection Testing Explained | Kali Linux & Android Termux', date: '16 Sep 2026', views: 117, likes: 4, duration: '5:11' },
  { id: '_SVJlg0w-_I', title: '🚀 🔥 HOW TO INSTALL ANDROID STUDIO + FLUTTER ON KALI LINUX (FULL SETUP 2026)', date: '5 Jun 2026', views: 1116, likes: 10, duration: '19:44' },
  { id: '3XAoADG9pLk', title: '🔥 Kali Linux Boot Tutorial Bangla 2026 | How to Boot Kali Linux from USB with Rufus (100% Working)', date: '23 Apr 2026', views: 642, likes: 18, duration: '15:05' },
  { id: '8EOMV2w1zAY', title: 'Canva Premium Free | No Payment Required Method 🔥 Get Canva Pro Assets FREE (2026)', date: '10 Apr 2026', views: 481, likes: 1, duration: '2:00' },
  { id: 'B4gYTHxDqiM', title: 'Metasploit Full Course in Bangla #metasploitframework', date: '18 Mar 2026', views: 354, likes: 10, duration: '25:21' },
  { id: 'l-Kh0_tfVKw', title: 'Social Engineering Toolkit Tutorial', date: '20 Feb 2026', views: 30, likes: 2, duration: '7:37' },
  { id: 'nRj87CUIG3A', title: 'Post Data SQLi Advance Tutorial | Web Hacking | DARK WORLD', date: '23 Dec 2025', views: 63, likes: 5, duration: '3:59' },
  { id: 'jCR3LQyhKd4', title: 'Find SMS Sending API Using BurpSuite & DeepSeek Ai', date: '28 Oct 2025', views: 77, likes: 5, duration: '5:51' },
  { id: '9aSLjD-RAug', title: 'Cyber Attack থেকে নিজেকে রক্ষা করুন', date: '26 Aug 2025', views: 62, likes: 3, duration: '2:50' },
  { id: 'Y8NJw0QXAnU', title: 'StromBreaker Complete Tutorial', date: '10 Jun 2025', views: 46, likes: 0, duration: '5:25' },
  { id: '9j9IKvg2Mm8', title: 'How To Jam wifi Network Full Tutorial', date: '27 May 2025', views: 148, likes: 5, duration: '3:53' },
  { id: 'dI6Z4ZNqGA4', title: 'Kali Linux WiFi Hacking #hackingguide', date: '23 May 2025', views: 128, likes: 2, duration: '2:52' },
  { id: 'Q1a2HMMLUcQ', title: 'How to install ngrok on Kali Linux 2025 | ngrok installation Kali Linux 2025 | Updated in 2025', date: '20 May 2025', views: 195, likes: 4, duration: '4:41' },
  { id: '7jwAbTOeSOw', title: 'Spiderfoot Guide | OSINT & Recon | Kali Linux', date: '29 Apr 2025', views: 126, likes: 3, duration: '9:25' },
  { id: 'VUQIiUkTSA8', title: 'Bettercap Kali Linux Full Tutorial #cybersecurity', date: '22 Apr 2025', views: 194, likes: 10, duration: '5:23' },
  { id: '8AOu_uGxgGM', title: 'MITM Attack Kali Linux Bettercap', date: '18 Apr 2025', views: 181, likes: 7, duration: '3:23' },
]

export const LATEST_VIDEOS = VIDEOS.slice(0, 6)

export const POPULAR_VIDEOS = [...VIDEOS].sort((a, b) => b.views - a.views).slice(0, 3)

export const CATEGORIES = [
  {
    icon: 'terminal',
    title: 'Kali Linux — Zero to Hero',
    text: 'ইনস্টল, বুট, বেসিক কমান্ড থেকে অ্যাডভান্সড টুল পর্যন্ত — ধাপে ধাপে পুরো কোর্স। নতুনদের জন্য Class 01, 02 সিরিজ চলছে।',
    note: '▶ Class 01 দেখো — Basic Commands',
  },
  {
    icon: 'shield',
    title: 'Ethical Hacking',
    text: 'Metasploit, Burp Suite, SQL Injection, POST Data Injection — শুধু নিজের ল্যাবে, শেখার জন্য। কীভাবে আক্রমণ হয়, আর কীভাবে বাঁচবে।',
    note: '▶ Metasploit Full Course',
  },
  {
    icon: 'search',
    title: 'Website Security Testing',
    text: 'OWASP ZAP দিয়ে ওয়েবসাইটের দুর্বলতা খুঁজে বের করা — Vulnerability Scanning হাতে-কলমে শেখো।',
    note: '▶ OWASP ZAP #01 & #02',
  },
  {
    icon: 'eye',
    title: 'Social Engineering Awareness',
    text: 'সোশ্যাল ইঞ্জিনিয়ারিং কী, কীভাবে কাজ করে, আর কীভাবে নিজেকে বাঁচাবে — সচেতনতামূলক ভিডিও, নিরাপদ ল্যাব ডেমোসহ।',
    note: '▶ সচেতনতামূলক ভিডিও — Safe Lab Demo',
  },
  {
    icon: 'compass',
    title: 'OSINT & Recon',
    text: 'Spiderfoot, Bettercap, MITM Attack — তথ্য সংগ্রহ আর নেটওয়ার্ক অ্যানালাইসিসের টুলগুলো বাংলায়।',
    note: '▶ Spiderfoot OSINT Guide',
  },
  {
    icon: 'phone',
    title: 'Android & Flutter Development',
    text: 'Kali Linux-এ Android Studio + Flutter সেটআপ থেকে অ্যাপ বানানো পর্যন্ত — ডেভেলপমেন্ট শেখার ভিডিও।',
    note: '▶ 1,078+ views — সবচেয়ে জনপ্রিয়',
  },
]

export function thumb(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export function watchUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`
}
