import { useEffect, useState } from 'react'
import { CHANNEL } from '../data/videos.js'
import { useLang } from '../i18n.jsx'
import { FacebookIcon, GithubIcon, GlobeIcon, MailIcon, MessengerIcon, YoutubeIcon } from './icons.jsx'

const MESSENGER_GROUP_URL =
  'https://m.me/cm/JgjfNIkmivh-lOHs/?send_source=cm%3Acopy_invite_link'
const FACEBOOK_PROFILE_URL = 'https://www.facebook.com/h4x007'

// Static info pages (2026-12-24): Privacy / About / Contact / Terms,
// added for AdSense readiness and visitor trust. Bilingual via useLang.
// Each section: [bnHeading, enHeading, [bnParagraphs], [enParagraphs]]
const PAGES = {
  privacy: {
    kicker: 'PRIVACY POLICY',
    title: ['গোপনীয়তা নীতি', 'Privacy Policy'],
    sub: [
      'DARK WORLD (darkworld.cv) তোমার তথ্য কীভাবে ব্যবহার করে — সহজ ভাষায়। শেষ আপডেট: ২৯ ডিসেম্বর ২০২৬।',
      'How DARK WORLD (darkworld.cv) handles your information — in plain language. Last updated: 29 December 2026.',
    ],
    sections: [
      [
        'আমরা কারা', 'Who We Are',
        ['DARK WORLD | CYBER SECURITY একটি শিক্ষামূলক সাইবার সিকিউরিটি ওয়েবসাইট, পরিচালনা করেন মোহাম্মদ রাহাদ হাসান (বাংলাদেশ)। আমাদের লক্ষ্য বাংলায় সাইবার সিকিউরিটি শেখানো — LEARN | EXPLORE | SECURE।'],
        ['DARK WORLD | CYBER SECURITY is an educational cybersecurity website run by Mohammad Rahad Hasan (Bangladesh). Our goal is teaching cybersecurity — LEARN | EXPLORE | SECURE.'],
      ],
      [
        'আমরা কী তথ্য সংগ্রহ করি', 'Information We Collect',
        ['এই ওয়েবসাইটে কোনো অ্যাকাউন্ট খোলা বা লগইন করার ব্যবস্থা নেই, আর আমরা কোনো ফর্মের মাধ্যমে তোমার নাম, ফোন নম্বর বা ব্যক্তিগত তথ্য সংগ্রহ করি না। তুমি নিজে ইমেইল বা মেসেঞ্জারে যোগাযোগ করলে শুধু সেই বার্তাটুকুই আমাদের কাছে থাকে, উত্তর দেওয়ার জন্য।'],
        ['This website has no accounts or login, and we do not collect your name, phone number or personal details through any form. If you contact us by email or Messenger, we only keep that message so we can reply.'],
      ],
      [
        'কুকিজ ও Google AdSense বিজ্ঞাপন', 'Cookies and Google AdSense Advertising',
        [
          'এই সাইটে Google AdSense-এর বিজ্ঞাপন দেখানো হতে পারে। Google সহ তৃতীয় পক্ষের বিজ্ঞাপনদাতারা কুকিজ (যেমন DoubleClick DART কুকি) ব্যবহার করে তোমার এই ওয়েবসাইট ও অন্যান্য ওয়েবসাইটে ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে।',
          'তুমি চাইলে Google-এর Ads Settings (adssettings.google.com) থেকে ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ করতে পারো, অথবা aboutads.info থেকে তৃতীয় পক্ষের কুকিজ নিয়ন্ত্রণ করতে পারো। ব্রাউজারের সেটিংস থেকেও সব কুকিজ বন্ধ বা মুছে ফেলা যায় — তবে তাতে কিছু ফিচার ঠিকমতো কাজ নাও করতে পারে।',
          'Google কীভাবে বিজ্ঞাপনের জন্য তথ্য ব্যবহার করে, তা জানতে Google-এর নীতি পড়ো: policies.google.com/technologies/ads । ইউরোপীয় অর্থনৈতিক এলাকা (EEA) বা যুক্তরাজ্য থেকে ভিজিট করলে, বিজ্ঞাপনের কুকিজ ব্যবহারের আগে তোমার সম্মতি চাওয়া হবে — সম্মতি না দিলে ব্যক্তিগতকৃত বিজ্ঞাপন দেখানো হবে না।',
        ],
        [
          'This site may show ads from Google AdSense. Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on your visits to this and other websites.',
          'You can opt out of personalised advertising in Google Ads Settings (adssettings.google.com), or control third-party cookies at aboutads.info. You can also block or delete cookies in your browser settings, though some features may then work less well.',
          'To learn how Google uses information for advertising, read Google’s policy at policies.google.com/technologies/ads . If you visit from the European Economic Area (EEA) or the UK, you will be asked for consent before advertising cookies are used — without consent, ads will not be personalised.',
        ],
      ],
      [
        'লগ ডেটা ও হোস্টিং', 'Log Data and Hosting',
        ['এই ওয়েবসাইট Vercel-এ হোস্ট করা। অন্য সব ওয়েবসাইটের মতো হোস্টিং সার্ভার স্বয়ংক্রিয়ভাবে কিছু প্রযুক্তিগত তথ্য লগ করতে পারে — যেমন IP ঠিকানা, ব্রাউজারের ধরন, কোন পেজ দেখা হয়েছে ও সময়। এই লগ শুধু সাইট চালানো, নিরাপত্তা ও সমস্যা খুঁজে বের করার জন্য ব্যবহার হয়, কাউকে বিক্রি করা হয় না।'],
        ['This website is hosted on Vercel. Like all websites, the hosting server may automatically log technical information — such as IP address, browser type, pages viewed and time. These logs are used only to run the site, keep it secure and diagnose problems, and are never sold.'],
      ],
      [
        'তোমার অধিকার ও পছন্দ', 'Your Rights and Choices',
        ['তুমি যেকোনো সময় ব্রাউজার থেকে কুকিজ মুছে ফেলতে, ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ করতে (adssettings.google.com) এবং localStorage পরিষ্কার করতে পারো। আমাদের কাছে তোমার কোনো তথ্য থাকলে তা দেখতে বা মুছে ফেলতে চাইলে নিচের ইমেইলে যোগাযোগ করো — যুক্তিসংগত সময়ের মধ্যে ব্যবস্থা নেব।'],
        ['You can delete cookies, turn off personalised ads (adssettings.google.com) and clear localStorage at any time. If we hold any information about you and you want to see or delete it, contact us at the email below — we will act within a reasonable time.'],
      ],
      [
        'ব্রাউজারে সংরক্ষিত তথ্য (localStorage)', 'Data Stored in Your Browser (localStorage)',
        ['তোমার পছন্দ মনে রাখতে আমরা ব্রাউজারের localStorage ব্যবহার করি — যেমন ভাষা (বাংলা/English), মিউজিক চালু/বন্ধ, সাউন্ড সেটিং, আর CTF/কুইজের স্কোর। এই তথ্য তোমার নিজের ডিভাইসেই থাকে, আমাদের সার্ভারে পাঠানো হয় না। ব্রাউজারের ডেটা মুছলেই এগুলো মুছে যাবে।'],
        ['We use your browser’s localStorage to remember your preferences — language (Bangla/English), music on/off, sound settings, and CTF/quiz scores. This stays on your own device and is never sent to our servers. Clearing your browser data removes it.'],
      ],
      [
        'তৃতীয় পক্ষের লিংক ও এমবেড', 'Third-Party Links and Embeds',
        ['সাইটে YouTube ভিডিও এমবেড, GitHub ডাউনলোড লিংক এবং Facebook/Messenger লিংক আছে। ওই সাইটগুলোতে গেলে তাদের নিজস্ব গোপনীয়তা নীতি প্রযোজ্য হবে — সেগুলোর জন্য আমরা দায়ী নই।'],
        ['The site contains YouTube video embeds, GitHub download links and Facebook/Messenger links. When you visit those sites, their own privacy policies apply — we are not responsible for them.'],
      ],
      [
        'তথ্য বিক্রি করি না', 'We Do Not Sell Your Data',
        ['আমরা তোমার ব্যক্তিগত তথ্য কারো কাছে বিক্রি, ভাড়া বা হস্তান্তর করি না।'],
        ['We do not sell, rent or hand over your personal information to anyone.'],
      ],
      [
        'শিশুদের গোপনীয়তা', 'Children’s Privacy',
        ['এই ওয়েবসাইট ১৩ বছরের কম বয়সী শিশুদের জন্য নয়, এবং আমরা জেনেশুনে শিশুদের ব্যক্তিগত তথ্য সংগ্রহ করি না।'],
        ['This website is not directed at children under 13, and we do not knowingly collect personal information from children.'],
      ],
      [
        'নীতির পরিবর্তন', 'Changes to This Policy',
        ['এই নীতি মাঝে মাঝে আপডেট হতে পারে। পরিবর্তন হলে এই পেজেই নতুন তারিখসহ প্রকাশ করা হবে।'],
        ['This policy may be updated from time to time. Changes will be published on this page with a new date.'],
      ],
    ],
  },
  about: {
    kicker: 'ABOUT',
    title: ['DARK WORLD সম্পর্কে', 'About DARK WORLD'],
    sub: [
      'বাংলাদেশ থেকে বাংলায় সাইবার সিকিউরিটি শেখার জায়গা — LEARN | EXPLORE | SECURE।',
      'A place to learn cybersecurity from Bangladesh — LEARN | EXPLORE | SECURE.',
    ],
    sections: [
      [
        'আমরা কারা', 'Who We Are',
        ['DARK WORLD | CYBER SECURITY একটি শিক্ষামূলক চ্যানেল ও ওয়েবসাইট, তৈরি করেছেন মোহাম্মদ রাহাদ হাসান — ডিপ্লোমা ইন কম্পিউটার সায়েন্সের শিক্ষার্থী, Android/Flutter ডেভেলপার, বাংলাদেশ থেকে। তিনি নিজে সাইবার সিকিউরিটি শিখছেন এবং শেখাচ্ছেন।'],
        ['DARK WORLD | CYBER SECURITY is an educational channel and website created by Mohammad Rahad Hasan — a Diploma in Computer Science student and Android/Flutter developer from Bangladesh, learning and teaching cybersecurity.'],
      ],
      [
        'এখানে যা পাবে', 'What You Will Find Here',
        ['Kali Linux বেসিক কমান্ড, Nmap, Metasploit, SQLMap-সহ জনপ্রিয় সিকিউরিটি টুলের গাইড, ফিশিং ও পাসওয়ার্ড সচেতনতা, সাইবার সিকিউরিটি রোডম্যাপ ও গ্লোসারি, ব্রাউজারে চালানোর মতো টার্মিনাল সিমুলেটর, CTF চ্যালেঞ্জ ও কুইজ, আর ফ্রি টুলস ডাউনলোড — বাংলা ও English দুই ভাষাতেই।'],
        ['Kali Linux basic commands, guides to popular security tools like Nmap, Metasploit and SQLMap, phishing and password awareness, a cybersecurity roadmap and glossary, a browser terminal simulator, CTF challenges and quizzes, and free tool downloads — in both Bangla and English.'],
      ],
      [
        'শুধু শিক্ষামূলক উদ্দেশ্যে', 'Educational Purpose Only',
        [
          'এই ওয়েবসাইট ও চ্যানেলের সব কন্টেন্ট শুধুমাত্র শিক্ষা ও সচেতনতার জন্য। সব ডেমো নিজের ল্যাবে — localhost-এ, কাল্পনিক অ্যাকাউন্টে করা হয়।',
          'কোনো টেকনিক অন্যের অনুমতি ছাড়া কারো সিস্টেম, অ্যাকাউন্ট বা নেটওয়ার্কে ব্যবহার করা আইনত দণ্ডনীয়। টেস্টিং শুধু নিজের সিস্টেমে অথবা লিখিত অনুমতি নিয়ে — এটাই ethical hacking। শেখো, নিজেকে সুরক্ষিত রাখো, অপব্যবহার করো না।',
        ],
        [
          'All content on this website and channel is for education and awareness only. Every demo is done in our own lab — on localhost, with fictional accounts.',
          'Using any technique on someone else’s system, account or network without permission is punishable by law. Test only your own systems, or with written permission — that is ethical hacking. Learn, protect yourself, do not misuse.',
        ],
      ],
      [
        'যোগাযোগ', 'Get in Touch',
        ['প্রশ্ন, পরামর্শ বা ভুল ধরিয়ে দিতে চাইলে Contact পেজ থেকে ইমেইল, YouTube, Facebook বা Messenger গ্রুপে যোগাযোগ করো।'],
        ['For questions, suggestions or corrections, reach us from the Contact page by email, YouTube, Facebook or our Messenger group.'],
      ],
    ],
  },
  terms: {
    kicker: 'TERMS OF USE',
    title: ['ব্যবহারের শর্তাবলি', 'Terms of Use'],
    sub: [
      'darkworld.cv ব্যবহার করলে নিচের শর্তগুলো মেনে নিচ্ছ বলে ধরে নেওয়া হবে। শেষ আপডেট: ২৯ ডিসেম্বর ২০২৬।',
      'By using darkworld.cv you agree to the terms below. Last updated: 29 December 2026.',
    ],
    sections: [
      [
        'শিক্ষামূলক ব্যবহার', 'Educational Use',
        ['এই ওয়েবসাইটের সব টিউটোরিয়াল, গাইড ও টুল-পরিচিতি শুধুমাত্র শিক্ষা ও সচেতনতার জন্য। এখানে শেখা কোনো টেকনিক অবৈধ কাজে ব্যবহার করলে তার সম্পূর্ণ দায় ব্যবহারকারীর নিজের।'],
        ['All tutorials, guides and tool introductions on this website are for education and awareness only. Anyone who uses a technique learned here for illegal activity bears full responsibility for their own actions.'],
      ],
      [
        'অনুমোদিত টেস্টিং', 'Authorised Testing Only',
        ['সিকিউরিটি টুল ও কমান্ড শুধু নিজের ডিভাইস, নিজের ল্যাব (localhost/ভার্চুয়াল মেশিন) অথবা লিখিত অনুমতি থাকা সিস্টেমে ব্যবহার করবে। অনুমতি ছাড়া অন্যের সাইট, অ্যাকাউন্ট বা নেটওয়ার্কে টেস্ট করা নিষেধ এবং আইনত দণ্ডনীয়।'],
        ['Use security tools and commands only on your own devices, your own lab (localhost/virtual machines), or systems you have written permission to test. Testing others’ sites, accounts or networks without permission is prohibited and punishable by law.'],
      ],
      [
        'ডাউনলোড ও ফ্রি টুলস', 'Downloads and Free Tools',
        ['Free Tools স্টোরের ফাইলগুলো সরাসরি GitHub থেকে দেওয়া হয়, "যেমন আছে" ভিত্তিতে। ডাউনলোড ও ইনস্টলের আগে নিজে যাচাই করে নাও; ব্যবহারে কোনো ক্ষতি হলে DARK WORLD দায়ী থাকবে না।'],
        ['Files in the Free Tools store are served directly from GitHub, on an “as is” basis. Check files yourself before downloading and installing; DARK WORLD is not liable for any damage from their use.'],
      ],
      [
        'বিজ্ঞাপন', 'Advertising',
        ['সাইটে Google AdSense-সহ তৃতীয় পক্ষের বিজ্ঞাপন দেখানো হতে পারে। বিজ্ঞাপনের কন্টেন্টের জন্য সংশ্লিষ্ট বিজ্ঞাপনদাতা দায়ী। বিজ্ঞাপন ও কুকিজ সম্পর্কে বিস্তারিত গোপনীয়তা নীতিতে আছে।'],
        ['The site may display third-party advertising, including Google AdSense. Advertisers are responsible for their ad content. See the Privacy Policy for details on ads and cookies.'],
      ],
      [
        'কপিরাইট', 'Copyright',
        ['এই সাইটের লেখা, ভিডিও ও ডিজাইন DARK WORLD | CYBER SECURITY-এর সম্পত্তি, যদি না অন্য কিছু বলা থাকে। শেখার জন্য শেয়ার করা যাবে, তবে কৃতিত্ব (credit) দিতে হবে।'],
        ['The text, videos and design on this site belong to DARK WORLD | CYBER SECURITY unless stated otherwise. You may share for learning, with credit.'],
      ],
      [
        'শর্তের পরিবর্তন', 'Changes to These Terms',
        ['এই শর্তাবলি যেকোনো সময় আপডেট হতে পারে। পরিবর্তন এই পেজেই প্রকাশ করা হবে।'],
        ['These terms may be updated at any time. Changes will be published on this page.'],
      ],
    ],
  },
  disclaimer: {
    kicker: 'DISCLAIMER',
    title: ['দায়মুক্তি ঘোষণা', 'Disclaimer'],
    sub: [
      'DARK WORLD-এর কন্টেন্ট কী উদ্দেশ্যে, আর কোথায় আমাদের দায়িত্ব শেষ — স্পষ্ট ভাষায়। শেষ আপডেট: ২৯ ডিসেম্বর ২০২৬।',
      'What DARK WORLD content is for, and where our responsibility ends — in plain language. Last updated: 29 December 2026.',
    ],
    sections: [
      [
        'শুধু শিক্ষা ও সচেতনতার জন্য', 'For Education and Awareness Only',
        ['এই ওয়েবসাইট ও DARK WORLD | CYBER SECURITY চ্যানেলের সব টিউটোরিয়াল, গাইড, কমান্ড ও ডেমো শুধুমাত্র শিক্ষা, সচেতনতা ও আত্মরক্ষার জন্য। উদ্দেশ্য হলো তুমি যেন বুঝতে পারো আক্রমণ কীভাবে কাজ করে, যাতে নিজেকে ও নিজের সিস্টেমকে সুরক্ষিত রাখতে পারো।'],
        ['All tutorials, guides, commands and demos on this website and the DARK WORLD | CYBER SECURITY channel are for education, awareness and self-defence only. The goal is that you understand how attacks work so you can protect yourself and your own systems.'],
      ],
      [
        'অনুমতি ছাড়া টেস্ট করা নিষেধ', 'No Testing Without Permission',
        ['এখানে দেখানো কোনো টেকনিক অন্যের ওয়েবসাইট, অ্যাকাউন্ট, ডিভাইস বা নেটওয়ার্কে অনুমতি ছাড়া ব্যবহার করা অবৈধ এবং আইনত দণ্ডনীয়। সব প্র্যাকটিস শুধু নিজের ল্যাবে — localhost, ভার্চুয়াল মেশিন বা নিজের ডিভাইসে — অথবা লিখিত অনুমতি নিয়ে করবে। কোনো অপব্যবহারের জন্য DARK WORLD বা মোহাম্মদ রাহাদ হাসান দায়ী থাকবেন না; দায় সম্পূর্ণ ব্যবহারকারীর।'],
        ['Using any technique shown here on someone else’s website, account, device or network without permission is illegal and punishable by law. Practise only in your own lab — localhost, virtual machines or your own devices — or with written permission. DARK WORLD and Mohammad Rahad Hasan are not responsible for any misuse; responsibility lies entirely with the user.'],
      ],
      [
        'তথ্যের নির্ভুলতা', 'Accuracy of Information',
        ['আমরা সঠিক ও হালনাগাদ তথ্য দেওয়ার চেষ্টা করি, তবে প্রযুক্তি দ্রুত বদলায় — কোনো তথ্য পুরনো বা ভুল হতে পারে। গুরুত্বপূর্ণ সিদ্ধান্তের আগে নিজে যাচাই করে নাও। সাইবার নিউজ আর্টিকেলে সূত্রের নাম উল্লেখ করা থাকে; সেসব খবরের দায় সংশ্লিষ্ট সূত্রের।'],
        ['We try to provide accurate, up-to-date information, but technology changes fast — some information may become outdated or contain errors. Verify before making important decisions. Cyber news articles name their sources; responsibility for those reports lies with the original sources.'],
      ],
      [
        'ডাউনলোড ও বাইরের লিংক', 'Downloads and External Links',
        ['Free Tools স্টোরের ফাইল ও সাইটের বাইরের লিংকগুলো "যেমন আছে" ভিত্তিতে দেওয়া হয়। ডাউনলোডের আগে নিজে যাচাই করো; ব্যবহারে কোনো ক্ষতি হলে আমরা দায়ী থাকব না। বাইরের ওয়েবসাইটের কন্টেন্টের জন্য সংশ্লিষ্ট সাইটই দায়ী।'],
        ['Files in the Free Tools store and external links on this site are provided “as is”. Check files yourself before downloading; we are not liable for any damage from their use. External websites are responsible for their own content.'],
      ],
      [
        'বিজ্ঞাপন', 'Advertising',
        ['সাইটে Google AdSense-সহ তৃতীয় পক্ষের বিজ্ঞাপন দেখানো হতে পারে। বিজ্ঞাপনে দেখানো পণ্য বা সেবার জন্য আমরা দায়ী নই এবং সেগুলো আমাদের সুপারিশ নয়। কুকিজ ও বিজ্ঞাপন সম্পর্কে বিস্তারিত গোপনীয়তা নীতিতে আছে।'],
        ['The site may display third-party advertising, including Google AdSense. We are not responsible for products or services shown in ads, and they are not our endorsement. See the Privacy Policy for details on cookies and advertising.'],
      ],
    ],
  },
}

