import { BookIcon, GithubIcon, GlobeIcon, MailIcon, ShieldIcon, UsersIcon, YoutubeIcon } from './icons.jsx'
import { CHANNEL } from '../data/videos.js'
import { useLang } from '../i18n.jsx'

export function About() {
  const { L } = useLang()
  return (
    <section className="section" id="about">
      <div className="section-head reveal">
        <span className="kicker">SECURE</span>
        <h2>{L('DARK WORLD সম্পর্কে', 'About DARK WORLD')}</h2>
        <p>
          {L('DARK WORLD | CYBER SECURITY — বাংলাদেশের দর্শকদের জন্য বাংলায় সাইবার সিকিউরিটি শেখার চ্যানেল। প্রেজেন্টার: রাহাদ হাসান — ডিপ্লোমা ইন কম্পিউটার সায়েন্স (৬ষ্ঠ সেমিস্টার), Android / Flutter ডেভেলপার, সাইবার সিকিউরিটি শিখছি ও শেখাচ্ছি।', 'DARK WORLD | CYBER SECURITY — a cybersecurity learning channel from Bangladesh. Presenter: Rahad Hasan — Diploma in Computer Science (6th semester), Android / Flutter developer, learning and teaching cybersecurity.')}
        </p>
      </div>
      <div className="grid three">
        <article className="card reveal">
          <div className="icon-chip">
            <BookIcon />
          </div>
          <h3>{L('শেখার ধরণ', 'How We Teach')}</h3>
          <p>{L('সহজ বাংলা, হাতে-কলমে ডেমো, ধাপে ধাপে। জটিল বিষয়ও যেন একজন নতুন মানুষ বুঝতে পারে।', 'Simple language, hands-on demos, step by step — so even complex topics make sense to a complete beginner.')}</p>
        </article>
        <article className="card reveal reveal-d1">
          <div className="icon-chip">
            <ShieldIcon />
          </div>
          <h3>{L('নিরাপদ প্র্যাকটিস', 'Safe Practice')}</h3>
          <p>{L('সব ডেমো নিজের ল্যাবে — localhost-এ, কাল্পনিক অ্যাকাউন্টে। আসল সাইট বা আসল পাসওয়ার্ড কখনো নয়।', 'Every demo in our own lab — on localhost, with fictional accounts. Never real sites or real passwords.')}</p>
        </article>
        <article className="card reveal reveal-d2">
          <div className="icon-chip">
            <UsersIcon />
          </div>
          <h3>{L('কমিউনিটি', 'Community')}</h3>
          <p>{L('৭০+ সাবস্ক্রাইবারের ছোট কিন্তু আন্তরিক কমিউনিটি — শেখো, প্রশ্ন করো, শেয়ার করো।', 'A small but sincere community of 70+ subscribers — learn, ask, share.')}</p>
        </article>
      </div>

      <div className="warning reveal">
        <span className="warning-icon">
          <ShieldIcon />
        </span>
        <div>
          <strong>{L('সতর্কতা — শুধু শেখার জন্য', 'Warning — For Learning Only')}</strong>
          <p>
            {L('এই চ্যানেলের ভিডিওগুলো শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে। কোনো ভিডিওতে দেখানো টেকনিক অন্যের অনুমতি ছাড়া কারো সিস্টেম, অ্যাকাউন্ট বা নেটওয়ার্কে ব্যবহার করা আইনত দণ্ডনীয়। শেখো, নিজেকে সুরক্ষিত রাখো — অপব্যবহার করো না।', 'Videos on this channel are for educational purposes only. Using any technique shown on someone else’s system, account or network without permission is punishable by law. Learn, protect yourself — do not misuse.')}
          </p>
        </div>
      </div>
    </section>
  )
}