// Turn the opt-out / policy domains mentioned in the legal text into
// real clickable links (AdSense reviewers check these work).
const LINK_RE = /(adssettings\.google\.com|aboutads\.info|policies\.google\.com\/technologies\/ads)/g
function linkify(text) {
  return text.split(LINK_RE).map((part, i) =>
    /^(adssettings\.google\.com|aboutads\.info|policies\.google\.com\/technologies\/ads)$/.test(part)
      ? <a key={i} href={`https://${part}`} target="_blank" rel="noopener noreferrer">{part}</a>
      : part,
  )
}

function LegalPage({ page }) {
  const { L } = useLang()
  const data = PAGES[page]
  return (
    <section className="section legal-page">
      <div className="learn-hero">
        <span className="kicker">{data.kicker}</span>
        <h1>{L(data.title[0], data.title[1])}</h1>
        <p className="learn-sub">{L(data.sub[0], data.sub[1])}</p>
      </div>
      <div className="legal-body">
        {data.sections.map(([bnH, enH, bnPs, enPs]) => (
          <article key={enH} className="legal-section reveal">
            <h2>{L(bnH, enH)}</h2>
            {(L(bnPs, enPs)).map((p) => <p key={p.slice(0, 40)}>{linkify(p)}</p>)}
          </article>
        ))}
        <article className="legal-section reveal">
          <h2>{L('যোগাযোগ', 'Contact')}</h2>
          <p>
            {L('এই পেজ সম্পর্কে কোনো প্রশ্ন থাকলে ইমেইল করো: ', 'Questions about this page? Email us at: ')}
            <a href={`mailto:${CHANNEL.email}`}>{CHANNEL.email}</a>
          </p>
        </article>
      </div>
    </section>
  )
}