export function Footer({ onNavigate }) {
  const { L, lp } = useLang()
  const go = (p) => (e) => { if (onNavigate) { e.preventDefault(); onNavigate(p) } }
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="logo-mark">
            <ShieldIcon />
          </span>
          <strong>DARK WORLD | CYBER SECURITY</strong>
          <span className="footer-tag">LEARN | EXPLORE | SECURE</span>
        </div>
        <div className="footer-cols">
          <nav className="footer-col" aria-label={L('পেজ', 'Pages')}>
            <h3>{L('পেজ', 'Pages')}</h3>
            <a href={lp('/')} onClick={go('/')}>{L('হোম', 'Home')}</a>
            <a href={lp('/tools')} onClick={go('/tools')}>Free Tools</a>
            <a href={lp('/utilities')} onClick={go('/utilities')}>{L('ইউটিলিটি', 'Utilities')}</a>
            <a href={lp('/terminal')} onClick={go('/terminal')}>{L('টার্মিনাল সিমুলেটর', 'Terminal Simulator')}</a>
            <a href={lp('/ctf')} onClick={go('/ctf')}>{L('CTF খেলো', 'Play CTF')}</a>
            <a href={lp('/typing')} onClick={go('/typing')}>{L('টাইপিং টেস্ট', 'Typing Test')}</a>
            <a href={lp('/lab')} onClick={go('/lab')}>🧪 {L('ল্যাব টেস্টিং', 'Lab Testing')}</a>
            <a href={lp('/roadmap')} onClick={go('/roadmap')}>{L('রোডম্যাপ', 'Roadmap')}</a>
            <a href={lp('/glossary')} onClick={go('/glossary')}>{L('গ্লোসারি', 'Glossary')}</a>
          </nav>
          <nav className="footer-col" aria-label={L('শেখা', 'Learning')}>
            <h3>{L('শেখা', 'Learning')}</h3>
            <a href={lp('/learn')} onClick={go('/learn')}>Learning</a>
            <a href={lp('/learn/nmap')} onClick={go('/learn/nmap')}>Nmap</a>
            <a href={lp('/learn/sqlmap')} onClick={go('/learn/sqlmap')}>SQLMap</a>
            <a href={lp('/learn/metasploit')} onClick={go('/learn/metasploit')}>Metasploit</a>
            <a href={lp('/learn/nuclei')} onClick={go('/learn/nuclei')}>Nuclei</a>
            <a href={lp('/learn/hashcat')} onClick={go('/learn/hashcat')}>Hashcat</a>
          </nav>
          <nav className="footer-col" aria-label={L('ব্লগ', 'Blog')}>
            <h3>{L('ব্লগ', 'Blog')}</h3>
            <a href={lp('/blog')} onClick={go('/blog')}>{L('সব আর্টিকেল', 'All Articles')}</a>
            <a href={lp('/blog/kali-basic-commands')} onClick={go('/blog/kali-basic-commands')}>Kali Linux {L('বেসিক কমান্ড', 'Basic Commands')}</a>
            <a href={lp('/blog/phishing-awareness')} onClick={go('/blog/phishing-awareness')}>{L('ফিশিং সচেতনতা', 'Phishing Awareness')}</a>
            <a href={lp('/blog/password-security')} onClick={go('/blog/password-security')}>{L('পাসওয়ার্ড সিকিউরিটি', 'Password Security')}</a>
            <a href="/rss.xml">RSS</a>
            <a href="/sitemap.xml">Sitemap</a>
          </nav>
          <nav className="footer-col" aria-label={L('তথ্য', 'Info')}>
            <h3>{L('তথ্য', 'Info')}</h3>
            <a href={lp('/about')} onClick={go('/about')}>{L('আমাদের সম্পর্কে', 'About Us')}</a>
            <a href={lp('/contact')} onClick={go('/contact')}>{L('যোগাযোগ', 'Contact')}</a>
            <a href={lp('/privacy')} onClick={go('/privacy')}>{L('গোপনীয়তা নীতি', 'Privacy Policy')}</a>
            <a href={lp('/terms')} onClick={go('/terms')}>{L('ব্যবহারের শর্তাবলি', 'Terms of Use')}</a>
            <a href={lp('/disclaimer')} onClick={go('/disclaimer')}>{L('দায়মুক্তি ঘোষণা', 'Disclaimer')}</a>
          </nav>
          <nav className="footer-col" aria-label={L('সোশ্যাল', 'Social')}>
            <h3>{L('সোশ্যাল', 'Social')}</h3>
            <a href={CHANNEL.url} target="_blank" rel="noopener noreferrer"><YoutubeIcon /> YouTube</a>
            <a href={CHANNEL.github} target="_blank" rel="noopener noreferrer"><GithubIcon /> GitHub</a>
            <a href={CHANNEL.portfolio} target="_blank" rel="noopener noreferrer"><GlobeIcon /> Portfolio</a>
            <a href={`mailto:${CHANNEL.email}`}><MailIcon /> Email</a>
          </nav>
        </div>
        <p className="footer-note">
          {L('© 2026 DARK WORLD | CYBER SECURITY — Rahad Hasan. সব ভিডিও শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে।', '© 2026 DARK WORLD | CYBER SECURITY — Rahad Hasan. All videos are for educational purposes only.')}
        </p>
      </div>
    </footer>
  )
}