export function PrivacyPage() { return <LegalPage page="privacy" /> }
export function AboutPage() { return <LegalPage page="about" /> }
export function TermsPage() { return <LegalPage page="terms" /> }
export function DisclaimerPage() { return <LegalPage page="disclaimer" /> }

// Cookie consent notice (2026-12-29, AdSense readiness): shown once,
// choice kept in localStorage, links to the Privacy Policy. Styling
// reuses the site's black pill look — no design change.
export function CookieConsent({ onNavigate }) {
  const { L, lp } = useLang()
  const [show, setShow] = useState(false)
  useEffect(() => {
    try { if (!localStorage.getItem('dw-cookie-consent')) setShow(true) } catch { /* private mode */ }
  }, [])
  if (!show) return null
  const choose = (v) => {
    try { localStorage.setItem('dw-cookie-consent', v) } catch { /* ignore */ }
    setShow(false)
  }
  return (
    <div role="dialog" aria-label={L('কুকিজ সম্মতি', 'Cookie consent')}
      style={{ position: 'fixed', left: 16, right: 16, bottom: 16, zIndex: 9998, maxWidth: 640, margin: '0 auto', background: '#0b0b0b', color: '#fff', borderRadius: 18, padding: '16px 18px', boxShadow: '0 12px 40px rgba(0,0,0,.35)', fontSize: 14, lineHeight: 1.55 }}>
      <p style={{ margin: '0 0 12px' }}>
        {L('এই সাইটে Google AdSense বিজ্ঞাপন ও কুকিজ ব্যবহার হতে পারে। বিস্তারিত জানতে ', 'This site may use Google AdSense ads and cookies. See our ')}
        <a href={lp('/privacy')} style={{ color: '#c6f135' }}
          onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('/privacy') } }}>
          {L('গোপনীয়তা নীতি', 'Privacy Policy')}
        </a>
        {L(' পড়ো।', '.')}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={() => choose('accepted')}>{L('ঠিক আছে', 'Accept')}</button>
        <button type="button" className="btn btn-ghost" style={{ color: '#fff', borderColor: '#555' }} onClick={() => choose('declined')}>{L('ব্যক্তিগতকৃত বিজ্ঞাপন নয়', 'No personalised ads')}</button>
      </div>
    </div>
  )
}

export function ContactPage() {
  const { L } = useLang()
  const cards = [
    {
      icon: <MailIcon />, title: 'Email',
      text: L('প্রশ্ন, পরামর্শ বা ব্যবসায়িক যোগাযোগের জন্য ইমেইল সবচেয়ে ভালো উপায়।', 'Email is the best way for questions, suggestions or business enquiries.'),
      href: `mailto:${CHANNEL.email}`, label: CHANNEL.email,
    },
    {
      icon: <YoutubeIcon />, title: 'YouTube',
      text: L('DARK WORLD | CYBER SECURITY চ্যানেল — ভিডিওর কমেন্টেও প্রশ্ন করতে পারো।', 'The DARK WORLD | CYBER SECURITY channel — you can also ask in video comments.'),
      href: CHANNEL.url, label: 'youtube.com/@darkworld45',
    },
    {
      icon: <MessengerIcon />, title: 'Messenger',
      text: L('আমাদের Messenger কমিউনিটি গ্রুপে জয়েন করে সরাসরি প্রশ্ন করো।', 'Join our Messenger community group and ask directly.'),
      href: MESSENGER_GROUP_URL, label: L('Messenger গ্রুপে জয়েন করুন', 'Join Messenger Group'),
    },
    {
      icon: <FacebookIcon />, title: 'Facebook',
      text: L('Facebook-এ ফলো করে আপডেট পাও।', 'Follow on Facebook for updates.'),
      href: FACEBOOK_PROFILE_URL, label: 'facebook.com/h4x007',
    },
    {
      icon: <GithubIcon />, title: 'GitHub',
      text: L('আমাদের ওপেন-সোর্স প্রজেক্ট ও ফ্রি টুলসের সোর্স।', 'Our open-source projects and free tool sources.'),
      href: CHANNEL.github, label: 'github.com/rahadhasan666',
    },
    {
      icon: <GlobeIcon />, title: 'Portfolio',
      text: L('রাহাদ হাসানের ব্যক্তিগত পোর্টফোলিও ওয়েবসাইট।', 'Rahad Hasan’s personal portfolio website.'),
      href: CHANNEL.portfolio, label: 'rahadhasan.iam.bd',
    },
  ]
  return (
    <section className="section legal-page">
      <div className="learn-hero">
        <span className="kicker">CONTACT</span>
        <h1>{L('যোগাযোগ করো', 'Contact Us')}</h1>
        <p className="learn-sub">
          {L('প্রশ্ন, পরামর্শ, ভুল সংশোধন বা নতুন ভিডিওর আইডিয়া — যেকোনো মাধ্যমে যোগাযোগ করো। সাধারণত ২–৩ দিনের মধ্যে উত্তর দেওয়ার চেষ্টা করি।', 'Questions, suggestions, corrections or new video ideas — reach us on any channel below. We usually try to reply within 2–3 days.')}
        </p>
      </div>
      <div className="grid three legal-contact-grid">
        {cards.map((c) => (
          <article key={c.title} className="card reveal">
            <div className="icon-chip">{c.icon}</div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <p className="card-note">
              <a href={c.href} target={c.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">{c.label}</a>
            </p>
          </article>
        ))}
      </div>
      <div className="legal-body">
        <article className="legal-section reveal">
          <h2>{L('ঠিকানা', 'Location')}</h2>
          <p>{L('DARK WORLD | CYBER SECURITY পরিচালিত হয় বাংলাদেশ থেকে (মোহাম্মদ রাহাদ হাসান)।', 'DARK WORLD | CYBER SECURITY is run from Bangladesh by Mohammad Rahad Hasan.')}</p>
        </article>
      </div>
    </section>
  )
}
